import type { Command, Mode, State } from "./timers";

export interface Desktop {
  bun: {
    requests: Record<never, never>;
    messages: {
      control: { mode: Mode; action: Command };
      app: "ready" | "quit" | "website" | "dismiss";
    };
  };
  webview: {
    requests: Record<never, never>;
    messages: { update: Record<Mode, State> };
  };
}
