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
function pose(w: number, h: number, curves: Curve[], start: Point) {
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

function clamp(n: number) {
  return Math.max(0, Math.min(1, n));
}

function ease(n: number) {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
}

// Use the shortest turn across the -π/π boundary.
function turn(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

function blend(from: Point[], to: Point[], t: number) {
  return from.map((p, i) => ({
    x: p.x + (to[i].x - p.x) * t,
    y: p.y + (to[i].y - p.y) * t,
  }));
}

export function mountSnake(
  stage: HTMLElement,
  back: HTMLCanvasElement,
  front: HTMLCanvasElement,
  eat: (id: string) => void
) {
  const home = stage.closest<HTMLElement>('.snake-home')!;
  const featured = home.querySelector<HTMLElement>('#featured')!;
  const name = stage.querySelector<HTMLElement>('.nameplate')!;
  const lin = name.querySelector<HTMLElement>('.name-lin')!;
  const rear = back.getContext('2d')!;
  const top = front.getContext('2d')!;
  const minimal = matchMedia('(prefers-reduced-motion: reduce)');
  let w = 0, h = 0, heroHeight = 0, viewport = 0;
  let width = 0, thickness = 0, offset = 0;
  let rest: Point[] = [], trail: Point[] = [], destination: Point[] = [];
  let curl: Point[] = [];
  let curlWidth = 0, curlY = 0, gutter = 0;
  let target: Point | null = null;
  let pointerStart: Point | null = null;
  let bearing = 0, bites = 0, travel = 0;
  let lastMove = 0, lastFrame = 0, frame = 0;
  let soughtFood: string | undefined;
  let entrance = !minimal.matches && window.scrollY < 30;
  let started = 0;
  let resting = false, coiled = true, visible = false;
  let desiredWidth = 0;

  // All coordinates are relative to the hero. The two canvas buffers only need to
  // cover one viewport even when the featured projects occupy several screens.
  function pan() {
    offset = window.scrollY;
    for (const ctx of [rear, top]) {
      ctx.canvas.style.transform = 'translateY(' + offset + 'px)';
      const dpr = ctx.canvas.width / w;
      ctx.setTransform(dpr, 0, 0, dpr, 0, -offset * dpr);
    }
  }

  function layout() {
    const origin = stage.getBoundingClientRect();
    w = stage.clientWidth;
    h = stage.clientHeight;
    if (!w || !h) return;
    heroHeight = featured.getBoundingClientRect().top - origin.top;
    viewport = Math.ceil(window.innerHeight);
    const mobile = w <= 680;
    const dpr = Math.min(window.devicePixelRatio, 2);
    for (const ctx of [rear, top]) {
      ctx.canvas.style.height = viewport + 'px';
      ctx.canvas.width = Math.round(w * dpr);
      ctx.canvas.height = Math.round(viewport * dpr);
    }
    pan();
    width = Math.min(w * (mobile ? 0.12 : 0.06), h * 0.125);
    travel = 0;
    rest = pose(w, h, mobile ? tall : wide, { x: -0.1, y: mobile ? 0.38 : 0.67 });
    name.style.setProperty('--join-x', lin.offsetWidth + 'px');

    // The same coil emerges from behind the covers into the gap beside Selected.
    const heading = featured.querySelector('h2')!.getBoundingClientRect();
    const more = featured.querySelector('.all-work')!.getBoundingClientRect();
    const gap = Math.max(40, more.left - heading.right);
    const inset = Math.min(gap * 0.06, 8);
    gutter = Math.max(20, heading.left);
    curlY = heading.top - origin.top + heading.height * 0.53;
    curlWidth = Math.min(width * 0.63, gap * 0.165, heading.height * 0.62);
    curl = pose(gap - 2 * inset, heading.height, [
      [0.96, 1.25, 0.83, -0.67, 0.67, -0.48],
      [0.57, -0.36, 0.59, 0.91, 0.48, 1.01],
      [0.39, 1.09, 0.39, 0.42, 0.33, 0.13],
      [0.29, -0.12, 0.24, -0.18, 0.18, -0.03],
    ], { x: 0.77, y: 3.5 }).map(p => ({ x: p.x + heading.right + inset, y: p.y + curlY }));
    target = null;
    soughtFood = undefined;
    resting = false;
    choosePose();
    trail = destination.slice();
    thickness = desiredWidth;
    if (!entrance) paint(0);
  }

  function choosePose() {
    const progress = ease((offset / heroHeight - 0.03) / 0.9);
    const full = width * (1 + Math.min(bites, 12) * 0.006);
    coiled = progress === 0;
    desiredWidth = full + (curlWidth - full) * progress;
    destination = coiled ? rest : blend(rest, curl, progress);
    // When the heading scrolls away the snake swims along the outer margin.
    if (offset > heroHeight) {
      const along = ease((offset - heroHeight) / (curlY - heroHeight + 42));
      const side = Math.min(gutter * 0.65, 29);
      const sidePose = curl.map((_, i) => {
        const t = i / (curl.length - 1);
        return {
          x: w - gutter * (0.54 + 0.18 * Math.cos(t * 11)),
          y: offset + viewport * (0.78 - t * 0.47),
        };
      });
      destination = blend(curl, sidePose, along);
      desiredWidth += (side - desiredWidth) * along;
    }
  }

  function paint(now: number, end = trail.length, faceOnly = false) {
    const head = trail[end - 1];
    const prev = trail[Math.max(0, end - 4)];
    if (!target) bearing = Math.atan2(head.y - prev.y, head.x - prev.x);
    if (faceOnly) {
      // The tongue and eyes are the only moving parts when the snake has settled.
      const r = thickness * 1.5;
      top.clearRect(head.x - r, head.y - r, r * 2, r * 2);
    } else {
      rear.clearRect(0, offset, w, viewport);
      top.clearRect(0, offset, w, viewport);
      stroke(rear, end === trail.length ? trail : trail.slice(0, end), thickness);
      if (!target && coiled && w > 680 && end > 174) {
        stroke(top, trail.slice(174, Math.min(228, end)), thickness);
      }
      // The body passes behind the photographs. Just the head peeks over the cover.
      if (target) stroke(top, trail.slice(head.y > heroHeight ? -19 : -8), thickness);
    }
    face(top, head, bearing, thickness, now);
  }

  function follow(point: Point, dt: number) {
    const last = trail.length - 1;
    const head = trail[last];
    const narrow = ease((point.y - h * 0.9) / (heroHeight - h * 0.9));
    const full = width * (1 + Math.min(bites, 12) * 0.006);
    const aim = full + (Math.min(24, Math.max(15, w * 0.034)) - full) * narrow;
    thickness += (aim - thickness) * (1 - Math.exp(-dt / 115));

    // Only the head turns towards the pointer. Use a constant reach so that
    // flicking the tongue can never tug on the body.
    const dx = point.x - head.x, dy = point.y - head.y;
    if (Math.hypot(dx, dy) > thickness * 0.1) {
      bearing += turn(Math.atan2(dy, dx) - bearing) * (1 - Math.exp(-dt / 58));
    }
    const reach = thickness * 1.05;
    const x = dx - Math.cos(bearing) * reach;
    const y = dy - Math.sin(bearing) * reach;
    const distance = Math.hypot(x, y);

    // Keep the original trail intact: only append the places the head visits.
    if (distance > 1) {
      const fraction = Math.min(1, 1 - Math.exp(-dt / 65), (dt * Math.max(1.3, w * 0.00165)) / distance);
      const length = distance * fraction;
      const spacing = Math.max(3, w / 220);
      const steps = Math.ceil(length / spacing);
      const bend = 0.6 * Math.sin(travel / width) * Math.min(1, distance / (width * 2));
      travel += length;
      for (let i = 1; i <= steps; i++) {
        const along = (fraction * i) / steps;
        const next = {
          x: head.x + (x - y * bend) * along,
          y: head.y + (y + x * bend) * along,
        };
        // Tiny adjustments should move only the tip, not consume a whole tail sample.
        const neck = trail[last - 1];
        if (length < spacing && Math.hypot(next.x - neck.x, next.y - neck.y) < spacing) {
          trail[last] = next;
        } else {
          trail.shift();
          trail.push(next);
        }
      }
    }
    if (soughtFood && distance < thickness * 0.1 + 7) {
      eat(soughtFood);
      soughtFood = undefined;
    }
  }

  function pull(point: Point) {
    target = point;
    entrance = false;
    lastMove = performance.now();
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (!trail.length) return;
    const dt = Math.min(40, now - lastFrame);
    if (entrance) {
      if (!started) started = now;
      const progress = 1 - (1 - Math.min(1, (now - started) / 950)) ** 2;
      paint(now, Math.max(2, Math.ceil(progress * trail.length)));
      if (progress === 1) entrance = false;
    } else if (target && now - lastMove < 1400) {
      follow(target, dt);
      paint(now);
    } else {
      if (target) {
        target = null;
        resting = false;
        choosePose();
      }
      if (!resting) {
        const t = 1 - Math.exp(-dt / 123);
        const head = trail[trail.length - 1], end = destination[destination.length - 1];
        const tail = trail[0], start = destination[0];
        resting = Math.hypot(head.x - end.x, head.y - end.y, tail.x - start.x, tail.y - start.y) < 0.8
          && Math.abs(desiredWidth - thickness) < 0.2;
        thickness = resting ? desiredWidth : thickness + (desiredWidth - thickness) * t;
        trail = resting ? destination.slice() : blend(trail, destination, t);
        paint(now);
      } else if (now - lastFrame >= 32) paint(now, trail.length, true);
      else return;
    }
    lastFrame = now;
  }

  function scroll() {
    if (!trail.length || offset === window.scrollY) return;
    pan();
    entrance = false;
    target = pointerStart = null;
    soughtFood = undefined;
    resting = false;
    choosePose();
    if (minimal.matches) {
      trail = destination.slice();
      thickness = desiredWidth;
      paint(0);
    }
  }

  function steer(e: PointerEvent) {
    if (minimal.matches || e.pointerType !== 'mouse') return;
    const rect = stage.getBoundingClientRect();
    const point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const food = (e.target as Element).closest<HTMLElement>('[data-food]')?.dataset.food;
    if (!target && !food && point.y < heroHeight) {
      if (!pointerStart) pointerStart = point;
      if (Math.hypot(pointerStart.x - point.x, pointerStart.y - point.y) < 24) return;
    }
    soughtFood = food;
    pointerStart = point;
    pull(point);
  }

  function leave() {
    pointerStart = null;
    soughtFood = undefined;
  }

  function setMotion() {
    cancelAnimationFrame(frame);
    if (minimal.matches) {
      entrance = false;
      layout();
    } else if (visible) {
      frame = requestAnimationFrame(tick);
    }
  }
  const resizeObserver = new ResizeObserver(layout);
  resizeObserver.observe(stage);
  resizeObserver.observe(featured);
  resizeObserver.observe(name);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    setMotion();
  });
  observer.observe(home);
  minimal.addEventListener('change', setMotion);
  home.addEventListener('pointermove', steer);
  home.addEventListener('pointerleave', leave);
  window.addEventListener('scroll', scroll, { passive: true });
  return {
    feed(x: number, y: number) {
      if (minimal.matches) return;
      soughtFood = undefined;
      pull({ x, y });
    },
    setScore(count: number) {
      bites = count;
    },
    reset() {
      bites = 0;
      entrance = false;
      layout();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      observer.disconnect();
      minimal.removeEventListener('change', setMotion);
      home.removeEventListener('pointermove', steer);
      home.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', scroll);
    },
  };
}
