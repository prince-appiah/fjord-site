export interface Viewport {
  vw: number;
  vh: number;
}

export interface PhotoSize {
  w: number;
  h: number;
}

export interface Photo extends PhotoSize {
  focusX: number;
  focusY: number;
}

export interface Cover {
  iw: number;
  ih: number;
  ox: number;
  oy: number;
}

export interface Camera {
  scale: number;
  tx: number;
  ty: number;
}

export const ZOOM = {
  maxScale: 2,
  zoomEnd: 0.86,
  copyEnd: 0.14,
  panelStart: 0.8,
  panelEnd: 0.87,
  follow: 0.12,
} as const;

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

export function ease(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export function coverSize({ vw, vh }: Viewport, { w, h }: PhotoSize): Cover {
  const k = Math.max(vw / w, vh / h);
  const iw = w * k;
  const ih = h * k;
  return { iw, ih, ox: (vw - iw) / 2, oy: (vh - ih) / 2 };
}

export function cameraAt(progress: number, view: Viewport, photo: Photo): Camera {
  const { iw, ih, ox, oy } = coverSize(view, photo);
  const t = ease(clamp(clamp(progress, 0, 1) / ZOOM.zoomEnd, 0, 1));

  const scale = ZOOM.maxScale ** t;
  const sx = photo.focusX * iw;
  const sy = photo.focusY * ih;
  const restX = ox + sx;
  const restY = oy + sy;
  const cx = restX + (view.vw / 2 - restX) * t;
  const cy = restY + (view.vh / 2 - restY) * t;

  return {
    scale,
    tx: clamp(cx - scale * sx, view.vw - scale * iw, 0),
    ty: clamp(cy - scale * sy, view.vh - scale * ih, 0),
  };
}

export function copyOpacity(progress: number): number {
  return 1 - clamp(progress / ZOOM.copyEnd, 0, 1);
}

export function panelOpacity(progress: number): number {
  return clamp((progress - ZOOM.panelStart) / (ZOOM.panelEnd - ZOOM.panelStart), 0, 1);
}
