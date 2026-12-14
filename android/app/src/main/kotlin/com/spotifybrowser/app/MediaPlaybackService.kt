package com.spotifybrowser.app

import android.app.Notification
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import androidx.core.app.NotificationManagerCompat
import androidx.core.app.ServiceCompat

class MediaPlaybackService : Service() {
    private val handler = Handler(Looper.getMainLooper())
    private val leaveForegroundRunnable = Runnable {
        if (MainActivity.instance?.isCurrentlyPlaying() != true && isForegroundRunning) {
            try {
                ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_DETACH)
            } catch (_: Exception) { }
            isForegroundRunning = false
            MainActivity.instance?.syncForegroundStoppedFromService()
        }
    }

    override fun onCreate() {
        super.onCreate()
        isServiceAlive = true
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        isServiceAlive = true
        val act = intent?.action
        if (act == ACTION_STOP) {
            handler.removeCallbacks(leaveForegroundRunnable)
            try {
                ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
            } catch (_: Exception) { }
            isForegroundRunning = false
            MainActivity.instance?.syncForegroundStoppedFromService()
            stopSelf()
            return START_NOT_STICKY
        }

        val notification: Notification = MainActivity.currentNotification ?: run {
            stopSelf()
            return START_NOT_STICKY
        }

        val fgsType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
        } else {
            0
        }

        if (act == ACTION_PAUSE_GRACE) {
            if (!isForegroundRunning) {
                try {
                    ServiceCompat.startForeground(this, MainActivity.NOTIFICATION_ID, notification, fgsType)
                    isForegroundRunning = true
                } catch (_: Exception) {
                    isForegroundRunning = false
                }
            } else {
                try {
                    NotificationManagerCompat.from(this).notify(MainActivity.NOTIFICATION_ID, notification)
                } catch (_: Exception) { }
            }
            handler.removeCallbacks(leaveForegroundRunnable)
            handler.postDelayed(leaveForegroundRunnable, PAUSE_GRACE_MS)
            return START_STICKY
        }

        handler.removeCallbacks(leaveForegroundRunnable)
        try {
            ServiceCompat.startForeground(this, MainActivity.NOTIFICATION_ID, notification, fgsType)
            isForegroundRunning = true
        } catch (_: Exception) {
            isForegroundRunning = false
            stopSelf()
        }
        return START_STICKY
    }

    override fun onDestroy() {
        handler.removeCallbacksAndMessages(null)
        isForegroundRunning = false
        isServiceAlive = false
        MainActivity.instance?.syncForegroundStoppedFromService()
        super.onDestroy()
    }

    companion object {
        const val ACTION_UPDATE = "com.spotifybrowser.app.SERVICE_UPDATE"
        const val ACTION_PAUSE_GRACE = "com.spotifybrowser.app.SERVICE_PAUSE_GRACE"
        const val ACTION_STOP = "com.spotifybrowser.app.SERVICE_STOP"
        private const val PAUSE_GRACE_MS = 90_000L

        @Volatile
        var isForegroundRunning: Boolean = false

        @Volatile
        var isServiceAlive: Boolean = false
    }
}
