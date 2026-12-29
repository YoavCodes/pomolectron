import { Electroview } from "electrobun/view";
import type { Desktop } from "../protocol";
import { format, modes, type Mode, type State } from "../timers";

const element = (id: string) => document.getElementById(id)!;
let active: Mode = "pomodoro";
let timers: Record<Mode, State> | undefined;

function render() {
  if (!timers) return;
  const timer = timers[active];
  element("time").textContent = format(timer.seconds);
  element("start").hidden = timer.running;
  element("pause").hidden = !timer.running;
}

const rpc = Electroview.defineRPC<Desktop>({
  handlers: {
    requests: {},
    messages: {
      update: (state) => {
        timers = state;
        render();
      },
    },
  },
});
new Electroview({ rpc });

for (const mode of modes) {
  element(mode).onclick = (event) => {
    event.preventDefault();
    element(active).parentElement!.classList.remove("active");
    element(active).removeAttribute("aria-current");
    active = mode;
    element(active).parentElement!.classList.add("active");
    element(active).setAttribute("aria-current", "true");
    render();
  };
}
for (const action of ["start", "pause", "reset"] as const) {
  element(action).onclick = () => rpc.send.control({ mode: active, action });
}

element("close").onclick = () => rpc.send.app("quit");
element("website").onclick = () => rpc.send.app("website");
element("theme").onclick = () => {
  const dark = element("dark") as HTMLLinkElement;
  const enable = dark.disabled;
  (element("light") as HTMLLinkElement).disabled = enable;
  dark.disabled = !enable;
  element("theme").setAttribute("aria-pressed", String(enable));
  for (const mode of modes) element(mode).classList.toggle("dark", enable);
};
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") rpc.send.app("dismiss");
});
rpc.send.app("ready");
