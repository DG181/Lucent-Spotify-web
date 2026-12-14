package com.spotifybrowser.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.widget.RemoteViews

class PlayerWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        updateAllWidgets(context, appWidgetManager, appWidgetIds)
    }

    companion object {
        @Volatile
        var cachedArt: Bitmap? = null

        fun refreshAll(context: Context) {
            try {
                val mgr = AppWidgetManager.getInstance(context)
                val ids = mgr.getAppWidgetIds(ComponentName(context, PlayerWidgetProvider::class.java))
                if (ids.isNotEmpty()) {
                    updateAllWidgets(context, mgr, ids)
                }
            } catch (_: Exception) { }
        }

        private fun updateAllWidgets(context: Context, mgr: AppWidgetManager, ids: IntArray) {
            val prefs = context.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
            val title = prefs.getString("widget_title", "Not playing") ?: "Not playing"
            val artist = prefs.getString("widget_artist", "Tap Play to resume") ?: "Tap Play to resume"
            val lyric = prefs.getString("widget_lyric", "") ?: ""
            val isPlaying = prefs.getBoolean("widget_playing", false)
            val brandLogo = prefs.getString("brand_logo", "spotify") ?: "spotify"

            val launchIntent = (context.packageManager.getLaunchIntentForPackage(context.packageName)
                ?: Intent(context, MainActivity::class.java)).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
            }
            val openPending = PendingIntent.getActivity(
                context,
                10,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            fun actionPending(action: String, code: Int): PendingIntent {
                val i = Intent(context, MediaNotificationReceiver::class.java).apply { this.action = action }
                return PendingIntent.getBroadcast(
                    context,
                    code,
                    i,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            }

            val subLine = if (lyric.isNotBlank() && isPlaying) "♪ $lyric" else artist
            val defaultLogo = if (brandLogo == "lucent") R.drawable.brand_preview_lucent else R.drawable.brand_preview_spotify

            for (appWidgetId in ids) {
                val views = RemoteViews(context.packageName, R.layout.player_widget)
                views.setTextViewText(R.id.widget_title, title)
                views.setTextViewText(R.id.widget_sub, subLine)
                views.setImageViewResource(
                    R.id.widget_pp,
                    if (isPlaying) android.R.drawable.ic_media_pause else android.R.drawable.ic_media_play
                )
                val art = cachedArt
                if (art != null) {
                    views.setImageViewBitmap(R.id.widget_art, art)
                } else {
                    views.setImageViewResource(R.id.widget_art, defaultLogo)
                }
                views.setOnClickPendingIntent(R.id.widget_root, openPending)
                views.setOnClickPendingIntent(R.id.widget_prev, actionPending(MediaNotificationReceiver.ACTION_PREV, 11))
                views.setOnClickPendingIntent(R.id.widget_pp, actionPending(MediaNotificationReceiver.ACTION_PLAY_PAUSE, 12))
                views.setOnClickPendingIntent(R.id.widget_next, actionPending(MediaNotificationReceiver.ACTION_NEXT, 13))
                mgr.updateAppWidget(appWidgetId, views)
            }
        }
    }
}
