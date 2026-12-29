// A continuous path lets the same snake wind around the wordmark and follow a pointer.
type Point = { x: number; y: number };
type Curve = [number, number, number, number, number, number];

const wide: Curve[] = [
  [-0.042, 0.71, 0.032, 0.626, 0.116, 0.396],
  [0.233, 0.075, 0.339, 0.063, 0.367, 0.449],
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

function face(
  ctx: CanvasRenderingContext2D,
  point: Point,
  angle: number,
  width: number,
  time: number,
  showTongue: boolean,
  flip: number
) {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(angle);
  ctx.scale(width, flip * width);
  const oval = (x: number, y: number, rx: number, ry: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  if (showTongue) {
    // The fork swings about its root on its own clock, independent of steering.
    const flick = Math.pow((1 + Math.sin(time * 0.004)) / 2, 8);
    const swing = 0.34 * Math.sin(time * 0.006) + 0.09 * Math.sin(time * 0.011 + 0.6);
    ctx.save();
    ctx.translate(0.47, 0.07);
    ctx.rotate(swing);
    ctx.lineWidth = 0.053;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#fa503a';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const tip = 0.41 + 0.15 * flick;
    ctx.quadraticCurveTo(0.2, 0.045 - swing * 0.14, tip, 0);
    ctx.lineTo(tip + 0.16, 0.065);
    ctx.moveTo(tip, 0);
    ctx.lineTo(tip + 0.12, -0.11);
    ctx.stroke();
    ctx.restore();
  }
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
  let coverRects: { left: number; top: number; right: number; bottom: number }[] = [];
  let curlWidth = 0, curlY = 0, gutter = 0;
  let target: Point | null = null;
  let pointerStart: Point | null = null;
  let activeTouchId: number | null = null;
  let bearing = 0, flip = 1, bites = 0, travel = 0;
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

  function measureCovers(origin: DOMRect) {
    coverRects = Array.from(featured.querySelectorAll<HTMLElement>('.jacket')).map((el) => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left - origin.left,
        top: r.top - origin.top,
        right: r.right - origin.left,
        bottom: r.bottom - origin.top,
      };
    });
  }

  function layout() {
    const origin = stage.getBoundingClientRect();
    w = stage.clientWidth;
    h = stage.clientHeight;
    if (!w || !h) return;
    heroHeight = featured.getBoundingClientRect().top - origin.top;
    measureCovers(origin);
    viewport = Math.ceil(window.innerHeight);
    const mobile = w <= 680;
    const dpr = Math.min(window.devicePixelRatio, 2);
    for (const ctx of [rear, top]) {
      ctx.canvas.style.height = viewport + 'px';
      ctx.canvas.width = Math.round(w * dpr);
      ctx.canvas.height = Math.round(viewport * dpr);
    }
    pan();
    width = Math.min(w * (mobile ? 0.105 : 0.052), h * 0.108);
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
    ], { x: 0.77, y: 1.85 }).map(p => ({ x: p.x + heading.right + inset, y: p.y + curlY }));
    target = null;
    soughtFood = undefined;
    resting = false;
    choosePose();
    trail = destination.slice();
    thickness = desiredWidth;
    if (!entrance) paint(0);
  }

  // One snack adds a body segment. As the head travels, its trail fills the
  // extra samples at the tail without pulling the existing body out of place.
  function withTail(path: Point[]) {
    const extra = Math.min(bites, 14) * 22 + rest.length - path.length;
    if (extra === 0) return path;
    if (extra < 0) return path.slice(-extra);
    return [...Array<Point>(extra).fill(path[0]), ...path];
  }

  function choosePose() {
    const progress = ease((offset / heroHeight - 0.03) / 0.9);
    const full = width * (1 + Math.min(bites, 14) * 0.022);
    coiled = progress === 0;
    desiredWidth = full + (curlWidth - full) * progress;
    destination = coiled ? rest : blend(rest, curl, progress);
    // When the heading scrolls away the snake swims downward along the outer margin.
    if (offset > heroHeight) {
      const along = ease((offset - heroHeight) / (curlY - heroHeight + 42));
      const side = Math.min(gutter * 0.65, 29);
      const sideSpan = Math.min(viewport * 0.24, 210);
      const waveLen = Math.max(72, sideSpan * 0.58);
      const amp = Math.min(gutter * 0.22, 16);
      const sidePose = curl.map((_, i) => {
        const t = i / (curl.length - 1);
        const py = offset + viewport * 0.36 + t * sideSpan;
        const phase = (py / waveLen) * Math.PI * 2;
        return {
          x: w - gutter * 0.52 + amp * Math.sin(phase),
          y: py,
        };
      });
      destination = blend(curl, sidePose, along);
      desiredWidth += (side - desiredWidth) * along;
    }
    destination = withTail(destination);
  }

  function paint(now: number, end = trail.length, faceOnly = false) {
    const head = trail[end - 1];
    const prev = trail[Math.max(0, end - 4)];
    if (!target) bearing = Math.atan2(head.y - prev.y, head.x - prev.x);
    const cosB = Math.cos(bearing);
    if (cosB > 0.25) flip = 1;
    else if (cosB < -0.25) flip = -1;

    if (faceOnly) {
      // The tongue and eyes are the only moving parts when the snake has settled.
      const r = thickness * 1.5;
      top.clearRect(head.x - r, head.y - r, r * 2, r * 2);
    } else {
      rear.clearRect(0, offset, w, viewport);
      top.clearRect(0, offset, w, viewport);
      stroke(rear, end === trail.length ? trail : trail.slice(0, end), thickness);
      const extra = trail.length - rest.length;
      if (!target && coiled && w > 680 && end > 174 + extra) {
        stroke(top, trail.slice(174 + extra, Math.min(228 + extra, end)), thickness);
      }
    }
    const overImage = coverRects.some(
      (r) => head.x >= r.left && head.x <= r.right && head.y >= r.top && head.y <= r.bottom
    );
    face(top, head, bearing, thickness, now, !overImage, flip);
  }

  function follow(point: Point, dt: number) {
    const last = trail.length - 1;
    const head = trail[last];
    const narrow = ease((point.y - h * 0.9) / (heroHeight - h * 0.9));
    const full = width * (1 + Math.min(bites, 14) * 0.022);
    const aim = full + (Math.min(24, Math.max(15, w * 0.034)) - full) * narrow;
    thickness += (aim - thickness) * (1 - Math.exp(-dt / 115));

    // Steer the head center directly toward the pointer.
    const dx = point.x - head.x, dy = point.y - head.y;
    const distance = Math.hypot(dx, dy);
    if (distance > thickness * 0.1) {
      bearing += turn(Math.atan2(dy, dx) - bearing) * (1 - Math.exp(-dt / 58));
    }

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
          x: head.x + (dx - dy * bend) * along,
          y: head.y + (dy + dx * bend) * along,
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
    if (narrow > 0.05) {
      const activeLen = Math.round(trail.length + (42 - trail.length) * narrow);
      const cut = Math.max(0, trail.length - activeLen);
      if (cut > 0) {
        const anchor = trail[cut];
        const shrink = 1 - Math.exp(-dt / 90);
        for (let i = 0; i < cut; i++) {
          trail[i] = {
            x: trail[i].x + (anchor.x - trail[i].x) * shrink,
            y: trail[i].y + (anchor.y - trail[i].y) * shrink,
          };
        }
      }
    }
    if (soughtFood && distance < thickness * 0.5 + 8) {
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
    } else if (target && now - lastMove < 3800) {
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

  function touchPoint(e: PointerEvent): Point {
    const rect = stage.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(w, e.clientX - rect.left)),
      y: Math.max(0, Math.min(h, e.clientY - rect.top)),
    };
  }

  function touchStart(e: PointerEvent) {
    if (minimal.matches || e.pointerType === 'mouse') return;
    if ((e.target as Element).closest('.hero-about, .new-round')) return;
    activeTouchId = e.pointerId;
    soughtFood = (e.target as Element).closest<HTMLElement>('[data-food]')?.dataset.food;
    pull(touchPoint(e));
  }

  function touchMove(e: PointerEvent) {
    if (minimal.matches || e.pointerType === 'mouse' || activeTouchId !== e.pointerId) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const food = hit?.closest<HTMLElement>('[data-food]')?.dataset.food;
    if (food) soughtFood = food;
    pull(touchPoint(e));
  }

  function touchEnd(e: PointerEvent) {
    if (activeTouchId === e.pointerId) {
      activeTouchId = null;
      soughtFood = undefined;
    }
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
  stage.addEventListener('pointerdown', touchStart);
  stage.addEventListener('pointermove', touchMove);
  window.addEventListener('pointerup', touchEnd);
  window.addEventListener('pointercancel', touchEnd);
  window.addEventListener('scroll', scroll, { passive: true });
  return {
    feed(x: number, y: number) {
      if (minimal.matches) return;
      soughtFood = undefined;
      pull({ x, y });
    },
    setScore(count: number) {
      bites = count;
      if (trail.length) {
        trail = withTail(trail);
        destination = withTail(destination);
      }
    },
    reset() {
      bites = 0;
      entrance = false;
      layout();
    },
    replayEntrance() {
      if (minimal.matches || !trail.length) return;
      pan();
      target = pointerStart = null;
      activeTouchId = null;
      soughtFood = undefined;
      resting = false;
      choosePose();
      trail = destination.slice();
      thickness = desiredWidth;
      started = 0;
      entrance = true;
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      observer.disconnect();
      minimal.removeEventListener('change', setMotion);
      home.removeEventListener('pointermove', steer);
      home.removeEventListener('pointerleave', leave);
      stage.removeEventListener('pointerdown', touchStart);
      stage.removeEventListener('pointermove', touchMove);
      window.removeEventListener('pointerup', touchEnd);
      window.removeEventListener('pointercancel', touchEnd);
      window.removeEventListener('scroll', scroll);
    },
  };
}
