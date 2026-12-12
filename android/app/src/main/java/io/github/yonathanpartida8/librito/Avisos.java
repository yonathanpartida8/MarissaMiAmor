package io.github.yonathanpartida8.librito;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * (Fase 95) Las notificaciones nativas, sin Firebase (así la app no lleva ninguna llave dentro): el servidor
 * guarda los avisos de tu amorcito en tu buzón y la app los recoge (al instante si está escuchando, o cada
 * ratito con Android). Cada tipo de aviso tiene su canal, así que en Ajustes de Android puedes darle a cada
 * uno su sonido, su vibración o silenciarlo.
 */
final class Avisos {
    static final String C_MENSAJITOS = "mensajitos", C_TOQUES = "toques", C_LUGARES = "lugares", C_CASITA = "casita",
        C_GENERAL = "general", C_SERVICIO = "servicio";
    /** ¿Se ve la app ahorita? (entonces la página ya avisa a su manera y no se repite arriba). */
    static volatile boolean visible = false;

    private Avisos() {}

    static void canales(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        nm.createNotificationChannel(canal(C_MENSAJITOS, "Mensajitos", "Lo que te escribe tu amorcito, sus páginas y reacciones", NotificationManager.IMPORTANCE_HIGH));
        nm.createNotificationChannel(canal(C_TOQUES, "Toques y «te amo»", "Besitos, «te extraño» y «te amo»", NotificationManager.IMPORTANCE_HIGH));
        nm.createNotificationChannel(canal(C_LUGARES, "Lugares y camino", "Cuando llega o sale de un lugar, o va en camino", NotificationManager.IMPORTANCE_DEFAULT));
        nm.createNotificationChannel(canal(C_CASITA, "Casita y Mesecitos", "Cartitas, sorpresas, cápsulas y planes", NotificationManager.IMPORTANCE_DEFAULT));
        nm.createNotificationChannel(canal(C_GENERAL, "Otros avisos", "Lo demás", NotificationManager.IMPORTANCE_DEFAULT));
        NotificationChannel s = canal(C_SERVICIO, "App activa", "La notificación fija mientras compartes tu ubicación o escuchas avisos al instante", NotificationManager.IMPORTANCE_MIN);
        s.setShowBadge(false);
        nm.createNotificationChannel(s);
    }

    @android.annotation.TargetApi(26)
    private static NotificationChannel canal(String id, String nombre, String desc, int imp) {
        NotificationChannel ch = new NotificationChannel(id, nombre, imp);
        ch.setDescription(desc);
        if (imp >= NotificationManager.IMPORTANCE_DEFAULT) { ch.enableVibration(true); ch.enableLights(true); ch.setLightColor(0xFFE5679A); }
        return ch;
    }

    static String canalDe(String tag) {
        if (tag == null) return C_GENERAL;
        if (tag.equals("chat") || tag.equals("detallito") || tag.equals("prueba")) return C_MENSAJITOS;
        if (tag.startsWith("toque") || tag.equals("teamo") || tag.equals("extrano")) return C_TOQUES;
        if (tag.startsWith("lugar") || tag.equals("modo")) return C_LUGARES;
        if (tag.equals("casita") || tag.equals("mesecito") || tag.equals("capsula") || tag.equals("momento") || tag.equals("plan")) return C_CASITA;
        return C_GENERAL;
    }

