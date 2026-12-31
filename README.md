# PHENOM • The Fall of Novara

Windows is the primary platform. This repository builds a standalone iPhone snapshot using a Swift shell, WKWebView / WebGL 2, native media playback and a touch interface. No desktop editor or Windows runtime is needed on the device.

Download the unsigned IPA from Actions or Codemagic, sign it for the target device, then choose the private Novara-iPhone.zip in Files on first launch. The archive is extracted locally. Progress is stored on device. Hold the screen with three fingers to choose a replacement archive.

The project’s models, audio and intro video are intentionally separate from this public repository. A maintainer may also place the private archive alongside project.yml before a local build and run bash build.sh on macOS with Xcode and XcodeGen.