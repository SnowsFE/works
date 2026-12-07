/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   확대 창 움직임 계산

   누른 캡처 자리에서 확대 창 이미지가 커지고, 닫으면 그 자리로 돌아간다.
   확대 창 이미지를 캡처 위에 그대로 겹쳐 놓는 transform · clip-path를 계산해 두고,
   움직임은 이 값과 제자리 값 사이를 이어 주기만 한다.

   - 캡처가 상자 · 화면 끝에 잘려 있으면 잘린 모양 그대로에서 출발한다
   - 둥근 상자 안의 캡처는 그 상자의 모서리 둥글기에서 출발한다
   - 대표 화면처럼 원본의 일부를 잘라 쓴 캡처는 잘라 낸 위치를 받아, 잘린 부분에서 원본 전체로 펼쳐진다
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 운영체제에서 애니메이션 줄이기를 켰는지 — 전역 CSS 규칙은 스크립트 움직임(element.animate)을 막지 못해 따로 확인한다 */
export const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/* 열 때 움직임 — 빠르게 출발해 제자리를 2%쯤 살짝 지나쳤다가 돌아와 앉는 스프링.
   감쇠비 0.8 · 고유 진동수 9rad/s · 출발 속도 4.9의 스프링 곡선을 점으로 찍어 CSS linear()로 넘긴다.
   0.9초 끝 무렵은 0.05% 안쪽의 미세한 흔들림이라 눈에 보이는 도착은 0.4초 남짓이다.
   linear()를 모르는 브라우저는 부드럽게 멈추는 곡선으로 대신한다 */
export const openTiming = (() => {
  const zeta = 0.8;
  const omega = 9;
  const v0 = 4.9;
  const seconds = 0.9;
  const steps = 48;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  const k = (zeta * omega - v0) / wd;
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const t = (seconds * i) / steps;
    const x = i === steps ? 1 : 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + k * Math.sin(wd * t));
    points.push(Math.round(x * 10000) / 10000);
  }
  const easing = `linear(${points.join(", ")})`;
  return typeof CSS !== "undefined" && CSS.supports?.("animation-timing-function", easing)
    ? { duration: seconds * 1000, easing }
    : { duration: 380, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" };
})();

/* 리액트가 그리지 않는 스타일(숨김 · 잠깐 막는 스크롤 등)만 직접 바꾼다 */
export const setStyles = (el, styles) => {
  if (el) Object.assign(el.style, styles);
};

const num = (v) => parseFloat(v) || 0;
const round3 = (v) => Math.round(v * 1000) / 1000;

/* 네 모서리 둥글기 [왼쪽 위, 오른쪽 위, 오른쪽 아래, 왼쪽 아래] — 테두리 안쪽 곡선 */
const innerRadii = (cs) => {
  const corner = (value, bx, by) => {
    const [x, y = x] = value.split(" ").map(num);
    return { x: Math.max(0, x - bx), y: Math.max(0, y - by) };
  };
  const l = num(cs.borderLeftWidth);
  const r = num(cs.borderRightWidth);
  const t = num(cs.borderTopWidth);
  const b = num(cs.borderBottomWidth);
  return [
    corner(cs.borderTopLeftRadius, l, t),
    corner(cs.borderTopRightRadius, r, t),
    corner(cs.borderBottomRightRadius, r, b),
    corner(cs.borderBottomLeftRadius, l, b),
  ];
};

/* 테두리 안쪽 상자 (화면 좌표) */
const paddingBox = (el, cs) => {
  const rect = el.getBoundingClientRect();
  return {
    l: rect.left + num(cs.borderLeftWidth),
    t: rect.top + num(cs.borderTopWidth),
    r: rect.right - num(cs.borderRightWidth),
    b: rect.bottom - num(cs.borderBottomWidth),
  };
};

