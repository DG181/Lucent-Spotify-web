package com.spotifybrowser.app

import android.Manifest
import android.app.ActivityManager
import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.bluetooth.BluetoothA2dp
import android.bluetooth.BluetoothProfile
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.ContentUris
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.hardware.display.DisplayManager
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.media.audiofx.AudioEffect
import android.media.audiofx.BassBoost
import android.media.audiofx.DynamicsProcessing
import android.media.audiofx.Equalizer
import android.media.audiofx.Virtualizer
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.MediaStore
import android.service.quicksettings.TileService
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.support.v4.media.MediaMetadataCompat
import android.support.v4.media.session.MediaSessionCompat
import android.support.v4.media.session.PlaybackStateCompat
import android.util.Base64
import android.util.LruCache
import android.view.Display
import android.view.View
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebStorage
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import java.util.Locale
import java.util.concurrent.Callable
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.ExecutorCompletionService
import java.util.concurrent.Executors
import java.util.concurrent.Future
import java.util.concurrent.TimeUnit
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

class MainActivity : WryActivity() {
    // Prevent WryActivity from registering its default history-only Back callback on top of ours.
    override val handleBackNavigation: Boolean = false

    private var webViewRef: WebView? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private var mediaSession: MediaSessionCompat? = null
    private var foregroundStarted = false
    @Volatile private var lastPlayingTrueTs: Long = 0L
    @Volatile private var pauseGraceSent: Boolean = false

