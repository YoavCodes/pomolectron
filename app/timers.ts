export const minutes = { pomodoro: 25, short: 5, long: 10 } as const;
export type Mode = keyof typeof minutes;
export const modes = Object.keys(minutes) as Mode[];
export const labels = { pomodoro: "Pomodoro", short: "Short break", long: "Long break" };
export type Command = "start" | "pause" | "reset";
export type State = { seconds: number; running: boolean };

export function format(seconds: number): string {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((number) => String(number).padStart(2, "0"))
    .join(":");
}

// Deadlines keep counting when the WebView is hidden or the machine suspends.
export class Timer {
  private readonly initial: number;
  private remaining: number;
  private deadline: number | null = null;

  constructor(mode: Mode) {
    this.initial = this.remaining = minutes[mode] * 60_000;
  }

  private left(now: number) {
    if (this.deadline === null) return this.remaining;
    return Math.max(0, Math.min(this.initial, this.deadline - now));
  }

  command(action: Command, now: number) {
    if (action === "reset") {
      this.deadline = null;
      this.remaining = this.initial;
    } else if (action === "pause") {
      this.remaining = this.left(now);
      this.deadline = null;
    } else if (action === "start" && this.deadline === null) {
      this.deadline = now + (this.remaining || this.initial);
    }
  }

  // Each countdown delivers exactly one completion even after a delayed tick.
  expire(now: number): boolean {
    if (this.deadline === null || this.deadline > now) return false;
    this.deadline = null;
    this.remaining = 0;
    return true;
  }

  state(now: number): State {
    return { seconds: Math.ceil(this.left(now) / 1000), running: this.deadline !== null };
  }

  nextTick(now: number): number {
    if (this.deadline === null) return Infinity;
    return (this.left(now) % 1000) || 1000;
  }
}
