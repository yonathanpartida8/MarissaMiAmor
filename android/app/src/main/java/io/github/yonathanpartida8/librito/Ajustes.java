package io.github.yonathanpartida8.librito;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;

/**
 * (Fase 95) Lo que la app recuerda en el teléfono, en su espacio privado (otras apps no lo pueden leer):
 * la dirección de tu servidor, tu sesión (la misma que ya tiene la página) y lo que prendiste.
 * Nada de esto viene dentro del APK: lo manda la página cuando entras a tu cuenta.
 */
final class Ajustes {
    private static final String NOMBRE = "nativa";
    private final SharedPreferences p;

    Ajustes(Context c) { p = c.getApplicationContext().getSharedPreferences(NOMBRE, Context.MODE_PRIVATE); }

    /** La dirección de la API (siempre https, terminada en «/api/»), o "" si no hay. */
    String api() { return p.getString("api", ""); }
    String token() { return p.getString("token", ""); }
    boolean conSesion() { return !api().isEmpty() && !token().isEmpty(); }

    /** Guarda la sesión que manda la página (sólo direcciones https). */
    boolean ponerSesion(String url, String token) {
        if (url == null || token == null || token.isEmpty() || token.length() > 200) return false;
        Uri u = Uri.parse(url.trim());
        if (!"https".equals(u.getScheme()) || u.getHost() == null || u.getHost().isEmpty()) return false;
        String base = url.trim().replaceAll("/+$", "") + "/api/";
        boolean otra = !base.equals(api()) || !token.equals(token());
        SharedPreferences.Editor e = p.edit().putString("api", base).putString("token", token);
        if (otra) e.remove("ultimo");   // otra cuenta u otro servidor: se empieza de nuevo (sin avisos viejos)
        e.apply();
        return true;
    }
    void olvidarSesion() { p.edit().remove("token").remove("ultimo").apply(); }

    /** El último aviso que ya se mostró (-1: todavía no se sabe en cuál va). */
    long ultimo() { return p.getLong("ultimo", -1); }
    void ponerUltimo(long n) { p.edit().putLong("ultimo", n).apply(); }

    boolean avisos() { return p.getBoolean("avisos", false); }
    void ponerAvisos(boolean on) { p.edit().putBoolean("avisos", on).apply(); }
    /** Avisos al instante (la app se queda escuchando con su notificación fija). */
    boolean instante() { return p.getBoolean("instante", false); }
    void ponerInstante(boolean on) { p.edit().putBoolean("instante", on).apply(); }
    /** Compartir tu ubicación con la app cerrada. */
    boolean ubicacion() { return p.getBoolean("ubicacion", false); }
    void ponerUbicacion(boolean on) { p.edit().putBoolean("ubicacion", on).apply(); }
}
