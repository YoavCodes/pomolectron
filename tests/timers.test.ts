import { expect, test } from "bun:test";
import { format, modes, Timer } from "../app/timers";

test("the three initial readouts match the original panel", () => {
  expect(modes.map((mode) => format(new Timer(mode).state(0).seconds)))
    .toEqual(["25:00", "05:00", "10:00"]);
});

test("single-digit seconds are numbers when resuming, including at a minute boundary", () => {
  const timer = new Timer("short");
  timer.command("start", 1000);
  timer.command("pause", 52_000);
  expect(timer.state(150_000)).toEqual({ seconds: 249, running: false });
  timer.command("start", 200_000);
  expect(format(timer.state(209_000).seconds)).toBe("04:00");
  expect(format(timer.state(210_000).seconds)).toBe("03:59");
});

test("pause keeps the subsecond remainder and does not wake the host", () => {
  const timer = new Timer("long");
  timer.command("start", 100);
  timer.command("pause", 350);
  expect(timer.nextTick(500)).toBe(Infinity);
  timer.command("start", 2000);
  expect(timer.nextTick(2000)).toBe(750);
  expect(timer.state(2749).seconds).toBe(600);
  expect(timer.state(2750).seconds).toBe(599);
});

test("repeated start cannot extend a running session", () => {
  const timer = new Timer("short");
  timer.command("start", 0);
  timer.command("start", 256_000);
  expect(timer.state(299_999)).toEqual({ seconds: 1, running: true });
  expect(timer.expire(300_000)).toBe(true);
});

test("a delayed wake emits one completion and allows a fresh countdown", () => {
  const timer = new Timer("pomodoro");
  timer.command("start", 10);
  expect(timer.expire(5_000_000)).toBe(true);
  expect(timer.expire(5_001_000)).toBe(false);
  expect(timer.nextTick(5_001_000)).toBe(Infinity);
  expect(timer.state(5_001_000)).toEqual({ seconds: 0, running: false });
  timer.command("start", 5_002_000);
  expect(timer.state(5_003_000)).toEqual({ seconds: 1499, running: true });
});

test("reset cancels the old deadline, including after pause", () => {
  const timer = new Timer("pomodoro");
  for (const pause of [false, true]) {
    timer.command("start", 0);
    if (pause) timer.command("pause", 12_345);
    timer.command("reset", 25_000);
    expect(timer.expire(2_000_000)).toBe(false);
    expect(timer.state(2_000_000)).toEqual({ seconds: 1500, running: false });
  }
});

test("running timers do not interfere with each other", () => {
  const work = new Timer("pomodoro");
  const rest = new Timer("short");
  work.command("start", 0);
  rest.command("start", 10_000);
  expect(work.expire(315_000)).toBe(false);
  expect(rest.expire(315_000)).toBe(true);
  expect(work.state(315_000).seconds).toBe(1185);
});

test("a backward clock change cannot display more than the full interval", () => {
  const timer = new Timer("short");
  timer.command("start", 10_000);
  expect(timer.state(0).seconds).toBe(300);
});