    private var lastTrackTitle = "Lucent"
    private var lastArtist = "Music Player"
    private var lastPlayingState = false
    private var lastDurationMs = 0L
    private var lastPositionMs = 0L
    private var lastArtUrl = ""
    private var lastIsLiked = false
    private var noisyReceiverRegistered = false
    private val noisyAudioReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            val act = intent?.action ?: return
            val shouldPause = when (act) {
                AudioManager.ACTION_AUDIO_BECOMING_NOISY -> true
                BluetoothA2dp.ACTION_CONNECTION_STATE_CHANGED ->
                    intent.getIntExtra(BluetoothProfile.EXTRA_STATE, -1) == BluetoothProfile.STATE_DISCONNECTED
                AudioManager.ACTION_HEADSET_PLUG ->
                    !isInitialStickyBroadcast && intent.getIntExtra("state", -1) == 0 && lastPlayingState
                else -> false
            }
            if (shouldPause) {
                lastPlayingState = false
                dispatchJsAction("pause")
            }
        }
    }

    private val artCache = object : LruCache<String, Bitmap>(16) {}
    private val hueCache = mutableMapOf<String, Int>()
    private val lyricsCache = ConcurrentHashMap<String, String>()
    private val ioExecutor = Executors.newCachedThreadPool()

    private var currentSystemBarColor: Int = Color.BLACK
    @Volatile var lastStableUrl: String = "https://open.spotify.com/"
    @Volatile var uiBooted: Boolean = false
    private val mainHandler = Handler(Looper.getMainLooper())
    @Volatile var pendingDeepLink: String? = null
    private var shakeSkipEnabled: Boolean = false
    private var sensorManager: SensorManager? = null
    private var shakeListener: SensorEventListener? = null
    private var lastShakeTs: Long = 0L
    private var displayManager: DisplayManager? = null
    private var displayListenerRegistered: Boolean = false
    @Volatile private var currentRefreshRateHz: Float = 60f
    @Volatile private var maxSupportedRefreshRateHz: Float = 60f
    private var preferredRefreshHz: Float = 0f // 0f = follow phone's adaptive/active refresh rate
    private val displayListener = object : DisplayManager.DisplayListener {
        override fun onDisplayAdded(displayId: Int) { syncDisplayRefreshRate(true) }
        override fun onDisplayRemoved(displayId: Int) { }
        override fun onDisplayChanged(displayId: Int) { syncDisplayRefreshRate(true) }
    }
    private var voiceCmdEnabled: Boolean = false
    private var speechRecognizer: SpeechRecognizer? = null
    private var voiceListening: Boolean = false
    private var voiceResumed: Boolean = false
    private var voiceArmedUntil: Long = 0L
    private var lastVoiceCmdTs: Long = 0L
    private var lastVoiceArmedTokenTs: Long = 0L
    private var lastVoiceDisarmTs: Long = 0L
    private var voiceUsingOnDevice: Boolean = false
    private var voiceOneShotCapture: Boolean = false
    private var pausedPlaybackForVoice: Boolean = false
    private var voiceCommandExecuted: Boolean = false
    private var lastVoiceRmsEmitTs: Long = 0L
    private var voiceConsecutiveErrors: Int = 0
    private var voiceIdleStartTs: Long = 0L
    private var voiceIdleFocusStolenBlocked: Boolean = false
    @Volatile private var voiceDiagMode: Boolean = false
    @Volatile private var voiceWakeWord: String = "music"
    private var nativeEqualizer: Equalizer? = null
    private var nativeBassBoost: BassBoost? = null
    private var nativeVirtualizer: Virtualizer? = null
    private var nativeDynamics: Any? = null
    private var lastNativeFxSig: String = ""
    private var pendingFxRunnable: Runnable? = null
    private var currentSpatialMode: String = "off"
    private var current8dSpeed: String = "normal"
    private var currentEqPreset: String = "flat"
    private var currentBassBoost: Boolean = false
    private var currentBandsDb: FloatArray = floatArrayOf(0f, 0f, 0f, 0f, 0f)
    private var orbit8dTheta: Double = 0.0
    private var orbit8dLastMs: Long = 0L
    private var orbit8dAngleDeg: Int = 0
    private var orbit8dPan: Float = 0f
    private var orbit8dRunning: Boolean = false
    private val orbit8dRunnable = object : Runnable {
        override fun run() {
            if (!orbit8dRunning || currentSpatialMode != "8d" || !lastPlayingState || isFinishing || isDestroyed) {
                orbit8dRunning = false
                return
            }
            updateNative8dOrbitStep()
            mainHandler.postDelayed(this, 85L)
        }
    }
    private var pendingVoicePlayQuery: String? = null
    private var pendingWakePhrase: String? = null
    @Volatile private var adBlockNativeEnabled: Boolean = true
    private val VOICE_ARMED_TIMEOUT_MS = 5000L
    private val restartVoiceRunnable = Runnable { startVoiceListeningLoop() }
    private val pendingWakeRunnable = Runnable {
        val phrase = pendingWakePhrase
        pendingWakePhrase = null
        val now = System.currentTimeMillis()
        if (phrase != null && voiceCmdEnabled && voiceResumed && !voiceDiagMode &&
            now - lastVoiceDisarmTs >= 2200L && now - lastVoiceArmedTokenTs >= 1200L && voiceArmedUntil < now
        ) {
            lastVoiceArmedTokenTs = now
            bumpVoiceArmedWindow()
            emitVoiceStateToJs(enabled = true, armed = true, heard = phrase, diagWake = true)
        }
    }
    private val pendingPlayRunnable = Runnable {
        val pendingQ = pendingVoicePlayQuery
        pendingVoicePlayQuery = null
        if (pendingQ != null) {
            voiceArmedUntil = 0L
            mainHandler.removeCallbacks(disarmVoiceRunnable)
            if (pendingQ.isBlank()) {
                executeVoiceAction("play", "play", "play")
            } else {
                executeVoiceAction("playQuery:$pendingQ", "play $pendingQ", "play $pendingQ", pendingQ)
            }
        }
    }
    private val voiceWatchdogRunnable = Runnable {
        if ((voiceCmdEnabled || voiceOneShotCapture || voiceDiagMode) && voiceResumed && voiceListening) {
            voiceListening = false
            mainHandler.removeCallbacks(restartVoiceRunnable)
            try { speechRecognizer?.cancel() } catch (_: Exception) { }
            mainHandler.postDelayed(restartVoiceRunnable, 260L)
        } else {
            stopVoiceListeningLoop()
        }
    }
    private val disarmVoiceRunnable = Runnable {
        if (voiceArmedUntil > 0L && System.currentTimeMillis() >= voiceArmedUntil) {
            finishVoiceCaptureOnTimeoutOrError("timeout")
        }
    }
    @Volatile var defaultMobileUa: String = ""
    private val releaseWakeLockRunnable = Runnable {
        try {
            if (!lastPlayingState && wakeLock?.isHeld == true) {
                wakeLock?.release()
            }
        } catch (_: Exception) { }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        instance = this
        val prefs = getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
        shakeSkipEnabled = prefs.getBoolean("hw_shake_skip", false)
        voiceCmdEnabled = prefs.getBoolean("hw_voice_cmd", false)
        voiceWakeWord = prefs.getString("hw_voice_wake", "music")?.lowercase()?.trim().orEmpty().ifEmpty { "music" }
        preferredRefreshHz = prefs.getFloat("ui_preferred_hz", 0f)
        registerDisplayRefreshListener()
        syncDisplayRefreshRate(false)
        captureIntentAction(intent)

        findViewById<View>(android.R.id.content)?.let { contentView ->
            ViewCompat.setOnApplyWindowInsetsListener(contentView) { v, insets ->
                val bars = insets.getInsets(
                    WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
                )
                val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
                val imeVisible = insets.isVisible(WindowInsetsCompat.Type.ime()) && ime.bottom > bars.bottom
                v.setBackgroundColor(currentSystemBarColor)
                // Keep background UI stationary (adjustNothing); report IME height to JS so input modals float centered above keyboard.
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
                val imeCssDp = if (imeVisible) {
                    ((ime.bottom - bars.bottom) / resources.displayMetrics.density).toInt().coerceAtLeast(0)
                } else {
                    0
                }
                mainHandler.post {
                    try {
                        webViewRef?.evaluateJavascript(
                            "window.__mpOnImeChange && window.__mpOnImeChange($imeCssDp)",
                            null
                        )
                    } catch (_: Exception) { }
                }
                WindowInsetsCompat.CONSUMED
            }
        }
        applySystemBarsTheme(isLight = false)
        if (prefs.getString("brand_name", "") != "lucent" || prefs.getString("brand_logo", "") != "lucent") {
            applyLauncherAlias("lucent", "lucent")
        } else {
            applySavedTaskBranding()
        }
        createNotificationChannel()
        initMediaSession()
        registerNoisyAudioReceiver()
        requestNotificationPermissionIfNeeded()

        // Guard against black screen if Wry's ProcessLifecycleObserver did not attach a WebView after task restart,
        // or if cold-start HTML load stalls before UI mounts.
        mainHandler.postDelayed({
            if (isFinishing || isDestroyed) return@postDelayed
            if (webViewRef == null && hadDestroyInProcess) {
                try {
                    val launch = packageManager.getLaunchIntentForPackage(packageName)
                    if (launch != null) {
                        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
                        startActivity(launch)
                        finish()
                        Runtime.getRuntime().exit(0)
                    }
                } catch (_: Exception) { }
            }
        }, 1100L)

        mainHandler.postDelayed({
            if (isFinishing || isDestroyed) return@postDelayed
            val wv = webViewRef
            if (wv != null && !uiBooted) {
                try {
                    val url = wv.url
                    if (url.isNullOrBlank() || url == "about:blank") {
                        wv.loadUrl(lastStableUrl)
                    }
                } catch (_: Exception) { }
            }
        }, 4200L)

        try {
            val powerManager = getSystemService(Context.POWER_SERVICE) as PowerManager
            wakeLock = powerManager.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "SpotifyBrowser::PlaybackWakeLock")
        } catch (_: Exception) { }

        val backCallback = object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val webView = webViewRef
                if (webView != null) {
                    webView.evaluateJavascript("window.__bcHandleBackPress ? window.__bcHandleBackPress() : false") { result ->
                        if (result != "true") {
                            if (webView.canGoBack() && (webView.url?.contains("accounts.spotify.com") == true)) {
                                webView.goBack()
                            } else {
                                moveTaskToBack(true)
                            }
                        }
                    }
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                    isEnabled = true
                }
            }
        }
        onBackPressedDispatcher.addCallback(this, backCallback)
    }

    private fun applySystemBarsTheme(isLight: Boolean) {
        val barColor = if (isLight) Color.WHITE else Color.BLACK
        currentSystemBarColor = barColor
        @Suppress("DEPRECATION")
        window.statusBarColor = barColor
        @Suppress("DEPRECATION")
        window.navigationBarColor = barColor
        WindowCompat.setDecorFitsSystemWindows(window, true)
        WindowInsetsControllerCompat(window, window.decorView).apply {
            isAppearanceLightStatusBars = isLight
            isAppearanceLightNavigationBars = isLight
        }
        findViewById<View>(android.R.id.content)?.let { contentView ->
            contentView.setBackgroundColor(barColor)
            ViewCompat.requestApplyInsets(contentView)
        }
    }

    private fun requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) ==
                PackageManager.PERMISSION_GRANTED
            if (!granted) {
                try {
                    ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 101)
                } catch (_: Exception) { }
            }
        }
    }

    private fun createAppLaunchPendingIntent(): PendingIntent {
        val openIntent = (packageManager.getLaunchIntentForPackage(packageName) ?: Intent(this, MainActivity::class.java)).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        return PendingIntent.getActivity(
            this,
            0,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    private fun initMediaSession() {
        mediaSession = MediaSessionCompat(this, "SpotifyMusicPlayer").apply {
            setSessionActivity(createAppLaunchPendingIntent())
            setCallback(object : MediaSessionCompat.Callback() {
                override fun onPlay() {
                    dispatchJsAction("play")
                }

                override fun onPause() {
                    dispatchJsAction("pause")
                }

                override fun onSkipToNext() {
                    handleMediaAction(MediaNotificationReceiver.ACTION_NEXT)
                }

                override fun onSkipToPrevious() {
                    handleMediaAction(MediaNotificationReceiver.ACTION_PREV)
                }

                    override fun onSeekTo(pos: Long) {
                        dispatchJsAction("seek:$pos")
                    }

                    override fun onCustomAction(action: String?, extras: Bundle?) {
                        if (action == "TOGGLE_LIKE") {
                            handleMediaAction(MediaNotificationReceiver.ACTION_TOGGLE_LIKE)
                        }
                    }
                })
                isActive = true
            }
        }

    private fun registerNoisyAudioReceiver() {
        if (noisyReceiverRegistered) return
        try {
            val filter = IntentFilter().apply {
                addAction(AudioManager.ACTION_AUDIO_BECOMING_NOISY)
                addAction(BluetoothA2dp.ACTION_CONNECTION_STATE_CHANGED)
                addAction(AudioManager.ACTION_HEADSET_PLUG)
            }
            ContextCompat.registerReceiver(this, noisyAudioReceiver, filter, ContextCompat.RECEIVER_EXPORTED)
            noisyReceiverRegistered = true
        } catch (_: Exception) { }
    }

    override fun onWebViewCreate(webView: WebView) {
        webViewRef = webView
        val cookies = CookieManager.getInstance()
        cookies.setAcceptCookie(true)
        cookies.setAcceptThirdPartyCookies(webView, true)
        try {
            val closedDate = "2026-12-01T00:00:00.000Z"
            val consentVal = "isGpcEnabled=0&datestamp=Tue+Dec+01+2026+00:00:00+GMT+0000&version=202405.1.0&browserGpcFlag=0&isIABGlobal=false&hosts=&consentId=lucent-preseed&interactionCount=1&isAnonUser=1&landingPath=NotLandingPage&groups=s00%3A1%2Cf00%3A1%2Cm00%3A1%2Ct00%3A1%2Ci00%3A1"
            for (domain in listOf("https://open.spotify.com", "https://accounts.spotify.com")) {
                if ((cookies.getCookie(domain) ?: "").contains("OptanonAlertBoxClosed").not()) {
                    cookies.setCookie(domain, "OptanonAlertBoxClosed=$closedDate; Domain=.spotify.com; Path=/; Secure; SameSite=Lax; Max-Age=31536000")
                    cookies.setCookie(domain, "OptanonConsent=$consentVal; Domain=.spotify.com; Path=/; Secure; SameSite=Lax; Max-Age=31536000")
                }
            }
            cookies.flush()
        } catch (_: Exception) { }
        webView.setBackgroundColor(Color.BLACK)
        webView.overScrollMode = WebView.OVER_SCROLL_NEVER
        webView.isVerticalScrollBarEnabled = false
        webView.isHorizontalScrollBarEnabled = false
        webView.scrollBarStyle = View.SCROLLBARS_INSIDE_OVERLAY
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            runCatching { webView.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false) }
        }
        webView.settings.mediaPlaybackRequiresUserGesture = false
        webView.settings.domStorageEnabled = true
        webView.settings.cacheMode = WebSettings.LOAD_DEFAULT
        @Suppress("DEPRECATION")
        webView.settings.databaseEnabled = true
        webView.settings.useWideViewPort = true
        webView.settings.loadWithOverviewMode = false
        webView.settings.textZoom = 100
        defaultMobileUa = try {
            WebSettings.getDefaultUserAgent(this)
        } catch (_: Exception) {
            webView.settings.userAgentString
        } ?: ""
        val initUrl = webView.url ?: lastStableUrl
        applyUserAgentForMode(webView.settings, isAuthHostUrl(initUrl))
        webView.requestFocus()
        if ((applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true)
        }
        try {
            val prefs = getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
            if (!prefs.getBoolean("desktop_ua_engine_v3", false)) {
                webView.clearCache(true)
                prefs.edit()
                    .remove("use_desktop_ua")
                    .remove("mobile_ua_v2")
                    .remove("mobile_ua_v3")
                    .remove("desktop_ua_engine_v2")
                    .putBoolean("desktop_ua_engine_v3", true)
                    .apply()
            }
        } catch (_: Exception) { }

        ensureSpotifyWebViewClient(webView)
        // Re-wrap after wry finishes its synchronous setWebViewClient(RustWebViewClient) call.
        webView.post {
            ensureSpotifyWebViewClient(webView)
            applyWindowRefreshRatePreference()
        }

        webView.addJavascriptInterface(MediaBridge(this), "AndroidMedia")
    }

    private fun ensureSpotifyWebViewClient(webView: WebView) {
        try {
            val innerClient = WebViewCompat.getWebViewClient(webView)
            if (innerClient !is SpotifyWebViewClient) {
                webView.webViewClient = SpotifyWebViewClient(innerClient, this)
            }
        } catch (_: Exception) { }
    }

    private fun applySavedTaskBranding() {
        try {
            val prefs = getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
            if (prefs.getString("brand_name", "") != "lucent" || prefs.getString("brand_logo", "") != "lucent") {
                prefs.edit().putString("brand_name", "lucent").putString("brand_logo", "lucent").apply()
            }
            val displayLabel = "Lucent"
            val bmp = BitmapFactory.decodeResource(resources, R.drawable.brand_preview_lucent)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                setTaskDescription(ActivityManager.TaskDescription.Builder().setLabel(displayLabel).build())
            } else {
                @Suppress("DEPRECATION")
                setTaskDescription(ActivityManager.TaskDescription(displayLabel, bmp))
            }
            title = displayLabel
        } catch (_: Exception) { }
    }

    private fun encodeDrawableDataUri(resId: Int): String {
        return try {
            val bmp = BitmapFactory.decodeResource(resources, resId) ?: return ""
            val baos = ByteArrayOutputStream()
            bmp.compress(Bitmap.CompressFormat.PNG, 95, baos)
            "data:image/png;base64," + Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)
        } catch (_: Exception) {
            ""
        }
    }

    fun applyLauncherAlias(appNameRaw: String, logoRaw: String) {
        val cleanName = "lucent"
        val cleanLogo = "lucent"
        getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit()
            .putString("brand_name", cleanName)
            .putString("brand_logo", cleanLogo)
            .apply()

        val activeSuffix = "AliasLucentLucent"
        val allAliases = listOf(
            "AliasSpotifySpotify",
            "AliasSpotifyLucent",
            "AliasLucentSpotify",
            "AliasLucentLucent"
        )
        val pm = packageManager
        for (alias in allAliases) {
            val state = if (alias == activeSuffix) {
                PackageManager.COMPONENT_ENABLED_STATE_ENABLED
            } else {
                PackageManager.COMPONENT_ENABLED_STATE_DISABLED
            }
            try {
                pm.setComponentEnabledSetting(
                    ComponentName(packageName, "$packageName.$alias"),
                    state,
                    PackageManager.DONT_KILL_APP
                )
            } catch (_: Exception) { }
        }
        applySavedTaskBranding()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        captureIntentAction(intent)
        dispatchPendingDeepLink()
    }

    fun isCurrentlyPlaying(): Boolean = lastPlayingState

    fun syncForegroundStoppedFromService() {
        foregroundStarted = false
    }

    override fun onResume() {
        super.onResume()
        voiceResumed = true
        syncDisplayRefreshRate(true)
        updateShakeSensorRegistration()
        if (voiceCmdEnabled || voiceDiagMode) {
            startVoiceListeningLoop()
        }
        try {
            webViewRef?.let { wv ->
                ensureSpotifyWebViewClient(wv)
                wv.onResume()
                wv.resumeTimers()
            }
        } catch (_: Exception) { }
    }

    override fun onPause() {
        voiceResumed = false
        unregisterShakeSensor()
        stopVoiceListeningLoop()
        if (lastPlayingState || MediaPlaybackService.isForegroundRunning) {
            ensurePlaybackForegroundService(lastPlayingState)
        }
        super.onPause()
        // Keep WebView timers and audio active while switching apps when playback is active.
        if (shouldKeepWebViewAlive()) {
            try {
                webViewRef?.onResume()
                webViewRef?.resumeTimers()
            } catch (_: Exception) { }
        }
    }

    override fun onStop() {
        super.onStop()
        if (shouldKeepWebViewAlive()) {
            try {
                webViewRef?.onResume()
                webViewRef?.resumeTimers()
            } catch (_: Exception) { }
        }
    }

    override fun onDestroy() {
        voiceResumed = false
        stopVoiceListeningLoop()
        releaseNativeAudioFx()
        mainHandler.removeCallbacksAndMessages(null)
        unregisterShakeSensor()
        unregisterDisplayRefreshListener()
        if (noisyReceiverRegistered) {
            try { unregisterReceiver(noisyAudioReceiver) } catch (_: Exception) { }
            noisyReceiverRegistered = false
        }
        hadDestroyInProcess = !isChangingConfigurations
        if (instance === this) {
            instance = null
        }
        webViewRef = null
        try {
            mediaSession?.isActive = false
            mediaSession?.release()
        } catch (_: Exception) { }
        try {
            stopService(Intent(this, MediaPlaybackService::class.java))
        } catch (_: Exception) { }
        foregroundStarted = false
        try {
            if (wakeLock?.isHeld == true) {
                wakeLock?.release()
            }
        } catch (_: Exception) { }
        try {
            NotificationManagerCompat.from(this).cancel(NOTIFICATION_ID)
        } catch (_: Exception) { }
        ioExecutor.shutdownNow()
        super.onDestroy()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Spotify Playback",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Shows currently playing track and lock screen controls"
                setShowBadge(false)
                setSound(null, null)
                enableVibration(false)
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(channel)
        }
    }

    private fun isAuthHostUrl(url: String?): Boolean {
        val u = url ?: return false
        return try {
            val host = Uri.parse(u).host?.lowercase() ?: return false
            host == "accounts.spotify.com" || host == "challenge.spotify.com" || host.endsWith(".accounts.spotify.com")
        } catch (_: Exception) {
            false
        }
    }

    private fun applyUserAgentForMode(settings: android.webkit.WebSettings, useMobile: Boolean) {
        if (androidx.webkit.WebViewFeature.isFeatureSupported(androidx.webkit.WebViewFeature.REQUESTED_WITH_HEADER_ALLOW_LIST)) {
            try {
                androidx.webkit.WebSettingsCompat.setRequestedWithHeaderOriginAllowList(settings, emptySet())
            } catch (_: Exception) { }
        }
        if (defaultMobileUaMetadata == null &&
            androidx.webkit.WebViewFeature.isFeatureSupported(androidx.webkit.WebViewFeature.USER_AGENT_METADATA)
        ) {
            try {
                defaultMobileUaMetadata = androidx.webkit.WebSettingsCompat.getUserAgentMetadata(settings)
            } catch (_: Exception) { }
        }
        if (useMobile) {
            if (defaultMobileUa.isNotBlank()) {
                settings.userAgentString = defaultMobileUa
            }
            if (androidx.webkit.WebViewFeature.isFeatureSupported(androidx.webkit.WebViewFeature.USER_AGENT_METADATA)) {
                try {
                    defaultMobileUaMetadata?.let {
                        androidx.webkit.WebSettingsCompat.setUserAgentMetadata(settings, it)
                    }
                } catch (_: Exception) { }
            }
        } else {
            settings.userAgentString = DESKTOP_WEB_USER_AGENT
            if (androidx.webkit.WebViewFeature.isFeatureSupported(androidx.webkit.WebViewFeature.USER_AGENT_METADATA)) {
                try {
                    androidx.webkit.WebSettingsCompat.setUserAgentMetadata(settings, desktopUaMetadata)
                } catch (_: Exception) { }
            }
        }
    }

    fun syncUaForUrl(view: WebView, url: String?): Boolean {
        val u = url ?: return false
        if (!u.startsWith("http")) return false
        return try {
            val host = Uri.parse(u).host?.lowercase() ?: return false
            val isAuth = host == "accounts.spotify.com" || host == "challenge.spotify.com" || host.endsWith(".accounts.spotify.com")
            val targetUa = when {
                isAuth -> defaultMobileUa
                host == "open.spotify.com" -> DESKTOP_WEB_USER_AGENT
                else -> return false
            }
            val changed = targetUa.isNotBlank() && view.settings.userAgentString != targetUa
            applyUserAgentForMode(view.settings, isAuth)
            changed
        } catch (_: Exception) {
            false
        }
    }

    fun updateNotificationState(
        title: String,
        artist: String,
        isPlaying: Boolean,
        durationMs: Long,
        positionMs: Long,
        artUrl: String,
        isLiked: Boolean = lastIsLiked
    ) {
        mainHandler.post {
            if (isFinishing || isDestroyed) return@post
            val fallbackBrandTitle = if (getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).getString("brand_name", "lucent") == "spotify") "Spotify" else "Lucent"
            val prevPlayingState = lastPlayingState
            lastTrackTitle = if (title.isBlank()) fallbackBrandTitle else title
            lastArtist = if (artist.isBlank()) "Music Player" else artist
            lastPlayingState = isPlaying
            lastDurationMs = if (durationMs > 0L) durationMs else 0L
            lastPositionMs = if (positionMs >= 0L) positionMs else 0L
            lastIsLiked = isLiked

            // Recover automatically if idle listening stopped transiently; never lock out on-device SODA across pauses/track changes.
            val nowPlayCheck = System.currentTimeMillis()
            if (prevPlayingState && !isPlaying && voiceCmdEnabled && !voiceOneShotCapture && !voiceDiagMode &&
                !voiceUsingOnDevice && (nowPlayCheck - voiceIdleStartTs in 1L..2400L)
            ) {
                voiceIdleFocusStolenBlocked = true
                mainHandler.post {
                    stopVoiceListeningLoop()
                    dispatchJsAction("play")
                }
            } else if (!isPlaying && currentSpatialMode == "8d" && orbit8dRunning) {
                pauseNative8dOrbit(resetBalance = false)
            } else if (isPlaying && currentSpatialMode == "8d" && !orbit8dRunning) {
                startNative8dOrbit()
            }
            if (voiceCmdEnabled && voiceResumed && !voiceListening && !voiceDiagMode &&
                !voiceOneShotCapture && voiceUsingOnDevice && voiceConsecutiveErrors < 4 &&
                !voiceIdleFocusStolenBlocked
            ) {
                mainHandler.removeCallbacks(restartVoiceRunnable)
                mainHandler.postDelayed(restartVoiceRunnable, 650L)
            }

            if (isPlaying) {
                lastPlayingTrueTs = System.currentTimeMillis()
                mainHandler.removeCallbacks(releaseWakeLockRunnable)
                try {
                    if (wakeLock?.isHeld != true) {
                        wakeLock?.acquire(3 * 60 * 60 * 1000L)
                    }
                } catch (_: Exception) { }
            } else {
                // Keep wakeLock briefly so track transitions / buffering in background don't stall playback.
                mainHandler.removeCallbacks(releaseWakeLockRunnable)
                mainHandler.postDelayed(releaseWakeLockRunnable, 15_000L)
            }

            val cleanArtUrl = artUrl.trim()
            if (cleanArtUrl.isNotEmpty() && !cleanArtUrl.startsWith("data:")) {
                val cached = artCache.get(cleanArtUrl)
                if (cached != null) {
                    applyMediaSessionAndNotify(cached)
                } else {
                    lastArtUrl = cleanArtUrl
                    applyMediaSessionAndNotify(null)
                    ioExecutor.execute {
                        val bmp = fetchBitmap(cleanArtUrl)
                        if (bmp != null) {
                            artCache.put(cleanArtUrl, bmp)
                            if (lastArtUrl == cleanArtUrl && !isFinishing && !isDestroyed) {
                                runOnUiThread { applyMediaSessionAndNotify(bmp) }
                            }
                        }
                    }
                }
            } else {
                lastArtUrl = ""
                applyMediaSessionAndNotify(null)
            }
        }
    }

    private fun applyMediaSessionAndNotify(art: Bitmap?) {
        val actions = PlaybackStateCompat.ACTION_PLAY or
            PlaybackStateCompat.ACTION_PAUSE or
            PlaybackStateCompat.ACTION_PLAY_PAUSE or
            PlaybackStateCompat.ACTION_SKIP_TO_NEXT or
            PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS or
            PlaybackStateCompat.ACTION_SEEK_TO

        val stateCode = if (lastPlayingState) {
            PlaybackStateCompat.STATE_PLAYING
        } else {
            PlaybackStateCompat.STATE_PAUSED
        }

        val likeIcon = if (lastIsLiked) R.drawable.ic_heart_filled else R.drawable.ic_heart_outline
        val likeLabel = if (lastIsLiked) "Remove Favorite" else "Add Favorite"

        val openPending = createAppLaunchPendingIntent()
        if (lastPlayingState) {
            mediaSession?.isActive = true
        }
        mediaSession?.setSessionActivity(openPending)
        mediaSession?.setPlaybackState(
            PlaybackStateCompat.Builder()
                .setActions(actions)
                .setState(stateCode, lastPositionMs, if (lastPlayingState) 1.0f else 0.0f)
                .addCustomAction("TOGGLE_LIKE", likeLabel, likeIcon)
                .build()
        )

        val metaBuilder = MediaMetadataCompat.Builder()
            .putString(MediaMetadataCompat.METADATA_KEY_TITLE, lastTrackTitle)
            .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, lastArtist)
        if (lastDurationMs > 0L) {
            metaBuilder.putLong(MediaMetadataCompat.METADATA_KEY_DURATION, lastDurationMs)
        }
        if (art != null) {
            metaBuilder.putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, art)
        }
        mediaSession?.setMetadata(metaBuilder.build())

        fun createActionPending(action: String, requestCode: Int): PendingIntent {
            val intent = Intent(this, MediaNotificationReceiver::class.java).apply {
                this.action = action
            }
            return PendingIntent.getBroadcast(
                this,
                requestCode,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }

        val prevPending = createActionPending(MediaNotificationReceiver.ACTION_PREV, 1)
        val playPausePending = createActionPending(MediaNotificationReceiver.ACTION_PLAY_PAUSE, 2)
        val nextPending = createActionPending(MediaNotificationReceiver.ACTION_NEXT, 3)
        val likePending = createActionPending(MediaNotificationReceiver.ACTION_TOGGLE_LIKE, 4)

        val playPauseIcon = if (lastPlayingState) android.R.drawable.ic_media_pause else android.R.drawable.ic_media_play
        val playPauseText = if (lastPlayingState) "Pause" else "Play"

        val brandLogo = getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).getString("brand_logo", "lucent") ?: "lucent"
        val smallIconRes = if (brandLogo == "spotify") R.mipmap.ic_launcher_spotify else R.mipmap.ic_launcher_lucent
        val builder = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(smallIconRes)
            .setContentTitle(lastTrackTitle)
            .setContentText(lastArtist)
            .setContentIntent(openPending)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setOngoing(lastPlayingState)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .addAction(android.R.drawable.ic_media_previous, "Previous", prevPending)
            .addAction(playPauseIcon, playPauseText, playPausePending)
            .addAction(android.R.drawable.ic_media_next, "Next", nextPending)
            .addAction(likeIcon, if (lastIsLiked) "Unlike" else "Like", likePending)
            .setStyle(
                androidx.media.app.NotificationCompat.MediaStyle()
                    .setMediaSession(mediaSession?.sessionToken)
                    .setShowActionsInCompactView(0, 1, 2)
            )

        if (art != null) {
            builder.setLargeIcon(art)
        }

        val notification = builder.build()
        currentNotification = notification

        try {
            getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit()
                .putString("widget_title", lastTrackTitle)
                .putString("widget_artist", lastArtist)
                .putBoolean("widget_playing", lastPlayingState)
                .apply()
            PlayerWidgetProvider.cachedArt = art
            PlayerWidgetProvider.refreshAll(this)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                TileService.requestListeningState(this, ComponentName(this, PlayerQuickTileService::class.java))
            }
        } catch (_: Exception) { }

        ensurePlaybackForegroundService(lastPlayingState)
        try {
            NotificationManagerCompat.from(this).notify(NOTIFICATION_ID, notification)
        } catch (_: SecurityException) {
            // POST_NOTIFICATIONS denied on Android 13+.
        } catch (_: Exception) { }
    }

    private fun ensurePlaybackForegroundService(playing: Boolean) {
        try {
            if (playing) {
                pauseGraceSent = false
                if (!MediaPlaybackService.isForegroundRunning || !MediaPlaybackService.isServiceAlive) {
                    foregroundStarted = true
                    val serviceIntent = Intent(this, MediaPlaybackService::class.java).apply {
                        action = MediaPlaybackService.ACTION_UPDATE
                    }
                    ContextCompat.startForegroundService(this, serviceIntent)
                }
            } else if (MediaPlaybackService.isForegroundRunning && !pauseGraceSent) {
                pauseGraceSent = true
                val serviceIntent = Intent(this, MediaPlaybackService::class.java).apply {
                    action = MediaPlaybackService.ACTION_PAUSE_GRACE
                }
                ContextCompat.startForegroundService(this, serviceIntent)
            }
        } catch (_: SecurityException) {
        } catch (_: Exception) { }
    }

    fun handleMediaAction(action: String) {
        val jsAction = when (action) {
            MediaNotificationReceiver.ACTION_PLAY_PAUSE -> "playPause"
            MediaNotificationReceiver.ACTION_NEXT -> "next"
            MediaNotificationReceiver.ACTION_PREV -> "prev"
            MediaNotificationReceiver.ACTION_TOGGLE_LIKE -> "toggleLike"
            else -> return
        }
        dispatchJsAction(jsAction)
    }

    private fun dispatchJsAction(jsAction: String) {
        val quoted = JSONObject.quote(jsAction)
        runOnUiThread {
            webViewRef?.evaluateJavascript(
                "(window.__mpMediaAction || window.__bcMediaAction) && (window.__mpMediaAction || window.__bcMediaAction)($quoted)",
                null
            )
        }
    }

    private fun fetchBitmap(url: String): Bitmap? {
        return try {
            val conn = (URL(url).openConnection() as HttpURLConnection).apply {
                connectTimeout = 4000
                readTimeout = 4000
                setRequestProperty("User-Agent", USER_AGENT)
            }
            conn.inputStream.use { BitmapFactory.decodeStream(it) }
        } catch (_: Exception) {
            null
        }
    }

    private fun computeVibrantHue(bitmap: Bitmap): Int {
        val scaled = Bitmap.createScaledBitmap(bitmap, 24, 24, true)
        var weightedCos = 0.0
        var weightedSin = 0.0
        var totalWeight = 0.0
        val hsv = FloatArray(3)
        for (y in 0 until scaled.height) {
            for (x in 0 until scaled.width) {
                val px = scaled.getPixel(x, y)
                if (Color.alpha(px) < 128) continue
                Color.colorToHSV(px, hsv)
                val sat = hsv[1].toDouble()
                val valB = hsv[2].toDouble()
                // Favor vibrant mid-tones over near-black or near-white pixels.
                if (valB < 0.12 || valB > 0.96) continue
                val w = (sat * sat) + 0.04
                val rad = Math.toRadians(hsv[0].toDouble())
                weightedCos += kotlin.math.cos(rad) * w
                weightedSin += kotlin.math.sin(rad) * w
                totalWeight += w
            }
        }
        if (scaled !== bitmap) scaled.recycle()
        if (totalWeight <= 0.001) return 12
        var deg = Math.toDegrees(kotlin.math.atan2(weightedSin, weightedCos))
        if (deg < 0) deg += 360.0
        return deg.roundToInt() % 360
    }

    class MediaBridge(private val activity: MainActivity) {
        @JavascriptInterface
        fun updateTrack(title: String, artist: String, isPlaying: Boolean) {
            activity.runOnUiThread {
                activity.updateNotificationState(title, artist, isPlaying, 0L, 0L, "")
            }
        }

        @JavascriptInterface
        fun updateTrackWithArt(
            title: String,
            artist: String,
            isPlaying: Boolean,
            durationMs: Long,
            positionMs: Long,
            artUrl: String
        ) {
            activity.runOnUiThread {
                activity.updateNotificationState(title, artist, isPlaying, durationMs, positionMs, artUrl)
            }
        }

        @JavascriptInterface
        fun updateTrackRich(
            title: String,
            artist: String,
            isPlaying: Boolean,
            durationMs: Long,
            positionMs: Long,
            artUrl: String,
            isLiked: Boolean
        ) {
            activity.runOnUiThread {
                activity.updateNotificationState(title, artist, isPlaying, durationMs, positionMs, artUrl, isLiked)
            }
        }

        @JavascriptInterface
        fun updateLikedState(isLiked: Boolean) {
            activity.runOnUiThread {
                if (activity.lastIsLiked != isLiked) {
                    activity.lastIsLiked = isLiked
                    val cached = if (activity.lastArtUrl.isNotEmpty()) activity.artCache.get(activity.lastArtUrl) else null
                    activity.applyMediaSessionAndNotify(cached)
                }
            }
        }

        @JavascriptInterface
        fun setThemeLight(isLight: Boolean) {
            activity.runOnUiThread {
                activity.applySystemBarsTheme(isLight)
            }
        }

        @JavascriptInterface
        fun haptic(type: String) {
            activity.runOnUiThread {
                try {
                    val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                        val vm = activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                        vm?.defaultVibrator
                    } else {
                        @Suppress("DEPRECATION")
                        activity.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
                    }
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        val effect = when (type) {
                            "heavy" -> VibrationEffect.createOneShot(45, VibrationEffect.DEFAULT_AMPLITUDE)
                            "medium" -> VibrationEffect.createOneShot(24, VibrationEffect.DEFAULT_AMPLITUDE)
                            else -> VibrationEffect.createOneShot(12, 96)
                        }
                        vibrator?.vibrate(effect)
                    } else {
                        @Suppress("DEPRECATION")
                        vibrator?.vibrate(12L)
                    }
                } catch (_: Exception) { }
            }
        }

        @JavascriptInterface
        fun shareSong(title: String, artist: String, url: String) {
            activity.runOnUiThread {
                try {
                    val body = if (url.isNotBlank()) "$title – $artist\n$url" else "$title – $artist"
                    val intent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_SUBJECT, "$title – $artist")
                        putExtra(Intent.EXTRA_TEXT, body)
                    }
                    activity.startActivity(Intent.createChooser(intent, "Share song"))
                } catch (_: Exception) { }
            }
        }

        private fun vaultPrefs() =
            activity.getSharedPreferences("mp_accounts_vault", Context.MODE_PRIVATE)

        private fun parseCookiePairs(cookieHeader: String): LinkedHashMap<String, String> {
            val map = LinkedHashMap<String, String>()
            if (cookieHeader.isBlank()) return map
            for (part in cookieHeader.split(";")) {
                val trimmed = part.trim()
                val idx = trimmed.indexOf('=')
                if (idx <= 0) continue
                val name = trimmed.substring(0, idx).trim()
                val value = trimmed.substring(idx + 1).trim()
                if (name.isNotBlank()) map[name] = value
            }
            return map
        }

        private fun extractCookieVal(cookieHeader: String, key: String): String {
            return parseCookiePairs(cookieHeader)[key] ?: ""
        }

        private fun readVaultArray(): JSONArray {
            val raw = vaultPrefs().getString("accounts", "[]") ?: "[]"
            return try { JSONArray(raw) } catch (_: Exception) { JSONArray() }
        }

        private fun writeVaultArray(arr: JSONArray, activeUser: String?) {
            val ed = vaultPrefs().edit().putString("accounts", arr.toString())
            if (activeUser != null) ed.putString("active_username", activeUser)
            ed.apply()
        }

        private fun refreshActiveAccountCookiesInVault() {
            try {
                val activeUser = vaultPrefs().getString("active_username", "") ?: ""
                if (activeUser.isBlank()) return
                val cm = CookieManager.getInstance()
                val openCookies = cm.getCookie("https://open.spotify.com") ?: ""
                val spDc = extractCookieVal(openCookies, "sp_dc")
                if (spDc.isBlank()) return
                val accountsCookies = cm.getCookie("https://accounts.spotify.com") ?: ""
                val arr = readVaultArray()
                var updated = false
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    if (obj.optString("username", "") == activeUser) {
                        obj.put("openCookies", openCookies)
                        obj.put("accountsCookies", accountsCookies)
                        obj.put("spDc", spDc)
                        obj.put("savedAt", System.currentTimeMillis())
                        updated = true
                        break
                    }
                }
                if (updated) writeVaultArray(arr, null)
            } catch (_: Exception) { }
        }

        private fun applyVaultCookies(openCookies: String, accountsCookies: String) {
            val cm = CookieManager.getInstance()
            val openMap = parseCookiePairs(openCookies)
            for ((name, value) in openMap) {
                val isHttpOnly = name == "sp_dc" || name == "sp_landing"
                val line = buildString {
                    append(name).append("=").append(value)
                    if (!name.startsWith("__Host-")) {
                        append("; Domain=.spotify.com")
                    }
                    append("; Path=/; Secure; SameSite=None; Max-Age=31536000")
                    if (isHttpOnly) append("; HttpOnly")
                }
                cm.setCookie("https://open.spotify.com", line)
            }
            val accMap = parseCookiePairs(accountsCookies)
            for ((name, value) in accMap) {
                if (openMap.containsKey(name)) continue
                if (name == "sp_dc" || name == "sp_key" || name == "sp_t" || name == "sp_landing" || name == "sp_new" || name == "sp_gaid") continue
                val line = buildString {
                    append(name).append("=").append(value)
                    if (!name.startsWith("__Host-")) {
                        append("; Domain=.accounts.spotify.com")
                    }
                    append("; Path=/; Secure; SameSite=Lax; Max-Age=31536000")
                    if (name == "__Host-device_id") append("; HttpOnly")
                }
                cm.setCookie("https://accounts.spotify.com", line)
            }
            cm.flush()
        }

        @JavascriptInterface
        fun saveAccountProfile(metaJson: String) {
            try {
                val meta = JSONObject(metaJson)
                val username = meta.optString("username", "").trim()
                if (username.isBlank() || username.equals("anonymous", ignoreCase = true) || username.equals("null", ignoreCase = true)) {
                    return
                }
                val displayName = meta.optString("displayName", "").trim().ifBlank { username }
                val pfpUrl = meta.optString("pfpUrl", "").trim()
                val cm = CookieManager.getInstance()
                val openCookies = cm.getCookie("https://open.spotify.com") ?: ""
                val spDc = extractCookieVal(openCookies, "sp_dc")
                if (spDc.isBlank()) return
                val accountsCookies = cm.getCookie("https://accounts.spotify.com") ?: ""

                val arr = readVaultArray()
                val nextArr = JSONArray()
                var inserted = false
                for (i in 0 until arr.length()) {
                    val existing = arr.optJSONObject(i) ?: continue
                    val exUser = existing.optString("username", "")
                    val exDc = existing.optString("spDc", "")
                    if (exUser == username || (exDc.isNotBlank() && exDc == spDc)) {
                        existing.put("username", username)
                        existing.put("displayName", displayName)
                        if (pfpUrl.isNotBlank()) existing.put("pfpUrl", pfpUrl)
                        existing.put("openCookies", openCookies)
                        existing.put("accountsCookies", accountsCookies)
                        existing.put("spDc", spDc)
                        existing.put("savedAt", System.currentTimeMillis())
                        nextArr.put(existing)
                        inserted = true
                    } else {
                        nextArr.put(existing)
                    }
                }
                if (!inserted) {
                    nextArr.put(JSONObject().apply {
                        put("username", username)
                        put("displayName", displayName)
                        put("pfpUrl", pfpUrl)
                        put("openCookies", openCookies)
                        put("accountsCookies", accountsCookies)
                        put("spDc", spDc)
                        put("savedAt", System.currentTimeMillis())
                    })
                }
                writeVaultArray(nextArr, username)
            } catch (_: Exception) { }
        }

        @JavascriptInterface
        fun getSavedAccountsJson(): String {
            return try {
                val prefs = vaultPrefs()
                val activeUser = prefs.getString("active_username", "") ?: ""
                val arr = readVaultArray()
                val safeArr = JSONArray()
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val u = obj.optString("username", "")
                    if (u.isBlank() || obj.optString("spDc", "").isBlank()) continue
                    safeArr.put(JSONObject().apply {
                        put("username", u)
                        put("displayName", obj.optString("displayName", u))
                        put("pfpUrl", obj.optString("pfpUrl", ""))
                        put("savedAt", obj.optLong("savedAt", 0L))
                        put("active", u == activeUser)
                    })
                }
                safeArr.toString()
            } catch (_: Exception) {
                "[]"
            }
        }

        @JavascriptInterface
        fun switchAccount(username: String): Boolean {
            val targetUser = username.trim()
            if (targetUser.isBlank()) return false
            refreshActiveAccountCookiesInVault()
            val arr = readVaultArray()
            var targetObj: JSONObject? = null
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                if (obj.optString("username", "") == targetUser) {
                    targetObj = obj
                    break
                }
            }
            val openCookies = targetObj?.optString("openCookies", "") ?: ""
            val accountsCookies = targetObj?.optString("accountsCookies", "") ?: ""
            if (targetObj == null || extractCookieVal(openCookies, "sp_dc").isBlank()) {
                return false
            }
            vaultPrefs().edit().putString("active_username", targetUser).apply()
            activity.runOnUiThread {
                try {
                    activity.stopService(Intent(activity, MediaPlaybackService::class.java))
                } catch (_: Exception) { }
                try {
                    activity.mediaSession?.isActive = false
                    NotificationManagerCompat.from(activity).cancel(NOTIFICATION_ID)
                } catch (_: Exception) { }
                try {
                    val cookies = CookieManager.getInstance()
                    cookies.removeAllCookies {
                        try {
                            applyVaultCookies(openCookies, accountsCookies)
                        } catch (_: Exception) { }
                        activity.runOnUiThread {
                            try {
                                activity.uiBooted = false
                                activity.lastStableUrl = "https://open.spotify.com/"
                                activity.webViewRef?.let { wv ->
                                    activity.applyUserAgentForMode(wv.settings, useMobile = false)
                                    wv.clearCache(true)
                                    wv.clearHistory()
                                    wv.loadUrl("https://open.spotify.com/")
                                }
                            } catch (_: Exception) { }
                        }
                    }
                } catch (_: Exception) { }
            }
            return true
        }

        @JavascriptInterface
        fun addAnotherAccount() {
            refreshActiveAccountCookiesInVault()
            vaultPrefs().edit().putString("active_username", "").apply()
            activity.runOnUiThread {
                try {
                    activity.stopService(Intent(activity, MediaPlaybackService::class.java))
                } catch (_: Exception) { }
                try {
                    activity.mediaSession?.isActive = false
                    NotificationManagerCompat.from(activity).cancel(NOTIFICATION_ID)
                } catch (_: Exception) { }
                val finishLogin = Runnable {
                    try {
                        activity.uiBooted = false
                        activity.lastStableUrl = "https://open.spotify.com/"
                        activity.webViewRef?.let { wv ->
                            activity.applyUserAgentForMode(wv.settings, useMobile = true)
                            wv.clearCache(true)
                            wv.clearHistory()
                            wv.loadUrl("https://accounts.spotify.com/login?continue=https%3A%2F%2Fopen.spotify.com%2F")
                        }
                    } catch (_: Exception) { }
                }
                try {
                    val cookies = CookieManager.getInstance()
                    cookies.removeAllCookies {
                        try { cookies.flush() } catch (_: Exception) { }
                        activity.runOnUiThread(finishLogin)
                    }
                } catch (_: Exception) {
                    finishLogin.run()
                }
            }
        }

        @JavascriptInterface
        fun removeSavedAccount(username: String): Boolean {
            val target = username.trim()
            if (target.isBlank()) return false
            val arr = readVaultArray()
            val nextArr = JSONArray()
            var removed = false
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                if (obj.optString("username", "") == target) {
                    removed = true
                } else {
                    nextArr.put(obj)
                }
            }
            val active = vaultPrefs().getString("active_username", "") ?: ""
            writeVaultArray(nextArr, if (active == target) "" else null)
            return removed
        }

        @JavascriptInterface
        fun signOut() {
            val activeUser = vaultPrefs().getString("active_username", "") ?: ""
            if (activeUser.isNotBlank()) {
                removeSavedAccount(activeUser)
            }
            activity.runOnUiThread {
                try {
                    activity.stopService(Intent(activity, MediaPlaybackService::class.java))
                } catch (_: Exception) { }
                try {
                    activity.mediaSession?.isActive = false
                    NotificationManagerCompat.from(activity).cancel(NOTIFICATION_ID)
                } catch (_: Exception) { }
                try {
                    if (activity.wakeLock?.isHeld == true) {
                        activity.wakeLock?.release()
                    }
                } catch (_: Exception) { }
                val finishReload = Runnable {
                    try {
                        activity.uiBooted = false
                        activity.lastStableUrl = "https://open.spotify.com/"
                        activity.webViewRef?.let { wv ->
                            activity.applyUserAgentForMode(wv.settings, useMobile = true)
                            wv.clearCache(true)
                            wv.clearHistory()
                            wv.loadUrl("https://accounts.spotify.com/login?continue=https%3A%2F%2Fopen.spotify.com%2F")
                        }
                    } catch (_: Exception) { }
                }
                try {
                    val cookies = CookieManager.getInstance()
                    cookies.removeAllCookies {
                        try {
                            cookies.flush()
                        } catch (_: Exception) { }
                        activity.runOnUiThread(finishReload)
                    }
                } catch (_: Exception) {
                    finishReload.run()
                }
            }
        }

        @JavascriptInterface
        fun extractArtHue(url: String, callbackId: String) {
            if (url.isBlank()) return
            activity.hueCache[url]?.let { cachedHue ->
                activity.runOnUiThread {
                    activity.webViewRef?.evaluateJavascript(
                        "window.__mpOnArtHue && window.__mpOnArtHue(${JSONObject.quote(callbackId)}, $cachedHue)",
                        null
                    )
                }
                return
            }
            activity.ioExecutor.execute {
                val bmp = activity.artCache.get(url) ?: activity.fetchBitmap(url)?.also {
                    activity.artCache.put(url, it)
                }
                val h = if (bmp != null) activity.computeVibrantHue(bmp) else 12
                activity.hueCache[url] = h
                activity.runOnUiThread {
                    activity.webViewRef?.evaluateJavascript(
                        "window.__mpOnArtHue && window.__mpOnArtHue(${JSONObject.quote(callbackId)}, $h)",
                        null
                    )
                }
            }
        }

        @JavascriptInterface
        fun fetchLyrics(title: String, artist: String, callbackId: String) {
            fetchLyricsFromProvider("auto", title, artist, callbackId)
        }

        @JavascriptInterface
        fun fetchLyricsFromProvider(provider: String, title: String, artist: String, callbackId: String) {
            val cleanProv = provider.lowercase().trim().ifEmpty { "auto" }
            val cacheKey = "$cleanProv|${title.trim().lowercase()}|${artist.trim().lowercase()}"
            activity.lyricsCache[cacheKey]?.let { cachedJson ->
                val quotedId = JSONObject.quote(callbackId)
                val quotedPayload = JSONObject.quote(cachedJson)
                activity.runOnUiThread {
                    activity.webViewRef?.evaluateJavascript(
                        "window.__bcOnLyricsResult && window.__bcOnLyricsResult($quotedId, $quotedPayload)",
                        null
                    )
                }
                return
            }
            activity.ioExecutor.execute {
                val payload = try {
                    resolveLyrics(cleanProv, title, artist)
                } catch (_: Exception) {
                    JSONObject().put("ok", false).put("candidates", JSONArray())
                }
                val jsonStr = payload.toString()
                if (payload.optBoolean("ok")) {
                    if (activity.lyricsCache.size > 160) activity.lyricsCache.clear()
                    activity.lyricsCache[cacheKey] = jsonStr
                }
                val quotedId = JSONObject.quote(callbackId)
                val quotedPayload = JSONObject.quote(jsonStr)
                activity.runOnUiThread {
                    activity.webViewRef?.evaluateJavascript(
                        "window.__bcOnLyricsResult && window.__bcOnLyricsResult($quotedId, $quotedPayload)",
                        null
                    )
                }
            }
        }

        private fun httpGet(url: String, referer: String? = null, timeoutMs: Int = 2400): String? {
            var conn: HttpURLConnection? = null
            return try {
                conn = (URL(url).openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = minOf(timeoutMs, 2000)
                    readTimeout = timeoutMs
                    setRequestProperty("User-Agent", USER_AGENT)
                    setRequestProperty("Accept", "application/json, text/plain, */*")
                    if (referer != null) setRequestProperty("Referer", referer)
                }
                if (conn.responseCode in 200..299) {
                    conn.inputStream.bufferedReader(StandardCharsets.UTF_8).use { it.readText() }
                } else {
                    null
                }
            } catch (_: Exception) {
                null
            } finally {
                try { conn?.disconnect() } catch (_: Exception) { }
            }
        }

        private fun cleanJsonStr(obj: JSONObject?, key: String, fallback: String = ""): String {
            if (obj == null || obj.isNull(key)) return fallback
            val raw = obj.optString(key, fallback).trim()
            return if (raw.equals("null", ignoreCase = true) || raw.equals("undefined", ignoreCase = true)) {
                fallback
            } else {
                raw
            }
        }

        private fun cleanLyricsTitle(raw: String): String {
            var s = raw.trim()
            s = s.replace(Regex("\\s*[\\(\\[](?:feat\\.?|ft\\.?|with|from|remaster(?:ed)?|live|acoustic|version|edit|radio|mono|stereo|deluxe|bonus|slowed|reverb|lofi|sped\\s*up|explicit)[^\\)\\]]*[\\)\\]]", RegexOption.IGNORE_CASE), "")
            s = s.replace(Regex("\\s+-\\s+(?:from\\s+\"?.*|remaster(?:ed)?.*|live.*|acoustic.*|version.*|edit.*|radio.*|slowed.*|lofi.*)$", RegexOption.IGNORE_CASE), "")
            s = s.replace(Regex("\\s+(?:feat\\.?|ft\\.?)\\s+.*$", RegexOption.IGNORE_CASE), "")
            val cleaned = s.replace(Regex("\\s+"), " ").trim()
            return cleaned.ifBlank { raw.trim() }
        }

        private fun primaryArtistName(raw: String): String {
            val parts = raw.split(Regex("\\s*(?:,|&|\\band\\b|\\bfeat\\.?|\\bft\\.?|/|×)\\s*", RegexOption.IGNORE_CASE))
            return parts.firstOrNull { it.isNotBlank() }?.trim() ?: raw.trim()
        }

        private fun hasCjkOrKana(s: String): Boolean {
            for (ch in s) {
                val c = ch.code
                if (c in 0x3040..0x30FF || c in 0x31F0..0x31FF || c in 0x4E00..0x9FFF || c in 0xAC00..0xD7AF) {
                    return true
                }
            }
            return false
        }

        private fun cjkKanaRatio(rawText: String): Double {
            val stripped = rawText.replace(Regex("\\[\\d{1,2}:\\d{2}(?:\\.\\d+)?\\]"), "")
            var letters = 0
            var cjk = 0
            for (ch in stripped) {
                if (ch.isLetter()) {
                    letters++
                    val c = ch.code
                    if (c in 0x3040..0x30FF || c in 0x31F0..0x31FF || c in 0x4E00..0x9FFF || c in 0xAC00..0xD7AF) {
                        cjk++
                    }
                }
            }
            return if (letters == 0) 0.0 else cjk.toDouble() / letters.toDouble()
        }

        private fun normTokens(s: String): Set<String> {
            return Regex("[\\p{L}\\p{N}]+")
                .findAll(s.lowercase())
                .map { it.value }
                .filter { it.isNotEmpty() }
                .toSet()
        }

        private fun tokenOverlap(aRaw: String, bRaw: String): Double {
            val a = aRaw.trim().lowercase()
            val b = bRaw.trim().lowercase()
            if (a.isEmpty() || b.isEmpty()) return 0.0
            if (a == b) return 1.0
            if (a.contains(b) || b.contains(a)) return 0.86
            val ta = normTokens(a)
            val tb = normTokens(b)
            if (ta.isEmpty() || tb.isEmpty()) return 0.0
            val inter = ta.count { tb.contains(it) }
            if (inter == 0) return 0.0
            val denom = maxOf(ta.size, tb.size).coerceAtLeast(1)
            return 0.78 * (inter.toDouble() / denom.toDouble())
        }

        private fun isSyncedLrc(text: String): Boolean {
            return Regex("\\[\\d{1,2}:\\d{2}(?:\\.\\d+)?\\]").containsMatchIn(text)
        }

        private fun makeCandidate(
            providerId: String,
            providerLabel: String,
            trackTitle: String,
            trackArtist: String,
            text: String
        ): JSONObject? {
            val cleanLines = text.lineSequence()
                .map { it.trimEnd() }
                .filter { ln ->
                    val body = ln.replace(Regex("^\\[[^\\]]+\\]\\s*"), "")
                        .replace(Regex("<\\d{1,2}:\\d{2}(?:\\.\\d+)?>"), "")
                        .trim()
                    body.isNotEmpty() &&
                        !body.equals("null", ignoreCase = true) &&
                        !body.equals("undefined", ignoreCase = true)
                }
                .toList()
            val clean = cleanLines.joinToString("\n").trim()
            if (clean.isEmpty()) return null
            val preview = clean.lineSequence()
                .map { it.replace(Regex("^\\[[^\\]]+\\]\\s*"), "").trim() }
                .firstOrNull { it.isNotEmpty() && !it.equals("null", ignoreCase = true) } ?: ""
            if (preview.isEmpty()) return null
            return JSONObject()
                .put("provider", providerId)
                .put("label", providerLabel)
                .put("title", trackTitle.ifBlank { "Unknown" })
                .put("artist", trackArtist)
                .put("synced", isSyncedLrc(clean))
                .put("preview", preview)
                .put("text", clean)
        }

        private fun scoreCandidate(reqTitle: String, reqArtist: String, cand: JSONObject): Double {
            val cTitle = cand.optString("title", "")
            val cArtist = cand.optString("artist", "")
            val cText = cand.optString("text", "")
            val prov = cand.optString("provider", "")
            val synced = cand.optBoolean("synced", false)
            val cleanReqTitle = cleanLyricsTitle(reqTitle)
            val titleScore = maxOf(tokenOverlap(reqTitle, cTitle), tokenOverlap(cleanReqTitle, cleanLyricsTitle(cTitle)))
            val cleanReqArtist = if (reqArtist.equals("Spotify", ignoreCase = true)) "" else reqArtist.trim()
            val primaryReqArtist = primaryArtistName(cleanReqArtist)
            val artistScore = if (cleanReqArtist.isBlank()) {
                0.45
            } else {
                maxOf(tokenOverlap(cleanReqArtist, cArtist), tokenOverlap(primaryReqArtist, primaryArtistName(cArtist)))
            }
            var score = (titleScore * 120.0) + (artistScore * 95.0) + (if (synced) 36.0 else 0.0)
            score += when (prov) {
                "lrclib" -> 16.0
                "lyrics.ovh" -> 6.0
                "netease" -> 0.0
                "kugou" -> -4.0
                else -> 0.0
            }
            val queryIsCjk = hasCjkOrKana("$reqTitle $cleanReqArtist")
            val textCjkRatio = cjkKanaRatio(cText)
            if (!queryIsCjk && textCjkRatio > 0.25) {
                score -= 260.0
            }
            if (cleanReqArtist.isNotBlank() && artistScore == 0.0 && titleScore < 0.85) {
                score -= 90.0
            }
            return score
        }

        private fun isRejectedAutoMatch(reqTitle: String, reqArtist: String, cand: JSONObject): Boolean {
            val prov = cand.optString("provider", "")
            val cTitle = cand.optString("title", "")
            val cArtist = cand.optString("artist", "")
            val cText = cand.optString("text", "")
            val cleanReqArtist = if (reqArtist.equals("Spotify", ignoreCase = true)) "" else reqArtist.trim()
            val queryIsCjk = hasCjkOrKana("$reqTitle $cleanReqArtist")
            val textCjkRatio = cjkKanaRatio(cText)
            val titleScore = maxOf(tokenOverlap(reqTitle, cTitle), tokenOverlap(cleanLyricsTitle(reqTitle), cleanLyricsTitle(cTitle)))
            val artistScore = if (cleanReqArtist.isBlank()) 0.5 else maxOf(
                tokenOverlap(cleanReqArtist, cArtist),
                tokenOverlap(primaryArtistName(cleanReqArtist), primaryArtistName(cArtist))
            )
            if (!queryIsCjk && textCjkRatio > 0.25) {
                if (prov == "kugou" || prov == "netease") return true
                if (titleScore < 0.75 || artistScore < 0.45) return true
            }
            if ((prov == "kugou" || prov == "netease") && (titleScore < 0.45 || (cleanReqArtist.isNotBlank() && artistScore == 0.0))) {
                return true
            }
            return titleScore < 0.25 && (cleanReqArtist.isNotBlank() && artistScore < 0.25)
        }

        private fun queryLrclib(title: String, artist: String): List<JSONObject> {
            val out = mutableListOf<JSONObject>()
            val cleanTitle = cleanLyricsTitle(title)
            val primaryArt = primaryArtistName(artist)
            val tryGet = { t: String, a: String ->
                val encTitle = URLEncoder.encode(t, "UTF-8")
                val encArtist = URLEncoder.encode(a, "UTF-8")
                val body = httpGet("https://lrclib.net/api/get?track_name=$encTitle&artist_name=$encArtist")
                if (body != null) {
                    val obj = JSONObject(body)
                    val synced = cleanJsonStr(obj, "syncedLyrics")
                    val plain = cleanJsonStr(obj, "plainLyrics")
                    val raw = synced.ifEmpty { plain }
                    if (raw.isNotEmpty()) {
                        makeCandidate(
                            "lrclib",
                            "LRCLIB",
                            cleanJsonStr(obj, "trackName", t),
                            cleanJsonStr(obj, "artistName", a),
                            raw
                        )?.let { if (out.none { ex -> ex.optString("text") == it.optString("text") }) out.add(it) }
                    }
                }
            }
            tryGet(title, artist)
            if ((out.isEmpty() || !out[0].optBoolean("synced")) && (cleanTitle != title || primaryArt != artist)) {
                tryGet(cleanTitle, primaryArt)
            }
            if (out.isEmpty() || !out[0].optBoolean("synced")) {
                val queries = linkedSetOf("$title $artist".trim(), "$cleanTitle $primaryArt".trim()).filter { it.isNotEmpty() }
                for (qStr in queries) {
                    if (out.any { it.optBoolean("synced") }) break
                    val q = URLEncoder.encode(qStr, "UTF-8")
                    val searchBody = httpGet("https://lrclib.net/api/search?q=$q")
                    if (searchBody != null && searchBody.trimStart().startsWith("[")) {
                        val arr = JSONArray(searchBody)
                        for (i in 0 until minOf(arr.length(), 5)) {
                            val obj = arr.optJSONObject(i) ?: continue
                            val synced = cleanJsonStr(obj, "syncedLyrics")
                            val plain = cleanJsonStr(obj, "plainLyrics")
                            val raw = synced.ifEmpty { plain }
                            if (raw.isNotEmpty()) {
                                makeCandidate(
                                    "lrclib",
                                    "LRCLIB",
                                    cleanJsonStr(obj, "trackName", cleanTitle),
                                    cleanJsonStr(obj, "artistName", primaryArt),
                                    raw
                                )?.let { cand ->
                                    if (out.none { it.optString("text") == cand.optString("text") }) out.add(cand)
                                }
                            }
                        }
                    }
                }
            }
            return out
        }

        private fun queryKugou(title: String, artist: String): List<JSONObject> {
            val cleanTitle = cleanLyricsTitle(title)
            val primaryArt = primaryArtistName(artist)
            val kw = if (primaryArt.isNotBlank() && !primaryArt.equals("Spotify", true)) "$primaryArt - $cleanTitle" else cleanTitle
            val q = URLEncoder.encode(kw, "UTF-8")
            val searchBody = httpGet("https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword=$q") ?: return emptyList()
            val arr = JSONObject(searchBody).optJSONArray("candidates") ?: return emptyList()
            val out = mutableListOf<JSONObject>()
            for (i in 0 until minOf(arr.length(), 3)) {
                val item = arr.optJSONObject(i) ?: continue
                val id = cleanJsonStr(item, "id")
                val key = cleanJsonStr(item, "accesskey")
                if (id.isEmpty() || key.isEmpty()) continue
                val dlBody = httpGet("https://lyrics.kugou.com/download?ver=1&client=pc&id=$id&accesskey=$key&fmt=lrc&charset=utf8")
                    ?: continue
                val b64 = cleanJsonStr(JSONObject(dlBody), "content")
                if (b64.isEmpty()) continue
                val decoded = String(Base64.decode(b64, Base64.DEFAULT), StandardCharsets.UTF_8).trim()
                if (decoded.isNotEmpty()) {
                    makeCandidate(
                        "kugou",
                        "Kugou",
                        cleanJsonStr(item, "song", cleanTitle),
                        cleanJsonStr(item, "singer", primaryArt),
                        decoded
                    )?.let { out.add(it) }
                }
            }
            return out
        }

        private fun queryNetease(title: String, artist: String): List<JSONObject> {
            val cleanTitle = cleanLyricsTitle(title)
            val primaryArt = primaryArtistName(artist)
            val kw = if (primaryArt.isNotBlank() && !primaryArt.equals("Spotify", true)) "$cleanTitle $primaryArt" else cleanTitle
            val q = URLEncoder.encode(kw, "UTF-8")
            val searchBody = httpGet(
                "https://music.163.com/api/search/get?s=$q&type=1&offset=0&limit=4",
                referer = "https://music.163.com/"
            ) ?: return emptyList()
            val songs = JSONObject(searchBody).optJSONObject("result")?.optJSONArray("songs") ?: return emptyList()
            val out = mutableListOf<JSONObject>()
            for (i in 0 until minOf(songs.length(), 3)) {
                val song = songs.optJSONObject(i) ?: continue
                val sid = song.optLong("id", 0L)
                if (sid <= 0L) continue
                val lyrBody = httpGet(
                    "https://music.163.com/api/song/lyric?os=pc&id=$sid&lv=-1&kv=-1&tv=-1",
                    referer = "https://music.163.com/"
                ) ?: continue
                val lrc = cleanJsonStr(JSONObject(lyrBody).optJSONObject("lrc"), "lyric")
                if (lrc.isNotEmpty()) {
                    val artName = cleanJsonStr(song.optJSONArray("artists")?.optJSONObject(0), "name", primaryArt)
                    makeCandidate(
                        "netease",
                        "NetEase",
                        cleanJsonStr(song, "name", cleanTitle),
                        artName,
                        lrc
                    )?.let { out.add(it) }
                }
            }
            return out
        }

        private fun queryLyricsOvh(title: String, artist: String): List<JSONObject> {
            val out = mutableListOf<JSONObject>()
            val cleanTitle = cleanLyricsTitle(title)
            val primaryArt = primaryArtistName(artist)
            val tryDirect = { a: String, t: String ->
                if (a.isNotBlank() && t.isNotBlank()) {
                    val encArtist = URLEncoder.encode(a, "UTF-8").replace("+", "%20")
                    val encTitle = URLEncoder.encode(t, "UTF-8").replace("+", "%20")
                    val body = httpGet("https://api.lyrics.ovh/v1/$encArtist/$encTitle")
                    if (body != null) {
                        val txt = cleanJsonStr(JSONObject(body), "lyrics")
                        if (txt.isNotEmpty()) {
                            makeCandidate("lyrics.ovh", "Lyrics.ovh", t, a, txt)?.let { out.add(it) }
                        }
                    }
                }
            }
            tryDirect(artist, title)
            if (out.isEmpty() && (primaryArt != artist || cleanTitle != title)) {
                tryDirect(primaryArt, cleanTitle)
            }
            if (out.isEmpty()) {
                val kw = if (primaryArt.isNotBlank() && !primaryArt.equals("Spotify", true)) "$cleanTitle $primaryArt" else cleanTitle
                val encQ = URLEncoder.encode(kw, "UTF-8").replace("+", "%20")
                val sugBody = httpGet("https://api.lyrics.ovh/suggest/$encQ")
                if (sugBody != null) {
                    val dataArr = JSONObject(sugBody).optJSONArray("data")
                    if (dataArr != null) {
                        for (i in 0 until minOf(dataArr.length(), 4)) {
                            val item = dataArr.optJSONObject(i) ?: continue
                            val sTitle = cleanJsonStr(item, "title")
                            val sArtist = cleanJsonStr(item.optJSONObject("artist"), "name")
                            if (sTitle.isBlank() || sArtist.isBlank()) continue
                            val tOv = tokenOverlap(cleanTitle, cleanLyricsTitle(sTitle))
                            val aOv = if (primaryArt.isBlank() || primaryArt.equals("Spotify", true)) 0.5 else tokenOverlap(primaryArt, primaryArtistName(sArtist))
                            if (tOv >= 0.4 && aOv >= 0.35) {
                                tryDirect(sArtist, sTitle)
                                if (out.isNotEmpty()) break
                            }
                        }
                    }
                }
            }
            return out
        }

        private fun resolveLyrics(provider: String, title: String, artist: String): JSONObject {
            val all = mutableListOf<JSONObject>()
            val isAuto = provider == "auto" || provider.isBlank()
            when (provider) {
                "lrclib" -> all.addAll(queryLrclib(title, artist))
                "kugou" -> all.addAll(queryKugou(title, artist))
                "netease" -> all.addAll(queryNetease(title, artist))
                "lyrics.ovh" -> all.addAll(queryLyricsOvh(title, artist))
                "all", "auto", "" -> {
                    val tasks = listOf(
                        Callable { try { queryLrclib(title, artist) } catch (_: Exception) { emptyList() } },
                        Callable { try { queryLyricsOvh(title, artist) } catch (_: Exception) { emptyList() } },
                        Callable { try { queryKugou(title, artist) } catch (_: Exception) { emptyList() } },
                        Callable { try { queryNetease(title, artist) } catch (_: Exception) { emptyList() } },
                    )
                    val ecs = ExecutorCompletionService<List<JSONObject>>(activity.ioExecutor)
                    val futures = tasks.map { ecs.submit(it) }
                    val deadline = System.currentTimeMillis() + if (isAuto) 2800L else 3600L
                    var received = 0
                    while (received < futures.size) {
                        val rem = deadline - System.currentTimeMillis()
                        if (rem <= 0L) break
                        val f = try { ecs.poll(rem, TimeUnit.MILLISECONDS) } catch (_: Exception) { null } ?: break
                        received++
                        val chunk = try { f.get() } catch (_: Exception) { emptyList() }
                        all.addAll(chunk)
                        val hasGoodSynced = chunk.any { it.optBoolean("synced") && !isRejectedAutoMatch(title, artist, it) && scoreCandidate(title, artist, it) >= 85.0 }
                        if (isAuto && hasGoodSynced) {
                            val graceEnd = minOf(deadline, System.currentTimeMillis() + 180L)
                            while (received < futures.size) {
                                val gRem = graceEnd - System.currentTimeMillis()
                                if (gRem <= 0L) break
                                val gf = try { ecs.poll(gRem, TimeUnit.MILLISECONDS) } catch (_: Exception) { null } ?: break
                                received++
                                try { all.addAll(gf.get()) } catch (_: Exception) { }
                            }
                            break
                        }
                    }
                    futures.forEach { if (!it.isDone) it.cancel(true) }
                }
            }

            val creditLineRe = Regex("^\\s*(?:\\[\\d{1,2}:\\d{2}(?:\\.\\d+)?\\]\\s*)*(?:\\[by:|作[词曲]\\s*[:：]|编曲\\s*[:：]|混音\\s*[:：]|母带\\s*[:：]|制作人?\\s*[:：]|录音\\s*[:：]|和声\\s*[:：]|监制\\s*[:：]|统筹\\s*[:：]|出品\\s*[:：]).*$", RegexOption.IGNORE_CASE)
            all.forEach { cand ->
                val rawT = cand.optString("text", "")
                if (rawT.isNotBlank()) {
                    val cleanedT = rawT.lines().filterNot { creditLineRe.matches(it) }.joinToString("\n").trim()
                    if (cleanedT.isNotBlank() && cleanedT != rawT) cand.put("text", cleanedT)
                }
            }
            val pool = if (isAuto) {
                val filtered = all.filter { !isRejectedAutoMatch(title, artist, it) }
                filtered
            } else {
                all
            }
            val scored = pool
                .map { cand -> Pair(cand, scoreCandidate(title, artist, cand)) }
                .sortedByDescending { it.second }
                .map { it.first }
            val best = scored.firstOrNull()
            val arr = JSONArray()
            scored.forEach { arr.put(it) }
            val syncedText = if (best?.optBoolean("synced") == true) cleanJsonStr(best, "text") else ""
            val plainText = if (best?.optBoolean("synced") == false) cleanJsonStr(best, "text") else ""
            return JSONObject().apply {
                put("ok", best != null)
                put("provider", best?.optString("provider") ?: provider)
                put("label", best?.optString("label") ?: "")
                put("syncedLyrics", syncedText)
                put("plainLyrics", plainText)
                put("text", cleanJsonStr(best, "text"))
                put("candidates", arr)
            }
        }

        @JavascriptInterface
        fun notifyUiReady() {
            activity.uiBooted = true
            activity.dispatchPendingDeepLink()
        }

        @JavascriptInterface
        fun getAppBrandingJson(): String {
            return JSONObject().apply {
                put("appName", "lucent")
                put("logoId", "lucent")
                put("lucentLogoUrl", activity.encodeDrawableDataUri(R.drawable.brand_preview_lucent))
            }.toString()
        }

        @JavascriptInterface
        fun setAppBranding(appName: String, logoId: String) {
            activity.runOnUiThread {
                activity.applyLauncherAlias("lucent", "lucent")
            }
        }

        @JavascriptInterface
        fun saveResumeStateJson(json: String) {
            try {
                activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
                    .edit()
                    .putString("resume_playback_state_v1", json)
                    .apply()
            } catch (_: Exception) { }
        }

        @JavascriptInterface
        fun loadResumeStateJson(): String {
            return try {
                activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
                    .getString("resume_playback_state_v1", "") ?: ""
            } catch (_: Exception) {
                ""
            }
        }

        @JavascriptInterface
        fun getDownloadedTrackIds(): String {
            val arr = JSONArray()
            try {
                val dir = File(activity.filesDir, "offline_tracks")
                if (dir.exists()) {
                    dir.listFiles()?.forEach { f ->
                        if (f.isFile && f.length() > 1024 && f.name.endsWith(".mp3")) {
                            arr.put(f.name.removeSuffix(".mp3"))
                        }
                    }
                }
            } catch (_: Exception) { }
            return arr.toString()
        }

        @JavascriptInterface
        fun getOfflineAudioUri(trackId: String): String {
            return try {
                val safeId = trackId.replace(Regex("[^a-zA-Z0-9_-]"), "")
                if (safeId.isEmpty()) return ""
                val file = File(File(activity.filesDir, "offline_tracks"), "$safeId.mp3")
                if (!file.exists() || file.length() <= 1024 || file.length() > 12 * 1024 * 1024) return ""
                val bytes = file.readBytes()
                "data:audio/mpeg;base64," + Base64.encodeToString(bytes, Base64.NO_WRAP)
            } catch (_: Exception) {
                ""
            }
        }

        @JavascriptInterface
        fun deleteOfflineAudio(trackId: String): Boolean {
            return try {
                val safeId = trackId.replace(Regex("[^a-zA-Z0-9_-]"), "")
                val file = File(File(activity.filesDir, "offline_tracks"), "$safeId.mp3")
                !file.exists() || file.delete()
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun downloadAudioTrack(audioUrl: String, trackId: String, title: String, artist: String, callbackId: String) {
            activity.ioExecutor.execute {
                val res = JSONObject()
                try {
                    val safeId = trackId.replace(Regex("[^a-zA-Z0-9_-]"), "")
                    if (safeId.isEmpty() || audioUrl.isBlank()) {
                        throw IllegalArgumentException("Missing audio source")
                    }
                    val conn = (URL(audioUrl).openConnection() as HttpURLConnection).apply {
                        requestMethod = "GET"
                        connectTimeout = 8000
                        readTimeout = 15000
                        instanceFollowRedirects = true
                        setRequestProperty("User-Agent", USER_AGENT)
                    }
                    if (conn.responseCode !in 200..299) {
                        throw IllegalStateException("HTTP ${conn.responseCode}")
                    }
                    val bytes = conn.inputStream.use { it.readBytes() }
                    conn.disconnect()
                    if (bytes.size < 1024) {
                        throw IllegalStateException("Audio payload empty")
                    }
                    val offDir = File(activity.filesDir, "offline_tracks").apply { mkdirs() }
                    File(offDir, "$safeId.mp3").writeBytes(bytes)
                    val limitMb = activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
                        .getInt("offline_cache_limit_mb", 500).coerceIn(50, 10240)
                    pruneOfflineCacheMbInternal(limitMb)

                    // Also export copy into Android public Downloads folder for user convenience
                    val safeFileName = ("$title - $artist".replace(Regex("[\\\\/:*?\"<>|]"), "_").trim().take(60).ifEmpty { safeId }) + ".mp3"
                    var exported = false
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                            val cv = ContentValues().apply {
                                put(MediaStore.Downloads.DISPLAY_NAME, safeFileName)
                                put(MediaStore.Downloads.MIME_TYPE, "audio/mpeg")
                                put(MediaStore.Downloads.RELATIVE_PATH, "${Environment.DIRECTORY_DOWNLOADS}/Lucent")
                            }
                            val resolver = activity.contentResolver
                            val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv)
                            if (uri != null) {
                                resolver.openOutputStream(uri)?.use { it.write(bytes) }
                                exported = true
                            }
                        } else {
                            @Suppress("DEPRECATION")
                            val dlDir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Lucent").apply { mkdirs() }
                            FileOutputStream(File(dlDir, safeFileName)).use { it.write(bytes) }
                            exported = true
                        }
                    } catch (_: Exception) { }

                    res.put("ok", true)
                    res.put("trackId", safeId)
                    res.put("sizeBytes", bytes.size)
                    res.put("savedToDownloads", exported)
                } catch (ex: Exception) {
                    res.put("ok", false)
                    res.put("error", ex.message ?: "Download failed")
                }
                val qId = JSONObject.quote(callbackId)
                val qPayload = JSONObject.quote(res.toString())
                activity.runOnUiThread {
                    activity.webViewRef?.evaluateJavascript(
                        "window.__mpOnDownloadDone && window.__mpOnDownloadDone($qId, $qPayload)",
                        null
                    )
                }
            }
        }

        @JavascriptInterface
        fun updateWidgetLyric(lyricLine: String) {
            try {
                activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit()
                    .putString("widget_lyric", lyricLine)
                    .apply()
                PlayerWidgetProvider.refreshAll(activity)
            } catch (_: Exception) { }
        }

        @JavascriptInterface
        fun cacheAudioTrack(audioUrl: String, trackId: String, callbackId: String) {
            activity.ioExecutor.execute {
                val res = JSONObject()
                try {
                    val safeId = trackId.replace(Regex("[^a-zA-Z0-9_-]"), "")
                    if (safeId.isEmpty() || audioUrl.isBlank()) throw IllegalArgumentException("Missing audio source")
                    val offDir = File(activity.filesDir, "offline_tracks").apply { mkdirs() }
                    val dest = File(offDir, "$safeId.mp3")
                    if (dest.exists() && dest.length() > 4096) {
                        dest.setLastModified(System.currentTimeMillis())
                        res.put("ok", true)
                        res.put("cached", true)
                        res.put("sizeBytes", dest.length())
                    } else {
                        val conn = (URL(audioUrl).openConnection() as HttpURLConnection).apply {
                            requestMethod = "GET"
                            connectTimeout = 7000
                            readTimeout = 15000
                            instanceFollowRedirects = true
                            setRequestProperty("User-Agent", USER_AGENT)
                        }
                        if (conn.responseCode !in 200..299) throw IllegalStateException("HTTP ${conn.responseCode}")
                        val bytes = conn.inputStream.use { it.readBytes() }
                        conn.disconnect()
                        if (bytes.size < 2048 || bytes.size > 32 * 1024 * 1024) throw IllegalStateException("Skip cache size")
                        dest.writeBytes(bytes)
                        val limitMb = activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
                            .getInt("offline_cache_limit_mb", 500).coerceIn(50, 10240)
                        pruneOfflineCacheMbInternal(limitMb)
                        res.put("ok", true)
                        res.put("cached", true)
                        res.put("sizeBytes", bytes.size)
                    }
                    res.put("trackId", safeId)
                    res.put("stats", JSONObject(getOfflineCacheStatsJson()))
                } catch (ex: Exception) {
                    res.put("ok", false)
                    res.put("error", ex.message ?: "Cache failed")
                }
                val qId = JSONObject.quote(callbackId)
                val qPayload = JSONObject.quote(res.toString())
                activity.runOnUiThread {
                    activity.webViewRef?.evaluateJavascript(
                        "window.__mpOnCacheDone && window.__mpOnCacheDone($qId, $qPayload)",
                        null
                    )
                }
            }
        }

        @JavascriptInterface
        fun saveImageDataUrl(dataUrl: String, fileName: String): Boolean {
            val cleanB64 = dataUrl.substringAfter("base64,", "")
            if (cleanB64.isBlank()) return false
            val baseName = fileName.replace(Regex("[^a-zA-Z0-9._-]"), "_").ifBlank { "lucent_${System.currentTimeMillis()}.png" }
            val safeName = if (baseName.endsWith(".png", ignoreCase = true) || baseName.endsWith(".jpg", ignoreCase = true)) baseName else "$baseName.png"
            activity.ioExecutor.execute {
                var ok = false
                var errMsg = ""
                try {
                    val bytes = Base64.decode(cleanB64, Base64.DEFAULT)
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        val cv = ContentValues().apply {
                            put(MediaStore.Images.Media.DISPLAY_NAME, safeName)
                            put(MediaStore.Images.Media.MIME_TYPE, "image/png")
                            put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/Lucent")
                            put(MediaStore.Images.Media.IS_PENDING, 1)
                        }
                        val resolver = activity.contentResolver
                        val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv)
                        if (uri != null) {
                            resolver.openOutputStream(uri)?.use { it.write(bytes) }
                            cv.clear()
                            cv.put(MediaStore.Images.Media.IS_PENDING, 0)
                            resolver.update(uri, cv, null, null)
                            ok = true
                        }
                    } else {
                        @Suppress("DEPRECATION")
                        val picDir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), "Lucent").apply { mkdirs() }
                        val outFile = File(picDir, safeName)
                        FileOutputStream(outFile).use { it.write(bytes) }
                        ok = true
                    }
                } catch (ex: Exception) {
                    errMsg = ex.message ?: "Save failed"
                }
                val qName = JSONObject.quote(safeName)
                val qErr = JSONObject.quote(errMsg)
                activity.runOnUiThread {
                    activity.webViewRef?.evaluateJavascript(
                        "window.__mpOnImageSaved && window.__mpOnImageSaved($ok, $qName, $qErr)",
                        null
                    )
                }
            }
            return true
        }

        @JavascriptInterface
        fun shareImageDataUrl(dataUrl: String, caption: String) {
            activity.ioExecutor.execute {
                try {
                    val cleanB64 = dataUrl.substringAfter("base64,", "")
                    if (cleanB64.isBlank()) return@execute
                    val bytes = Base64.decode(cleanB64, Base64.DEFAULT)
                    val dir = File(activity.cacheDir, "shared").apply { mkdirs() }
                    dir.listFiles()?.filter { it.isFile && System.currentTimeMillis() - it.lastModified() > 86400000L }?.forEach { it.delete() }
                    val outFile = File(dir, "lucent_card_${System.currentTimeMillis()}.png")
                    FileOutputStream(outFile).use { it.write(bytes) }
                    val uri = FileProvider.getUriForFile(activity, "${activity.packageName}.fileprovider", outFile)
                    activity.runOnUiThread {
                        val intent = Intent(Intent.ACTION_SEND).apply {
                            type = "image/png"
                            putExtra(Intent.EXTRA_STREAM, uri)
                            if (caption.isNotBlank()) putExtra(Intent.EXTRA_TEXT, caption)
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }
                        activity.startActivity(Intent.createChooser(intent, "Share via Lucent"))
                    }
                } catch (_: Exception) { }
            }
        }

        @JavascriptInterface
        fun setHardwareControls(shakeSkip: Boolean) {
            activity.shakeSkipEnabled = shakeSkip
            activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit()
                .putBoolean("hw_shake_skip", shakeSkip)
                .apply()
            activity.runOnUiThread {
                activity.updateShakeSensorRegistration()
            }
        }

        @JavascriptInterface
        fun getHardwareControlsJson(): String {
            val prefs = activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
            return JSONObject().apply {
                put("shakeSkip", prefs.getBoolean("hw_shake_skip", false))
            }.toString()
        }

        private fun pruneOfflineCacheMbInternal(maxMb: Int): Pair<Int, Long> {
            var removed = 0
            var totalBytes = 0L
            try {
                val limitBytes = maxMb.coerceIn(50, 10240).toLong() * 1024L * 1024L
                val dir = File(activity.filesDir, "offline_tracks")
                if (!dir.exists()) return Pair(0, 0L)
                val files = dir.listFiles()?.filter { it.isFile }?.sortedByDescending { it.lastModified() } ?: return Pair(0, 0L)
                for (f in files) {
                    val len = f.length()
                    if (totalBytes + len > limitBytes && totalBytes > 0L) {
                        if (f.delete()) removed++
                    } else if (len > limitBytes && f.delete()) {
                        removed++
                    } else {
                        totalBytes += len
                    }
                }
            } catch (_: Exception) { }
            return Pair(removed, totalBytes)
        }

        @JavascriptInterface
        fun getOfflineCacheStatsJson(): String {
            var trackCount = 0
            var totalBytes = 0L
            try {
                val dir = File(activity.filesDir, "offline_tracks")
                if (dir.exists()) {
                    dir.listFiles()?.forEach { f ->
                        if (f.isFile && f.length() > 0) {
                            trackCount++
                            totalBytes += f.length()
                        }
                    }
                }
            } catch (_: Exception) { }
            val limitMb = activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
                .getInt("offline_cache_limit_mb", 500).coerceIn(50, 10240)
            return JSONObject().apply {
                put("trackCount", trackCount)
                put("totalBytes", totalBytes)
                put("totalMb", Math.round((totalBytes / (1024.0 * 1024.0)) * 10.0) / 10.0)
                put("limitMb", limitMb)
            }.toString()
        }

        @JavascriptInterface
        fun setOfflineCacheLimitMb(maxMb: Int): String {
            val clean = maxMb.coerceIn(50, 10240)
            activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit()
                .putInt("offline_cache_limit_mb", clean)
                .apply()
            val (removed, remainingBytes) = pruneOfflineCacheMbInternal(clean)
            return JSONObject().apply {
                put("removed", removed)
                put("limitMb", clean)
                put("totalBytes", remainingBytes)
                put("totalMb", Math.round((remainingBytes / (1024.0 * 1024.0)) * 10.0) / 10.0)
            }.toString()
        }

        @JavascriptInterface
        fun clearOfflineAudioCache(): Boolean {
            return try {
                val dir = File(activity.filesDir, "offline_tracks")
                dir.listFiles()?.forEach { it.delete() }
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun pruneOfflineCache(maxCount: Int): Int {
            var removed = 0
            try {
                val limit = maxCount.coerceIn(1, 500)
                val dir = File(activity.filesDir, "offline_tracks")
                if (!dir.exists()) return 0
                val files = dir.listFiles()?.filter { it.isFile && it.name.endsWith(".mp3") }
                    ?.sortedByDescending { it.lastModified() } ?: return 0
                if (files.size > limit) {
                    files.drop(limit).forEach { f ->
                        if (f.delete()) removed++
                    }
                }
            } catch (_: Exception) { }
            return removed
        }

        @JavascriptInterface
        fun saveStatsJson(json: String) {
            try {
                activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit()
                    .putString("listen_stats_v1", json)
                    .apply()
            } catch (_: Exception) { }
        }

        @JavascriptInterface
        fun loadStatsJson(): String {
            return try {
                activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
                    .getString("listen_stats_v1", "") ?: ""
            } catch (_: Exception) { "" }
        }

        @JavascriptInterface
        fun consumePendingDeepLink(): String {
            val dl = activity.pendingDeepLink ?: ""
            activity.pendingDeepLink = null
            return dl
        }

        private val proxyExecutor = java.util.concurrent.Executors.newCachedThreadPool()

        @JavascriptInterface
        fun proxyFetch(reqId: String, method: String, url: String, headersJson: String, body: String?) {
            proxyExecutor.execute {
                try {
                    val parsed = Uri.parse(url)
                    val scheme = parsed.scheme?.lowercase() ?: ""
                    val host = parsed.host?.lowercase() ?: ""
                    val allowed = scheme == "https" && (
                        host == "open.spotify.com" ||
                        host == "api.spotify.com" ||
                        host == "spclient.wg.spotify.com" ||
                        host.endsWith("-spclient.spotify.com") ||
                        host.endsWith(".spotify.com")
                    )
                    if (!allowed) {
                        val errJson = org.json.JSONObject().apply { put("error", "Disallowed host") }
                        val js = "window.__mpProxyResolve && window.__mpProxyResolve(${org.json.JSONObject.quote(reqId)}, $errJson)"
                        activity.runOnUiThread { activity.webViewRef?.evaluateJavascript(js, null) }
                        return@execute
                    }

                    val upperMethod = method.uppercase().ifBlank { "GET" }
                    val conn = (java.net.URL(url).openConnection() as java.net.HttpURLConnection).apply {
                        requestMethod = upperMethod
                        connectTimeout = 15000
                        readTimeout = 20000
                        instanceFollowRedirects = true
                        setRequestProperty("User-Agent", DESKTOP_WEB_USER_AGENT)
                        setRequestProperty("Origin", "https://open.spotify.com")
                        setRequestProperty("Referer", "https://open.spotify.com/")
                    }

                    val cookies = runCatching { android.webkit.CookieManager.getInstance()?.getCookie(url) }.getOrNull()
                    if (!cookies.isNullOrBlank()) {
                        conn.setRequestProperty("Cookie", cookies)
                    }

                    var hasContentType = false
                    if (headersJson.isNotBlank()) {
                        val hObj = org.json.JSONObject(headersJson)
                        val keys = hObj.keys()
                        while (keys.hasNext()) {
                            val k = keys.next()
                            val v = hObj.optString(k, "")
                            val kl = k.lowercase()
                            if (kl == "x-requested-with" || kl == "accept-encoding" || kl == "content-length" ||
                                kl == "host" || kl == "connection" || kl.startsWith("sec-")) {
                                continue
                            }
                            if (kl == "content-type" && v.isNotBlank()) hasContentType = true
                            conn.setRequestProperty(k, v)
                        }
                    }

                    // Strip ad manifest formats during Harmony device registration (Myspoti AdBlock pattern)
                    val outboundBody = if (
                        body != null &&
                        activity.adBlockNativeEnabled &&
                        upperMethod == "POST" &&
                        url.substringBefore('?').endsWith("/track-playback/v1/devices")
                    ) {
                        activity.stripAdFormatsFromRegistration(body)
                    } else {
                        body
                    }

                    if (outboundBody != null && upperMethod != "GET" && upperMethod != "HEAD") {
                        if (!hasContentType) {
                            conn.setRequestProperty("Content-Type", "application/json")
                        }
                        conn.doOutput = true
                        val bytes = outboundBody.toByteArray(Charsets.UTF_8)
                        conn.setFixedLengthStreamingMode(bytes.size)
                        conn.outputStream.use { it.write(bytes) }
                    }

                    val statusCode = conn.responseCode
                    val statusMsg = conn.responseMessage ?: ""
                    val rawBytes = try {
                        val stream = if (statusCode < 400) conn.inputStream else (conn.errorStream ?: conn.inputStream)
                        stream?.use { it.readBytes() } ?: ByteArray(0)
                    } catch (_: Exception) {
                        ByteArray(0)
                    }
                    val bodyText = rawBytes.toString(Charsets.UTF_8)

                    val respHeaders = org.json.JSONObject()
                    for ((hk, hvList) in conn.headerFields) {
                        if (hk == null || hvList == null) continue
                        val hkl = hk.lowercase()
                        if (hkl == "transfer-encoding" || hkl == "content-encoding" || hkl == "content-length" || hkl == "connection" || hkl == "set-cookie") {
                            continue
                        }
                        respHeaders.put(hk, hvList.joinToString(", "))
                    }

                    val resObj = org.json.JSONObject().apply {
                        put("status", statusCode)
                        put("statusText", statusMsg)
                        put("headers", respHeaders)
                        put("body", bodyText)
                    }
                    val js = "window.__mpProxyResolve && window.__mpProxyResolve(${org.json.JSONObject.quote(reqId)}, $resObj)"
                    activity.runOnUiThread {
                        try {
                            activity.webViewRef?.evaluateJavascript(js, null)
                        } catch (_: Exception) { }
                    }
                } catch (e: Exception) {
                    val errJson = org.json.JSONObject().apply { put("error", e.message ?: "proxy error") }
                    val js = "window.__mpProxyResolve && window.__mpProxyResolve(${org.json.JSONObject.quote(reqId)}, $errJson)"
                    activity.runOnUiThread {
                        try {
                            activity.webViewRef?.evaluateJavascript(js, null)
                        } catch (_: Exception) { }
                    }
                }
            }
        }

        private fun isPrivateLocalHost(host: String): Boolean {
            val h = host.lowercase().trim()
            if (h == "localhost" || h == "127.0.0.1" || h == "10.0.2.2" || h == "::1") return true
            if (h.startsWith("192.168.") || h.startsWith("10.")) return true
            if (h.startsWith("172.")) {
                val seg = h.removePrefix("172.").substringBefore('.').toIntOrNull() ?: -1
                if (seg in 16..31) return true
            }
            return false
        }

        private fun emitJsCallback(fnName: String, reqId: String, obj: JSONObject) {
            val js = "window.$fnName && window.$fnName(${JSONObject.quote(reqId)}, $obj)"
            activity.runOnUiThread {
                try {
                    activity.webViewRef?.evaluateJavascript(js, null)
                } catch (_: Exception) { }
            }
        }

        @JavascriptInterface
        fun checkLocalLlm(reqId: String, endpointUrl: String) {
            proxyExecutor.execute {
                try {
                    val clean = endpointUrl.trim().trimEnd('/')
                    val tagsUrl = when {
                        clean.endsWith("/api/chat") -> clean.removeSuffix("/api/chat") + "/api/tags"
                        clean.endsWith("/api/generate") -> clean.removeSuffix("/api/generate") + "/api/tags"
                        clean.endsWith("/v1/chat/completions") -> clean.removeSuffix("/v1/chat/completions") + "/v1/models"
                        clean.endsWith("/api") -> "$clean/tags"
                        clean.endsWith("/v1") -> "$clean/models"
                        else -> "$clean/api/tags"
                    }
                    val parsed = Uri.parse(tagsUrl)
                    val scheme = parsed.scheme?.lowercase() ?: ""
                    val host = parsed.host?.lowercase() ?: ""
                    if ((scheme != "http" && scheme != "https") || !isPrivateLocalHost(host)) {
                        emitJsCallback("__mpLlmResolve", reqId, JSONObject().apply {
                            put("ok", false)
                            put("error", "Local AI URL must point to localhost or LAN IP")
                        })
                        return@execute
                    }
                    val conn = (URL(tagsUrl).openConnection() as HttpURLConnection).apply {
                        requestMethod = "GET"
                        connectTimeout = 3500
                        readTimeout = 4500
                        setRequestProperty("Accept", "application/json")
                    }
                    val code = conn.responseCode
                    val stream = if (code >= 400) conn.errorStream else conn.inputStream
                    val txt = stream?.bufferedReader(StandardCharsets.UTF_8)?.use { it.readText() } ?: ""
                    conn.disconnect()
                    emitJsCallback("__mpLlmResolve", reqId, JSONObject().apply {
                        put("ok", code in 200..299)
                        put("status", code)
                        put("body", txt)
                    })
                } catch (e: Exception) {
                    emitJsCallback("__mpLlmResolve", reqId, JSONObject().apply {
                        put("ok", false)
                        put("error", e.message ?: "Local AI unreachable")
                    })
                }
            }
        }

        @JavascriptInterface
        fun callLocalLlm(reqId: String, endpointUrl: String, model: String, systemPrompt: String, userPrompt: String) {
            proxyExecutor.execute {
                try {
                    val clean = endpointUrl.trim()
                    val parsed = Uri.parse(clean)
                    val scheme = parsed.scheme?.lowercase() ?: ""
                    val host = parsed.host?.lowercase() ?: ""
                    if ((scheme != "http" && scheme != "https") || !isPrivateLocalHost(host)) {
                        emitJsCallback("__mpLlmResolve", reqId, JSONObject().apply {
                            put("ok", false)
                            put("error", "Local AI URL must point to localhost or LAN IP")
                        })
                        return@execute
                    }
                    val isOpenAi = clean.contains("/v1/chat/completions")
                    val msgs = JSONArray().apply {
                        put(JSONObject().apply { put("role", "system"); put("content", systemPrompt) })
                        put(JSONObject().apply { put("role", "user"); put("content", userPrompt) })
                    }
                    val payload = JSONObject().apply {
                        put("model", model.ifBlank { "llama3.2" })
                        put("stream", false)
                        if (!isOpenAi) put("format", "json")
                        put("messages", msgs)
                    }
                    val conn = (URL(clean).openConnection() as HttpURLConnection).apply {
                        requestMethod = "POST"
                        connectTimeout = 5000
                        readTimeout = 22000
                        doOutput = true
                        setRequestProperty("Content-Type", "application/json")
                        setRequestProperty("Accept", "application/json")
                    }
                    conn.outputStream.use { os ->
                        os.write(payload.toString().toByteArray(StandardCharsets.UTF_8))
                    }
                    val code = conn.responseCode
                    val stream = if (code >= 400) conn.errorStream else conn.inputStream
                    val txt = stream?.bufferedReader(StandardCharsets.UTF_8)?.use { it.readText() } ?: ""
                    conn.disconnect()
                    emitJsCallback("__mpLlmResolve", reqId, JSONObject().apply {
                        put("ok", code in 200..299)
                        put("status", code)
                        put("body", txt)
                    })
                } catch (e: Exception) {
                    emitJsCallback("__mpLlmResolve", reqId, JSONObject().apply {
                        put("ok", false)
                        put("error", e.message ?: "Local AI call failed")
                    })
                }
            }
        }

        @JavascriptInterface
        fun savePrefsJson(json: String) {
            try {
                activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit()
                    .putString("app_prefs_json", json)
                    .commit()
            } catch (_: Exception) { }
        }

        @JavascriptInterface
        fun getPrefsJson(): String {
            return try {
                activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
                    .getString("app_prefs_json", "") ?: ""
            } catch (_: Exception) {
                ""
            }
        }

        @JavascriptInterface
        fun prepareLoginUa() {
            activity.runOnUiThread {
                try {
                    val wv = activity.webViewRef ?: return@runOnUiThread
                    activity.applyUserAgentForMode(wv.settings, useMobile = true)
                } catch (_: Exception) { }
            }
        }

        @JavascriptInterface
        fun setVoiceCommands(enabled: Boolean): Boolean {
            return activity.configureVoiceCommands(enabled)
        }

        @JavascriptInterface
        fun isVoiceCommandsSupported(): Boolean {
            return try {
                SpeechRecognizer.isRecognitionAvailable(activity)
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun setVoiceDiagnosticMode(diag: Boolean) {
            activity.voiceDiagMode = diag
            activity.voiceConsecutiveErrors = 0
            activity.voiceIdleFocusStolenBlocked = false
            activity.mainHandler.post {
                if (diag || activity.voiceCmdEnabled) {
                    activity.startVoiceListeningLoop()
                } else {
                    activity.stopVoiceListeningLoop()
                }
            }
        }

        @JavascriptInterface
        fun setAdBlockEnabled(enabled: Boolean) {
            activity.adBlockNativeEnabled = enabled
        }

        @JavascriptInterface
        fun triggerVoiceCommand(): Boolean {
            return activity.triggerManualVoiceCommand()
        }

        @JavascriptInterface
        fun cancelVoiceCommand() {
            activity.mainHandler.post {
                activity.cancelManualVoiceCapture()
            }
        }

        @JavascriptInterface
        fun restartVoiceRecognizer() {
            activity.voiceConsecutiveErrors = 0
            activity.voiceIdleFocusStolenBlocked = false
            activity.mainHandler.post {
                activity.stopVoiceListeningLoop()
                if (activity.voiceCmdEnabled || activity.voiceDiagMode || activity.voiceOneShotCapture) {
                    activity.mainHandler.postDelayed({ activity.startVoiceListeningLoop() }, 180L)
                }
            }
        }

        @JavascriptInterface
        fun setVoiceWakeWord(word: String) {
            val clean = word.lowercase().replace(Regex("[^a-z0-9]"), "").trim().ifEmpty { "music" }
            activity.voiceWakeWord = clean
            activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit()
                .putString("hw_voice_wake", clean)
                .apply()
            if (activity.voiceCmdEnabled || activity.voiceDiagMode || activity.voiceOneShotCapture) {
                activity.mainHandler.post {
                    activity.stopVoiceListeningLoop()
                    activity.mainHandler.postDelayed({ activity.startVoiceListeningLoop() }, 180L)
                }
            }
        }

        @JavascriptInterface
        fun adjustMediaVolume(delta: Int): Boolean {
            return try {
                val am = activity.getSystemService(Context.AUDIO_SERVICE) as? android.media.AudioManager ?: return false
                val dir = if (delta >= 0) android.media.AudioManager.ADJUST_RAISE else android.media.AudioManager.ADJUST_LOWER
                am.adjustStreamVolume(android.media.AudioManager.STREAM_MUSIC, dir, android.media.AudioManager.FLAG_SHOW_UI)
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun applyNativeAudioFx(preset: String, bassBoost: Boolean, spatialMode: String) {
            activity.mainHandler.post {
                activity.applyNativeHardwareFx(preset, bassBoost, spatialMode, null)
            }
        }

        @JavascriptInterface
        fun applyNativeAudioFxCustom(preset: String, bassBoost: Boolean, spatialMode: String, bandsJson: String) {
            applyNativeAudioFxCustom(preset, bassBoost, spatialMode, bandsJson, activity.current8dSpeed, activity.lastPlayingState)
        }

        @JavascriptInterface
        fun applyNativeAudioFxCustom(
            preset: String,
            bassBoost: Boolean,
            spatialMode: String,
            bandsJson: String,
            speed8d: String,
            playing: Boolean
        ) {
            val customDb = runCatching {
                val arr = JSONArray(bandsJson)
                FloatArray(5) { idx -> arr.optDouble(idx, 0.0).toFloat().coerceIn(-12f, 12f) }
            }.getOrNull()
            activity.current8dSpeed = when (speed8d.lowercase()) {
                "slow", "fast" -> speed8d.lowercase()
                else -> "normal"
            }
            if (playing) activity.lastPlayingState = true
            activity.pendingFxRunnable?.let { activity.mainHandler.removeCallbacks(it) }
            val r = Runnable {
                activity.applyNativeHardwareFx(preset, bassBoost, spatialMode, customDb)
            }
            activity.pendingFxRunnable = r
            activity.mainHandler.postDelayed(r, 35L)
        }

        @JavascriptInterface
        fun getAudioPipelineJson(): String {
            return activity.buildAudioPipelineTelemetryJson()
        }

        @JavascriptInterface
        fun getVoiceStatusJson(): String {
            val perm = ContextCompat.checkSelfPermission(activity, Manifest.permission.RECORD_AUDIO) ==
                PackageManager.PERMISSION_GRANTED
            val sup = runCatching { SpeechRecognizer.isRecognitionAvailable(activity) }.getOrDefault(false)
            val onDev = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
                runCatching { SpeechRecognizer.isOnDeviceRecognitionAvailable(activity) }.getOrDefault(false)
            return JSONObject().apply {
                put("enabled", activity.voiceCmdEnabled)
                put("supported", sup)
                put("onDeviceAvailable", onDev)
                put("usingOnDevice", activity.voiceUsingOnDevice && onDev)
                put("permissionGranted", perm)
                put("listening", activity.voiceListening)
                put("wakeWord", activity.voiceWakeWord)
            }.toString()
        }

        @JavascriptInterface
        fun getDisplayRefreshRate(): Float {
            return activity.currentRefreshRateHz
        }

        @JavascriptInterface
        fun getMaxRefreshRate(): Float {
            return activity.maxSupportedRefreshRateHz
        }

        @JavascriptInterface
        fun getSupportedRefreshRatesJson(): String {
            val arr = JSONArray()
            for (r in activity.getSupportedRefreshRatesList()) {
                arr.put(r)
            }
            return JSONObject().apply {
                put("current", activity.currentRefreshRateHz.toDouble())
                put("max", activity.maxSupportedRefreshRateHz.toDouble())
                put("preferred", activity.preferredRefreshHz.toDouble())
                put("supported", arr)
            }.toString()
        }

        @JavascriptInterface
        fun setPreferredRefreshRate(hz: Float) {
            activity.preferredRefreshHz = if (hz > 10f) hz else 0f
            activity.getSharedPreferences("mp_prefs", Context.MODE_PRIVATE)
                .edit()
                .putFloat("ui_preferred_hz", activity.preferredRefreshHz)
                .apply()
            activity.mainHandler.post {
                activity.applyWindowRefreshRatePreference()
                activity.syncDisplayRefreshRate(true)
            }
        }

        @JavascriptInterface
        fun openExternalUrl(url: String): Boolean {
            val trimmed = url.trim()
            if (!trimmed.startsWith("https://")) return false
            return try {
                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(trimmed)).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                activity.runOnUiThread {
                    try {
                        activity.startActivity(intent)
                    } catch (_: Exception) { }
                }
                true
            } catch (_: Exception) {
                false
            }
        }
    }

    private fun captureIntentAction(intent: Intent?) {
        if (intent == null) return
        if (intent.getBooleanExtra("auto_resume", false)) {
            pendingDeepLink = "lucentapp://resume"
            return
        }
        val dataStr = intent.dataString
        if (!dataStr.isNullOrBlank()) {
            pendingDeepLink = dataStr
        }
    }

    fun dispatchPendingDeepLink() {
        val dl = pendingDeepLink ?: return
        if (!uiBooted) return
        val quoted = JSONObject.quote(dl)
        runOnUiThread {
            webViewRef?.evaluateJavascript(
                "window.__mpHandleDeepLink && window.__mpHandleDeepLink($quoted)",
                null
            )
        }
        pendingDeepLink = null
    }

    fun triggerAlarmPlayback() {
        runOnUiThread {
            webViewRef?.evaluateJavascript(
                "window.__mpHandleDeepLink && window.__mpHandleDeepLink('lucentapp://alarm/play')",
                null
            )
        }
    }

    private fun updateShakeSensorRegistration() {
        if (!shakeSkipEnabled) {
            unregisterShakeSensor()
            return
        }
        if (shakeListener != null) return
        val sm = getSystemService(Context.SENSOR_SERVICE) as? SensorManager ?: return
        val accel = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER) ?: return
        sensorManager = sm
        val listener = object : SensorEventListener {
            override fun onSensorChanged(ev: SensorEvent) {
                val gx = ev.values[0] / SensorManager.GRAVITY_EARTH
                val gy = ev.values[1] / SensorManager.GRAVITY_EARTH
                val gz = ev.values[2] / SensorManager.GRAVITY_EARTH
                val gForce = sqrt((gx * gx + gy * gy + gz * gz).toDouble())
                if (gForce > 2.45) {
                    val now = System.currentTimeMillis()
                    if (now - lastShakeTs > 1400L) {
                        lastShakeTs = now
                        handleMediaAction(MediaNotificationReceiver.ACTION_NEXT)
                    }
                }
            }
            override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) { }
        }
        shakeListener = listener
        sm.registerListener(listener, accel, SensorManager.SENSOR_DELAY_UI)
    }

    private fun unregisterShakeSensor() {
        val l = shakeListener
        if (l != null) {
            try { sensorManager?.unregisterListener(l) } catch (_: Exception) { }
            shakeListener = null
        }
    }

    private fun getActiveDisplay(): Display? {
        return try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                display ?: (getSystemService(Context.DISPLAY_SERVICE) as? DisplayManager)?.getDisplay(Display.DEFAULT_DISPLAY)
            } else {
                @Suppress("DEPRECATION")
                windowManager.defaultDisplay
            }
        } catch (_: Exception) {
            null
        }
    }

    private fun getSupportedRefreshRatesList(): List<Int> {
        val disp = getActiveDisplay() ?: return listOf(60)
        val rates = linkedSetOf<Int>()
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val activeMode = disp.mode
                for (mode in disp.supportedModes) {
                    if (activeMode == null || (mode.physicalWidth == activeMode.physicalWidth && mode.physicalHeight == activeMode.physicalHeight)) {
                        rates.add(mode.refreshRate.roundToInt())
                    }
                }
            }
        } catch (_: Exception) { }
        if (rates.isEmpty()) {
            rates.add(disp.refreshRate.roundToInt().coerceAtLeast(60))
        }
        return rates.sorted()
    }

    private fun applyWindowRefreshRatePreference() {
        val disp = getActiveDisplay() ?: return
        try {
            val lp = window.attributes
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                if (preferredRefreshHz > 10f) {
                    val activeMode = disp.mode
                    val bestMode = disp.supportedModes
                        .filter { activeMode == null || (it.physicalWidth == activeMode.physicalWidth && it.physicalHeight == activeMode.physicalHeight) }
                        .minByOrNull { kotlin.math.abs(it.refreshRate - preferredRefreshHz) }
                    lp.preferredDisplayModeId = bestMode?.modeId ?: 0
                } else {
                    // 0 = let Android / phone OS dynamically drive display refresh rate (60Hz/90Hz/120Hz/144Hz/LTPO)
                    lp.preferredDisplayModeId = 0
                }
            }
            @Suppress("DEPRECATION")
            lp.preferredRefreshRate = if (preferredRefreshHz > 10f) preferredRefreshHz else currentRefreshRateHz
            window.attributes = lp
            if (Build.VERSION.SDK_INT >= 35) {
                val targetRate = if (preferredRefreshHz > 10f) preferredRefreshHz else currentRefreshRateHz
                try { webViewRef?.requestedFrameRate = targetRate } catch (_: Exception) { }
            }
        } catch (_: Exception) { }
    }

    private fun registerDisplayRefreshListener() {
        if (displayListenerRegistered) return
        val dm = getSystemService(Context.DISPLAY_SERVICE) as? DisplayManager ?: return
        displayManager = dm
        try {
            dm.registerDisplayListener(displayListener, mainHandler)
            displayListenerRegistered = true
        } catch (_: Exception) { }
    }

    private fun unregisterDisplayRefreshListener() {
        if (!displayListenerRegistered) return
        try { displayManager?.unregisterDisplayListener(displayListener) } catch (_: Exception) { }
        displayListenerRegistered = false
    }

    private fun syncDisplayRefreshRate(notifyWebView: Boolean) {
        val disp = getActiveDisplay() ?: return
        val activeHz = try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                disp.mode?.refreshRate ?: disp.refreshRate
            } else {
                disp.refreshRate
            }
        } catch (_: Exception) {
            60f
        }.coerceAtLeast(30f)
        val rates = getSupportedRefreshRatesList()
        val maxHz = (rates.maxOrNull()?.toFloat() ?: activeHz).coerceAtLeast(activeHz)
        val changed = kotlin.math.abs(activeHz - currentRefreshRateHz) >= 1f || kotlin.math.abs(maxHz - maxSupportedRefreshRateHz) >= 1f
        currentRefreshRateHz = activeHz
        maxSupportedRefreshRateHz = maxHz
        applyWindowRefreshRatePreference()
        if (notifyWebView || changed) {
            val arrJson = JSONArray(rates).toString()
            mainHandler.post {
                try {
                    webViewRef?.evaluateJavascript(
                        "window.__mpOnDisplayRefreshRate && window.__mpOnDisplayRefreshRate(${activeHz}, ${maxHz}, $arrJson, ${preferredRefreshHz})",
                        null
                    )
                } catch (_: Exception) { }
            }
        }
    }

    private fun emitVoiceStateToJs(
        enabled: Boolean = voiceCmdEnabled,
        armed: Boolean = System.currentTimeMillis() < voiceArmedUntil,
        cmd: String = "",
        query: String = "",
        heard: String = "",
        errorMsg: String = "",
        isPartial: Boolean = false,
        timedOut: Boolean = false,
        diagWake: Boolean = false,
        diagAction: String = ""
    ) {
        val obj = JSONObject().apply {
            put("enabled", enabled)
            put("armed", armed)
            put("timeoutMs", VOICE_ARMED_TIMEOUT_MS)
            put("engine", if (voiceUsingOnDevice && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) "on-device" else "standard")
            put("listening", voiceListening)
            put("diag", voiceDiagMode)
            put("wakeWord", voiceWakeWord)
            if (isPartial) put("partial", true)
            if (timedOut) put("timedOut", true)
            if (diagWake) put("diagWake", true)
            if (diagAction.isNotEmpty()) put("diagAction", diagAction)
            if (cmd.isNotEmpty()) put("cmd", cmd)
            if (query.isNotEmpty()) put("query", query)
            if (heard.isNotEmpty()) put("heard", heard)
            if (errorMsg.isNotEmpty()) put("error", errorMsg)
        }
        mainHandler.post {
            try {
                webViewRef?.evaluateJavascript(
                    "window.__mpOnVoiceState && window.__mpOnVoiceState($obj)",
                    null
                )
            } catch (_: Exception) { }
        }
    }

    private fun configureVoiceCommands(enabled: Boolean): Boolean {
        voiceCmdEnabled = enabled
        getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit()
            .putBoolean("hw_voice_cmd", enabled)
            .apply()
        if (!enabled) {
            voiceArmedUntil = 0L
            voiceDiagMode = false
            pendingVoicePlayQuery = null
            mainHandler.removeCallbacks(pendingPlayRunnable)
            mainHandler.post { stopVoiceListeningLoop() }
            emitVoiceStateToJs(enabled = false, armed = false)
            return true
        }
        val available = try { SpeechRecognizer.isRecognitionAvailable(this) } catch (_: Exception) { false }
        if (!available) {
            voiceCmdEnabled = false
            getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit().putBoolean("hw_voice_cmd", false).apply()
            emitVoiceStateToJs(enabled = false, armed = false, errorMsg = "unsupported")
            return false
        }
        val granted = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) ==
            PackageManager.PERMISSION_GRANTED
        if (!granted) {
            mainHandler.post {
                try {
                    ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.RECORD_AUDIO), 103)
                } catch (_: Exception) { }
            }
            return true
        }
        voiceConsecutiveErrors = 0
        voiceIdleFocusStolenBlocked = false
        voiceUsingOnDevice = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
            runCatching { SpeechRecognizer.isOnDeviceRecognitionAvailable(this) }.getOrDefault(false)
        if (voiceUsingOnDevice) {
            mainHandler.post { startVoiceListeningLoop() }
        }
        emitVoiceStateToJs(enabled = true, armed = false)
        return true
    }

    private fun startVoiceListeningLoop() {
        mainHandler.removeCallbacks(restartVoiceRunnable)
        mainHandler.removeCallbacks(voiceWatchdogRunnable)
        if ((!voiceCmdEnabled && !voiceOneShotCapture && !voiceDiagMode) || !voiceResumed || isFinishing || isDestroyed) return
        if (!voiceOneShotCapture && !voiceDiagMode) {
            if (voiceIdleFocusStolenBlocked) return
            val hasOnDev = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
                runCatching { SpeechRecognizer.isOnDeviceRecognitionAvailable(this) }.getOrDefault(false)
            if (!hasOnDev) {
                // Avoid hammering cloud Google SpeechRecognizer in background, which steals Android AudioFocus and pauses music randomly.
                return
            }
            voiceUsingOnDevice = true
        }
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return
        val available = try { SpeechRecognizer.isRecognitionAvailable(this) } catch (_: Exception) { false }
        if (!available) return
        if (voiceListening) return

        try {
            if (speechRecognizer == null) {
                val canOnDevice = voiceUsingOnDevice && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
                    runCatching { SpeechRecognizer.isOnDeviceRecognitionAvailable(this) }.getOrDefault(false)
                val sr = if (canOnDevice) {
                    runCatching { SpeechRecognizer.createOnDeviceSpeechRecognizer(this) }.getOrNull()
                } else {
                    null
                } ?: run {
                    voiceUsingOnDevice = false
                    SpeechRecognizer.createSpeechRecognizer(this)
                }
                speechRecognizer = sr?.apply {
                    setRecognitionListener(object : RecognitionListener {
                        override fun onReadyForSpeech(params: Bundle?) {
                            mainHandler.removeCallbacks(voiceWatchdogRunnable)
                            mainHandler.postDelayed(voiceWatchdogRunnable, 12000L)
                        }
                        override fun onBeginningOfSpeech() {
                            mainHandler.removeCallbacks(voiceWatchdogRunnable)
                            mainHandler.postDelayed(voiceWatchdogRunnable, 10000L)
                        }
                        override fun onRmsChanged(rmsdB: Float) {
                            val now = System.currentTimeMillis()
                            if (now - lastVoiceRmsEmitTs < 50L) return
                            lastVoiceRmsEmitTs = now
                            val norm = ((rmsdB - 1.0f) / 9.0f).coerceIn(0f, 1f)
                            if (norm <= 0.02f && !voiceOneShotCapture && now > voiceArmedUntil && !voiceDiagMode) return
                            mainHandler.post {
                                webViewRef?.evaluateJavascript(
                                    "window.__mpOnVoiceRms && window.__mpOnVoiceRms($norm)",
                                    null
                                )
                            }
                        }
                        override fun onBufferReceived(buffer: ByteArray?) { }
                        override fun onEndOfSpeech() { }
                        override fun onEvent(eventType: Int, params: Bundle?) { }
                        override fun onError(error: Int) {
                            mainHandler.removeCallbacks(voiceWatchdogRunnable)
                            voiceListening = false
                            if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                                voiceCmdEnabled = false
                                voiceOneShotCapture = false
                                getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit().putBoolean("hw_voice_cmd", false).apply()
                                emitVoiceStateToJs(enabled = false, armed = false, errorMsg = "permission")
                                return
                            }
                            if (!voiceUsingOnDevice && (error == SpeechRecognizer.ERROR_NETWORK || error == SpeechRecognizer.ERROR_NETWORK_TIMEOUT || error == SpeechRecognizer.ERROR_SERVER)) {
                                val hasOnDev = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
                                    runCatching { SpeechRecognizer.isOnDeviceRecognitionAvailable(this@MainActivity) }.getOrDefault(false)
                                if (hasOnDev) {
                                    voiceUsingOnDevice = true
                                    try { speechRecognizer?.destroy() } catch (_: Exception) { }
                                    speechRecognizer = null
                                    if ((voiceCmdEnabled || voiceDiagMode || voiceOneShotCapture) && voiceResumed) {
                                        mainHandler.postDelayed(restartVoiceRunnable, 120L)
                                        return
                                    }
                                }
                            } else if (voiceUsingOnDevice && (error == 12 || error == 13 || error == 14)) {
                                voiceUsingOnDevice = false
                                voiceConsecutiveErrors = 0
                                try { speechRecognizer?.destroy() } catch (_: Exception) { }
                                speechRecognizer = null
                                if (voiceCmdEnabled && !voiceOneShotCapture && !voiceDiagMode) {
                                    // Retry after backoff instead of permanently shutting off wake word.
                                    mainHandler.postDelayed(restartVoiceRunnable, 2400L)
                                    return
                                }
                            } else if (error == SpeechRecognizer.ERROR_CLIENT || error == SpeechRecognizer.ERROR_AUDIO || error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY) {
                                voiceConsecutiveErrors++
                                try { speechRecognizer?.destroy() } catch (_: Exception) { }
                                speechRecognizer = null
                            } else if (error != SpeechRecognizer.ERROR_NO_MATCH && error != SpeechRecognizer.ERROR_SPEECH_TIMEOUT) {
                                voiceConsecutiveErrors++
                            } else {
                                voiceConsecutiveErrors = 0
                            }
                            if (voiceOneShotCapture && !voiceDiagMode && (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT || error == SpeechRecognizer.ERROR_AUDIO || voiceConsecutiveErrors >= 2)) {
                                finishVoiceCaptureOnTimeoutOrError(if (error == SpeechRecognizer.ERROR_AUDIO) "mic_error" else "no_match")
                                return
                            }
                            if ((voiceCmdEnabled || voiceDiagMode || (voiceOneShotCapture && voiceConsecutiveErrors < 2)) && voiceResumed) {
                                val delay = if (!voiceDiagMode && !voiceOneShotCapture) {
                                    if (!voiceUsingOnDevice || voiceIdleFocusStolenBlocked) return
                                    when (error) {
                                        SpeechRecognizer.ERROR_RECOGNIZER_BUSY, SpeechRecognizer.ERROR_CLIENT, SpeechRecognizer.ERROR_AUDIO ->
                                            if (voiceConsecutiveErrors >= 4) 3000L else 950L
                                        SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> 260L
                                        else -> 800L
                                    }
                                } else {
                                    when (error) {
                                        SpeechRecognizer.ERROR_RECOGNIZER_BUSY, SpeechRecognizer.ERROR_CLIENT, SpeechRecognizer.ERROR_AUDIO -> 260L
                                        SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> 180L
                                        else -> 550L
                                    }
                                }
                                mainHandler.postDelayed(restartVoiceRunnable, delay)
                            }
                        }
                        override fun onPartialResults(partialResults: Bundle?) {
                            val list = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) ?: return
                            voiceConsecutiveErrors = 0
                            processVoiceResults(list, isFinal = false)
                        }
                        override fun onResults(results: Bundle?) {
                            mainHandler.removeCallbacks(voiceWatchdogRunnable)
                            voiceListening = false
                            voiceConsecutiveErrors = 0
                            val list = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                            if (!list.isNullOrEmpty()) {
                                processVoiceResults(list, isFinal = true)
                            } else if (voiceOneShotCapture) {
                                finishVoiceCaptureOnTimeoutOrError("no_match")
                                return
                            }
                            if (voiceOneShotCapture && !voiceDiagMode) {
                                if (System.currentTimeMillis() < voiceArmedUntil && voiceResumed) {
                                    mainHandler.postDelayed(restartVoiceRunnable, 120L)
                                }
                                return
                            }
                            if ((voiceCmdEnabled || voiceDiagMode) && voiceResumed) {
                                val armedActive = System.currentTimeMillis() < voiceArmedUntil
                                mainHandler.postDelayed(restartVoiceRunnable, if (voiceDiagMode || armedActive) 120L else 260L)
                            } else {
                                stopVoiceListeningLoop()
                            }
                        }
                    })
                }
            }
            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault().toLanguageTag())
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, voiceUsingOnDevice)
                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, packageName)
                putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1400L)
                putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 700L)
                putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 950L)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    val bias = arrayListOf(
                        "hey music",
                        "hey jarvis",
                        "ok tunes",
                        "hey beat",
                        voiceWakeWord,
                        "hey $voiceWakeWord",
                        "ok $voiceWakeWord",
                        "songs by",
                        "volume up",
                        "volume down",
                        "go back",
                        "continue",
                        "play",
                        "pause",
                        "stop",
                        "skip",
                        "next",
                        "back",
                        "previous",
                        "resume"
                    )
                    putStringArrayListExtra("android.speech.extra.BIASING_STRINGS", bias)
                }
            }
            if (!voiceOneShotCapture && !voiceDiagMode) {
                voiceIdleStartTs = System.currentTimeMillis()
            }
            voiceListening = true
            speechRecognizer?.startListening(intent)
        } catch (_: Exception) {
            voiceListening = false
            if (voiceOneShotCapture) {
                finishVoiceCaptureOnTimeoutOrError("mic_error")
            } else if ((voiceCmdEnabled || voiceDiagMode) && voiceResumed) {
                mainHandler.postDelayed(restartVoiceRunnable, 850L)
            }
        }
    }

    private fun stopVoiceListeningLoop() {
        mainHandler.removeCallbacks(restartVoiceRunnable)
        mainHandler.removeCallbacks(disarmVoiceRunnable)
        mainHandler.removeCallbacks(voiceWatchdogRunnable)
        mainHandler.removeCallbacks(pendingPlayRunnable)
        mainHandler.removeCallbacks(pendingWakeRunnable)
        pendingVoicePlayQuery = null
        pendingWakePhrase = null
        voiceListening = false
        try { speechRecognizer?.stopListening() } catch (_: Exception) { }
        try { speechRecognizer?.cancel() } catch (_: Exception) { }
        try { speechRecognizer?.destroy() } catch (_: Exception) { }
        speechRecognizer = null
    }

    private fun bumpVoiceArmedWindow() {
        voiceArmedUntil = System.currentTimeMillis() + VOICE_ARMED_TIMEOUT_MS
        mainHandler.removeCallbacks(disarmVoiceRunnable)
        mainHandler.postDelayed(disarmVoiceRunnable, VOICE_ARMED_TIMEOUT_MS + 100L)
    }

    private fun cancelManualVoiceCapture() {
        finishVoiceCaptureOnTimeoutOrError("cancel")
    }

    private fun finishVoiceCaptureOnTimeoutOrError(reason: String) {
        voiceArmedUntil = 0L
        lastVoiceDisarmTs = System.currentTimeMillis()
        voiceOneShotCapture = false
        val shouldResume = pausedPlaybackForVoice && !voiceCommandExecuted
        pausedPlaybackForVoice = false
        voiceCommandExecuted = false
        mainHandler.removeCallbacks(disarmVoiceRunnable)
        mainHandler.removeCallbacks(pendingPlayRunnable)
        pendingVoicePlayQuery = null
        if (shouldResume) {
            dispatchJsAction("play")
        }
        emitVoiceStateToJs(
            enabled = voiceCmdEnabled,
            armed = false,
            timedOut = reason == "timeout",
            errorMsg = if (reason == "timeout" || reason == "cancel") "" else reason
        )
        stopVoiceListeningLoop()
        if ((voiceCmdEnabled || voiceDiagMode) && voiceResumed) {
            mainHandler.postDelayed(restartVoiceRunnable, 450L)
        }
    }

    private fun triggerManualVoiceCommand(): Boolean {
        val granted = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) ==
            PackageManager.PERMISSION_GRANTED
        if (!granted) {
            mainHandler.post {
                try {
                    ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.RECORD_AUDIO), 103)
                } catch (_: Exception) { }
            }
            return false
        }
        val available = try { SpeechRecognizer.isRecognitionAvailable(this) } catch (_: Exception) { false }
        if (!available) return false
        val hasOnDev = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
            runCatching { SpeechRecognizer.isOnDeviceRecognitionAvailable(this) }.getOrDefault(false)
        voiceResumed = true
        voiceIdleFocusStolenBlocked = false
        voiceCommandExecuted = false
        voiceUsingOnDevice = hasOnDev
        voiceConsecutiveErrors = 0
        mainHandler.post {
            // Never pause music playback on voice wake/mic open (works seamlessly on earphones & speaker).
            pausedPlaybackForVoice = false
            stopVoiceListeningLoop()
            voiceOneShotCapture = true
            voiceArmedUntil = System.currentTimeMillis() + VOICE_ARMED_TIMEOUT_MS
            mainHandler.removeCallbacks(disarmVoiceRunnable)
            mainHandler.postDelayed(disarmVoiceRunnable, VOICE_ARMED_TIMEOUT_MS + 100L)
            emitVoiceStateToJs(enabled = true, armed = true, heard = "Speak now…", diagWake = true)
            mainHandler.postDelayed({
                if (voiceOneShotCapture && voiceResumed) startVoiceListeningLoop()
            }, 140L)
        }
        return true
    }

    private fun isWakeWord(w: String): Boolean {
        val active = voiceWakeWord
        if (w == active) return true
        return when (active) {
            "buddy" -> w == "buddy" || w == "badi" || w == "body" || w == "bobby" || w == "buddies"
            "jarvis" -> w == "jarvis" || w == "jarviz" || w == "service"
            "player" -> w == "player" || w == "players" || w == "prayer"
            "echo" -> w == "echo" || w == "eko" || w == "ecco"
            "tunes" -> w == "tunes" || w == "tune"
            "beat" -> w == "beat" || w == "beats"
            else -> w == "music" || w == "musics" || w == "musik" || w == "jarvis" || w == "tunes" || w == "beat" || w == "buddy" || w == "player"
        }
    }

    private fun detectWakePhraseInText(cleanLower: String): Int {
        val wakePhrases = linkedSetOf("hey music", "hey jarvis", "ok tunes", "okay tunes", "hey beat").apply {
            if (voiceWakeWord.isNotBlank()) {
                add("hey $voiceWakeWord")
                add("ok $voiceWakeWord")
                add("okay $voiceWakeWord")
                add("hi $voiceWakeWord")
            }
        }
        for (wp in wakePhrases) {
            val idx = cleanLower.indexOf(wp)
            if (idx >= 0) return idx + wp.length
        }
        return -1
    }

    private fun isWakePhraseCandidate(words: List<String>): Boolean {
        if (words.isEmpty() || words.size > 4) return false
        if (words.size == 1) {
            return isWakeWord(words[0])
        }
        if (words.size == 2 && isWakeWord(words[0])) return true
        val prefix = words[0]
        if (prefix == "hey" || prefix == "ok" || prefix == "okay" || prefix == "hi" || prefix == "hello") {
            return isWakeWord(words[1])
        }
        return false
    }

    private fun parseWakePrefixEndIndex(words: List<String>): Int {
        if (words.isEmpty()) return -1
        if (words.size >= 2 &&
            (words[0] == "hey" || words[0] == "ok" || words[0] == "okay" || words[0] == "hi" || words[0] == "hello") &&
            isWakeWord(words[1])
        ) {
            return 1
        }
        // Allow selected wake word directly (standalone "music" or with command "music skip") in normal & diagnostic mode
        if (isWakeWord(words[0]) && words.size <= 6) return 0
        if (words.size <= 8) {
            for (i in 0 until words.size - 1) {
                if ((words[i] == "hey" || words[i] == "ok" || words[i] == "okay" || words[i] == "hi") && isWakeWord(words[i + 1])) {
                    return i + 1
                }
            }
        }
        return -1
    }

    private fun parseVoiceIntent(words: List<String>): Triple<String, String, String>? {
        if (words.isEmpty()) return null
        val joined = words.joinToString(" ")
        if (Regex("""\bvolume\s+up\b|\b(increase|raise)\s+(?:the\s+)?volume\b|\blouder\b""").containsMatchIn(joined)) {
            return Triple("volumeUp", "volume up", "")
        }
        if (Regex("""\bvolume\s+down\b|\b(decrease|lower|reduce)\s+(?:the\s+)?volume\b|\bquieter\b""").containsMatchIn(joined)) {
            return Triple("volumeDown", "volume down", "")
        }
        if (Regex("""\bgo\s+back\b""").containsMatchIn(joined)) {
            return Triple("prev", "go back", "")
        }
        for (i in words.indices.reversed()) {
            when (words[i]) {
                "skip", "next", "forward", "change" -> return Triple("next", "skip", "")
                "back", "previous", "prev", "rewind", "last" -> return Triple("prev", words[i], "")
                "pause", "stop", "wait" -> return Triple("pause", words[i], "")
                "resume", "continue" -> return Triple("play", "resume", "")
                "like", "favorite", "favourite", "love", "save", "heart" -> return Triple("toggleLike", "like", "")
                "shuffle" -> return Triple("shuffle", "shuffle", "")
                "repeat", "loop" -> return Triple("repeat", "repeat", "")
            }
        }
        val playIdx = words.indexOfFirst { it == "play" || it == "start" || it == "search" || it == "find" || it == "listen" }
        if (playIdx >= 0) {
            val rawTail = if (playIdx + 1 < words.size) {
                words.subList(playIdx + 1, words.size).filter {
                    !isWakeWord(it) && it != "the" && it != "song" && it != "track" && it != "music" && it != "for" && it != "to"
                }.joinToString(" ").trim()
            } else {
                ""
            }
            if (rawTail.isNotEmpty()) {
                return Triple("playQuery", "play $rawTail", rawTail)
            }
            return Triple("play", "play", "")
        }
        return null
    }

    private fun processVoiceResults(candidates: List<String>, isFinal: Boolean) {
        val now = System.currentTimeMillis()
        val isArmedOrDiag = voiceDiagMode || now <= voiceArmedUntil
        // Check all top N-best candidates for wake word + command matches so slight phoneme variations still trigger cleanly
        val inspectList = if (isArmedOrDiag) candidates else candidates.take(4)
        for (raw in inspectList) {
            val clean = raw.lowercase().replace(Regex("[^a-z0-9\\s]"), " ").trim()
            if (clean.isEmpty()) continue
            val words = clean.split(Regex("\\s+")).filter { it.isNotBlank() }
            if (words.isEmpty()) continue

            if (voiceDiagMode) {
                emitVoiceStateToJs(enabled = true, armed = now < voiceArmedUntil, heard = clean, isPartial = !isFinal)
            }

            val wakePhraseEnd = detectWakePhraseInText(clean)
            val wakeIdx = if (voiceDiagMode) words.indexOfFirst { isWakeWord(it) } else parseWakePrefixEndIndex(words)
            if (wakePhraseEnd >= 0 || wakeIdx >= 0) {
                val tailFromPhrase = if (wakePhraseEnd >= 0) clean.substring(wakePhraseEnd).trim() else ""
                if (isFinal && !voiceDiagMode && tailFromPhrase.isNotEmpty()) {
                    lastVoiceCmdTs = now
                    voiceArmedUntil = 0L
                    lastVoiceDisarmTs = now
                    voiceOneShotCapture = false
                    pausedPlaybackForVoice = false
                    mainHandler.removeCallbacks(disarmVoiceRunnable)
                    mainHandler.removeCallbacks(pendingPlayRunnable)
                    pendingVoicePlayQuery = null
                    val quotedFull = JSONObject.quote(clean)
                    mainHandler.post {
                        webViewRef?.evaluateJavascript(
                            "window.__mpVoiceHandleNativeTranscript && window.__mpVoiceHandleNativeTranscript($quotedFull, true)",
                            null
                        )
                    }
                    stopVoiceListeningLoop()
                    if (voiceCmdEnabled && voiceResumed && !voiceDiagMode) {
                        mainHandler.postDelayed(restartVoiceRunnable, 650L)
                    }
                    return
                }
                val tailWords = if (tailFromPhrase.isNotEmpty()) tailFromPhrase.split(Regex("\\s+")).filter { it.isNotBlank() } else if (wakeIdx >= 0 && wakeIdx + 1 < words.size) words.subList(wakeIdx + 1, words.size) else emptyList()
                val intent = parseVoiceIntent(tailWords) ?: if (voiceDiagMode) parseVoiceIntent(words) else null
                if (intent != null) {
                    mainHandler.removeCallbacks(pendingWakeRunnable)
                    pendingWakePhrase = null
                    val (action, label, query) = intent
                    if (action == "play" || action == "playQuery") {
                        if (!isFinal && now - lastVoiceDisarmTs < 2200L) return
                        pendingVoicePlayQuery = query
                        mainHandler.removeCallbacks(pendingPlayRunnable)
                        if (isFinal) {
                            pendingPlayRunnable.run()
                        } else {
                            bumpVoiceArmedWindow()
                            emitVoiceStateToJs(enabled = true, armed = true, heard = clean, isPartial = true)
                            mainHandler.postDelayed(pendingPlayRunnable, 620L)
                        }
                        return
                    }
                    if (now - lastVoiceCmdTs < 950L) return
                    lastVoiceCmdTs = now
                    voiceArmedUntil = 0L
                    lastVoiceDisarmTs = now
                    mainHandler.removeCallbacks(disarmVoiceRunnable)
                    mainHandler.removeCallbacks(pendingPlayRunnable)
                    pendingVoicePlayQuery = null
                    executeVoiceAction(action, label, clean)
                    return
                }
                // Only arm on clean standalone wake phrase, never on 4+ word lyrics
                if (!voiceDiagMode && !isWakePhraseCandidate(words)) {
                    mainHandler.removeCallbacks(pendingWakeRunnable)
                    pendingWakePhrase = null
                    continue
                }
                if (now - lastVoiceDisarmTs < 1500L) {
                    return
                }
                if (now - lastVoiceArmedTokenTs >= 800L) {
                    if (isFinal || voiceDiagMode) {
                        mainHandler.removeCallbacks(pendingWakeRunnable)
                        pendingWakePhrase = null
                        lastVoiceArmedTokenTs = now
                        bumpVoiceArmedWindow()
                        emitVoiceStateToJs(enabled = true, armed = true, heard = clean, diagWake = true)
                    } else if (pendingWakePhrase != clean) {
                        // Brief 140ms confirmation delay so speaker lyrics >= 4 words cancel before pausing playback
                        pendingWakePhrase = clean
                        mainHandler.removeCallbacks(pendingWakeRunnable)
                        mainHandler.postDelayed(pendingWakeRunnable, 140L)
                    }
                }
                return
            } else {
                mainHandler.removeCallbacks(pendingWakeRunnable)
                pendingWakePhrase = null
            }

            if (now <= voiceArmedUntil) {
                if (isFinal && !voiceDiagMode && clean.isNotEmpty()) {
                    lastVoiceCmdTs = now
                    voiceArmedUntil = 0L
                    lastVoiceDisarmTs = now
                    voiceOneShotCapture = false
                    pausedPlaybackForVoice = false
                    mainHandler.removeCallbacks(disarmVoiceRunnable)
                    mainHandler.removeCallbacks(pendingPlayRunnable)
                    pendingVoicePlayQuery = null
                    val quotedText = JSONObject.quote(clean)
                    mainHandler.post {
                        webViewRef?.evaluateJavascript(
                            "window.__mpVoiceHandleNativeTranscript && window.__mpVoiceHandleNativeTranscript($quotedText, true)",
                            null
                        )
                    }
                    stopVoiceListeningLoop()
                    if (voiceCmdEnabled && voiceResumed && !voiceDiagMode) {
                        mainHandler.postDelayed(restartVoiceRunnable, 650L)
                    }
                    return
                }
                val intent = parseVoiceIntent(words)
                if (intent != null) {
                    val (action, label, query) = intent
                    if (action == "play" || action == "playQuery") {
                        pendingVoicePlayQuery = query
                        mainHandler.removeCallbacks(pendingPlayRunnable)
                        if (isFinal) {
                            pendingPlayRunnable.run()
                        } else {
                            emitVoiceStateToJs(enabled = true, armed = true, heard = clean, isPartial = true)
                            mainHandler.postDelayed(pendingPlayRunnable, 620L)
                        }
                        return
                    }
                    if (now - lastVoiceCmdTs < 950L) return
                    lastVoiceCmdTs = now
                    voiceArmedUntil = 0L
                    lastVoiceDisarmTs = now
                    mainHandler.removeCallbacks(disarmVoiceRunnable)
                    mainHandler.removeCallbacks(pendingPlayRunnable)
                    pendingVoicePlayQuery = null
                    executeVoiceAction(action, label, clean)
                    return
                }
                if (voiceOneShotCapture && !voiceDiagMode && isFinal && clean.length >= 2) {
                    val songQ = words.filter { !isWakeWord(it) && it != "the" && it != "song" }.joinToString(" ").trim()
                    if (songQ.length >= 2) {
                        lastVoiceCmdTs = now
                        voiceArmedUntil = 0L
                        lastVoiceDisarmTs = now
                        mainHandler.removeCallbacks(disarmVoiceRunnable)
                        mainHandler.removeCallbacks(pendingPlayRunnable)
                        pendingVoicePlayQuery = null
                        executeVoiceAction("playQuery:$songQ", "play $songQ", clean, songQ)
                        return
                    }
                }
                emitVoiceStateToJs(enabled = true, armed = true, heard = clean, isPartial = true)
            }
            if (isFinal) break
        }
    }

    private fun executeVoiceAction(jsAction: String, label: String, heard: String, query: String = "") {
        if (voiceDiagMode) {
            emitVoiceStateToJs(
                enabled = true,
                armed = false,
                cmd = label,
                query = query,
                heard = heard,
                diagAction = jsAction
            )
            return
        }
        voiceCommandExecuted = true
        voiceOneShotCapture = false
        pausedPlaybackForVoice = false
        when {
            jsAction.startsWith("playQuery:") -> {
                val qStr = jsAction.removePrefix("playQuery:")
                val quoted = JSONObject.quote(qStr)
                mainHandler.post {
                    webViewRef?.evaluateJavascript(
                        "window.__mpVoicePlayQuery && window.__mpVoicePlayQuery($quoted)",
                        null
                    )
                }
                emitVoiceStateToJs(enabled = voiceCmdEnabled, armed = false, cmd = label, query = qStr, heard = heard)
            }
            jsAction == "volumeUp" -> {
                val am = getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                am?.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_RAISE, AudioManager.FLAG_SHOW_UI)
                emitVoiceStateToJs(enabled = voiceCmdEnabled, armed = false, cmd = label, heard = heard)
            }
            jsAction == "volumeDown" -> {
                val am = getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                am?.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_LOWER, AudioManager.FLAG_SHOW_UI)
                emitVoiceStateToJs(enabled = voiceCmdEnabled, armed = false, cmd = label, heard = heard)
            }
            jsAction == "next" -> {
                handleMediaAction(MediaNotificationReceiver.ACTION_NEXT)
                emitVoiceStateToJs(enabled = voiceCmdEnabled, armed = false, cmd = label, heard = heard)
            }
            jsAction == "prev" -> {
                handleMediaAction(MediaNotificationReceiver.ACTION_PREV)
                emitVoiceStateToJs(enabled = voiceCmdEnabled, armed = false, cmd = label, heard = heard)
            }
            jsAction == "pause" -> {
                dispatchJsAction("pause")
                emitVoiceStateToJs(enabled = voiceCmdEnabled, armed = false, cmd = label, heard = heard)
            }
            jsAction == "play" -> {
                dispatchJsAction("play")
                emitVoiceStateToJs(enabled = voiceCmdEnabled, armed = false, cmd = label, heard = heard)
            }
            jsAction == "toggleLike" -> {
                handleMediaAction(MediaNotificationReceiver.ACTION_TOGGLE_LIKE)
                emitVoiceStateToJs(enabled = voiceCmdEnabled, armed = false, cmd = label, heard = heard)
            }
            jsAction == "shuffle" -> {
                dispatchJsAction("toggleShuffle")
                emitVoiceStateToJs(enabled = voiceCmdEnabled, armed = false, cmd = label, heard = heard)
            }
            jsAction == "repeat" -> {
                dispatchJsAction("toggleRepeat")
                emitVoiceStateToJs(enabled = voiceCmdEnabled, armed = false, cmd = label, heard = heard)
            }
            else -> return
        }
        stopVoiceListeningLoop()
        if ((voiceCmdEnabled || voiceDiagMode) && voiceResumed) {
            mainHandler.postDelayed(restartVoiceRunnable, 550L)
        }
    }

    private fun stripAdFormatsFromRegistration(rawBody: String): String {
        return try {
            val root = org.json.JSONObject(rawBody)
            val device = root.optJSONObject("device") ?: return rawBody
            val caps = device.optJSONObject("capabilities") ?: return rawBody
            val formats = caps.optJSONArray("manifest_formats") ?: return rawBody
            val kept = org.json.JSONArray()
            var removed = false
            for (i in 0 until formats.length()) {
                val fmt = formats.optString(i, "")
                if (fmt == "manifest_urls_audio_ad" || fmt == "file_urls_mp3") {
                    removed = true
                } else {
                    kept.put(formats.get(i))
                }
            }
            if (!removed) return rawBody
            caps.put("manifest_formats", kept)
            root.toString()
        } catch (_: Exception) {
            rawBody
        }
    }

    private fun applyNativeHardwareFx(
        preset: String,
        bassBoost: Boolean,
        spatialMode: String,
        customDb: FloatArray? = null
    ) {
        try {
            val bandsDb = customDb ?: when (preset.lowercase()) {
                "bass" -> floatArrayOf(8.5f, 5.5f, 0.5f, -0.5f, 1.0f)
                "vocal" -> floatArrayOf(-3.0f, 0.5f, 5.0f, 6.0f, 2.0f)
                "treble" -> floatArrayOf(-1.5f, 0f, 2.5f, 5.5f, 8.0f)
                "electronic" -> floatArrayOf(6.0f, 3.0f, -1.5f, 4.0f, 6.0f)
                "rock" -> floatArrayOf(4.5f, 2.0f, -1.5f, 3.5f, 5.5f)
                "atmos" -> floatArrayOf(4.0f, -1.5f, 1.5f, 3.5f, 4.5f)
                else -> floatArrayOf(0f, 0f, 0f, 0f, 0f)
            }
            val cleanSpatial = when (spatialMode.lowercase()) {
                "8d" -> "8d"
                "atmos" -> "atmos"
                else -> "off"
            }
            currentEqPreset = preset.lowercase()
            currentBassBoost = bassBoost
            currentSpatialMode = cleanSpatial
            currentBandsDb = bandsDb.copyOf()

            val anyEq = bandsDb.any { kotlin.math.abs(it) > 0.25f }
            val useFx = anyEq || currentEqPreset != "flat" || bassBoost || cleanSpatial != "off"
            val fxSig = if (!useFx) "off" else "$currentEqPreset|$bassBoost|$cleanSpatial|$current8dSpeed|${bandsDb.joinToString(",")}"
            if (fxSig == lastNativeFxSig) {
                if (cleanSpatial == "8d" && lastPlayingState && !orbit8dRunning) startNative8dOrbit()
                return
            }
            lastNativeFxSig = fxSig
            if (!useFx) {
                pauseNative8dOrbit(resetBalance = true)
                releaseNativeAudioFx()
                return
            }
            var dpApplied = false
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                runCatching {
                    val freqs = floatArrayOf(60f, 230f, 910f, 3600f, 14000f)
                    if (nativeDynamics == null) {
                        // Use time-domain IIR resolution so Bluetooth A2DP (e.g. earphones) streams cleanly with zero FFT frame lag.
                        val cfg = DynamicsProcessing.Config.Builder(
                            DynamicsProcessing.VARIANT_FAVOR_TIME_RESOLUTION,
                            2,
                            true, 5,
                            false, 0,
                            false, 0,
                            false
                        ).build()
                        nativeDynamics = DynamicsProcessing(0, 0, cfg)
                    }
                    val dp = nativeDynamics as? DynamicsProcessing
                    if (dp != null) {
                        if (!dp.enabled) dp.enabled = true
                        for (ch in 0..1) {
                            dp.setInputGainbyChannel(ch, 0f)
                            val preEq = DynamicsProcessing.Eq(true, true, 5)
                            for (i in 0 until 5) {
                                val boost = if (bassBoost && i == 0) 5.0f else if (bassBoost && i == 1) 2.5f else 0f
                                val atmosDelta = if (cleanSpatial == "atmos") floatArrayOf(2.0f, -0.8f, 0.6f, 1.8f, 2.5f)[i] else 0f
                                val gain = (bandsDb[i] + boost + atmosDelta).coerceIn(-12f, 12f)
                                preEq.setBand(i, DynamicsProcessing.EqBand(true, freqs[i], gain))
                            }
                            dp.setPreEqByChannelIndex(ch, preEq)
                        }
                        dpApplied = true
                    }
                }
            }
            if (dpApplied) {
                runCatching { if (nativeEqualizer?.enabled == true) nativeEqualizer?.enabled = false }
                runCatching { if (nativeBassBoost?.enabled == true) nativeBassBoost?.enabled = false }
            } else {
                if (nativeEqualizer == null) {
                    nativeEqualizer = runCatching { Equalizer(0, 0) }.getOrNull()
                }
                nativeEqualizer?.let { eq ->
                    runCatching {
                        if (!eq.enabled) eq.enabled = true
                        val n = eq.numberOfBands.toInt()
                        val minLv = eq.bandLevelRange[0].toInt()
                        val maxLv = eq.bandLevelRange[1].toInt()
                        for (b in 0 until n) {
                            val idx = (b * (bandsDb.size - 1)) / maxOf(1, n - 1)
                            val boost = if (bassBoost && b == 0) 400 else 0
                            val mB = (bandsDb[idx] * 100f).toInt() + boost
                            eq.setBandLevel(b.toShort(), mB.coerceIn(minLv, maxLv).toShort())
                        }
                    }
                }
                if (bassBoost || cleanSpatial != "off") {
                    if (nativeBassBoost == null) {
                        nativeBassBoost = runCatching { BassBoost(0, 0) }.getOrNull()
                    }
                    nativeBassBoost?.let { bb ->
                        runCatching {
                            if (!bb.enabled) bb.enabled = true
                            bb.setStrength(if (bassBoost) 600 else 280)
                        }
                    }
                } else {
                    runCatching { if (nativeBassBoost?.enabled == true) nativeBassBoost?.enabled = false }
                }
            }
            if ((cleanSpatial == "atmos" || cleanSpatial == "8d") && !dpApplied) {
                if (nativeVirtualizer == null) {
                    nativeVirtualizer = runCatching { Virtualizer(0, 0) }.getOrNull()
                }
                nativeVirtualizer?.let { v ->
                    runCatching {
                        if (!v.enabled) v.enabled = true
                        v.setStrength(if (cleanSpatial == "8d") 700 else 420)
                    }
                }
            } else {
                runCatching { if (nativeVirtualizer?.enabled == true) nativeVirtualizer?.enabled = false }
            }
            if (cleanSpatial == "8d") {
                if (lastPlayingState) startNative8dOrbit() else updateNative8dOrbitStep()
            } else {
                pauseNative8dOrbit(resetBalance = true)
            }
        } catch (_: Exception) { }
    }

    private fun startNative8dOrbit() {
        if (currentSpatialMode != "8d" || orbit8dRunning) return
        orbit8dLastMs = System.currentTimeMillis()
        orbit8dRunning = true
        mainHandler.removeCallbacks(orbit8dRunnable)
        mainHandler.post(orbit8dRunnable)
    }

    private fun pauseNative8dOrbit(resetBalance: Boolean) {
        orbit8dRunning = false
        mainHandler.removeCallbacks(orbit8dRunnable)
        if (resetBalance && Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            orbit8dPan = 0f
            orbit8dAngleDeg = 0
            runCatching {
                val dp = nativeDynamics as? DynamicsProcessing ?: return@runCatching
                val freqs = floatArrayOf(60f, 230f, 910f, 3600f, 14000f)
                for (ch in 0..1) {
                    dp.setInputGainbyChannel(ch, 0f)
                    val preEq = DynamicsProcessing.Eq(true, true, 5)
                    for (i in 0 until 5) {
                        val boost = if (currentBassBoost && i == 0) 5.0f else if (currentBassBoost && i == 1) 2.5f else 0f
                        val gain = (currentBandsDb.getOrElse(i) { 0f } + boost).coerceIn(-12f, 12f)
                        preEq.setBand(i, DynamicsProcessing.EqBand(true, freqs[i], gain))
                    }
                    dp.setPreEqByChannelIndex(ch, preEq)
                }
            }
        }
    }

    private fun updateNative8dOrbitStep() {
        if (currentSpatialMode != "8d" || Build.VERSION.SDK_INT < Build.VERSION_CODES.P) return
        val dp = nativeDynamics as? DynamicsProcessing ?: return
        val nowMs = System.currentTimeMillis()
        val dtSec = ((nowMs - if (orbit8dLastMs > 0L) orbit8dLastMs else nowMs) / 1000.0).coerceIn(0.015, 0.14)
        orbit8dLastMs = nowMs
        val period = when (current8dSpeed) {
            "fast" -> 4.2
            "slow" -> 10.5
            else -> 6.8
        }
        orbit8dTheta = (orbit8dTheta + (2.0 * PI * dtSec) / period) % (2.0 * PI)
        val pan = sin(orbit8dTheta).toFloat()
        val frontBack = cos(orbit8dTheta).toFloat()
        orbit8dPan = pan
        orbit8dAngleDeg = ((orbit8dTheta * 180.0 / PI).roundToInt() % 360 + 360) % 360

        // Acoustic 8D HRTF model: smooth per-channel gain attenuation without resetting Eq biquad filters inside the orbit tick (prevents BT earphone audio lag).
        val rightGainDb = if (pan >= 0f) 1.0f + pan * 1.0f else -((-pan) * 14.5f)
        val leftGainDb = if (pan <= 0f) 1.0f + (-pan) * 1.0f else -(pan * 14.5f)
        val depthTrimDb = if (frontBack < 0f) frontBack * 1.4f else frontBack * 0.4f

        runCatching {
            if (!dp.enabled) dp.enabled = true
            dp.setInputGainbyChannel(0, (leftGainDb + depthTrimDb).coerceIn(-16f, 2.5f))
            dp.setInputGainbyChannel(1, (rightGainDb + depthTrimDb).coerceIn(-16f, 2.5f))
        }
    }

    private fun buildAudioPipelineTelemetryJson(): String {
        val am = getSystemService(Context.AUDIO_SERVICE) as? AudioManager
        val outRate = am?.getProperty(AudioManager.PROPERTY_OUTPUT_SAMPLE_RATE)?.toIntOrNull() ?: 48000
        val outFrames = am?.getProperty(AudioManager.PROPERTY_OUTPUT_FRAMES_PER_BUFFER)?.toIntOrNull() ?: 256
        var outDevice = "Phone Speaker"
        if (am != null) {
            val devs = runCatching { am.getDevices(AudioManager.GET_DEVICES_OUTPUTS) }.getOrNull()
            if (devs != null) {
                val bt = devs.firstOrNull {
                    it.type == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP ||
                    it.type == AudioDeviceInfo.TYPE_BLE_HEADSET ||
                    it.type == AudioDeviceInfo.TYPE_BLE_SPEAKER
                }
                val wired = devs.firstOrNull {
                    it.type == AudioDeviceInfo.TYPE_WIRED_HEADPHONES ||
                    it.type == AudioDeviceInfo.TYPE_WIRED_HEADSET ||
                    it.type == AudioDeviceInfo.TYPE_USB_HEADSET ||
                    it.type == AudioDeviceInfo.TYPE_USB_DEVICE
                }
                val picked = bt ?: wired
                if (picked != null) {
                    outDevice = picked.productName?.toString()?.takeIf { it.isNotBlank() } ?: when (picked.type) {
                        AudioDeviceInfo.TYPE_BLUETOOTH_A2DP, AudioDeviceInfo.TYPE_BLE_HEADSET -> "Bluetooth Headphones"
                        AudioDeviceInfo.TYPE_WIRED_HEADPHONES, AudioDeviceInfo.TYPE_WIRED_HEADSET -> "Wired Headphones"
                        AudioDeviceInfo.TYPE_USB_HEADSET, AudioDeviceInfo.TYPE_USB_DEVICE -> "USB Audio DAC"
                        else -> "External Output"
                    }
                }
            }
        }
        val dpOn = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P && (nativeDynamics as? DynamicsProcessing)?.enabled == true
        val eqOn = nativeEqualizer?.enabled == true
        val virtOn = nativeVirtualizer?.enabled == true
        val bandsArr = JSONArray().apply {
            for (v in currentBandsDb) put(v.toDouble())
        }
        return JSONObject().apply {
            put("outputSampleRateHz", outRate)
            put("framesPerBuffer", outFrames)
            put("outputDevice", outDevice)
            put("backend", if (dpOn) "Android DynamicsProcessing (Session 0)" else if (eqOn) "Android Equalizer (Session 0)" else "Direct Hardware AudioTrack")
            put("dynamicsEnabled", dpOn)
            put("equalizerEnabled", eqOn)
            put("virtualizerEnabled", virtOn)
            put("spatialMode", currentSpatialMode)
            put("speed8d", current8dSpeed)
            put("eqPreset", currentEqPreset)
            put("bassBoost", currentBassBoost)
            put("orbitRunning", orbit8dRunning)
            put("orbitAngleDeg", orbit8dAngleDeg)
            put("orbitPan", orbit8dPan.toDouble())
            put("bandsDb", bandsArr)
        }.toString()
    }

    private fun releaseNativeAudioFx() {
        orbit8dRunning = false
        mainHandler.removeCallbacks(orbit8dRunnable)
        lastNativeFxSig = "off"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            runCatching { (nativeDynamics as? DynamicsProcessing)?.release() }
        }
        runCatching { nativeEqualizer?.release() }
        runCatching { nativeBassBoost?.release() }
        runCatching { nativeVirtualizer?.release() }
        nativeDynamics = null
        nativeEqualizer = null
        nativeBassBoost = null
        nativeVirtualizer = null
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == 103) {
            if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                voiceCmdEnabled = true
                getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit().putBoolean("hw_voice_cmd", true).apply()
                emitVoiceStateToJs(enabled = true, armed = false)
                if (voiceCmdEnabled || voiceDiagMode || voiceOneShotCapture) {
                    mainHandler.post { startVoiceListeningLoop() }
                }
            } else {
                voiceCmdEnabled = false
                getSharedPreferences("mp_prefs", Context.MODE_PRIVATE).edit().putBoolean("hw_voice_cmd", false).apply()
                emitVoiceStateToJs(enabled = false, armed = false, errorMsg = "permission")
            }
        }
    }

    private class SpotifyWebViewClient(
        private val inner: WebViewClient,
        private val activity: MainActivity
    ) : WebViewClient() {
        private var mainFrameRetryCount = 0

        private fun isAdAudioHostUrl(url: String): Boolean {
            if (!activity.adBlockNativeEnabled) return false
            val lower = url.lowercase()
            if (lower.startsWith("https://open.spotify.com/__local_audio/")) return false
            val host = try { Uri.parse(lower).host ?: "" } catch (_: Exception) { "" }
            if (host == "adstudio-assets.scdn.co" || host.endsWith(".adstudio-assets.scdn.co")) return true
            if (host == "ads-fa.scdn.co" || host == "ads-fa.spotify.com") return true
            return (host.contains("audio-fa") || host.contains("audio-ak") || host.contains("video-fa")) && lower.contains("/ad")
        }

        private fun isAdBlockUrl(url: String): Boolean {
            if (!activity.adBlockNativeEnabled) return false
            val lower = url.lowercase()
            if (lower.startsWith("https://open.spotify.com/__local_audio/")) return false
            if (lower.contains("accounts.spotify.com") || lower.contains("recaptcha") || lower.contains("/license") || lower.contains("widevine") || lower.contains("/storage-resolve/") || lower.contains("/track-playback/")) {
                return false
            }
            val host = try { Uri.parse(lower).host ?: "" } catch (_: Exception) { "" }
            val isSpotifyAdEndpoint =
                (host.endsWith("spclient.spotify.com") || host == "spclient.wg.spotify.com") &&
                    (lower.contains("/ads/") || lower.contains("/ad-logic/") || lower.contains("/ads-") ||
                     lower.contains("/ad-break") || lower.contains("/ads-config") ||
                     lower.contains("/sponsored-playlist/") || lower.contains("/sponsorship") || lower.contains("/ad-play"))
            if (isSpotifyAdEndpoint) return true
            if (host.startsWith("adeventmetrics") || host.startsWith("adeventtracker") ||
                host == "ads.spotify.com" || host == "pixel.spotify.com" || host == "log2.spotify.com" ||
                host.contains("quicksilver.spotify.com")) return true
            return lower.contains("doubleclick.net") ||
                lower.contains("googlesyndication.com") ||
                lower.contains("googleadservices.com") ||
                lower.contains("moatads.com") ||
                lower.contains("2mdn.net") ||
                lower.contains("amazon-adsystem.com") ||
                lower.contains("scorecardresearch.com") ||
                lower.contains("demdex.net") ||
                lower.contains("adnxs.com") ||
                lower.contains("pubmatic.com") ||
                lower.contains("rubiconproject.com")
        }

        private fun isCookieConsentUrl(url: String): Boolean {
            val lower = url.lowercase()
            val host = try { Uri.parse(lower).host ?: "" } catch (_: Exception) { "" }
            if (host == "cdn.cookielaw.org" || host.endsWith(".cookielaw.org")) return true
            if (host == "geolocation.onetrust.com" || host == "optanon.blob.core.windows.net") return true
            return lower.contains("/otsdkstub") || (host.contains("onetrust") && lower.contains("/consent"))
        }

        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
            val url = request.url?.toString() ?: ""
            if (isCookieConsentUrl(url)) {
                return WebResourceResponse(
                    "application/javascript",
                    "UTF-8",
                    200,
                    "OK",
                    mapOf(
                        "Access-Control-Allow-Origin" to "*",
                        "Cache-Control" to "public, max-age=3600"
                    ),
                    ByteArrayInputStream("/* blocked consent */".toByteArray(StandardCharsets.UTF_8))
                )
            }
            if (isAdAudioHostUrl(url)) {
                // Refused like BlockedByClient so Harmony immediately emits jssdk_playback_error and advances past the ad.
                return WebResourceResponse(
                    "text/plain",
                    "UTF-8",
                    403,
                    "Blocked",
                    mapOf("Cache-Control" to "no-store"),
                    ByteArrayInputStream(ByteArray(0))
                )
            }
            if (isAdBlockUrl(url)) {
                val emptyJson = "{\"ads\":[],\"ad_slots\":[],\"slots\":[],\"enabled\":false}"
                return WebResourceResponse(
                    "application/json",
                    "UTF-8",
                    200,
                    "OK",
                    mapOf(
                        "Access-Control-Allow-Origin" to "https://open.spotify.com",
                        "Cache-Control" to "no-store"
                    ),
                    ByteArrayInputStream(emptyJson.toByteArray(StandardCharsets.UTF_8))
                )
            }
            if (url.startsWith("https://open.spotify.com/__local_audio/")) {
                val mediaId = url.substringAfter("__local_audio/").substringBefore('?').toLongOrNull()
                if (mediaId != null) {
                    return try {
                        val contentUri = ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, mediaId)
                        val mime = activity.contentResolver.getType(contentUri) ?: "audio/mpeg"
                        val stream = activity.contentResolver.openInputStream(contentUri)
                        if (stream != null) {
                            WebResourceResponse(
                                mime,
                                null,
                                200,
                                "OK",
                                mapOf(
                                    "Access-Control-Allow-Origin" to "https://open.spotify.com",
                                    "Cache-Control" to "no-store"
                                ),
                                stream
                            )
                        } else {
                            null
                        }
                    } catch (_: Exception) {
                        null
                    }
                }
            }
            return inner.shouldInterceptRequest(view, request)
        }

        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            val url = request.url?.toString() ?: ""
            val blocked = inner.shouldOverrideUrlLoading(view, request)
            if (blocked) return true
            if (request.isForMainFrame && activity.syncUaForUrl(view, url)) {
                view.loadUrl(url)
                return true
            }
            return false
        }

        override fun onPageStarted(view: WebView, url: String, favicon: Bitmap?) {
            if (activity.syncUaForUrl(view, url) && url.startsWith("https://")) {
                view.stopLoading()
                view.loadUrl(url)
                return
            }
            inner.onPageStarted(view, url, favicon)
        }

        override fun doUpdateVisitedHistory(view: WebView, url: String, isReload: Boolean) {
            inner.doUpdateVisitedHistory(view, url, isReload)
        }

        override fun onPageFinished(view: WebView, url: String) {
            mainFrameRetryCount = 0
            if (url.startsWith("https://")) {
                activity.lastStableUrl = url
            }
            inner.onPageFinished(view, url)
            activity.syncDisplayRefreshRate(true)
            activity.dispatchPendingDeepLink()
            try {
                view.evaluateJavascript(
                    "(function(){try{var s=document.getElementById('mp-cookie-hide-style');if(!s&&document.head){s=document.createElement('style');s.id='mp-cookie-hide-style';s.textContent='#onetrust-consent-sdk,#onetrust-banner-sdk,.onetrust-pc-dark-filter,[id^=\"onetrust-\"]{display:none!important;visibility:hidden!important;pointer-events:none!important;}';document.head.appendChild(s);}var b=document.getElementById('onetrust-accept-btn-handler');if(b)b.click();var sdk=document.getElementById('onetrust-consent-sdk');if(sdk)sdk.remove();}catch(e){}})();",
                    null
                )
            } catch (_: Exception) { }
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame && mainFrameRetryCount < 2) {
                mainFrameRetryCount++
                val targetUrl = request.url?.toString() ?: activity.lastStableUrl
                view.postDelayed({
                    try { view.loadUrl(targetUrl) } catch (_: Exception) { }
                }, 800L)
                return
            }
            inner.onReceivedError(view, request, error)
        }

        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            activity.uiBooted = false
            view.post {
                try { view.loadUrl(activity.lastStableUrl) } catch (_: Exception) { }
            }
            return true
        }
    }

    companion object {
        var instance: MainActivity? = null
        @Volatile
        var hadDestroyInProcess: Boolean = false
        @Volatile
        var currentNotification: Notification? = null
        const val CHANNEL_ID = "spotify_playback_channel"
        const val NOTIFICATION_ID = 1001

        fun shouldKeepWebViewAlive(): Boolean {
            val act = instance ?: return MediaPlaybackService.isForegroundRunning
            if (act.isFinishing || act.isDestroyed) return false
            if (act.lastPlayingState || MediaPlaybackService.isForegroundRunning) return true
            return (System.currentTimeMillis() - act.lastPlayingTrueTs) < 15_000L
        }
        private var defaultMobileUaMetadata: androidx.webkit.UserAgentMetadata? = null

        private val desktopUaMetadata: androidx.webkit.UserAgentMetadata by lazy {
            androidx.webkit.UserAgentMetadata.Builder()
                .setBrandVersionList(
                    listOf(
                        androidx.webkit.UserAgentMetadata.BrandVersion.Builder()
                            .setBrand("Google Chrome")
                            .setMajorVersion("131")
                            .setFullVersion("131.0.6778.205")
                            .build(),
                        androidx.webkit.UserAgentMetadata.BrandVersion.Builder()
                            .setBrand("Chromium")
                            .setMajorVersion("131")
                            .setFullVersion("131.0.6778.205")
                            .build(),
                        androidx.webkit.UserAgentMetadata.BrandVersion.Builder()
                            .setBrand("Not_A Brand")
                            .setMajorVersion("24")
                            .setFullVersion("24.0.0.0")
                            .build()
                    )
                )
                .setFullVersion("131.0.6778.205")
                .setPlatform("Windows")
                .setPlatformVersion("15.0.0")
                .setArchitecture("x86")
                .setModel("")
                .setMobile(false)
                .setBitness(64)
                .setWow64(false)
                .build()
        }

        private const val USER_AGENT = "SpotifyMusicPlayer/2.0 (Android)"
        private const val DESKTOP_WEB_USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    }
}
