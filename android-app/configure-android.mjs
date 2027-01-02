import fs from 'node:fs';
import path from 'node:path';

const androidDir = path.join(process.cwd(), 'android');
const androidMain = path.join(androidDir, 'app', 'src', 'main');

// 1. Ensure INTERNET and POST_NOTIFICATIONS permissions in AndroidManifest.xml
const manifestPath = path.join(androidMain, 'AndroidManifest.xml');
let manifest = fs.readFileSync(manifestPath, 'utf8');
for (const perm of [
  'android.permission.INTERNET',
  'android.permission.POST_NOTIFICATIONS'
]) {
  if (!manifest.includes(perm)) {
    manifest = manifest.replace(
      '</manifest>',
      `    <uses-permission android:name="${perm}" />\n</manifest>`
    );
  }
}
fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('✓ Updated AndroidManifest.xml permissions');

// 2. Ensure app_name & title_activity_main match "InteractUp Team Portal"
const stringsPath = path.join(androidMain, 'res', 'values', 'strings.xml');
if (fs.existsSync(stringsPath)) {
  let strings = fs.readFileSync(stringsPath, 'utf8');
  strings = strings
    .replace(/<string name="app_name">[^<]*<\/string>/, '<string name="app_name">InteractUp Team Portal</string>')
    .replace(/<string name="title_activity_main">[^<]*<\/string>/, '<string name="title_activity_main">InteractUp Team Portal</string>');
  fs.writeFileSync(stringsPath, strings, 'utf8');
  console.log('✓ Updated strings.xml app name');
}

