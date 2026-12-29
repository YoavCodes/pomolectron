interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function panelFrame(area: Rect, tray?: Rect) {
  const width = 300, height = 250;
  const right = area.x + area.width - width;
  const bottom = area.y + area.height - height;
  const anchor = tray && tray.width > 0 && tray.height > 0 ? tray : undefined;
  const x = anchor ? anchor.x + (anchor.width - width) / 2 : right;
  const y = !anchor ? bottom :
    anchor.y + anchor.height <= bottom ? anchor.y + anchor.height : anchor.y - height;
  return {
    width,
    height,
    x: Math.round(Math.max(area.x, Math.min(right, x))),
    y: Math.round(Math.max(area.y, Math.min(bottom, y))),
  };
}
