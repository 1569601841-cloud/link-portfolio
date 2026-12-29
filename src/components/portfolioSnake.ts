// A continuous path lets the same snake wind around the wordmark and follow a pointer.
type Point = { x: number; y: number };
type Curve = [number, number, number, number, number, number];

const wide: Curve[] = [
  [-0.042, 0.71, 0.005, 0.615, 0.116, 0.396],
  [0.2, 0.065, 0.339, 0.063, 0.367, 0.449],
  [0.403, 0.94, 0.583, 0.9, 0.681, 0.438],
  [0.725, 0.245, 0.745, 0.139, 0.814, 0.162],
];
const tall: Curve[] = [
  [0.005, 0.24, 0.126, 0.16, 0.3, 0.234],
  [0.55, 0.34, 0.38, 0.55, 0.53, 0.634],
  [0.8, 0.795, 1.074, 0.516, 0.757, 0.365],
  [0.55, 0.268, 0.65, 0.136, 0.79, 0.164],
];

// Sample the resting pose at regular distances. Reuse its points for the transition back.
function pose(w: number, h: number, mobile: boolean) {
  const curves = mobile ? tall : wide;
  let start = { x: -0.1, y: mobile ? 0.38 : 0.67 };
  const path: Point[] = [{ x: start.x * w, y: start.y * h }];
  for (const [ax, ay, bx, by, x, y] of curves) {
    for (let i = 1; i <= 100; i++) {
      const t = i / 100;
      const s = 1 - t;
      path.push({
        x: (s ** 3 * start.x + 3 * s * s * t * ax + 3 * s * t * t * bx + t ** 3 * x) * w,
        y: (s ** 3 * start.y + 3 * s * s * t * ay + 3 * s * t * t * by + t ** 3 * y) * h,
      });
    }
    start = { x, y };
  }
  return path;
}

function stroke(ctx: CanvasRenderingContext2D, path: Point[], width: number) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#8ace00';
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(path[0].x, path[0].y);
  for (const pt of path) ctx.lineTo(pt.x, pt.y);
  ctx.stroke();
}

