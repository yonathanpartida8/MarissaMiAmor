package io.github.yonathanpartida8.librito;

import android.Manifest;
import android.app.Notification;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Looper;

import org.json.JSONObject;

/**
 * (Fase 95) La app trabajando con la pantalla apagada, con su notificación fija (así lo pide Android):
 *   · Compartir tu ubicación con tu amorcito (Nuestros días: el mapa y los avisos de llegar y salir de un
 *     lugar) aunque la app esté cerrada.
 *   · Avisos al instante: se queda escuchando a tu servidor y te avisa en cuanto tu amorcito te escribe.
 * Se prende y se apaga desde Configuración de la app; nada de esto corre si no lo prendiste.
 */
public class Juntitos extends Service {
    private static final int ID = 7001;
    private Ajustes a;
    private LocationManager lm;
    private boolean siguiendo = false;
    private volatile boolean escuchando = false;
    private Thread oido;
    private Location ultimaMandada;
    private long ultimoEnvio = 0;

    /** Prender o apagar según lo que dicen los ajustes (y los permisos que hay). */
    static void alDia(Context c) {
        Ajustes a = new Ajustes(c);
        boolean quiere = a.conSesion() && ((a.ubicacion() && conUbicacion(c)) || (a.avisos() && a.instante()));
        Intent i = new Intent(c, Juntitos.class);
        try {
            if (quiere) {
                if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
            } else c.stopService(i);
        } catch (Exception e) { /* Android no dejó prenderlo desde aquí: se intenta al abrir la app */ }
    }

    static boolean conUbicacion(Context c) {
        return c.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
            || c.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        a = new Ajustes(this);
        Avisos.canales(this);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        boolean ubic = a.conSesion() && a.ubicacion() && conUbicacion(this);
        boolean inst = a.conSesion() && a.avisos() && a.instante();
        int tipos = 0;
        if (Build.VERSION.SDK_INT >= 29 && ubic) tipos |= ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION;
        if (Build.VERSION.SDK_INT >= 34 && inst) tipos |= ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING;
        try {
            Notification n = fija(ubic, inst);
            if (Build.VERSION.SDK_INT >= 29 && tipos != 0) startForeground(ID, n, tipos);
            else startForeground(ID, n);
        } catch (Exception e) {
            // (Android 12+: desde el fondo no siempre se puede; se vuelve a intentar al abrir la app.)
            stopSelf();
            return START_NOT_STICKY;
        }
        if (!ubic && !inst) { stopSelf(); return START_NOT_STICKY; }
        if (ubic) seguir(); else dejarDeSeguir();
        if (inst) escuchar(); else escuchando = false;
        return START_STICKY;
    }

    private Notification fija(boolean ubic, boolean inst) {
        String t = ubic && inst ? "Compartiendo tu ubicación y atenta a tus avisos" : ubic ? "Compartiendo tu ubicación con tu amorcito" : "Atenta a los avisos de tu amorcito";
        return Avisos.base(this, Avisos.C_SERVICIO)
            .setContentTitle("My Love Pages")
            .setContentText(t)
            .setOngoing(true)
            .setShowWhen(false)
            .setContentIntent(Avisos.abrir(this, "#cositas-mapa", 1))
            .build();
    }

    /* ── La ubicación ── */
    private final LocationListener oyente = new LocationListener() {
        @Override public void onLocationChanged(Location l) { mandar(l); }
        @Override public void onProviderEnabled(String p) { }
        @Override public void onProviderDisabled(String p) { }
        @Override public void onStatusChanged(String p, int s, Bundle b) { }
    };

    private void seguir() {
        if (siguiendo) return;
        lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
        if (lm == null) return;
        try {
            for (String p : new String[] { LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER }) {
                if (lm.isProviderEnabled(p)) lm.requestLocationUpdates(p, 60_000L, 30f, oyente, Looper.getMainLooper());
            }
            siguiendo = true;
        } catch (SecurityException e) { siguiendo = false; }
    }

    private void dejarDeSeguir() {
        if (lm != null && siguiendo) try { lm.removeUpdates(oyente); } catch (Exception e) { /* nada */ }
        siguiendo = false;
    }

    /** Se manda al servidor: como mucho cada 45 segundos, o antes si te moviste bastante. */
    private void mandar(Location l) {
        long ahora = System.currentTimeMillis();
        float lejos = ultimaMandada == null ? 1e9f : l.distanceTo(ultimaMandada);
        if (ahora - ultimoEnvio < 45_000 && lejos < 120) return;
        if (ultimaMandada != null && lejos < 15 && ahora - ultimoEnvio < 5 * 60_000) return;
        ultimoEnvio = ahora;
        ultimaMandada = l;
        final String json;
        try {
            JSONObject o = new JSONObject().put("lat", l.getLatitude()).put("lng", l.getLongitude()).put("prec", Math.min(100000, Math.max(0, l.getAccuracy())));
            if (l.hasSpeed()) o.put("vel", Math.min(120, Math.max(0, l.getSpeed())));
            json = o.toString();
        } catch (Exception e) { return; }
        new Thread(() -> {
            Avisos.Respuesta r = Avisos.pedir(a, "PUT", "ubicacion", json, 0);
            if (r.codigo == 401) stopSelf();
        }, "ubicacion").start();
    }

    /* ── Los avisos al instante: preguntar y esperar (hasta 25 s) una y otra vez ── */
    private void escuchar() {
        if (escuchando && oido != null && oido.isAlive()) return;
        escuchando = true;
        oido = new Thread(() -> {
            int pausa = 3000;
            while (escuchando) {
                if (!a.conSesion() || !a.avisos()) break;
                boolean ok = Avisos.recoger(this, a, 25);
                if (ok) pausa = 3000;
                else {
                    try { Thread.sleep(pausa); } catch (InterruptedException e) { break; }
                    pausa = Math.min(120_000, pausa * 2);
                }
            }
        }, "avisos");
        oido.start();
    }

    @Override
    public void onDestroy() {
        escuchando = false;
        if (oido != null) oido.interrupt();
        dejarDeSeguir();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) { return null; }
}
