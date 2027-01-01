package app.cincagirma.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import android.content.pm.PackageInfo;
import java.io.File;
import java.io.FileInputStream;
import java.security.MessageDigest;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

@CapacitorPlugin(name = "ApkInstaller")
public class ApkInstallerPlugin extends Plugin {

    private volatile boolean downloading = false;

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String url = call.getString("url");
        final String sha = call.getString("sha256", "");
        final int minVc = call.getInt("versionCode", 0);
        if (url == null || url.isEmpty()) {
            call.reject("URL gerekli");
            return;
        }
        if (downloading) {
            call.reject("İndirme zaten sürüyor");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (!getContext().getPackageManager().canRequestPackageInstalls()) {
                try {
                    Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                    intent.setData(Uri.parse("package:" + getContext().getPackageName()));
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(intent);
                } catch (Exception ignored) {}
                JSObject need = new JSObject();
                need.put("code", "NEED_INSTALL_PERMISSION");
                notifyListeners("installError", need);
                call.reject("NEED_INSTALL_PERMISSION", "Bilinmeyen kaynaklardan yükleme izni gerekli");
                return;
            }
        }

        downloading = true;
        final String downloadUrl = url;
        new Thread(() -> {
            File outFile = null;
            HttpURLConnection conn = null;
            try {
                File cacheDir = getContext().getExternalCacheDir();
                if (cacheDir == null) cacheDir = getContext().getCacheDir();
                File part = new File(cacheDir, "vidakurtar-update.part");
                outFile = new File(cacheDir, "vidakurtar-update.apk");
                if (outFile.exists()) outFile.delete();
                if (part.exists()) part.delete();

                URL u = new URL(downloadUrl);
                conn = (HttpURLConnection) u.openConnection();
                conn.setConnectTimeout(30000);
                conn.setReadTimeout(60000);
                conn.setInstanceFollowRedirects(true);
                conn.connect();
                int code = conn.getResponseCode();
                for (int hop = 0; hop < 5 && code >= 300 && code < 400; hop++) {
                    String loc = conn.getHeaderField("Location");
                    conn.disconnect();
                    conn = (HttpURLConnection) new URL(new URL(downloadUrl), loc).openConnection();
                    conn.setConnectTimeout(30000);
                    conn.setReadTimeout(60000);
                    conn.setInstanceFollowRedirects(true);
                    conn.connect();
                    code = conn.getResponseCode();
                }
                if (code != 200) {
                    throw new Exception("HTTP " + code);
                }

                long total = conn.getContentLengthLong();
                InputStream in = conn.getInputStream();
                FileOutputStream fos = new FileOutputStream(part);
                byte[] buf = new byte[8192];
                long read = 0;
                int n;
                int lastPct = -1;
                while ((n = in.read(buf)) != -1) {
                    fos.write(buf, 0, n);
                    read += n;
                    if (total > 0) {
                        int pct = (int) Math.min(100, (read * 100) / total);
                        if (pct != lastPct) {
                            lastPct = pct;
                            JSObject prog = new JSObject();
                            prog.put("percent", pct);
                            prog.put("bytes", read);
                            prog.put("total", total);
                            notifyListeners("downloadProgress", prog);
                        }
                    }
                }
                fos.flush();
                fos.close();
                in.close();
                // ---- verify before handing to the installer
                if (total > 0 && read != total) throw new Exception("Eksik indirme (" + read + "/" + total + ")");
                if (sha != null && sha.length() == 64) {
                    MessageDigest md = MessageDigest.getInstance("SHA-256");
                    FileInputStream fis = new FileInputStream(part);
                    byte[] b2 = new byte[65536]; int k;
                    while ((k = fis.read(b2)) != -1) md.update(b2, 0, k);
                    fis.close();
                    StringBuilder hex = new StringBuilder();
                    for (byte x : md.digest()) hex.append(String.format("%02x", x));
                    if (!hex.toString().equalsIgnoreCase(sha)) throw new Exception("Dosya doğrulanamadı (SHA-256)");
                }
                PackageInfo pi = getContext().getPackageManager().getPackageArchiveInfo(part.getAbsolutePath(), 0);
                if (pi == null) throw new Exception("Geçersiz APK");
                if (!getContext().getPackageName().equals(pi.packageName)) throw new Exception("Yanlış paket: " + pi.packageName);
                long vc = Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode;
                if (minVc > 0 && vc < minVc) throw new Exception("Sürüm uyuşmuyor (" + vc + ")");
                if (!part.renameTo(outFile)) throw new Exception("Dosya kaydedilemedi");
                JSObject ver = new JSObject();
                ver.put("verified", true);
                ver.put("versionCode", vc);
                notifyListeners("verified", ver);

                JSObject done = new JSObject();
                done.put("percent", 100);
                done.put("bytes", read);
                done.put("total", total > 0 ? total : read);
                notifyListeners("downloadProgress", done);

                installApk(outFile);

                JSObject result = new JSObject();
                result.put("ok", true);
                result.put("path", outFile.getAbsolutePath());
                getBridge().getActivity().runOnUiThread(() -> call.resolve(result));
            } catch (Exception e) {
                JSObject err = new JSObject();
                err.put("message", e.getMessage() != null ? e.getMessage() : "indirme hatası");
                notifyListeners("installError", err);
                getBridge().getActivity().runOnUiThread(() -> call.reject(e.getMessage() != null ? e.getMessage() : "indirme hatası"));
                if (outFile != null && outFile.exists()) {
                    // keep file for retry inspection; optional delete
                }
            } finally {
                if (conn != null) conn.disconnect();
                downloading = false;
            }
        }).start();
    }

    @PluginMethod
    public void openInstallPermissionSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                intent.setData(Uri.parse("package:" + getContext().getPackageName()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
                call.resolve();
                return;
            } catch (Exception e) {
                call.reject(e.getMessage());
                return;
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void canInstall(PluginCall call) {
        JSObject data = new JSObject();
        boolean ok = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            ok = getContext().getPackageManager().canRequestPackageInstalls();
        }
        data.put("allowed", ok);
        call.resolve(data);
    }

    private void installApk(File apk) throws Exception {
        Uri uri = FileProvider.getUriForFile(
            getContext(),
            getContext().getPackageName() + ".fileprovider",
            apk
        );
        Intent intent = new Intent(Intent.ACTION_VIEW);
        intent.setDataAndType(uri, "application/vnd.android.package-archive");
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        getContext().startActivity(intent);
    }
}
