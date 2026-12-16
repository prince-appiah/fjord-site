import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ZOOM,
  coverSize,
  cameraAt,
  copyOpacity,
  panelOpacity,
} from "../src/lib/camera.ts";
import type { Photo, Viewport } from "../src/lib/camera.ts";

const photo: Photo = { w: 5356, h: 3665, focusX: 0.559, focusY: 0.778 };
const viewports: Viewport[] = [
  { vw: 1372, vh: 881 },
  { vw: 1920, vh: 1080 },
  { vw: 390, vh: 844 },
  { vw: 844, vh: 390 },
  { vw: 2560, vh: 1080 },
  { vw: 1024, vh: 768 },
];
const steps = Array.from({ length: 41 }, (_, i) => i / 40);
const EPS = 1e-6;
const near = (a: number, b: number): boolean => Math.abs(a - b) < EPS;

test("coverSize fills the viewport on one axis and centres the photo", () => {
  for (const view of viewports) {
    const { iw, ih, ox, oy } = coverSize(view, photo);
    assert.ok(iw >= view.vw - EPS && ih >= view.vh - EPS);
    assert.ok(near(iw, view.vw) || near(ih, view.vh));
    assert.ok(near(ox, (view.vw - iw) / 2) && near(oy, (view.vh - ih) / 2));
    assert.ok(near(iw / ih, photo.w / photo.h));
  }
});

test("scale is 1 and the photo rests centred at progress 0", () => {
  for (const view of viewports) {
    const { ox, oy } = coverSize(view, photo);
    const cam = cameraAt(0, view, photo);
    assert.equal(cam.scale, 1);
    assert.ok(near(cam.tx, ox) && near(cam.ty, oy));
  }
});

test("photo covers the viewport at every progress", () => {
  for (const view of viewports) {
    const { iw, ih } = coverSize(view, photo);
    for (const p of steps) {
      const { scale, tx, ty } = cameraAt(p, view, photo);
      assert.ok(tx <= EPS, `tx ${tx} at ${p} in ${view.vw}x${view.vh}`);
      assert.ok(ty <= EPS, `ty ${ty} at ${p} in ${view.vw}x${view.vh}`);
      assert.ok(tx + scale * iw >= view.vw - EPS, `right edge at ${p}`);
      assert.ok(ty + scale * ih >= view.vh - EPS, `bottom edge at ${p}`);
    }
  }
});

test("focus point stays on screen at progress 1", () => {
  for (const view of viewports) {
    const { iw, ih } = coverSize(view, photo);
    const { scale, tx, ty } = cameraAt(1, view, photo);
    const x = tx + scale * photo.focusX * iw;
    const y = ty + scale * photo.focusY * ih;
    assert.ok(x >= 0 && x <= view.vw, `x ${x} in ${view.vw}x${view.vh}`);
    assert.ok(y >= 0 && y <= view.vh, `y ${y} in ${view.vw}x${view.vh}`);
  }
});

test("scale never decreases and never exceeds maxScale", () => {
  const view = viewports[0];
  let last = 0;
  for (const p of steps) {
    const { scale } = cameraAt(p, view, photo);
    assert.ok(scale >= last - EPS, `scale dropped at ${p}`);
    assert.ok(scale <= ZOOM.maxScale + EPS);
    last = scale;
  }
});

test("progress outside 0..1 is clamped", () => {
  const view = viewports[0];
  assert.deepEqual(cameraAt(-1, view, photo), cameraAt(0, view, photo));
  assert.deepEqual(cameraAt(2, view, photo), cameraAt(1, view, photo));
});

test("copyOpacity fades linearly from 1 at 0 to 0 at copyEnd", () => {
  assert.equal(copyOpacity(0), 1);
  assert.ok(near(copyOpacity(0.07), 0.5));
  assert.equal(copyOpacity(0.14), 0);
  assert.equal(copyOpacity(0.5), 0);
  let last = 2;
  for (const p of steps) {
    const o = copyOpacity(p);
    assert.ok(o <= last + EPS);
    last = o;
  }
});

test("panelOpacity is 0 until panelStart and 1 from panelEnd", () => {
  assert.equal(panelOpacity(0), 0);
  assert.equal(panelOpacity(0.5), 0);
  assert.equal(panelOpacity(0.8), 0);
  assert.ok(near(panelOpacity(0.835), 0.5));
  assert.equal(panelOpacity(0.87), 1);
  assert.equal(panelOpacity(1), 1);
  let last = -1;
  for (const p of steps) {
    const o = panelOpacity(p);
    assert.ok(o >= last - EPS);
    last = o;
  }
});
