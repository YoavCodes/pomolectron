import { BrowserView, BrowserWindow, Screen, Tray, Utils } from "electrobun/main";
import type { Desktop } from "./protocol";
import { panelFrame } from "./position";
import { labels, modes, Timer } from "./timers";

const project = "https://github.com/amitmerchant1990/pomolectron";
const timers = { pomodoro: new Timer("pomodoro"), short: new Timer("short"), long: new Timer("long") };
let scheduled: ReturnType<typeof setTimeout> | undefined;

function update() {
  clearTimeout(scheduled);
  const now = Date.now();
  for (const mode of modes) {
    if (!timers[mode].expire(now)) continue;
    try {
      Utils.showNotification({ title: "Buzzz!! Time's up", body: labels[mode] + " finished." });
    } catch (error) {
      console.warn("Unable to send notification", error);
      show();
    }
  }
  rpc.send.update({
    pomodoro: timers.pomodoro.state(now),
    short: timers.short.state(now),
    long: timers.long.state(now),
  });
  const next = Math.min(...modes.map((mode) => timers[mode].nextTick(now)));
  if (Number.isFinite(next)) scheduled = setTimeout(update, next);
}

const rpc = BrowserView.defineRPC<Desktop>({
  handlers: {
    requests: {},
    messages: {
      control: ({ mode, action }) => {
        if (!modes.includes(mode)) return;
        timers[mode].command(action, Date.now());
        update();
      },
      app: (action) => {
        switch (action) {
          case "ready": update(); break;
          case "quit": Utils.quit(); break;
          case "website": Utils.openExternal(project); break;
          case "dismiss": canHide ? win.hide() : win.minimize(); break;
        }
      },
    },
  },
});

const tray = new Tray({
  title: "Pomolectron", image: "views://tomato.png", template: false, width: 22, height: 22,
});

// AppIndicator can create an icon without a running StatusNotifier host. Never
// hide the only window in that case, e.g. on GNOME without the tray extension.
function hasTrayHost(): boolean {
  if (!tray.visible) return false;
  if (process.platform !== "linux") return true;
  const gdbus = Bun.which("gdbus");
  if (!gdbus) return false;
  const result = Bun.spawnSync([
    gdbus, "call", "--session", "--dest", "org.freedesktop.DBus",
    "--object-path", "/org/freedesktop/DBus", "--method", "org.freedesktop.DBus.NameHasOwner",
    "org.kde.StatusNotifierWatcher",
  ], { timeout: 1000 });
  return result.success && result.stdout.toString().includes("true");
}

function frame() {
  const icon = tray.visible ? tray.getBounds() : undefined;
  const display = icon && icon.width > 0 && Screen.getAllDisplays().find(({ bounds }) =>
    icon.x >= bounds.x && icon.x < bounds.x + bounds.width &&
    icon.y >= bounds.y && icon.y < bounds.y + bounds.height);
  return panelFrame((display || Screen.getPrimaryDisplay()).workArea, icon);
}

const canHide = hasTrayHost();
const win = new BrowserWindow({
  title: "Pomolectron",
  titleBarStyle: "hidden",
  frame: frame(),
  hidden: canHide && process.env.POMOLECTRON_SHOW !== "1",
  url: "views://timer/index.html",
  navigationRules: JSON.stringify(["^*", "views://timer/*"]),
  rpc,
});

function show() {
  const { x, y } = frame();
  win.setPosition(x, y);
  if (win.isMinimized()) win.unminimize();
  win.show();
}

if (canHide) {
  win.on("blur", () => win.hide());
  win.on("will-close", (event) => {
    (event as { response: { allow: boolean } }).response = { allow: false };
    win.hide();
  });
}

tray.setMenu([
  { type: "normal", label: "Show timer", action: "timer" },
  { type: "divider" },
  { type: "normal", label: "About", action: "about" },
  { type: "normal", label: "Website", action: "website" },
  { type: "divider" },
  { type: "normal", label: "Quit", action: "quit" },
]);
tray.on("tray-clicked", (event) => {
  const { action } = (event as { data: { action: string } }).data;
  switch (action) {
    case "quit": Utils.quit(); break;
    case "website": Utils.openExternal(project); break;
    case "about":
      void Utils.showMessageBox({
        title: "Pomolectron",
        message: "A pomodoro app in your menubar/tray.",
        detail: "MIT · Copyright © 2016 Amit Merchant",
        buttons: ["Close"],
      });
      break;
    default: show();
  }
});
