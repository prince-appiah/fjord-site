import { ZOOM, cameraAt, coverSize, copyOpacity, panelOpacity } from "./camera.ts";
import type { Photo, Viewport } from "./camera.ts";

const PAD = 64;
const EPS = 1e-4;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

function need<T extends Element>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
}

export function initHero(root: HTMLElement): void {
  if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

  const photoEl = need<HTMLImageElement>(root, "[data-photo]");
  const copyEl = need<HTMLElement>(root, "[data-copy]");
  const panelEl = need<HTMLElement>(root, "[data-panel]");
  const photo: Photo = {
    w: Number(root.dataset.photoW),
    h: Number(root.dataset.photoH),
    focusX: Number(root.dataset.focusX),
    focusY: Number(root.dataset.focusY),
  };

  let view: Viewport = { vw: innerWidth, vh: innerHeight };
  let current = 0;
  let target = 0;
  let running = false;

  function readTarget(): void {
    const range = root.offsetHeight - innerHeight;
    target = range > 0 ? clamp01(-root.getBoundingClientRect().top / range) : 0;
  }

  function render(): void {
    const { scale, tx, ty } = cameraAt(current, view, photo);
    photoEl.style.transform = `translate3d(${tx + PAD}px, ${ty + PAD}px, 0) scale(${scale})`;
    const copy = copyOpacity(current);
    copyEl.style.opacity = String(copy);
    copyEl.style.transform = `translateY(${-(1 - copy) * 24}px)`;
    copyEl.inert = copy < 0.05;
    panelEl.style.opacity = String(panelOpacity(current));
  }

  function tick(): void {
    current += (target - current) * ZOOM.follow;
    if (Math.abs(target - current) < EPS) current = target;
    render();
    if (current === target) {
      running = false;
    } else {
      requestAnimationFrame(tick);
    }
  }

  function start(): void {
    if (running) return;
    running = true;
    requestAnimationFrame(tick);
  }

  function measure(): void {
    view = { vw: innerWidth, vh: innerHeight };
    const { iw, ih } = coverSize(view, photo);
    photoEl.style.width = `${iw}px`;
    photoEl.style.height = `${ih}px`;
    readTarget();
    current = target;
    render();
  }

  addEventListener(
    "scroll",
    () => {
      readTarget();
      start();
    },
    { passive: true },
  );
  addEventListener("resize", measure);
  measure();
}
