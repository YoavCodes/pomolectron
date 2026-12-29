import { expect, test } from "bun:test";
import { panelFrame } from "../app/position";

const area = { x: 0, y: 30, width: 1600, height: 940 };

test("missing tray coordinates fall back to the work area", () => {
  expect(panelFrame(area)).toEqual({ x: 1300, y: 720, width: 300, height: 250 });
  expect(panelFrame(area, { x: 0, y: 0, width: 0, height: 0 })).toEqual(panelFrame(area));
});

test("centres the panel below a menu bar or above a taskbar", () => {
  const tray = { x: 950, y: 1, width: 20, height: 22 };
  expect(panelFrame(area, tray)).toMatchObject({ x: 810, y: 30 });
  expect(panelFrame(area, { ...tray, y: 975 })).toMatchObject({ x: 810, y: 720 });
});

test("clamps the right edge of a display with a negative origin", () => {
  const left = { ...area, x: -1600 };
  expect(panelFrame(left, { x: -24, y: 0, width: 20, height: 22 })).toMatchObject({ x: -300, y: 30 });
});