function face(ctx: CanvasRenderingContext2D, point: Point, angle: number, width: number, time: number) {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(angle);
  ctx.scale(width, Math.cos(angle) < 0 ? -width : width);
  const oval = (x: number, y: number, rx: number, ry: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  const flick = Math.pow((1 + Math.sin(time * 0.004)) / 2, 8);
  ctx.lineWidth = 0.053;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#fa503a';
  ctx.beginPath();
  ctx.moveTo(0.47, 0.104);
  const tip = 0.88 + 0.15 * flick;
  ctx.quadraticCurveTo(0.67, 0.15, tip, 0.09);
  ctx.lineTo(tip + 0.16, 0.15);
  ctx.moveTo(tip, 0.09);
  ctx.lineTo(tip + 0.12, -0.03);
  ctx.stroke();
  oval(0, 0, 0.59, 0.54, '#8ace00');
  const blink = time % 4800 > 4670 ? 0.024 : 0.136;
  for (const x of [-0.04, 0.302]) {
    oval(x, -0.045, 0.074, blink, '#14150e');
  }
  ctx.restore();
}

export function mountSnake(
  stage: HTMLElement,
  back: HTMLCanvasElement,
  front: HTMLCanvasElement,
  eat: (id: string) => void
) {
  const rear = back.getContext('2d')!;
  const top = front.getContext('2d')!;
  const minimal = matchMedia('(prefers-reduced-motion: reduce)');
  let w = 0,
    h = 0,
    width = 0;
  let rest: Point[] = [];
  let trail: Point[] = [];
  let target: Point | null = null;
  let travel = 0;
  let lastMove = 0,
    lastFrame = 0,
    frame = 0;
  let soughtFood: string | undefined;
  let entrance = !minimal.matches;
  let started = 0;
  let pointerStart: Point | null = null;
  let bites = 0;

  function resize() {
    w = stage.clientWidth;
    h = stage.clientHeight;
    if (!w || !h) return;
    const mobile = w <= 680;
    const dpr = Math.min(window.devicePixelRatio, 2);
    for (const ctx of [rear, top]) {
      ctx.canvas.width = Math.round(w * dpr);
      ctx.canvas.height = Math.round(h * dpr);
      ctx.scale(dpr, dpr);
    }
    width = Math.min(w * (mobile ? 0.12 : 0.06), h * 0.125);
    rest = pose(w, h, mobile);
    trail = rest.slice();
    target = null;
    travel = 0;
    soughtFood = undefined;
    if (!entrance) paint(0);
  }

  function paint(now: number, end = trail.length) {
    if (!trail.length) return;
    rear.clearRect(0, 0, w, h);
    top.clearRect(0, 0, w, h);
    const head = trail[end - 1];
    const prev = trail[Math.max(0, end - 4)];
    const angle = Math.atan2(head.y - prev.y, head.x - prev.x);
    const thickness = width * (1 + Math.min(bites, 12) * 0.006);
    stroke(rear, trail.slice(0, end), thickness);
    // The coil crosses in front of the name once and ducks behind the next letter.
    if (!target && w > 680 && end > 174) stroke(top, trail.slice(174, Math.min(228, end)), thickness);
    if (target) stroke(top, trail.slice(-8), thickness);
    face(top, head, angle, thickness, now);
  }

  function tick(now: number) {
    const dt = Math.min(40, now - lastFrame);
    if (entrance) {
      if (!started) started = now;
      const elapsed = Math.min(1, (now - started) / 950);
      const progress = 1 - (1 - elapsed) ** 2;
      paint(now, Math.max(2, Math.ceil(progress * trail.length)));
      if (elapsed === 1) entrance = false;
    } else if (target && now - lastMove < 1400) {
      const head = trail[trail.length - 1];
      const dx = target.x - head.x,
        dy = target.y - head.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 1) {
        const fraction = Math.min(1, dt * 0.014, (dt * Math.max(1.3, w * 0.00165)) / distance);
        const length = distance * fraction;
        const steps = Math.ceil(length / Math.max(3, w / 220));
        // Bend the path across its direction of travel, tapering to the target.
        const bend = 0.6 * Math.sin(travel / width) * Math.min(1, distance / (width * 2));
        travel += length;
        for (let i = 1; i <= steps; i++) {
          const along = (fraction * i) / steps;
          trail.shift();
          trail.push({
            x: head.x + (dx - dy * bend) * along,
            y: head.y + (dy + dx * bend) * along,
          });
        }
        // A click/tap is handled immediately. Hover waits for the head to reach that particular snack.
        if (soughtFood && distance * (1 - fraction) < width * 0.48 + 7) {
          bites++;
          eat(soughtFood);
          soughtFood = undefined;
        }
        paint(now);
      } else if (dt >= 24) paint(now);
    } else if (target) {
      const t = Math.min(1, dt * 0.009);
      trail = trail.map((p, i) => ({ x: p.x + (rest[i].x - p.x) * t, y: p.y + (rest[i].y - p.y) * t }));
      if (now - lastMove > 2070) {
        target = null;
        trail = rest.slice();
      }
      paint(now);
    } else if (dt >= 32 && !minimal.matches) {
      top.clearRect(0, 0, w, h);
      if (w > 680) stroke(top, trail.slice(174, 228), width * (1 + Math.min(bites, 12) * 0.006));
      const head = rest[rest.length - 1],
        prev = rest[rest.length - 4];
      face(top, head, Math.atan2(head.y - prev.y, head.x - prev.x), width, now);
    } else {
      frame = requestAnimationFrame(tick);
      return;
    }
    lastFrame = now;
    frame = requestAnimationFrame(tick);
  }

  function steer(e: PointerEvent) {
    if (minimal.matches || e.pointerType !== 'mouse') return;
    const rect = stage.getBoundingClientRect();
    const point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (!pointerStart) pointerStart = point;
    soughtFood = (e.target as Element).closest<HTMLElement>('[data-food]')?.dataset.food;
    if (!target && !soughtFood && Math.hypot(pointerStart.x - point.x, pointerStart.y - point.y) < 24) return;
    entrance = false;
    target = point;
    lastMove = performance.now();
    pointerStart = point;
  }
  function leave() {
    pointerStart = null;
    soughtFood = undefined;
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  let isVisible = false;
  function setMotion() {
    cancelAnimationFrame(frame);
    if (minimal.matches) {
      entrance = false;
      resize();
    } else if (isVisible) frame = requestAnimationFrame(tick);
  }
  minimal.addEventListener('change', setMotion);
  const visible = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    setMotion();
  });
  visible.observe(stage);
  stage.addEventListener('pointermove', steer);
  stage.addEventListener('pointerleave', leave);
  return {
    feed(x: number, y: number, count: number) {
      entrance = false;
      soughtFood = undefined;
      bites = count;
      if (minimal.matches) return;
      target = { x, y };
      lastMove = performance.now();
    },
    reset() {
      bites = 0;
      entrance = false;
      resize();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      minimal.removeEventListener('change', setMotion);
      visible.disconnect();
      stage.removeEventListener('pointermove', steer);
      stage.removeEventListener('pointerleave', leave);
    },
  };
}