/* 이미지가 자기 상자 안에 실제로 그려진 자리 — object-fit · object-position까지 반영 */
const drawnImage = (img) => {
  const nw = img.naturalWidth;
  const nh = img.naturalHeight;
  const cs = getComputedStyle(img);
  const pad = paddingBox(img, cs);
  const box = {
    l: pad.l + num(cs.paddingLeft),
    t: pad.t + num(cs.paddingTop),
    r: pad.r - num(cs.paddingRight),
    b: pad.b - num(cs.paddingBottom),
  };
  const bw = box.r - box.l;
  const bh = box.b - box.t;
  if (!nw || !nh || bw < 1 || bh < 1) return null;
  let w = bw;
  let h = bh;
  if (cs.objectFit !== "fill") {
    const contain = Math.min(bw / nw, bh / nh);
    const scale = {
      cover: Math.max(bw / nw, bh / nh),
      none: 1,
      "scale-down": Math.min(1, contain),
    }[cs.objectFit] ?? contain;
    w = nw * scale;
    h = nh * scale;
  }
  const [px = "50%", py = "50%"] = cs.objectPosition.split(" ");
  const offset = (v, free) => (v.endsWith("%") ? (free * num(v)) / 100 : num(v));
  return { box, radii: innerRadii(cs), x: box.l + offset(px, bw - w), y: box.t + offset(py, bh - h), w, h };
};

/* 캡처가 지금 화면에 보이는 부분 — 이미지 상자 · overflow로 자르는 조상 상자 · 화면 끝에 잘린 만큼 줄이고,
   그 모서리가 둥근 상자의 모서리와 겹치면 그 둥글기를 따른다 */
const visibleRegion = (img, drawn) => {
  let l = Math.max(drawn.x, drawn.box.l);
  let t = Math.max(drawn.y, drawn.box.t);
  let r = Math.min(drawn.x + drawn.w, drawn.box.r);
  let b = Math.min(drawn.y + drawn.h, drawn.box.b);
  const shapes = [{ ...drawn.box, radii: drawn.radii }];
  for (let el = img.parentElement; el && el !== document.body; el = el.parentElement) {
    const cs = getComputedStyle(el);
    const clipX = cs.overflowX !== "visible";
    const clipY = cs.overflowY !== "visible";
    if (!clipX && !clipY) continue;
    const pad = paddingBox(el, cs);
    if (clipX) {
      l = Math.max(l, pad.l);
      r = Math.min(r, pad.r);
    }
    if (clipY) {
      t = Math.max(t, pad.t);
      b = Math.min(b, pad.b);
    }
    shapes.push({ ...pad, radii: innerRadii(cs) });
  }
  l = Math.max(l, 0);
  t = Math.max(t, 0);
  r = Math.min(r, window.innerWidth);
  b = Math.min(b, window.innerHeight);
  if (r - l < 1 || b - t < 1) return null;
  const at = (a, c) => Math.abs(a - c) < 1;
  const corner = (i, x, y) =>
    shapes.reduce(
      (best, s) => {
        const sx = i === 0 || i === 3 ? s.l : s.r;
        const sy = i < 2 ? s.t : s.b;
        if (!at(sx, x) || !at(sy, y)) return best;
        return { x: Math.max(best.x, s.radii[i].x), y: Math.max(best.y, s.radii[i].y) };
      },
      { x: 0, y: 0 },
    );
  return { l, t, r, b, radii: [corner(0, l, t), corner(1, r, t), corner(2, r, b), corner(3, l, b)] };
};

const insetCss = ([t, r, b, l], radii) => {
  const xs = radii.map((c) => `${round3(c.x)}px`).join(" ");
  const ys = radii.map((c) => `${round3(c.y)}px`).join(" ");
  return `inset(${round3(t)}px ${round3(r)}px ${round3(b)}px ${round3(l)}px round ${xs} / ${ys})`;
};

/* 확대 창 틀이 제자리에 있을 때의 모습. 화면 밖으로 나간 부분은 미리 잘라 두어,
   캡처 자리와 오가는 동안 화면 밖 부분이 쓸려 들어오지 않게 한다 */
export const restPose = (figure, img) => {
  const box = figure.getBoundingClientRect();
  const radius = num(getComputedStyle(img).borderTopLeftRadius);
  const l = Math.max(box.left, 0);
  const t = Math.max(box.top, 0);
  const r = Math.max(l + 1, Math.min(box.right, window.innerWidth));
  const b = Math.max(t + 1, Math.min(box.bottom, window.innerHeight));
  const at = (a, c) => Math.abs(a - c) < 0.5;
  const corner = (x, y, cx, cy) => (at(x, cx) && at(y, cy) ? { x: radius, y: radius } : { x: 0, y: 0 });
  return {
    transform: "translate(0px, 0px) scale(1, 1)",
    clipPath: insetCss(
      [t - box.top, box.right - r, box.bottom - b, l - box.left],
      [
        corner(l, t, box.left, box.top),
        corner(r, t, box.right, box.top),
        corner(r, b, box.right, box.bottom),
        corner(l, b, box.left, box.bottom),
      ],
    ),
    opacity: 1,
  };
};

