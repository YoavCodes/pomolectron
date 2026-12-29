"""Exercise the app in a disposable D-Bus session and empty Xvfb display."""
import os
import signal
import subprocess as sp
import sys
import time
from pathlib import Path
from tempfile import TemporaryDirectory

import dbus
import dbus.mainloop.glib
import dbus.service
from gi.repository import GLib
from PIL import ImageGrab

dbus.mainloop.glib.DBusGMainLoop(set_as_default=True)
bus = dbus.SessionBus()
watcher_name = "org.kde.StatusNotifierWatcher"


class Watcher(dbus.service.Object):
    item = None

    @dbus.service.method(watcher_name, in_signature="s", out_signature="", sender_keyword="sender")
    def RegisterStatusNotifierItem(self, path, sender=None):
        self.item = (sender, path)


def wait(seconds):
    context = GLib.MainContext.default()
    until = time.monotonic() + seconds
    while time.monotonic() < until:
        while context.pending():
            context.iteration(False)
        time.sleep(.04)


def x(*args):
    return sp.check_output(["xdotool", *map(str, args)], text=True, timeout=8).strip()


def panel():
    screen = ImageGrab.grab(xdisplay=os.environ["DISPLAY"])
    bounds = screen.getbbox()
    assert bounds, "Expected a visible timer"
    image = screen.crop(bounds)
    assert image.size == (300, 250), image.size
    return image


def digits():
    return panel().crop((20, 80, 280, 150)).tobytes()


def click(window, left, top):
    x("mousemove", "--window", window, left, top, "click", 1)
    x("mousemove", 5, 5)
    wait(.3)


def exercise(process):
    wait(3)
    assert watcher.item, "No tray item on the private bus"
    assert not ImageGrab.grab(xdisplay=os.environ["DISPLAY"]).getbbox(), "Expected tray-only launch"
    item = bus.get_object(*watcher.item)
    path = item.Get("org.kde.StatusNotifierItem", "Menu", dbus_interface="org.freedesktop.DBus.Properties")
    menu = dbus.Interface(bus.get_object(watcher.item[0], path), "com.canonical.dbusmenu")
    entries = menu.GetLayout(0, -1, ["label"])[1][2]
    actions = {props["label"]: key for key, props, children in entries if "label" in props}
    assert {"Show timer", "About", "Website", "Quit"} <= actions.keys()

    def show():
        menu.Event(actions["Show timer"], "clicked", dbus.Int32(0, variant_level=1), 0)
        wait(.8)
        window = x("search", "--onlyvisible", "--name", "^Pomolectron$").splitlines()[-1]
        x("windowfocus", window)
        return window

    window = show()
    light = panel().getpixel((10, 190))
    click(window, 190, 18)
    assert panel().getpixel((10, 190)) != light
    click(window, 190, 18)
    assert panel().getpixel((10, 190)) == light
    focus = digits()
    click(window, 250, 49)
    long_break = digits()
    click(window, 150, 49)
    short_break = digits()
    assert len({focus, short_break, long_break}) == 3
    print("Tray, themes and all three timer tabs passed", flush=True)

    click(window, 124, 190)
    x("key", "Escape")
    wait(1.5)
    assert not ImageGrab.grab(xdisplay=os.environ["DISPLAY"]).getbbox()
    window = show()
    assert digits() != short_break, "The countdown stopped while hidden"
    click(window, 124, 190)
    paused = digits()
    wait(1.3)
    assert paused == digits(), "Pause failed"
    click(window, 50, 49)
    assert digits() == focus
    click(window, 150, 49)
    assert digits() == paused
    click(window, 124, 190)
    wait(1.3)
    assert digits() != paused, "Resume failed"
    click(window, 175, 190)
    assert digits() == short_break, "Reset failed"
    print("Background countdown, pause, resume and reset passed", flush=True)
    if "--wait-for-alert" in sys.argv:
        click(window, 124, 190)
        x("key", "Escape")
        wait(303)
        assert alert.read_text().splitlines() == ["Buzzz!! Time's up", "Short break finished."]
        print("Five-minute background notification passed", flush=True)
    menu.Event(actions["Quit"], "clicked", dbus.Int32(0, variant_level=1), 0)
    assert process.wait(timeout=10) == 0
    print("Tray quit passed")


if __name__ == "__main__":
    assert bus.request_name(watcher_name, dbus.bus.NAME_FLAG_DO_NOT_QUEUE) == dbus.bus.REQUEST_NAME_REPLY_PRIMARY_OWNER, "Use dbus-run-session"
    watcher = Watcher(bus, "/StatusNotifierWatcher")
    with TemporaryDirectory(ignore_cleanup_errors=True) as root:
        env = dict(os.environ, HOME=root, XDG_DATA_HOME=root + "/data", XDG_CONFIG_HOME=root + "/config",
                   XDG_CACHE_HOME=root + "/cache", GDK_BACKEND="x11", XDG_SESSION_TYPE="x11",
                   WEBKIT_DISABLE_DMABUF_RENDERER="1", PATH=root + ":" + os.environ["PATH"])
        env.pop("WAYLAND_DISPLAY", None)
        env.pop("POMOLECTRON_SHOW", None)
        # Record the exact native notification request without alerting the desktop user.
        alert = Path(root) / "alert.txt"
        notify = Path(root) / "notify-send"
        notify.write_text('#!/bin/sh\nprintf "%s\\n" "$@" >> "$HOME/alert.txt"\n')
        notify.chmod(0o700)
        proc = sp.Popen([sys.argv[1]], env=env, start_new_session=True)
        try:
            exercise(proc)
        finally:
            if proc.poll() is None:
                proc.terminate()
                time.sleep(.6)
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            proc.wait()
