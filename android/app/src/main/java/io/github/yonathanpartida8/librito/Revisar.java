package io.github.yonathanpartida8.librito;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;

/**
 * (Fase 95) Cada ratito (Android decide: unos 15 minutos, o más si el teléfono está descansando) la app
 * revisa si tu amorcito te dejó avisos, aunque esté cerrada. Para que lleguen al momento, prende
 * «Avisos al instante» (o quita la optimización de batería).
 */
public class Revisar extends JobService {
    private static final int ID = 7101;

    static void programar(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (js == null) return;
        Ajustes a = new Ajustes(c);
        if (!a.conSesion() || !a.avisos()) { js.cancel(ID); return; }
        JobInfo j = new JobInfo.Builder(ID, new ComponentName(c, Revisar.class))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setPeriodic(15 * 60_000L)
            .setPersisted(true)
            .build();
        try { js.schedule(j); } catch (Exception e) { /* nada */ }
    }

    @Override
    public boolean onStartJob(JobParameters p) {
        new Thread(() -> {
            boolean ok = Avisos.recoger(getApplicationContext(), new Ajustes(this), 0);
            jobFinished(p, !ok);
        }, "revisar").start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters p) { return true; }
}