/* 움직이는 도중의 모습 — 열리다 말고 닫으면 그 자리에서 바로 돌아가게 */
export const currentPose = (el) => {
  const cs = getComputedStyle(el);
  return { transform: cs.transform, clipPath: cs.clipPath, opacity: num(cs.opacity) };
};

/* 확대 창 틀(figure)을 눌렀던 캡처 위에 그대로 겹쳐 놓는 모습
   size: 확대 창에 뜨는 원본 크기, crop: 캡처가 원본에서 잘라 낸 왼쪽 위 위치 — 통째로 보여 주는 캡처는 없음
   veil: 긴 캡처 아래쪽을 덮던 흐림 띠를 확대 창 틀 안에 같은 자리 · 같은 색으로 */
export const thumbPose = (thumb, figure, img, { size, crop } = {}) => {
  if (!thumb?.isConnected) return null;
  const drawn = drawnImage(thumb);
  if (!drawn) return null;
  const seen = visibleRegion(thumb, drawn);
  if (!seen) return null;

  const nw = thumb.naturalWidth;
  const nh = thumb.naturalHeight;
  const [lw, lh] = size ?? [nw, nh];
  const [cx, cy] = crop ?? [0, 0];
  const kx = drawn.w / nw;
  const ky = drawn.h / nh;
  // 원본 전체가 캡처 자리에서 차지하는 자리 — 잘라 낸 캡처면 캡처 바깥까지 이어진다
  const whole = { x: drawn.x - cx * kx, y: drawn.y - cy * ky, w: lw * kx, h: lh * ky };

  const box = figure.getBoundingClientRect();
  const ics = getComputedStyle(img);
  const content = paddingBox(img, ics);
  const cw = content.r - content.l;
  const ch = content.b - content.t;
  if (cw < 1 || ch < 1) return null;
  const sx = whole.w / cw;
  const sy = whole.h / ch;
  const tx = whole.x - box.left - sx * (content.l - box.left);
  const ty = whole.y - box.top - sy * (content.t - box.top);
  // 화면 좌표 → 틀 안쪽 좌표 (틀은 왼쪽 위를 기준으로 줄었다 늘어난다)
  const lx = (x) => (x - box.left - tx) / sx;
  const ly = (y) => (y - box.top - ty) / sy;

  const pose = {
    transform: `translate(${round3(tx)}px, ${round3(ty)}px) scale(${sx}, ${sy})`,
    clipPath: insetCss(
      [ly(seen.t), box.width - lx(seen.r), box.height - ly(seen.b), lx(seen.l)],
      seen.radii.map((c) => ({ x: c.x / sx, y: c.y / sy })),
    ),
    opacity: num(getComputedStyle(thumb).opacity),
    veil: null,
  };

  const frame = thumb.closest('[data-fade="true"]');
  const fade = frame && getComputedStyle(frame, "::after");
  const band = fade && fade.backgroundImage !== "none" ? num(fade.backgroundSize.split(" ")[1]) : 0;
  if (band > 0) {
    // 흐림 띠는 상자 안쪽 맨 아래에 붙어 있다 — 상자 안이 스크롤돼 있으면 그만큼 같이 밀려 있다
    const fr = frame.getBoundingClientRect();
    const left = fr.left + frame.clientLeft - frame.scrollLeft;
    const bottom = fr.top + frame.clientTop + frame.clientHeight - frame.scrollTop;
    pose.veil = {
      left: `${round3(lx(left))}px`,
      top: `${round3(ly(bottom - band))}px`,
      width: `${round3(frame.clientWidth / sx)}px`,
      height: `${round3(band / sy)}px`,
      backgroundImage: fade.backgroundImage,
    };
  }
  return pose;
};

/* 확대 창 원본을 미리 받아 둔다 — 대표 화면처럼 화면의 캡처와 확대 창 원본이 다른 파일일 때 */
const warmed = new Set();
export const preloadImage = (src) => {
  if (!src || warmed.has(src)) return;
  warmed.add(src);
  const img = new Image();
  img.decoding = "async";
  img.src = src;
};
