# QCL Hacking Academy

Original Muse-generated QCL desktop with the revised four difficulty levels. No new labs or desktop redesign. The HTML is bundled unchanged as the Android asset.

The Android shell runs the embedded simulated desktop offline and enables local WebView storage. It has no Internet permission. External navigation and network loads are disabled; the embedded desktop is intended for simulated/authorized training. Remote font links may use local fallback fonts. Android behavior is not yet verified.

The included GitHub Actions workflow assembles a debug APK and stores it as a private repository workflow artifact when run in a private GitHub repository. A signed release and device test have not yet been performed.