    /** Al tocar el aviso: abre la app en esa parte (#chat, #cositas…). */
    static PendingIntent abrir(Context c, String u, int pedido) {
        Intent i = new Intent(c, MainActivity.class).setAction(Intent.ACTION_VIEW).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (u != null && u.matches("^#[A-Za-z0-9_-]{1,40}$")) i.putExtra("u", u);
        return PendingIntent.getActivity(c, pedido, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static Notification.Builder base(Context c, String canal) {
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, canal) : new Notification.Builder(c);
        return b.setSmallIcon(R.drawable.aviso).setColor(0xFFE5679A);
    }

    /** Muestra un aviso (con su texto tal cual: nunca se interpreta como código). */
    static void mostrar(Context c, long id, String titulo, String texto, String tag, String u) { mostrar(c, id, titulo, texto, tag, u, false); }

    static void mostrar(Context c, long id, String titulo, String texto, String tag, String u, boolean aunqueSeVea) {
        if (visible && !aunqueSeVea) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        canales(c);
        String canal = canalDe(tag);
        Notification.Builder b = base(c, canal)
            .setContentTitle(titulo == null || titulo.isEmpty() ? "My Love Pages" : titulo)
            .setContentText(texto == null ? "" : texto)
            .setStyle(new Notification.BigTextStyle().bigText(texto == null ? "" : texto))
            .setAutoCancel(true)
            .setContentIntent(abrir(c, u, (int) (id & 0x7fffffff)))
            .setCategory(C_MENSAJITOS.equals(canal) ? Notification.CATEGORY_MESSAGE : Notification.CATEGORY_SOCIAL);
        if (Build.VERSION.SDK_INT < 26) b.setDefaults(Notification.DEFAULT_ALL).setPriority(Notification.PRIORITY_HIGH);
        // Los de un mismo tipo (el chat, un lugar) se juntan en uno que se pone al día.
        String grupo = tag == null || tag.isEmpty() ? "aviso" + id : tag;
        try { nm.notify(grupo, 1, b.build()); } catch (SecurityException e) { /* sin permiso de notificaciones */ }
    }

    /* ── Hablar con el servidor (con tu sesión; sólo https) ── */
    static final class Respuesta { int codigo; String cuerpo = ""; }

    static Respuesta pedir(Ajustes a, String metodo, String ruta, String json, int esperaMs) {
        Respuesta r = new Respuesta();
        HttpURLConnection x = null;
        try {
            URL url = new URL(a.api() + ruta);
            if (!"https".equals(url.getProtocol())) { r.codigo = -1; return r; }
            x = (HttpURLConnection) url.openConnection();
            x.setRequestMethod(metodo);
            x.setConnectTimeout(15000);
            x.setReadTimeout(esperaMs + 15000);
            x.setUseCaches(false);
            x.setRequestProperty("Authorization", "Bearer " + a.token());
            x.setRequestProperty("Accept", "application/json");
            if (json != null) {
                byte[] d = json.getBytes(StandardCharsets.UTF_8);
                x.setDoOutput(true);
                x.setRequestProperty("Content-Type", "application/json");
                x.setFixedLengthStreamingMode(d.length);
                try (OutputStream o = x.getOutputStream()) { o.write(d); }
            }
            r.codigo = x.getResponseCode();
            InputStream in = r.codigo >= 400 ? x.getErrorStream() : x.getInputStream();
            if (in != null) {
                ByteArrayOutputStream bo = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n, total = 0;
                while ((n = in.read(buf)) > 0 && total < 512 * 1024) { bo.write(buf, 0, n); total += n; }
                in.close();
                r.cuerpo = bo.toString("UTF-8");
            }
        } catch (Exception e) {
            r.codigo = -1;
        } finally {
            if (x != null) x.disconnect();
        }
        if (r.codigo == 401) a.olvidarSesion();   // la sesión ya no vale (saliste o se cerró): se olvida
        return r;
    }

    /** Recoge los avisos nuevos (esperando hasta `espera` segundos si no hay) y los muestra. Regresa false si falló. */
    static boolean recoger(Context c, Ajustes a, int espera) {
        if (!a.conSesion() || !a.avisos()) return false;
        long ultimo = a.ultimo();
        if (ultimo < 0) {
            // La primera vez: sólo saber en qué número va (los avisos viejos no se repiten).
            Respuesta r = pedir(a, "GET", "avisos", null, 0);
            if (r.codigo != 200) return false;
            try { a.ponerUltimo(new JSONObject(r.cuerpo).optLong("ultimo", 0)); } catch (Exception e) { return false; }
            return true;
        }
        Respuesta r = pedir(a, "GET", "avisos?desde=" + ultimo + (espera > 0 ? "&espera=" + espera : ""), null, espera * 1000);
        if (r.codigo != 200) return false;
        try {
            JSONObject o = new JSONObject(r.cuerpo);
            JSONArray l = o.optJSONArray("avisos");
            if (l != null) for (int i = 0; i < l.length(); i++) {
                JSONObject v = l.getJSONObject(i);
                mostrar(c, v.optLong("id"), v.optString("titulo"), v.optString("texto"), v.optString("tag"), v.optString("u"));
            }
            long nuevo = o.optLong("ultimo", ultimo);
            if (nuevo > ultimo && a.token().length() > 0) a.ponerUltimo(nuevo);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
