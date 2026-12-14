package com.spotifybrowser.app

import android.content.Intent
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService
import androidx.annotation.RequiresApi

@RequiresApi(Build.VERSION_CODES.N)
class PlayerQuickTileService : TileService() {
    override fun onStartListening() {
        super.onStartListening()
        syncTileState()
    }

    override fun onClick() {
        super.onClick()
        val act = MainActivity.instance
        if (act != null) {
            act.handleMediaAction(MediaNotificationReceiver.ACTION_PLAY_PAUSE)
        } else {
            val launch = (packageManager.getLaunchIntentForPackage(packageName)
                ?: Intent(this, MainActivity::class.java)).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
                putExtra("auto_resume", true)
            }
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                    startActivityAndCollapse(
                        android.app.PendingIntent.getActivity(
                            this,
                            99,
                            launch,
                            android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
                        )
                    )
                } else {
                    @Suppress("DEPRECATION")
                    startActivityAndCollapse(launch)
                }
            } catch (_: Exception) { }
        }
        syncTileState()
    }

    private fun syncTileState() {
        val tile = qsTile ?: return
        val prefs = getSharedPreferences("mp_prefs", MODE_PRIVATE)
        val playing = prefs.getBoolean("widget_playing", false)
        val title = prefs.getString("widget_title", "") ?: ""
        tile.state = if (playing) Tile.STATE_ACTIVE else Tile.STATE_INACTIVE
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            tile.subtitle = if (title.isNotBlank()) title else if (playing) "Playing" else "Paused"
        }
        tile.updateTile()
    }
}