// 3. Set dark slate adaptive icon background (#0f172a)
const icBgPath = path.join(androidMain, 'res', 'values', 'ic_launcher_background.xml');
fs.mkdirSync(path.dirname(icBgPath), { recursive: true });
fs.writeFileSync(
  icBgPath,
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0F172A</color>\n</resources>\n`,
  'utf8'
);
console.log('✓ Updated ic_launcher_background.xml');

// 4. Bump versionCode/versionName so existing installs upgrade cleanly in place
const gradlePath = path.join(androidDir, 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  gradle = gradle
    .replace(/versionCode\s+\d+/, 'versionCode 3')
    .replace(/versionName\s+"[^"]*"/, 'versionName "1.2"');
  fs.writeFileSync(gradlePath, gradle, 'utf8');
  console.log('✓ Bumped build.gradle to v1.2 (versionCode 3)');
}

// 4b. Copy Firebase google-services.json into android/app/ if present (enables native FCM closed-app push)
const gsSrc = path.join(process.cwd(), 'google-services.json');
const gsDst = path.join(androidDir, 'app', 'google-services.json');
if (fs.existsSync(gsSrc)) {
  fs.copyFileSync(gsSrc, gsDst);
  console.log('✓ Copied google-services.json -> android/app/google-services.json (native FCM ENABLED)');
} else {
  console.log('⚠ google-services.json not found in android-app/ yet — native FCM will activate once you add it and rebuild.');
}

// 4c. Add default high-priority FCM notification channel & icon metadata to AndroidManifest.xml
manifest = fs.readFileSync(manifestPath, 'utf8');
const fcmChannelMeta = 'com.google.firebase.messaging.default_notification_channel_id';
const fcmIconMeta = 'com.google.firebase.messaging.default_notification_icon';
const fcmExtras = [];
if (!manifest.includes(fcmChannelMeta)) {
  fcmExtras.push(`        <meta-data android:name="${fcmChannelMeta}" android:value="interactup_reminders" />`);
}
if (!manifest.includes(fcmIconMeta)) {
  fcmExtras.push(`        <meta-data android:name="${fcmIconMeta}" android:resource="@mipmap/ic_launcher_round" />`);
}
if (fcmExtras.length > 0 && manifest.includes('</application>')) {
  manifest = manifest.replace('</application>', fcmExtras.join('\n') + '\n    </application>');
  fs.writeFileSync(manifestPath, manifest, 'utf8');
  console.log('✓ Added FCM default notification channel & icon metadata to AndroidManifest.xml');
}

// 5. Enforce mandatory native Android notification permission gate in MainActivity.java
// Blocks all interaction with the portal until NotificationManagerCompat.areNotificationsEnabled() is true.
function findMainActivity(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const hit = findMainActivity(full);
      if (hit) return hit;
    } else if (entry.name === 'MainActivity.java') {
      return full;
    }
  }
  return null;
}

const javaRoot = path.join(androidMain, 'java');
const mainActivityPath = fs.existsSync(javaRoot) ? findMainActivity(javaRoot) : null;
if (!mainActivityPath) {
  throw new Error('Could not find MainActivity.java inside ' + javaRoot);
}

const origJava = fs.readFileSync(mainActivityPath, 'utf8');
const pkgMatch = origJava.match(/package\s+([a-zA-Z0-9_.]+)\s*;/);
const pkgLine = pkgMatch ? `package ${pkgMatch[1]};` : 'package in.interactup.teamportal;';

const mainActivityCode = `${pkgLine}

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final int REQ_NOTIF_PERMISSION = 4021;
    private View notifGateOverlay;
    private TextView gateStatusText;
    private boolean askedRuntimeOnce = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                String ua = getBridge().getWebView().getSettings().getUserAgentString();
                if (ua != null && !ua.contains("IUApkV/")) {
                    int vCode = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
                    getBridge().getWebView().getSettings().setUserAgentString(ua + " IUApkV/" + vCode);
                }
            }
        } catch (Exception ignored) {}
        createReminderNotificationChannel();
        buildNotifGateOverlay();
        enforceNotificationGate(true);
    }

    private void createReminderNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    "interactup_reminders",
                    "InteractUp Reminders",
                    NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("Daily 24-hour update reminders, overdue task alerts, and team notices.");
            channel.enableVibration(true);
            channel.setVibrationPattern(new long[]{0, 220, 120, 220});
            channel.enableLights(true);
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        enforceNotificationGate(false);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_NOTIF_PERMISSION) {
            enforceNotificationGate(false);
        }
    }

    private boolean areNotificationsOn() {
        boolean enabled = NotificationManagerCompat.from(this).areNotificationsEnabled();
        if (Build.VERSION.SDK_INT >= 33) {
            boolean granted = ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                    == PackageManager.PERMISSION_GRANTED;
            return enabled && granted;
        }
        return enabled;
    }

    private int dp(int value) {
        return (int) TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP, value, getResources().getDisplayMetrics());
    }

    private void buildNotifGateOverlay() {
        if (notifGateOverlay != null) return;

        FrameLayout overlay = new FrameLayout(this);
        overlay.setBackgroundColor(Color.parseColor("#0F172A"));
        overlay.setClickable(true);
        overlay.setFocusable(true);
        overlay.setElevation(dp(50));

        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(24), dp(28), dp(24), dp(24));
        card.setGravity(Gravity.CENTER_HORIZONTAL);
        GradientDrawable cardBg = new GradientDrawable();
        cardBg.setColor(Color.WHITE);
        cardBg.setCornerRadius(dp(20));
        card.setBackground(cardBg);

        TextView icon = new TextView(this);
        icon.setText("\\uD83D\\uDD14");
        icon.setTextSize(TypedValue.COMPLEX_UNIT_SP, 34);
        icon.setGravity(Gravity.CENTER);
        card.addView(icon);

        TextView title = new TextView(this);
        title.setText("Enable Reminders \\u2014 Required to Move Forward");
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 19);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(Color.parseColor("#0F172A"));
        title.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        titleLp.topMargin = dp(10);
        card.addView(title, titleLp);

        TextView desc = new TextView(this);
        desc.setText("Turning on notifications is required to move forward into InteractUp Team Portal, so you receive daily reminders for 24-hour updates, overdue tasks, and tracker reviews.");
        desc.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        desc.setTextColor(Color.parseColor("#475569"));
        desc.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams descLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        descLp.topMargin = dp(10);
        card.addView(desc, descLp);

        gateStatusText = new TextView(this);
        gateStatusText.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        gateStatusText.setTypeface(Typeface.DEFAULT_BOLD);
        gateStatusText.setTextColor(Color.parseColor("#92400E"));
        gateStatusText.setGravity(Gravity.CENTER);
        gateStatusText.setPadding(dp(12), dp(10), dp(12), dp(10));
        GradientDrawable statusBg = new GradientDrawable();
        statusBg.setColor(Color.parseColor("#FEF3C7"));
        statusBg.setCornerRadius(dp(10));
        gateStatusText.setBackground(statusBg);
        gateStatusText.setVisibility(View.GONE);
        LinearLayout.LayoutParams stLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        stLp.topMargin = dp(14);
        card.addView(gateStatusText, stLp);

        Button allowBtn = new Button(this);
        allowBtn.setText("Allow Notifications");
        allowBtn.setAllCaps(false);
        allowBtn.setTextColor(Color.WHITE);
        allowBtn.setTypeface(Typeface.DEFAULT_BOLD);
        allowBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        GradientDrawable btnBg = new GradientDrawable();
        btnBg.setColor(Color.parseColor("#0F766E"));
        btnBg.setCornerRadius(dp(12));
        allowBtn.setBackground(btnBg);
        allowBtn.setPadding(dp(16), dp(14), dp(16), dp(14));
        LinearLayout.LayoutParams btnLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        btnLp.topMargin = dp(18);
        allowBtn.setOnClickListener(v -> handleAllowClick());
        card.addView(allowBtn, btnLp);

        Button checkBtn = new Button(this);
        checkBtn.setText("I Enabled It \\u2014 Check Again");
        checkBtn.setAllCaps(false);
        checkBtn.setTextColor(Color.parseColor("#0F172A"));
        checkBtn.setTypeface(Typeface.DEFAULT_BOLD);
        checkBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        GradientDrawable chkBg = new GradientDrawable();
        chkBg.setColor(Color.parseColor("#E2E8F0"));
        chkBg.setCornerRadius(dp(12));
        checkBtn.setBackground(chkBg);
        checkBtn.setPadding(dp(16), dp(12), dp(16), dp(12));
        LinearLayout.LayoutParams chkLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        chkLp.topMargin = dp(10);
        checkBtn.setOnClickListener(v -> {
            if (!areNotificationsOn()) {
                gateStatusText.setText("Notifications are still OFF. Please tap Allow Notifications and enable them in Settings.");
                gateStatusText.setVisibility(View.VISIBLE);
            } else {
                enforceNotificationGate(false);
            }
        });
        card.addView(checkBtn, chkLp);

        FrameLayout.LayoutParams cardLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER);
        cardLp.leftMargin = dp(22);
        cardLp.rightMargin = dp(22);
        overlay.addView(card, cardLp);

        ViewGroup root = findViewById(android.R.id.content);
        root.addView(overlay, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        notifGateOverlay = overlay;
    }

    private void handleAllowClick() {
        if (areNotificationsOn()) {
            enforceNotificationGate(false);
            return;
        }
        if (Build.VERSION.SDK_INT >= 33 && !askedRuntimeOnce) {
            askedRuntimeOnce = true;
            ActivityCompat.requestPermissions(
                    this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF_PERMISSION);
            return;
        }
        openAppNotificationSettings();
    }

    private void openAppNotificationSettings() {
        try {
            Intent intent = new Intent();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                intent.setAction(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                intent.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
            } else {
                intent.setAction(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                intent.setData(Uri.fromParts("package", getPackageName(), null));
            }
            startActivity(intent);
        } catch (Exception ignored) {
            try {
                Intent fallback = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                fallback.setData(Uri.fromParts("package", getPackageName(), null));
                startActivity(fallback);
            } catch (Exception ignored2) {}
        }
    }

    private void enforceNotificationGate(boolean askIfFirst) {
        if (notifGateOverlay == null) return;
        if (areNotificationsOn()) {
            notifGateOverlay.setVisibility(View.GONE);
            if (gateStatusText != null) gateStatusText.setVisibility(View.GONE);
            return;
        }
        notifGateOverlay.setVisibility(View.VISIBLE);
        notifGateOverlay.bringToFront();
        if (askIfFirst && Build.VERSION.SDK_INT >= 33 && !askedRuntimeOnce) {
            askedRuntimeOnce = true;
            ActivityCompat.requestPermissions(
                    this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF_PERMISSION);
        } else if (gateStatusText != null) {
            gateStatusText.setText("Notifications are currently OFF. Tap Allow Notifications to turn them ON and unlock the app.");
            gateStatusText.setVisibility(View.VISIBLE);
        }
    }
}
`;

fs.writeFileSync(mainActivityPath, mainActivityCode, 'utf8');
console.log('✓ Installed mandatory native Android notification gate in ' + mainActivityPath);
