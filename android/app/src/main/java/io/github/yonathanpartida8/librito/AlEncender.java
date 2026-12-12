package io.github.yonathanpartida8.librito;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** (Fase 95) Al prender el teléfono (o al actualizarse la app): los avisos y la ubicación siguen como los dejaste. */
public class AlEncender extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i == null ? null : i.getAction();
        if (!Intent.ACTION_BOOT_COMPLETED.equals(a) && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) return;
        Revisar.programar(c);
        Juntitos.alDia(c);
    }
}
