<h1 align="center">
  <br>
  <a href="https://github.com/amitmerchant1990/pomolectron"><img src="https://raw.githubusercontent.com/amitmerchant1990/pomolectron/master/app/res/pomolectron-transparent.png" alt="Pomolectron" width="200"></a>
  <br>
</h1>

<h4 align="center">A <a href="https://en.wikipedia.org/wiki/Pomodoro_Technique" target="_blank">pomodoro</a> app for your menubar/tray.</h4>

<p align="center">
  <a href="https://badge.fury.io/js/pomolectron">
    <img src="https://badge.fury.io/js/pomolectron.svg" alt="npm version" height="18">
  </a>
  <a href="https://chocolatey.org/packages/pomolectron">
    <img src="https://img.shields.io/chocolatey/v/git.svg">
  </a>
  <a href="https://saythanks.io/to/amitmerchant1990">
    <img src="https://img.shields.io/badge/SayThanks.io-%E2%98%BC-1EAEDB.svg">
  </a>
  <a href="https://www.paypal.me/AmitMerchant">
    <img src="https://img.shields.io/badge/$-donate-ff69b4.svg?maxAge=2592000&amp;style=flat">
  </a>
  
</p>

<p align="center">Featured in <a href="https://www.makeuseof.com/open-source-pomodoro-apps-productivity/">The 9 Best Open Source Pomodoro Apps for Productivity</a> on MakeUseOf.com</p>

|  macOS            |  Windows |
|---------------------|----------------------|
|![pomolectron-macos](https://cloud.githubusercontent.com/assets/3647841/24491376/9250a1de-1544-11e7-86ef-82b77c006daa.png) | ![](https://raw.githubusercontent.com/amitmerchant1990/pomolectron/master/app/res/pomodoro.PNG) |

## Key Features

* Pomodoro, Short break and Long break timers
* Notifies via a system notification when time is up
* Lives in a tray/menubar
* This branch was tested on Linux ARM64. Windows and macOS need verification.

<a href="https://buymeacoffee.com/amitmerchant" target="_blank">Buy Me a Coffee</a> if you like this app!


## Dark Mode

<div align="center"><img src="app/res/pomolectron-dark.png"></div>
  
## Electrobun desktop

This branch uses Bun and Electrobun 2.0.8 with the system WebView. It keeps the compact Bootstrap panel, light and dark themes, and 25, 5 and 10 minute timers. Bun owns the deadlines and system notifications. Countdown progress survives hiding the panel and switching tabs. Reset only affects the selected timer. Quitting discards active timers.

Install Node.js 24, [Bun](https://bun.sh/) and [Hutch](https://github.com/blackboardsh/hutch), then run these commands in this checkout.

```sh
bun install --frozen-lockfile
bun run typecheck
bun run test
bun start
```

Choose **Show timer** from the tomato tray menu. The menu also offers About, Website and Quit. Escape hides the panel when a tray is available and minimizes it otherwise. Use the power button to quit. Set `POMOLECTRON_SHOW=1` to start with the panel open.

Linux uses WebKitGTK, Ayatana AppIndicator and `notify-send` (libnotify-bin). Without a detected StatusNotifier watcher or `gdbus`, the panel opens on launch and stays available when it loses focus. Allow system notifications for timer alerts.

### Build and verify

`bun run build` creates a stable archive in `artifacts/`. On Linux ARM64, use a fresh output directory to unpack it.

```sh
mkdir -p desktop-build/unpacked
tar --zstd -xf artifacts/stable-linux-arm64-Pomolectron.tar.zst -C desktop-build/unpacked
desktop-build/unpacked/Pomolectron/bin/launcher
```

The upstream project has no automated test script. This branch includes timer and positioning tests plus a Linux smoke test. The latter needs Xvfb, xauth, xdotool, dbus-run-session and Python 3 with dbus, PyGObject and Pillow. Use a dedicated X11 display with default scaling. The test provides a private StatusNotifier watcher and clicks the real exported D-Bus menu. It checks tray launch, all three tabs, both themes, the hidden countdown, pause, resume, reset and quit.

```sh
xvfb-run -a -s '-screen 0 1600x1000x24' dbus-run-session -- \
  python3 tests/smoke-linux.py desktop-build/unpacked/Pomolectron/bin/launcher
```

Append `--wait-for-alert` to exercise a full five-minute short break. The test substitutes a recorder for `notify-send` and checks the notification request. Delivery by the user's desktop depends on notification settings. Test Wayland, macOS and Windows separately. This local build has no signing or update feed configured.

## Upstream Electron releases

The downloads and package-manager commands below refer to upstream Electron releases.

On macOS, you can install Pomolectron via [cask](http://caskroom.io/).

```bash
$ brew install --cask pomolectron 
```

On Windows, you can install Pomolectron via [chocolatey](https://chocolatey.org) as well.

```bash
C:\> choco install pomolectron
```

Note: If you're using Linux Bash for Windows, [see this guide](https://www.howtogeek.com/261575/how-to-run-graphical-linux-desktop-applications-from-windows-10s-bash-shell/) or use `node` from the command prompt.

## Download

You can [download](https://github.com/amitmerchant1990/pomolectron/releases/tag/v1.1.0) the latest installable version of Pomolectron for Windows, Linux and macOS.

You can also get the [Windows binaries](http://www.softpedia.com/get/Others/Miscellaneous/Pomolectron.shtml) from Softpedia.

## Try on web

You can try an online version of this: [Pomodoro Timer](https://notepad.js.org/pomodoro-timer/)

## News
Pomolectron was [trending](https://news.ycombinator.com/item?id=13878898) on the Hacker News and on [GitHub](https://raw.githubusercontent.com/amitmerchant1990/test/master/trending.JPG) during the day of its launch.

## You may also like..

- [Markdownify](https://github.com/amitmerchant1990/electron-markdownify) - Markdown Editor desktop app

## License

MIT

---

> [amitmerchant.com](https://www.amitmerchant.com) &nbsp;&middot;&nbsp;
> GitHub [@amitmerchant1990](https://github.com/amitmerchant1990) &nbsp;&middot;&nbsp;
> Twitter [@amit_merchant](https://twitter.com/amit_merchant)
