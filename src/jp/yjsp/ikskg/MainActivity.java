package jp.yjsp.ikskg;

import android.Manifest;
import android.app.Activity;
import android.app.ActivityManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Debug;
import android.os.Environment;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.provider.Settings;
import android.util.Base64;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;
import org.vosk.LibVosk;
import org.vosk.LogLevel;
import org.vosk.Model;
import org.vosk.Recognizer;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Locale;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

public class MainActivity extends Activity {
    private static final int REQ_FILE = 101;
    private static final int REQ_NOTIF = 102;
    private static final int REQ_MIC = 103;
    private static final int NOTIF_ID = 810;
    private static final String CHANNEL_ID = "yjsp";

    private WebView web;
    private SpeechRecognizer speechRecognizer = null;
    private String voiceCbId = null;
    private String voiceLang = "zh-CN";
    private String pendingVoiceCb = null;
    private String pendingVoiceLang = null;
    private String pendingVoiceEngine = "system";
    private volatile boolean voskRunning = false;
    private Thread voskThread = null;
    private volatile AudioRecord voskAudio = null;
    private ValueCallback<Uri[]> pendingFiles = null;
    private String[] pendingNotify = null;
    private MediaPlayer sfx = null;

    private String acceptMimeType(String token) {
        if (token == null) return null;
        String t = token.trim().toLowerCase(Locale.ROOT);
        if (t.isEmpty()) return null;
        if (t.contains("/")) return t;
        if (t.startsWith(".")) t = t.substring(1);
        switch (t) {
            case "zip": return "application/zip";
            case "json": return "application/json";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "pdf": return "application/pdf";
            case "docx": return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            case "xlsx": return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            case "xls": return "application/vnd.ms-excel";
            case "pptx": return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
            case "txt": case "md": return "text/plain";
            case "mp3": return "audio/mpeg";
            case "ogg": return "audio/ogg";
            case "wav": return "audio/wav";
            default: return null;
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#09090B"));

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#09090B"));

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);

        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pendingFiles != null) {
                    pendingFiles.onReceiveValue(null);
                }
                pendingFiles = callback;
                ArrayList<String> mimes = new ArrayList<>();
                String[] accept = params.getAcceptTypes();
                if (accept != null) {
                    for (String a : accept) {
                        String m = acceptMimeType(a);
                        if (m != null && !mimes.contains(m)) mimes.add(m);
                    }
                }
                Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                if (mimes.isEmpty()) pick.setType("*/*");
                else if (mimes.size() == 1) pick.setType(mimes.get(0));
                else {
                    pick.setType("*/*");
                    pick.putExtra(Intent.EXTRA_MIME_TYPES, mimes.toArray(new String[0]));
                }
                if (params.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE) {
                    pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                }
                try {
                    startActivityForResult(Intent.createChooser(pick, "选择文件"), REQ_FILE);
                } catch (Exception e) {
                    pendingFiles = null;
                    callback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "没有可用的文件选择器", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
        });

        web.addJavascriptInterface(new Bridge(), "YJSP");
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        web.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE) {
            Uri[] result = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    int n = data.getClipData().getItemCount();
                    ArrayList<Uri> list = new ArrayList<>();
                    for (int i = 0; i < n; i++) {
                        Uri u = data.getClipData().getItemAt(i).getUri();
                        if (u != null) list.add(u);
                    }
                    if (!list.isEmpty()) result = list.toArray(new Uri[0]);
                } else if (data.getData() != null) {
                    result = new Uri[]{ data.getData() };
                }
            }
            if (pendingFiles != null) {
                pendingFiles.onReceiveValue(result);
                pendingFiles = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == REQ_NOTIF) {
            if (pendingNotify != null) {
                boolean ok = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
                if (ok) {
                    showNotification(pendingNotify[0], pendingNotify[1], "1".equals(pendingNotify[2]));
                } else {
                    Toast.makeText(this, "通知权限没有开启", Toast.LENGTH_SHORT).show();
                }
                pendingNotify = null;
            }
            return;
        }
        if (requestCode == REQ_MIC) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                voiceCbId = pendingVoiceCb;
                voiceLang = pendingVoiceLang == null ? "zh-CN" : pendingVoiceLang;
                if ("vosk".equals(pendingVoiceEngine)) startVoskVoiceInBackground();
                else beginVoiceRecognition();
            } else {
                voiceCbId = pendingVoiceCb;
                emitVoice("error", "没有录音权限");
                voiceCbId = null;
            }
            pendingVoiceCb = null;
            pendingVoiceLang = null;
            pendingVoiceEngine = "system";
            return;
        }
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    }

    @Override
    public void onBackPressed() {
        if (web != null) {
            web.evaluateJavascript(
                    "(window.__onBack && window.__onBack() === true) ? 'true' : 'false'",
                    value -> {
                        if (!"\"true\"".equals(value)) {
                            finish();
                        }
                    });
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (sfx != null) {
            try { sfx.release(); } catch (Exception ignored) {}
            sfx = null;
        }
        stopVoiceRecognition();
        stopVoskVoiceInternal();
        voiceCbId = null;
        if (web != null) {
            web.removeJavascriptInterface("YJSP");
        }
        super.onDestroy();
    }

    private static String readLimited(InputStream in, int max) throws java.io.IOException {
        if (in == null) return "";
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int total = 0;
        int n;
        while ((n = in.read(buf)) != -1) {
            if (total + n > max) {
                out.write(buf, 0, max - total);
                break;
            }
            out.write(buf, 0, n);
            total += n;
        }
        in.close();
        return new String(out.toByteArray(), StandardCharsets.UTF_8);
    }

    private void callHttp(String cbId, int code, String body) {
        final String js = "window.__yjspHttp && window.__yjspHttp("
                + JSONObject.quote(cbId) + "," + code + ","
                + JSONObject.quote(body == null ? "" : body) + ")";
        runOnUiThread(() -> {
            if (web != null) web.evaluateJavascript(js, null);
        });
    }

    private void callHttpStream(final String cbId, final String chunk, final boolean done, final int status) {
        final String js = "window.__yjspStream && window.__yjspStream("
                + JSONObject.quote(cbId) + ","
                + JSONObject.quote(chunk == null ? "" : chunk) + ","
                + (done ? "true" : "false") + "," + status + ")";
        runOnUiThread(() -> {
            if (web != null) web.evaluateJavascript(js, null);
        });
    }

    private void showNotification(String title, String text, boolean ongoing) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = nm.getNotificationChannel(CHANNEL_ID);
            if (ch == null) {
                ch = new NotificationChannel(CHANNEL_ID, "先輩の通知", NotificationManager.IMPORTANCE_HIGH);
                ch.setDescription("810 IKSG · 野獣先輩");
                ch.enableLights(true);
                ch.setLightColor(0xFFFFD400);
                nm.createNotificationChannel(ch);
            }
        }
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, flags);

        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL_ID)
                : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_yjsp)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setColor(0xFFFFD400)
                .setAutoCancel(false)
                .setOngoing(ongoing)
                .setContentIntent(pi);
        if (Build.VERSION.SDK_INT < 26) {
            b.setPriority(Notification.PRIORITY_HIGH);
        }
        nm.notify(NOTIF_ID, b.build());
    }

    private void emitVoice(final String kind, final String text) {
        final String cb = voiceCbId == null ? "" : voiceCbId;
        final String js = "window.__yjspVoice && window.__yjspVoice("
                + JSONObject.quote(cb) + "," + JSONObject.quote(kind == null ? "" : kind) + ","
                + JSONObject.quote(text == null ? "" : text) + ")";
        runOnUiThread(() -> {
            if (web != null) web.evaluateJavascript(js, null);
        });
    }

    private void deleteRecursive(File f) {
        if (f == null || !f.exists()) return;
        if (f.isDirectory()) {
            File[] children = f.listFiles();
            if (children != null) for (File c : children) deleteRecursive(c);
        }
        try { f.delete(); } catch (Exception ignored) {}
    }

    private void ensureVoskModel(String langTag, File baseDir) throws Exception {
        File modelDir = new File(baseDir, "vosk-model-small-" + langTag + "-0.22");
        File ready = new File(baseDir, "." + langTag + ".ready");
        if (ready.exists() && modelDir.isDirectory()) return;
        if (!baseDir.exists()) baseDir.mkdirs();
        deleteRecursive(modelDir);
        try { ready.delete(); } catch (Exception ignored) {}
        String assetName = "vosk/vosk-model-small-" + langTag + "-0.22.zip";
        InputStream in = getAssets().open(assetName);
        ZipInputStream zis = new ZipInputStream(new BufferedInputStream(in, 131072));
        ZipEntry ze;
        byte[] buf = new byte[131072];
        while ((ze = zis.getNextEntry()) != null) {
            String name = ze.getName();
            if (name.contains("..")) { zis.closeEntry(); continue; }
            File out = new File(baseDir, name);
            if (ze.isDirectory()) {
                out.mkdirs();
            } else {
                File parent = out.getParentFile();
                if (parent != null) parent.mkdirs();
                FileOutputStream fos = new FileOutputStream(out);
                int n;
                while ((n = zis.read(buf)) > 0) fos.write(buf, 0, n);
                fos.close();
            }
            zis.closeEntry();
        }
        zis.close();
        if (!modelDir.isDirectory()) throw new Exception("离线模型解压失败");
        ready.createNewFile();
    }

    private static String voskText(String json, String key) {
        try {
            JSONObject o = new JSONObject(json == null ? "{}" : json);
            return o.optString(key, "").trim();
        } catch (Exception e) {
            return "";
        }
    }

    private void startVoskVoiceInBackground() {
        stopVoskVoiceInternal();
        voskRunning = true;
        emitVoice("loading", "正在准备 Vosk 离线模型…");
        final String langTag = voiceLang != null && voiceLang.startsWith("ja") ? "ja" : "cn";
        voskThread = new Thread(() -> {
            Model model = null;
            Recognizer rec = null;
            AudioRecord ar = null;
            try {
                LibVosk.setLogLevel(LogLevel.WARNINGS);
                File baseDir = new File(getFilesDir(), "vosk");
                ensureVoskModel(langTag, baseDir);
                File modelDir = new File(baseDir, "vosk-model-small-" + langTag + "-0.22");
                model = new Model(modelDir.getAbsolutePath());
                rec = new Recognizer(model, 16000.0f);
                int minBuf = AudioRecord.getMinBufferSize(16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
                int bufSize = Math.max(4096, minBuf > 0 ? minBuf * 2 : 8192);
                ar = new AudioRecord(MediaRecorder.AudioSource.MIC, 16000, AudioFormat.CHANNEL_IN_MONO,
                        AudioFormat.ENCODING_PCM_16BIT, bufSize);
                if (ar.getState() != AudioRecord.STATE_INITIALIZED) throw new Exception("AudioRecord 初始化失败");
                if (!voskRunning) return;
                voskAudio = ar;
                ar.startRecording();
                emitVoice("ready", "Vosk 离线识别中");
                short[] buf = new short[Math.max(1600, bufSize / 4)];
                long start = SystemClock.elapsedRealtime();
                long lastPartial = 0;
                while (voskRunning) {
                    int n = ar.read(buf, 0, buf.length);
                    if (n <= 0) {
                        if (n < 0) { try { Thread.sleep(15); } catch (InterruptedException ie) { break; } }
                        continue;
                    }
                    if (rec.acceptWaveForm(buf, n)) {
                        String text = voskText(rec.getResult(), "text");
                        if (!text.isEmpty()) {
                            emitVoice("result", text);
                            break;
                        }
                    } else {
                        long now = SystemClock.elapsedRealtime();
                        if (now - lastPartial > 160) {
                            String partial = voskText(rec.getPartialResult(), "partial");
                            if (!partial.isEmpty()) { emitVoice("partial", partial); lastPartial = now; }
                        }
                    }
                    if (SystemClock.elapsedRealtime() - start > 20000) {
                        String text = voskText(rec.getFinalResult(), "text");
                        if (!text.isEmpty()) emitVoice("result", text);
                        break;
                    }
                }
            } catch (Throwable e) {
                emitVoice("error", "Vosk 不可用：" + (e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage()));
            } finally {
                voskRunning = false;
                if (ar != null) {
                    try { ar.stop(); } catch (Exception ignored) {}
                    try { ar.release(); } catch (Exception ignored) {}
                }
                voskAudio = null;
                if (rec != null) { try { rec.close(); } catch (Exception ignored) {} }
                if (model != null) { try { model.close(); } catch (Exception ignored) {} }
                emitVoice("end", "");
            }
        }, "vosk-voice");
        voskThread.start();
    }

    private void stopVoskVoiceInternal() {
        voskRunning = false;
        AudioRecord ar = voskAudio;
        if (ar != null) {
            try { ar.stop(); } catch (Exception ignored) {}
        }
    }

    private void beginVoiceRecognition() {
        if (speechRecognizer != null) {
            try { speechRecognizer.destroy(); } catch (Exception ignored) {}
            speechRecognizer = null;
        }
        try {
            if (!SpeechRecognizer.isRecognitionAvailable(this)) {
                emitVoice("error", "当前设备没有可用的语音识别服务");
                return;
            }
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) { emitVoice("ready", ""); }
                @Override public void onBeginningOfSpeech() {}
                @Override public void onRmsChanged(float rmsdB) {}
                @Override public void onBufferReceived(byte[] buffer) {}
                @Override public void onEndOfSpeech() { emitVoice("end", ""); }
                @Override public void onError(int error) {
                    emitVoice("error", "语音识别错误 " + error);
                    stopVoiceRecognition();
                }
                @Override public void onResults(Bundle results) {
                    ArrayList<String> list = results == null ? null : results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    String text = (list != null && !list.isEmpty()) ? list.get(0) : "";
                    emitVoice("result", text);
                    stopVoiceRecognition();
                }
                @Override public void onPartialResults(Bundle partialResults) {
                    ArrayList<String> list = partialResults == null ? null : partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (list != null && !list.isEmpty()) emitVoice("partial", list.get(0));
                }
                @Override public void onEvent(int eventType, Bundle params) {}
            });
            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, voiceLang);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, voiceLang);
            intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            speechRecognizer.startListening(intent);
        } catch (Exception e) {
            emitVoice("error", "语音输入启动失败：" + e.getMessage());
            stopVoiceRecognition();
        }
    }

    private void stopVoiceRecognition() {
        if (speechRecognizer != null) {
            try { speechRecognizer.stopListening(); } catch (Exception ignored) {}
            try { speechRecognizer.cancel(); } catch (Exception ignored) {}
            try { speechRecognizer.destroy(); } catch (Exception ignored) {}
            speechRecognizer = null;
        }
    }

    private class Bridge {
        @JavascriptInterface
        public void startVoiceInput(final String lang, final String cbId) {
            runOnUiThread(() -> {
                stopVoskVoiceInternal();
                voiceCbId = cbId;
                voiceLang = (lang == null || lang.trim().isEmpty()) ? "zh-CN" : lang.trim();
                pendingVoiceCb = voiceCbId;
                pendingVoiceLang = voiceLang;
                pendingVoiceEngine = "system";
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
                    return;
                }
                beginVoiceRecognition();
            });
        }

        @JavascriptInterface
        public void stopVoiceInput() {
            runOnUiThread(() -> {
                stopVoiceRecognition();
                stopVoskVoiceInternal();
                emitVoice("end", "");
                voiceCbId = null;
            });
        }

        @JavascriptInterface
        public void startVoskVoiceInput(final String lang, final String cbId) {
            runOnUiThread(() -> {
                stopVoiceRecognition();
                voiceCbId = cbId;
                voiceLang = (lang == null || lang.trim().isEmpty()) ? "zh-CN" : lang.trim();
                pendingVoiceCb = voiceCbId;
                pendingVoiceLang = voiceLang;
                pendingVoiceEngine = "vosk";
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
                    return;
                }
                startVoskVoiceInBackground();
            });
        }

        @JavascriptInterface
        public void stopVoskVoiceInput() {
            runOnUiThread(() -> {
                stopVoskVoiceInternal();
                emitVoice("end", "");
                voiceCbId = null;
            });
        }

        @JavascriptInterface
        public void vibrate(final int ms) {
            runOnUiThread(() -> {
                try {
                    Vibrator v;
                    if (Build.VERSION.SDK_INT >= 31) {
                        VibratorManager vm = (VibratorManager) getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                        v = vm.getDefaultVibrator();
                    } else {
                        v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                    }
                    if (v == null) return;
                    int d = Math.max(1, Math.min(500, ms));
                    if (Build.VERSION.SDK_INT >= 26) {
                        v.vibrate(VibrationEffect.createOneShot(d, VibrationEffect.DEFAULT_AMPLITUDE));
                    } else {
                        v.vibrate(d);
                    }
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public void toast(final String msg) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, msg, Toast.LENGTH_SHORT).show());
        }

        @JavascriptInterface
        public void notifyLine(final String title, final String text, final boolean ongoing) {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    pendingNotify = new String[]{ title, text, ongoing ? "1" : "0" };
                    requestPermissions(new String[]{ Manifest.permission.POST_NOTIFICATIONS }, REQ_NOTIF);
                    return;
                }
                showNotification(title, text, ongoing);
            });
        }

        @JavascriptInterface
        public void cancelNotification() {
            runOnUiThread(() -> {
                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                if (nm != null) nm.cancel(NOTIF_ID);
            });
        }

        @JavascriptInterface
        public void shareText(final String text) {
            runOnUiThread(() -> {
                Intent send = new Intent(Intent.ACTION_SEND);
                send.setType("text/plain");
                send.putExtra(Intent.EXTRA_TEXT, text);
                try {
                    startActivity(Intent.createChooser(send, "共有"));
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "没有可分享的应用", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void playSfx(final String assetPath) {
            runOnUiThread(() -> {
                if (assetPath == null || !assetPath.startsWith("audio/") || assetPath.contains("..")) return;
                try {
                    if (sfx != null) {
                        try { sfx.release(); } catch (Exception ignored) {}
                        sfx = null;
                    }
                    AssetFileDescriptor afd = getAssets().openFd(assetPath);
                    MediaPlayer mp = new MediaPlayer();
                    mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
                    afd.close();
                    mp.setOnCompletionListener(m -> {
                        try { m.release(); } catch (Exception ignored) {}
                        if (sfx == m) sfx = null;
                    });
                    mp.setOnErrorListener((m, what, extra) -> {
                        try { m.release(); } catch (Exception ignored) {}
                        if (sfx == m) sfx = null;
                        return true;
                    });
                    mp.prepare();
                    mp.start();
                    sfx = mp;
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public void stopSfx() {
            runOnUiThread(() -> {
                if (sfx != null) {
                    try { sfx.release(); } catch (Exception ignored) {}
                    sfx = null;
                }
            });
        }

        @JavascriptInterface
        public void httpPost(final String cbId, final String url, final String apiKey, final String bodyJson) {
            new Thread(() -> {
                HttpURLConnection conn = null;
                int code = -1;
                String text = "";
                try {
                    URL u = new URL(url);
                    if (!"https".equalsIgnoreCase(u.getProtocol()) && !"http".equalsIgnoreCase(u.getProtocol())) {
                        throw new IllegalArgumentException("unsupported scheme");
                    }
                    conn = (HttpURLConnection) u.openConnection();
                    conn.setRequestMethod("POST");
                    conn.setConnectTimeout(20000);
                    conn.setReadTimeout(120000);
                    conn.setDoOutput(true);
                    conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    conn.setRequestProperty("Accept", "application/json");
                    if (apiKey != null && !apiKey.isEmpty()) {
                        conn.setRequestProperty("Authorization", "Bearer " + apiKey);
                    }
                    byte[] payload = bodyJson.getBytes(StandardCharsets.UTF_8);
                    conn.setFixedLengthStreamingMode(payload.length);
                    try (OutputStream os = conn.getOutputStream()) {
                        os.write(payload);
                    }
                    code = conn.getResponseCode();
                    InputStream in = (code >= 200 && code < 300)
                            ? conn.getInputStream() : conn.getErrorStream();
                    text = readLimited(in, 2 * 1024 * 1024);
                } catch (Exception e) {
                    code = -1;
                    text = String.valueOf(e.getMessage());
                } finally {
                    if (conn != null) conn.disconnect();
                }
                callHttp(cbId, code, text);
            }, "yjsp-http").start();
        }


        @JavascriptInterface
        public void httpPostStream(final String cbId, final String url, final String apiKey, final String bodyJson) {
            new Thread(() -> {
                HttpURLConnection conn = null;
                int code = -1;
                int total = 0;
                try {
                    URL u = new URL(url);
                    if (!"https".equalsIgnoreCase(u.getProtocol()) && !"http".equalsIgnoreCase(u.getProtocol())) {
                        throw new IllegalArgumentException("unsupported scheme");
                    }
                    conn = (HttpURLConnection) u.openConnection();
                    conn.setRequestMethod("POST");
                    conn.setConnectTimeout(20000);
                    conn.setReadTimeout(120000);
                    conn.setDoOutput(true);
                    conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    conn.setRequestProperty("Accept", "text/event-stream");
                    conn.setRequestProperty("Cache-Control", "no-cache");
                    if (apiKey != null && !apiKey.isEmpty()) {
                        conn.setRequestProperty("Authorization", "Bearer " + apiKey);
                    }
                    byte[] payload = bodyJson.getBytes(StandardCharsets.UTF_8);
                    conn.setFixedLengthStreamingMode(payload.length);
                    try (OutputStream os = conn.getOutputStream()) {
                        os.write(payload);
                    }
                    code = conn.getResponseCode();
                    InputStream in = (code >= 200 && code < 300)
                            ? conn.getInputStream() : conn.getErrorStream();
                    if (in != null) {
                        try (BufferedReader br = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
                            char[] buf = new char[1024];
                            int n;
                            while ((n = br.read(buf)) > 0) {
                                total += n;
                                if (total > 2 * 1024 * 1024) break;
                                callHttpStream(cbId, new String(buf, 0, n), false, code);
                            }
                        }
                    }
                } catch (Exception e) {
                    code = -1;
                    callHttpStream(cbId, String.valueOf(e.getMessage()), false, code);
                } finally {
                    if (conn != null) conn.disconnect();
                }
                callHttpStream(cbId, "", true, code);
            }, "yjsp-http-stream").start();
        }


        @JavascriptInterface
        public void httpGet(final String cbId, final String url, final String apiKey) {
            new Thread(() -> {
                HttpURLConnection conn = null;
                int code = -1;
                String text = "";
                try {
                    URL u = new URL(url);
                    if (!"https".equalsIgnoreCase(u.getProtocol()) && !"http".equalsIgnoreCase(u.getProtocol())) {
                        throw new IllegalArgumentException("unsupported scheme");
                    }
                    conn = (HttpURLConnection) u.openConnection();
                    conn.setRequestMethod("GET");
                    conn.setConnectTimeout(20000);
                    conn.setReadTimeout(60000);
                    conn.setRequestProperty("Accept", "application/json");
                    if (apiKey != null && !apiKey.isEmpty()) {
                        conn.setRequestProperty("Authorization", "Bearer " + apiKey);
                    }
                    code = conn.getResponseCode();
                    InputStream in = (code >= 200 && code < 300)
                            ? conn.getInputStream() : conn.getErrorStream();
                    text = readLimited(in, 2 * 1024 * 1024);
                } catch (Exception e) {
                    code = -1;
                    text = String.valueOf(e.getMessage());
                } finally {
                    if (conn != null) conn.disconnect();
                }
                callHttp(cbId, code, text);
            }, "yjsp-http-get").start();
        }

        private File workspaceRoot() {
            File d = new File(getFilesDir(), "workspace");
            if (!d.exists()) d.mkdirs();
            File readme = new File(d, "README.md");
            if (!readme.exists()) {
                try (FileOutputStream os = new FileOutputStream(readme)) {
                    os.write("# 810 Codex 工作区\n\n这里是 810 IKSG 的内置 Codex 工作区。\n- 在 Codex 页面上方打开 / 编辑 / 保存文件；\n- Codex 任务可调用 list_dir / read_file / write_file / run_shell；\n- Shell 以应用权限运行，非 root。\n".getBytes(StandardCharsets.UTF_8));
                } catch (Exception ignored) {}
            }
            return d;
        }

        private File workspaceFile(String rel) throws Exception {
            File root = workspaceRoot();
            String p = rel == null ? "" : rel.trim();
            while (p.startsWith("/")) p = p.substring(1);
            File f = p.isEmpty() ? root : new File(root, p);
            String cp = f.getCanonicalPath();
            String rp = root.getCanonicalPath();
            if (!cp.equals(rp) && !cp.startsWith(rp + File.separator)) return null;
            return f;
        }

        @JavascriptInterface
        public String fsHome() {
            return workspaceRoot().getAbsolutePath();
        }

        @JavascriptInterface
        public String fsList(String path) {
            try {
                JSONObject j = new JSONObject();
                File f = workspaceFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside workspace"); return j.toString(); }
                if (!f.exists()) { j.put("ok", false); j.put("error", "not found"); return j.toString(); }
                JSONArray arr = new JSONArray();
                if (f.isDirectory()) {
                    File[] kids = f.listFiles();
                    if (kids != null) {
                        for (File k : kids) {
                            JSONObject e = new JSONObject();
                            e.put("name", k.getName());
                            e.put("dir", k.isDirectory());
                            e.put("size", k.isFile() ? k.length() : 0);
                            e.put("mtime", k.lastModified());
                            arr.put(e);
                        }
                    }
                } else {
                    JSONObject e = new JSONObject();
                    e.put("name", f.getName());
                    e.put("dir", false);
                    e.put("size", f.length());
                    e.put("mtime", f.lastModified());
                    arr.put(e);
                }
                j.put("ok", true);
                j.put("entries", arr);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String fsRead(String path, int maxBytes) {
            try {
                JSONObject j = new JSONObject();
                File f = workspaceFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside workspace"); return j.toString(); }
                if (!f.exists() || !f.isFile()) { j.put("ok", false); j.put("error", "not found"); return j.toString(); }
                int limit = Math.max(1, Math.min(300000, maxBytes <= 0 ? 40000 : maxBytes));
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                try (FileInputStream in = new FileInputStream(f)) {
                    byte[] b = new byte[8192];
                    int n, total = 0;
                    while ((n = in.read(b)) != -1) {
                        if (total + n > limit) { buf.write(b, 0, limit - total); total = limit; break; }
                        buf.write(b, 0, n);
                        total += n;
                    }
                }
                j.put("ok", true);
                j.put("content", new String(buf.toByteArray(), StandardCharsets.UTF_8));
                j.put("truncated", f.length() > limit);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String fsWrite(String path, String content) {
            try {
                JSONObject j = new JSONObject();
                File f = workspaceFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside workspace"); return j.toString(); }
                if (f.isDirectory()) { j.put("ok", false); j.put("error", "is a directory"); return j.toString(); }
                File parent = f.getParentFile();
                if (parent != null && !parent.exists()) parent.mkdirs();
                byte[] data = (content == null ? "" : content).getBytes(StandardCharsets.UTF_8);
                try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
                j.put("ok", true);
                j.put("bytes", data.length);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        private File selfRoot() {
            File d = new File(getFilesDir(), "self");
            if (!d.exists()) d.mkdirs();
            return d;
        }

        private File selfFile(String rel) throws Exception {
            File root = selfRoot();
            String p = rel == null ? "" : rel.trim();
            while (p.startsWith("/")) p = p.substring(1);
            File f = p.isEmpty() ? root : new File(root, p);
            String cp = f.getCanonicalPath();
            String rp = root.getCanonicalPath();
            if (!cp.equals(rp) && !cp.startsWith(rp + File.separator)) return null;
            return f;
        }

        @JavascriptInterface
        public String selfHome() {
            return selfRoot().getAbsolutePath();
        }

        @JavascriptInterface
        public String selfList(String path) {
            try {
                JSONObject j = new JSONObject();
                File f = selfFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside self"); return j.toString(); }
                if (!f.exists()) { j.put("ok", true); j.put("entries", new JSONArray()); return j.toString(); }
                JSONArray arr = new JSONArray();
                if (f.isDirectory()) {
                    File[] kids = f.listFiles();
                    if (kids != null) {
                        for (File k : kids) {
                            JSONObject e = new JSONObject();
                            e.put("name", k.getName());
                            e.put("dir", k.isDirectory());
                            e.put("size", k.isFile() ? k.length() : 0);
                            e.put("mtime", k.lastModified());
                            arr.put(e);
                        }
                    }
                } else {
                    JSONObject e = new JSONObject();
                    e.put("name", f.getName());
                    e.put("dir", false);
                    e.put("size", f.length());
                    e.put("mtime", f.lastModified());
                    arr.put(e);
                }
                j.put("ok", true);
                j.put("entries", arr);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String selfRead(String path, int maxBytes) {
            try {
                JSONObject j = new JSONObject();
                File f = selfFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside self"); return j.toString(); }
                if (!f.exists() || !f.isFile()) { j.put("ok", false); j.put("error", "not found"); return j.toString(); }
                int limit = Math.max(1, Math.min(300000, maxBytes <= 0 ? 40000 : maxBytes));
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                try (FileInputStream in = new FileInputStream(f)) {
                    byte[] b = new byte[8192];
                    int n, total = 0;
                    while ((n = in.read(b)) != -1) {
                        if (total + n > limit) { buf.write(b, 0, limit - total); total = limit; break; }
                        buf.write(b, 0, n);
                        total += n;
                    }
                }
                j.put("ok", true);
                j.put("content", new String(buf.toByteArray(), StandardCharsets.UTF_8));
                j.put("truncated", f.length() > limit);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String selfWrite(String path, String content) {
            try {
                JSONObject j = new JSONObject();
                File f = selfFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside self"); return j.toString(); }
                if (f.isDirectory()) { j.put("ok", false); j.put("error", "is a directory"); return j.toString(); }
                File parent = f.getParentFile();
                if (parent != null && !parent.exists()) parent.mkdirs();
                byte[] data = (content == null ? "" : content).getBytes(StandardCharsets.UTF_8);
                try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
                j.put("ok", true);
                j.put("bytes", data.length);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String selfDelete(String path) {
            try {
                JSONObject j = new JSONObject();
                File f = selfFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside self"); return j.toString(); }
                if (f.exists()) deleteRecursive(f);
                j.put("ok", true);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String selfReset() {
            try {
                File root = selfRoot();
                File[] kids = root.listFiles();
                if (kids != null) for (File k : kids) deleteRecursive(k);
                JSONObject j = new JSONObject();
                j.put("ok", true);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        private File sharedMapDir() {
            return new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "DSH-Go/810-map");
        }

        private boolean hasSharedStorageAccess() {
            if (Build.VERSION.SDK_INT >= 30) {
                try { return Environment.isExternalStorageManager(); } catch (Throwable t) { return false; }
            }
            return checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED;
        }

        private boolean sharedMapReady(File d) {
            try {
                if (!hasSharedStorageAccess()) return false;
                if (!d.exists() && !d.mkdirs()) return false;
                if (!d.isDirectory()) return false;
                File probe = new File(d, ".write_probe");
                if (probe.exists()) probe.delete();
                boolean ok = probe.createNewFile();
                if (ok) probe.delete();
                return ok;
            } catch (Throwable t) { return false; }
        }

        private void copyDirRecursive(File src, File dst) {
            if (src == null || !src.exists()) return;
            if (src.isDirectory()) {
                if (!dst.exists()) dst.mkdirs();
                File[] kids = src.listFiles();
                if (kids != null) for (File k : kids) copyDirRecursive(k, new File(dst, k.getName()));
            } else {
                File parent = dst.getParentFile();
                if (parent != null && !parent.exists()) parent.mkdirs();
                try (FileInputStream in = new FileInputStream(src); FileOutputStream out = new FileOutputStream(dst)) {
                    byte[] buf = new byte[65536]; int n;
                    while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
                } catch (Exception e) { /* 保留源文件，迁移失败不丢数据 */ }
                src.delete();
            }
        }

        private File mapRoot() {
            // 地图/烘焙资源优先放公共共享存储（/sdcard/Download/DSH-Go/810-map），
            // 非 root 也能从外部访问与修改；未授权共享存储时回退到私有缓存，并在 UI 引导授权。
            File shared = sharedMapDir();
            if (sharedMapReady(shared)) {
                File[] legacyList = new File[]{ new File(getCacheDir(), "maps"), new File(getFilesDir(), "cache/maps"), new File(getFilesDir(), "map") };
                for (File legacy : legacyList) {
                    if (legacy.exists() && legacy.isDirectory()) {
                        File[] oldKids = legacy.listFiles();
                        if (oldKids != null && oldKids.length > 0 && (shared.listFiles() == null || shared.listFiles().length == 0)) {
                            if (!legacy.renameTo(shared)) {
                                copyDirRecursive(legacy, shared);
                                // 迁移后清掉旧目录（若复制失败则保留）
                                if (legacy.exists() && legacy.listFiles() != null && legacy.listFiles().length == 0) legacy.delete();
                            }
                            break;
                        }
                    }
                }
                return shared;
            }
            File d = new File(getCacheDir(), "maps");
            if (!d.exists()) d.mkdirs();
            return d;
        }

        @JavascriptInterface
        public String storageStatus() {
            try {
                JSONObject j = new JSONObject();
                j.put("ok", true);
                j.put("sdk", Build.VERSION.SDK_INT);
                j.put("manager", hasSharedStorageAccess());
                j.put("shared", sharedMapReady(sharedMapDir()));
                j.put("sharedRoot", sharedMapDir().getAbsolutePath());
                j.put("root", mapRoot().getAbsolutePath());
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String requestMapStorage() {
            try {
                final Intent intent;
                if (Build.VERSION.SDK_INT >= 30) {
                    intent = new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:" + getPackageName()));
                } else {
                    if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                        requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 8301);
                    }
                    return "{\"ok\":true,\"sdk\":\"" + Build.VERSION.SDK_INT + "\",\"method\":\"runtime\",\"granted\":" + (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED) + "}";
                }
                try {
                    runOnUiThread(new Runnable() { public void run() { try { startActivity(intent); } catch (Exception e) { try { startActivity(new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION)); } catch (Exception e2) {} } } });
                } catch (Throwable t) {}
                return "{\"ok\":true,\"sdk\":\"" + Build.VERSION.SDK_INT + "\",\"method\":\"settings\",\"granted\":false}";
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        private long mapDirBytes(File f) {
            if (f == null) return 0;
            if (f.isFile()) return f.length();
            long total = 0;
            File[] kids = f.listFiles();
            if (kids != null) for (File k : kids) total += mapDirBytes(k);
            return total;
        }

        private int mapDirFiles(File f) {
            if (f == null) return 0;
            if (f.isFile()) return 1;
            int total = 0;
            File[] kids = f.listFiles();
            if (kids != null) for (File k : kids) total += mapDirFiles(k);
            return total;
        }

        private File mapFile(String rel) throws Exception {
            File root = mapRoot();
            String p = rel == null ? "" : rel.trim();
            while (p.startsWith("/")) p = p.substring(1);
            File f = p.isEmpty() ? root : new File(root, p);
            String cp = f.getCanonicalPath();
            String rp = root.getCanonicalPath();
            if (!cp.equals(rp) && !cp.startsWith(rp + File.separator)) return null;
            return f;
        }

        @JavascriptInterface
        public String mapHome() {
            return mapRoot().getAbsolutePath();
        }

        @JavascriptInterface
        public String mapList(String path) {
            try {
                JSONObject j = new JSONObject();
                File f = mapFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside map"); return j.toString(); }
                if (!f.exists()) { j.put("ok", true); j.put("entries", new JSONArray()); return j.toString(); }
                JSONArray arr = new JSONArray();
                if (f.isDirectory()) {
                    File[] kids = f.listFiles();
                    if (kids != null) {
                        for (File k : kids) {
                            JSONObject e = new JSONObject();
                            e.put("name", k.getName());
                            e.put("dir", k.isDirectory());
                            e.put("size", k.isFile() ? k.length() : 0);
                            e.put("mtime", k.lastModified());
                            arr.put(e);
                        }
                    }
                } else {
                    JSONObject e = new JSONObject();
                    e.put("name", f.getName());
                    e.put("dir", false);
                    e.put("size", f.length());
                    e.put("mtime", f.lastModified());
                    arr.put(e);
                }
                j.put("ok", true);
                j.put("entries", arr);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String mapRead(String path, int maxBytes) {
            try {
                JSONObject j = new JSONObject();
                File f = mapFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside map"); return j.toString(); }
                if (!f.exists() || !f.isFile()) { j.put("ok", false); j.put("error", "not found"); return j.toString(); }
                int limit = Math.max(1, Math.min(64 * 1024 * 1024, maxBytes <= 0 ? 40000 : maxBytes));
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                try (FileInputStream in = new FileInputStream(f)) {
                    byte[] b = new byte[8192];
                    int n, total = 0;
                    while ((n = in.read(b)) != -1) {
                        if (total + n > limit) { buf.write(b, 0, limit - total); total = limit; break; }
                        buf.write(b, 0, n);
                        total += n;
                    }
                }
                j.put("ok", true);
                j.put("content", new String(buf.toByteArray(), StandardCharsets.UTF_8));
                j.put("truncated", f.length() > limit);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String mapWrite(String path, String content) {
            try {
                JSONObject j = new JSONObject();
                File f = mapFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside map"); return j.toString(); }
                if (f.isDirectory()) { j.put("ok", false); j.put("error", "is a directory"); return j.toString(); }
                File parent = f.getParentFile();
                if (parent != null && !parent.exists()) parent.mkdirs();
                byte[] data = (content == null ? "" : content).getBytes(StandardCharsets.UTF_8);
                try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
                j.put("ok", true);
                j.put("bytes", data.length);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String mapDelete(String path) {
            try {
                JSONObject j = new JSONObject();
                File f = mapFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside map"); return j.toString(); }
                if (f.exists()) deleteRecursive(f);
                j.put("ok", true);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String mapStat() {
            try {
                JSONObject j = new JSONObject();
                File root = mapRoot();
                j.put("ok", true);
                j.put("path", root.getAbsolutePath());
                j.put("bytes", mapDirBytes(root));
                j.put("files", mapDirFiles(root));
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String mapReadBase64(String path, int maxBytes) {
            try {
                JSONObject j = new JSONObject();
                File f = mapFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside map"); return j.toString(); }
                if (!f.exists() || !f.isFile()) { j.put("ok", false); j.put("error", "not found"); return j.toString(); }
                int limit = Math.max(1, Math.min(64 * 1024 * 1024, maxBytes <= 0 ? 4 * 1024 * 1024 : maxBytes));
                int len = (int) Math.min(f.length(), limit);
                byte[] data = new byte[len];
                try (FileInputStream in = new FileInputStream(f)) {
                    int off = 0, n;
                    while (off < len && (n = in.read(data, off, len - off)) != -1) off += n;
                }
                j.put("ok", true);
                j.put("base64", Base64.encodeToString(data, Base64.NO_WRAP));
                j.put("bytes", len);
                j.put("truncated", f.length() > limit);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String mapReadRangeBase64(String path, long offset, int length) {
            try {
                JSONObject j = new JSONObject();
                File f = mapFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside map"); return j.toString(); }
                if (!f.exists() || !f.isFile()) { j.put("ok", false); j.put("error", "not found"); return j.toString(); }
                if (offset < 0 || length <= 0) { j.put("ok", false); j.put("error", "bad range"); return j.toString(); }
                int limit = Math.min(256 * 1024, length);
                long pos = Math.min(f.length(), offset);
                int len = (int) Math.max(0, Math.min(limit, f.length() - pos));
                byte[] data = new byte[len];
                try (FileInputStream in = new FileInputStream(f)) {
                    long skip = pos;
                    while (skip > 0) { long s = in.skip(skip); if (s <= 0) break; skip -= s; }
                    int off = 0, n;
                    while (off < len && (n = in.read(data, off, len - off)) != -1) off += n;
                }
                j.put("ok", true);
                j.put("base64", Base64.encodeToString(data, Base64.NO_WRAP));
                j.put("bytes", len);
                j.put("offset", pos);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String mapWriteBase64(String path, String b64) {
            try {
                JSONObject j = new JSONObject();
                File f = mapFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside map"); return j.toString(); }
                if (f.isDirectory()) { j.put("ok", false); j.put("error", "is a directory"); return j.toString(); }
                File parent = f.getParentFile();
                if (parent != null && !parent.exists()) parent.mkdirs();
                byte[] data = Base64.decode(b64 == null ? "" : b64, Base64.DEFAULT);
                try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
                j.put("ok", true);
                j.put("bytes", data.length);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        private File dataRoot() {
            return new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "DSH-Go/810-data");
        }

        private File dataFile(String rel) throws Exception {
            File root = dataRoot();
            String p = rel == null ? "" : rel.trim();
            while (p.startsWith("/")) p = p.substring(1);
            File f = p.isEmpty() ? root : new File(root, p);
            String cp = f.getCanonicalPath();
            String rp = root.getCanonicalPath();
            if (!cp.equals(rp) && !cp.startsWith(rp + File.separator)) return null;
            return f;
        }

        @JavascriptInterface
        public String dataStat() {
            try {
                JSONObject j = new JSONObject();
                File root = dataRoot();
                j.put("ok", true);
                j.put("path", root.getAbsolutePath());
                j.put("bytes", mapDirBytes(root));
                j.put("files", mapDirFiles(root));
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String dataRead(String path, int maxBytes) {
            try {
                JSONObject j = new JSONObject();
                File f = dataFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside data"); return j.toString(); }
                if (!f.exists() || !f.isFile()) { j.put("ok", false); j.put("error", "not found"); return j.toString(); }
                int limit = Math.max(1, Math.min(64 * 1024 * 1024, maxBytes <= 0 ? 4 * 1024 * 1024 : maxBytes));
                int len = (int) Math.min(f.length(), limit);
                byte[] data = new byte[len];
                try (FileInputStream in = new FileInputStream(f)) {
                    int off = 0, n;
                    while (off < len && (n = in.read(data, off, len - off)) != -1) off += n;
                }
                j.put("ok", true);
                j.put("content", new String(data, java.nio.charset.StandardCharsets.UTF_8));
                j.put("bytes", len);
                j.put("truncated", f.length() > limit);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String dataWrite(String path, String content) {
            try {
                JSONObject j = new JSONObject();
                File f = dataFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside data"); return j.toString(); }
                if (f.isDirectory()) { j.put("ok", false); j.put("error", "is a directory"); return j.toString(); }
                File parent = f.getParentFile();
                if (parent != null && !parent.exists()) parent.mkdirs();
                byte[] data = (content == null ? "" : content).getBytes(java.nio.charset.StandardCharsets.UTF_8);
                try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
                j.put("ok", true);
                j.put("bytes", data.length);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String dataWriteBase64(String path, String b64) {
            try {
                JSONObject j = new JSONObject();
                File f = dataFile(path);
                if (f == null) { j.put("ok", false); j.put("error", "path outside data"); return j.toString(); }
                if (f.isDirectory()) { j.put("ok", false); j.put("error", "is a directory"); return j.toString(); }
                File parent = f.getParentFile();
                if (parent != null && !parent.exists()) parent.mkdirs();
                byte[] data = Base64.decode(b64 == null ? "" : b64, Base64.DEFAULT);
                try (FileOutputStream os = new FileOutputStream(f)) { os.write(data); }
                j.put("ok", true);
                j.put("bytes", data.length);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        private void callExpansion(String cbId, String type, String payload) {
            final String js = "window.__yjspExpansion && window.__yjspExpansion("
                    + JSONObject.quote(cbId) + "," + JSONObject.quote(type) + ","
                    + JSONObject.quote(payload == null ? "" : payload) + ")";
            runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
        }

        @JavascriptInterface
        public void startDefaultExpansion(final String cbId, final long targetBytes, final boolean force) {
            new Thread(() -> {
                try {
                    JSONObject j = new JSONObject();
                    File shared = sharedMapDir();
                    if (!sharedMapReady(shared)) { j.put("ok", false); j.put("error", "共享存储未授权"); callExpansion(cbId, "done", j.toString()); return; }
                    File dir = new File(shared, "default-expansion");
                    long total = targetBytes > 0 ? targetBytes : TerrainLod.DEFAULT_BYTES;
                    if (total < TerrainLod.MIN_BYTES) total = TerrainLod.MIN_BYTES;
                    if (total > TerrainLod.MAX_BYTES) total = TerrainLod.MAX_BYTES;
                    final long totalForProgress = total;
                    TerrainLod.Result r = TerrainLod.build(dir, targetBytes, force, (percent, bytes, shard) -> {
                        try {
                            JSONObject p = new JSONObject();
                            p.put("percent", percent);
                            p.put("bytes", bytes);
                            p.put("total", totalForProgress);
                            p.put("shard", shard);
                            p.put("tiles", true);
                            callExpansion(cbId, "progress", p.toString());
                        } catch (Exception ignored) {
                        }
                    });
                    j.put("ok", r.ok);
                    if (!r.ok) j.put("error", r.error == null ? "生成失败" : r.error);
                    j.put("bytes", r.bytes);
                    j.put("reused", r.reused);
                    j.put("shards", r.shards);
                    j.put("tiles", r.tiles);
                    j.put("elapsedMs", r.elapsedMs);
                    j.put("dir", dir.getAbsolutePath());
                    j.put("format", TerrainLod.FORMAT);
                    callExpansion(cbId, "done", j.toString());
                } catch (Exception e) {
                    callExpansion(cbId, "done", "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}");
                }
            }, "yjsp-expansion-async").start();
        }

        @JavascriptInterface
        public String buildDefaultExpansion(long targetBytes, boolean force) {
            try {
                JSONObject j = new JSONObject();
                File shared = sharedMapDir();
                if (!sharedMapReady(shared)) { j.put("ok", false); j.put("error", "共享存储未授权"); return j.toString(); }
                File dir = new File(shared, "default-expansion");
                TerrainLod.Result r = TerrainLod.build(dir, targetBytes, force, null);
                j.put("ok", r.ok);
                if (!r.ok) j.put("error", r.error == null ? "生成失败" : r.error);
                j.put("bytes", r.bytes);
                j.put("reused", r.reused);
                j.put("shards", r.shards);
                j.put("tiles", r.tiles);
                j.put("elapsedMs", r.elapsedMs);
                j.put("dir", dir.getAbsolutePath());
                j.put("format", TerrainLod.FORMAT);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public String mapReset() {
            try {
                File root = mapRoot();
                File[] kids = root.listFiles();
                if (kids != null) for (File k : kids) deleteRecursive(k);
                JSONObject j = new JSONObject();
                j.put("ok", true);
                return j.toString();
            } catch (Exception e) {
                return "{\"ok\":false,\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public void execShell(final String cmd, final String cwd, final String cbId) {
            new Thread(() -> {
                Process proc = null;
                int exitCode = -1;
                boolean timedOut = false;
                String output = "";
                try {
                    ProcessBuilder pb = new ProcessBuilder("/system/bin/sh", "-c", cmd == null ? "" : cmd);
                    pb.redirectErrorStream(true);
                    String dir = (cwd == null || cwd.isEmpty()) ? getFilesDir().getAbsolutePath() : cwd;
                    File d = new File(dir);
                    if (!d.exists() || !d.isDirectory()) d = getFilesDir();
                    pb.directory(d);
                    proc = pb.start();
                    final InputStream in = proc.getInputStream();
                    final ByteArrayOutputStream buf = new ByteArrayOutputStream();
                    final int max = 96 * 1024;
                    Thread reader = new Thread(() -> {
                        try {
                            byte[] b = new byte[4096];
                            int total = 0, n;
                            while ((n = in.read(b)) != -1) {
                                if (total < max) {
                                    int w = Math.min(n, max - total);
                                    buf.write(b, 0, w);
                                    total += w;
                                }
                            }
                        } catch (Exception ignored) {
                        }
                        try { in.close(); } catch (Exception ignored) {}
                    }, "yjsp-sh-read");
                    reader.start();
                    long deadline = System.currentTimeMillis() + 12000L;
                    while (true) {
                        try {
                            exitCode = proc.exitValue();
                            break;
                        } catch (Exception notYet) {
                            if (System.currentTimeMillis() > deadline) {
                                timedOut = true;
                                try { proc.destroyForcibly(); } catch (Exception ignored) {}
                                exitCode = -9;
                                break;
                            }
                            try { Thread.sleep(30L); } catch (InterruptedException ie) { break; }
                        }
                    }
                    try { reader.join(1500L); } catch (InterruptedException ignored) {}
                    output = new String(buf.toByteArray(), StandardCharsets.UTF_8);
                } catch (Exception e) {
                    output = "exec error: " + e.getMessage();
                    exitCode = -1;
                } finally {
                    if (proc != null) {
                        try { proc.destroy(); } catch (Exception ignored) {}
                    }
                }
                final String js = "window.__yjspExec && window.__yjspExec("
                        + JSONObject.quote(cbId) + "," + exitCode + ","
                        + JSONObject.quote(output) + "," + (timedOut ? "true" : "false") + ")";
                runOnUiThread(() -> {
                    if (web != null) web.evaluateJavascript(js, null);
                });
            }, "yjsp-shell").start();
        }

        @JavascriptInterface
        public String systemInfo() {
            try {
                JSONObject j = new JSONObject();
                j.put("pid", android.os.Process.myPid());
                j.put("uid", android.os.Process.myUid());
                j.put("sdk", Build.VERSION.SDK_INT);
                j.put("manufacturer", Build.MANUFACTURER);
                j.put("model", Build.MODEL);
                j.put("device", Build.DEVICE);
                j.put("release", Build.VERSION.RELEASE);
                j.put("cpus", Runtime.getRuntime().availableProcessors());
                j.put("uptimeMs", SystemClock.elapsedRealtime());
                j.put("heapMax", Runtime.getRuntime().maxMemory());
                j.put("heapTotal", Runtime.getRuntime().totalMemory());
                j.put("heapFree", Runtime.getRuntime().freeMemory());
                ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
                if (am != null) {
                    ActivityManager.MemoryInfo mi = new ActivityManager.MemoryInfo();
                    am.getMemoryInfo(mi);
                    j.put("memTotal", mi.totalMem);
                    j.put("memAvail", mi.availMem);
                    j.put("lowMemory", mi.lowMemory);
                    j.put("threshold", mi.threshold);
                    j.put("memClass", am.getMemoryClass());
                }
                Debug.MemoryInfo dmi = new Debug.MemoryInfo();
                Debug.getMemoryInfo(dmi);
                j.put("pssKb", dmi.getTotalPss());
                j.put("javaMem", dmi.dalvikPss + dmi.dalvikPrivateDirty);
                java.util.Map<Thread, StackTraceElement[]> all = Thread.getAllStackTraces();
                j.put("threadCount", all.size());
                JSONArray names = new JSONArray();
                int c = 0;
                for (java.util.Map.Entry<Thread, StackTraceElement[]> e : all.entrySet()) {
                    if (c++ >= 40) break;
                    names.put(e.getKey().getName());
                }
                j.put("threadNames", names);
                j.put("filesDir", getFilesDir().getAbsolutePath());
                j.put("cacheDir", getCacheDir().getAbsolutePath());
                j.put("downloadDir", Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS).getAbsolutePath());
                return j.toString();
            } catch (Exception e) {
                return "{\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}";
            }
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            runOnUiThread(() -> {
                if (url == null) return;
                String u = url.trim();
                if (!u.startsWith("https://") && !u.startsWith("http://")) return;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u)));
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(() -> finish());
        }

        @JavascriptInterface
        public String info() {
            return "{\"version\":\"3.30.0\",\"package\":\"jp.yjsp.ikskg\",\"signature\":\"YJSP\"}";
        }
    }
}
