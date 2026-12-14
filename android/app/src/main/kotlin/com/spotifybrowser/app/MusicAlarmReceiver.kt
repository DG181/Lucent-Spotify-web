package com.spotifybrowser.app

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

class MusicAlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val launch = (context.packageManager.getLaunchIntentForPackage(context.packageName)
            ?: Intent(context, MainActivity::class.java)).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra("music_alarm_trigger", true)
        }
        if (MainActivity.instance != null) {
            MainActivity.instance?.triggerAlarmPlayback()
        } else {
            try {
                context.startActivity(launch)
            } catch (_: Exception) { }
        }
        val pi = PendingIntent.getActivity(
            context,
            402,
            launch,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val brand = if (context.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).getString("brand_name", "spotify") == "lucent") "Lucent" else "Spotify"
        val note = NotificationCompat.Builder(context, MainActivity.CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle("$brand Music Alarm")
            .setContentText("Tap to open player & wake up with music")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pi)
            .build()
        try {
            NotificationManagerCompat.from(context).notify(1002, note)
        } catch (_: SecurityException) { }
    }
}
