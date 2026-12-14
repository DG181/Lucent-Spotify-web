package com.spotifybrowser.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class MediaNotificationReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        val action = intent?.action ?: return
        val act = MainActivity.instance
        if (act != null) {
            act.handleMediaAction(action)
        } else if (context != null && action == ACTION_PLAY_PAUSE) {
            val launch = (context.packageManager.getLaunchIntentForPackage(context.packageName)
                ?: Intent(context, MainActivity::class.java)).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra("auto_resume", true)
            }
            try { context.startActivity(launch) } catch (_: Exception) { }
        }
    }

    companion object {
        const val ACTION_PLAY_PAUSE = "com.spotifybrowser.app.ACTION_PLAY_PAUSE"
        const val ACTION_NEXT = "com.spotifybrowser.app.ACTION_NEXT"
        const val ACTION_PREV = "com.spotifybrowser.app.ACTION_PREV"
        const val ACTION_TOGGLE_LIKE = "com.spotifybrowser.app.ACTION_TOGGLE_LIKE"
    }
}
