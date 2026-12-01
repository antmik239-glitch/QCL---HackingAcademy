package com.qcl.hackingacademy;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.view.View;
import android.view.WindowInsets;

public final class MainActivity extends Activity {
    private WebView desktop;
    private static final String START = "file:///android_asset/index.html";

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        desktop = new WebView(this);
        desktop.setBackgroundColor(Color.BLACK);
        WebSettings settings = desktop.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setBlockNetworkLoads(true);
        desktop.setWebChromeClient(new WebChromeClient());
        desktop.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                return !(url.equals(START) || url.startsWith(START + "#"));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !(url.equals(START) || url.startsWith(START + "#"));
            }
        });
        desktop.setOnApplyWindowInsetsListener((view, insets) -> {
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            }
            return insets;
        });
        setContentView(desktop);
        if (savedInstanceState == null || desktop.restoreState(savedInstanceState) == null) {
            desktop.loadUrl(START);
        }
    }

    @Override protected void onSaveInstanceState(Bundle outState) {
        desktop.saveState(outState);
        super.onSaveInstanceState(outState);
    }
    @Override public void onBackPressed() {
        if (desktop.canGoBack()) desktop.goBack();
        else super.onBackPressed();
    }
}
