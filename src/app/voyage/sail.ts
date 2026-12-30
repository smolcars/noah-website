import {
  blossom,
  type City,
  cab,
  cableCar,
  cities,
  clamp,
  dark,
  ferry,
  g,
  gradient,
  horizon,
  line,
  longship,
  maple,
  oval,
  pick,
  place,
  random,
  rect,
  set,
  shape,
  suns,
  tau,
  train,
} from "./scenery";

type Layer = {
  c: HTMLCanvasElement;
  x0: number;
  y0: number;
  w: number;
  h: number;
};
type Swell = [
  crest: number,
  height: number,
  length: number,
  flow: number,
  roll: number,
];
export type View = {
  port: number;
  hush: boolean;
  night: boolean;
  sailing: boolean;
};

const { sin, cos } = Math;
const order: City[] = ["en", "es", "ja", "ko", "sv"],
  n = order.length,
  LEG = 11;
const land: Record<City, number> = {
  en: 430,
  es: 430,
  ja: 438,
  ko: 418,
  sv: 416,
};
const look: Record<City, string> = {
  en: "#bcdff3",
  es: "#bcdff3",
  ja: "#bcdff3",
  ko: "#ffcfac",
  sv: "#273b61",
};
const mod = (a: number, b: number) => ((a % b) + b) % b,
  smooth = (value: number) => {
    const x = clamp(value);
    return x * x * (3 - 2 * x);
  };
const rgb = (c: string) =>
    [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
  mix = (from: string, to: string, u: number) => {
    const b = rgb(to);
    return (
      "#" +
      rgb(from)
        .map((v, i) =>
          Math.round(v + (b[i] - v) * u)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  };
function context(
  canvas: HTMLCanvasElement,
  options?: CanvasRenderingContext2DSettings,
) {
  const result = canvas.getContext("2d", options);
  if (!result) throw new Error("This browser cannot draw on a canvas");
  return result;
}
// Five swells, back to front: crest height, wave height, wavelength, how fast they pass, how fast they roll.
const swells: Swell[] = [
  [225.5, 0.45, 34, 1, 0.9],
  [229.5, 0.75, 48, 1.08, 1],
  [234, 1.1, 66, 1.17, 1.1],
  [239.5, 1.75, 114, 1.3, 1.05],
  [246.5, 2.1, 124, 1.5, 1.3],
];
const surface = (
  [y, a, length, flow, roll]: Swell,
  x: number,
  travelled: number,
  t: number,
) => {
  const q = ((x + travelled * flow) / length) * tau + t * roll,
    r = q * 0.62 - t * roll * 1.5;
  // Crests are sharper than troughs, and waves come in sets, so no two lift the ship alike.
  return (
    y -
    a *
      (0.8 + 0.3 * sin(q * 0.27 + 1)) *
      (0.7 * (sin(q) - 0.2 * cos(2 * q)) + 0.4 * sin(r))
  );
};

// An endless coast: the ship holds its place on screen and the five islands come round again and again.
export function setSail(
  canvas: HTMLCanvasElement,
  lead: HTMLElement,
  onChange: (view: View) => void,
) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const brush = canvas.getContext("2d", { alpha: false });
  if (!brush) return null; // the words and links still work without the art
  const ink: CanvasRenderingContext2D = brush;
  const shoreline = document.createElement("canvas"),
    mirror = context(shoreline, { alpha: false });
  let K = 1,
    V = 400,
    lift = 0,
    middle = 0,
    gap = 370,
    tall = false; // pixels per point, view width in points
  let density = 1,
    build = 0,
    phase = 0,
    clock = 2,
    last = 0,
    request = 0,
    wait = 0,
    shown = 0,
    hushed = false,
    stopped = false,
    wasNight = false,
    wasSailing = true;
  let jump: {
    from: number;
    by: number;
    cruise: number;
    t: number;
    time: number;
  } | null = null;
  let running = !reduce.matches,
    screen: MediaQueryList | null = null;
  const art: Partial<Record<City, { far: Layer; near: Layer }>> = {};

  // Layers are drawn once per city at the screen's own pixel density, then only moved.
  function layer(draw: () => void, x0: number, x1: number, y0: number): Layer {
    const c = document.createElement("canvas");
    c.width = Math.ceil((x1 - x0) * K);
    c.height = Math.ceil((horizon - y0) * K);
    set.g(context(c));
    g.setTransform(K, 0, 0, K, -x0 * K, -y0 * K);
    draw();
    return { c, x0, y0, w: c.width / K, h: c.height / K };
  }
  function paintCity(key: City) {
    set.city(key, land[key]);
    set.dark(key === "sv");
    set.seed(1947);
    const [a, b] = cities[key];
    const far = layer(
      a,
      key === "ja" ? 115 : 135,
      key === "ja" ? 542 : 482,
      18,
    );
    return {
      far,
      near: layer(b, 165, 450, key === "ja" || key === "es" ? 70 : 95),
    };
  }
  function size() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = devicePixelRatio || 1;
    if (!w || !h) return;
    density = devicePixelRatio;
    // While paused no frame runs, so listen for a move to a screen with another density.
    screen?.removeEventListener("change", size);
    screen = matchMedia(`(resolution: ${dpr}dppx)`);
    screen.addEventListener("change", size);
    tall = matchMedia(
      "(max-width:760px) and (min-height:560px),(aspect-ratio <= 1)",
    ).matches;
    const k = tall
      ? Math.min(
          w / 215,
          Math.max(200, h - lead.offsetTop - lead.offsetHeight) / 226,
        )
      : (h * 0.95) / 252;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    K = k * dpr;
    V = w / k;
    lift = canvas.height - 252 * K;
    middle = (tall ? 0.5 : 0.7) * V - 300;
    gap = Math.max(370, V * 0.8);
    // The city in view first, the others one at a time so the ship never stutters for long.
    shoreline.width = Math.ceil(canvas.width / 2);
    shoreline.height = Math.ceil((37 * K) / 2);
    const mine = ++build,
      first = mod(Math.round(phase), n);
    const next = (i: number) => {
      if (mine !== build) return;
      const key = order[(first + i) % n];
      const old = art[key];
      art[key] = paintCity(key);
      if (old) old.far.c.width = old.near.c.width = 0; // Safari is slow to free canvases
      wake();
      if (i < n - 1) setTimeout(next, 60, i + 1);
    };
    if (art.en) setTimeout(next, 160, 0);
    else next(0);
    wake();
  }
  const put = (l: Layer, x: number) => {
    if (x + l.x0 < V && x + l.x0 + l.w > 0)
      g.drawImage(l.c, x + l.x0, l.y0, l.w, l.h);
  };

  function paint(cam: number, t: number) {
    set.g(ink);
    g.setTransform(K, 0, 0, K, 0, lift);
    const i = Math.floor(cam),
      u = smooth((cam - i - 0.2) / 0.6),
      here = order[mod(i, n)],
      there = order[mod(i + 1, n)];
    const share = (key: City) =>
      (key === here ? 1 - u : 0) + (key === there ? u : 0);
    const night = smooth((share("sv") - 0.36) / 0.28),
      paper =
        night < 0.5
          ? mix("#ffffff", "#c3a3b1", night * 2)
          : mix("#c3a3b1", "#050a18", night * 2 - 1);
    set.dark(night > 0.5);
    rect(0, -lift / K, V, canvas.height / K, paper);
    const glow = g.createRadialGradient(
        middle + 338,
        194,
        28,
        middle + 338,
        194,
        tall ? 190 : 215,
      ),
      tint = mix(look[here], look[there], u);
    glow.addColorStop(0, tint);
    glow.addColorStop(1, `${tint}00`);
    rect(0, -lift / K, V, horizon + lift / K, glow);
    set.seed(725);
    if (night > 0) {
      g.globalAlpha = night;
      for (let s = 0; s < 110; s++)
        oval(
          random() * V,
          -30 + random() * 200,
          0.3 + random() * 0.5,
          0.3 + random() * 0.3,
          "#fffdebc4",
        );
      g.globalAlpha = 1;
    }
    // The sun glides from one city's sky to the next and wanes into a moon on the way to Stockholm.
    const a = suns[here],
      b = suns[there] ?? a;
    if (a && b) {
      const [x, y, r] = [0, 1, 2].map((j) => {
          const from = Number(a[j]);
          return from + (Number(b[j]) - from) * u;
        }),
        sx = middle + x - (tall ? 0 : 14);
      oval(sx, y, r, r, mix(mix(a[3], b[3], u), "#fff2ce", night));
      if (night > 0) {
        g.save();
        g.beginPath();
        g.arc(sx, y, r + 0.4, 0, tau);
        g.clip();
        oval(
          sx + 5 + (1 - night) * r * 2.2,
          y - 5 - (1 - night) * r,
          r * 0.9,
          r * 0.9,
          mix(tint, paper, 0.72),
        );
        g.restore();
      }
    }
    for (let c = 0; c < 14; c++) {
      const x = mod(random() * (V + 90) - cam * gap * 0.12, V + 90) - 45,
        y = 36 + random() * 114;
      oval(
        x,
        y,
        10 + random() * 30,
        0.6 + random() * 1.7,
        dark ? "#ccefff14" : "#fff9",
      );
    }

    g.save();
    g.beginPath();
    g.rect(0, -lift / K, V, horizon + lift / K);
    g.clip();
    const near: [City, number, { near: Layer }][] = [];
    for (let j = i - 1; j <= i + 2; j++) {
      const key = order[mod(j, n)],
        d = j - cam,
        a = art[key];
      if (!a) continue;
      put(a.far, middle + d * gap * 0.92);
      near.push([key, middle + d * gap, a]);
    }
    for (const [key, x, a] of near) {
      if (x > V + gap || x < -560) continue; // the viaduct reaches back a whole gap
      put(a.near, x);
      g.save();
      g.translate(x, 0);
      if (key === "en") {
        set.city(key, land.en);
        cab(t);
      }
      if (key === "es") cableCar(t);
      if (key === "ja") train(t, land.es - gap);
      g.restore();
    }
    if (night > 0) {
      g.globalAlpha = night;
      rect(
        0,
        -lift / K,
        V,
        horizon + lift / K,
        gradient(40, 222, "#14254533", "#22173955"),
      );
      g.globalAlpha = 1;
    }
    // Birds, petals and mist, in that order, so nothing flies across the words.
    const leaves = share("ko"),
      petals = share("ja");
    g.globalAlpha = 1 - Math.max(petals, leaves);
    if (g.globalAlpha > 0.02)
      for (let b = 0; b < 6; b++) {
        const x =
            mod(
              middle + 165 + 30 * t + random() * 74 - cam * gap * 0.2,
              V + 60,
            ) - 30,
          y = 36 + random() * 48 + 6 * sin(t * 1.4 + b);
        place(x, y, 0.48 + 0.41 * random(), () => {
          g.rotate(sin(t + b) * 0.24);
          const a = 3.8 * cos(6 * t + b * 3);
          line(
            `M-6 ${a} Q-2 -1 0 1Q2 -2 6 ${a - 1}`,
            dark ? "#eefaff" : "#3f5569",
            1.3,
          );
        });
      }
    g.globalAlpha = 1;
    // Sea mist behind the words: spires dissolve into it while the waterfront stays clear.
    if (!tall) {
      g.save();
      g.translate(V * 0.17, 92);
      g.scale(V * 0.43, 128);
      const mist = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      mist.addColorStop(0, paper);
      mist.addColorStop(0.66, `${paper}f5`);
      mist.addColorStop(1, `${paper}00`);
      g.fillStyle = mist;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    }
    for (const { amount, colors } of [
      { amount: petals, colors: blossom },
      { amount: leaves, colors: maple },
    ])
      if (amount > 0.02)
        for (let p = 0; p < 60; p++) {
          const x =
              mod(random() * (V + 30) - t * 28 - cam * gap * 0.5, V + 30) -
              15 +
              13 * sin(t * 1.5 + p),
            y = mod(random() * 240 + t * (26 + random() * 18), 240) - 14;
          g.globalAlpha =
            amount * (tall ? clamp((y - 26) / 12) : clamp((x / V - 0.36) * 6));
          oval(
            x,
            y,
            1.05 + random() * 1.7,
            0.36 + Math.abs(cos(p + t * 2)),
            pick(colors.slice(1)),
            p + t * 1.5,
          );
        }
    g.globalAlpha = 1;
    g.restore();
    sea(cam, t, u, here, there, night);
  }
  const ride = { y: 0, tilt: 0, t: 0, cam: -1 };
  function sea(
    cam: number,
    t: number,
    u: number,
    here: City,
    there: City,
    night: number,
  ) {
    const day = (j: 2 | 3) => mix(cities[here][j], cities[there][j], u),
      top = mix(day(2), "#233e63", night),
      base = mix(day(3), "#122342", night);
    rect(0, horizon, V, 32, gradient(222, 252, top, base));
    // Copy the waterfront once. Drawing the canvas into itself would copy all of it for every strip.
    mirror.drawImage(
      canvas,
      0,
      lift + 186 * K,
      canvas.width,
      37 * K,
      0,
      0,
      shoreline.width,
      shoreline.height,
    );
    for (let s = 0; s < 44; s++) {
      const y = s * 0.6,
        x =
          (0.25 + y * 0.09) *
          (sin(y * 1.9 - t * 2.3) + 0.6 * sin(y * 0.8 + t * 1.4));
      g.globalAlpha = 0.62 * (1 - s / 50);
      g.drawImage(
        shoreline,
        0,
        ((35.4 - y * 1.3) / 37) * shoreline.height,
        shoreline.width,
        (0.8 / 37) * shoreline.height,
        x - 2,
        222 + y,
        V + 4,
        0.66,
      );
    }
    g.globalAlpha = 1;
    const swell = (i: number) => {
      const w = swells[i],
        d = new Path2D();
      d.moveTo(-4, surface(w, -4, cam * gap, t));
      for (let x = 0; x <= V + 4; x += 2.5)
        d.lineTo(x, surface(w, x, cam * gap, t));
      g.strokeStyle = dark ? "#a9c8ee3d" : "#ffffff70";
      g.lineWidth = 0.35 + i * 0.1;
      g.stroke(d);
      d.lineTo(V + 8, 254);
      d.lineTo(-4, 254);
      d.closePath();
      g.fillStyle = gradient(
        w[0] - 2,
        w[0] + 13,
        mix(top, base, 0.12 + i * 0.13) + (i < 3 ? "3d" : "80"),
        mix(top, base, 0.4 + i * 0.15) + (i < 3 ? "4d" : "b0"),
      );
      g.fill(d);
      // Glints lie on their own swell and pass with it.
      set.seed(99 + i * 31);
      for (let s = 0, m = Math.round(V * 0.05); s < m; s++) {
        const x = mod(random() * (V + 40) - cam * gap * w[3], V + 40) - 20,
          y = 1 + random() * (3 + i),
          l = (1.5 + random() * 5) * (0.6 + i * 0.17);
        oval(
          x,
          surface(w, x, cam * gap, t) + y,
          l * (0.75 + 0.25 * sin(t * 1.6 + s)),
          0.16 + i * 0.055,
          pick(
            dark
              ? ["#79a9dc80", "#fbcf8650", "#ffffff33"]
              : ["#ffffff8c", "#ffffff66", "#184b6f38"],
          ),
        );
      }
    };
    swell(0);
    if (night > 0) {
      g.globalAlpha = night;
      const x = V + 40 - mod(60 + t * 20, V + 90);
      ferry(x, surface(swells[1], x, cam * gap, t) + 0.6);
      g.globalAlpha = 1;
    }
    swell(1);
    swell(2);

    // The hull averages the water under bow, middle and stern, then follows it with a little weight.
    const own = swells[3],
      x = V * (tall ? 0.68 : 0.37),
      at = (dx: number) => surface(own, x + dx, cam * gap, t),
      dt = t - ride.t;
    const follow = dt ? 1 - Math.exp(-dt * 6.5) : ride.cam === cam ? 0 : 1;
    ride.y += ((at(-24) + at(0) + at(24)) / 3 - ride.y) * (ride.y ? follow : 1);
    ride.tilt += (Math.atan2(at(24) - at(-24), 48) - ride.tilt) * follow;
    ride.t = t;
    ride.cam = cam;
    const ship = () => {
      g.save();
      g.translate(x, ride.y + 4.4);
      g.rotate(ride.tilt);
      g.scale(1.1, 1.1);
      longship(t * 0.7);
      g.restore();
    };
    g.globalAlpha = 0.35;
    ship();
    g.globalAlpha = 1;
    swell(3);
    g.save();
    g.beginPath();
    g.moveTo(x - 60, 150);
    for (let dx = -60; dx <= 60; dx += 2) g.lineTo(x + dx, at(dx) + 0.4);
    g.lineTo(x + 60, 150);
    g.clip();
    ship();
    g.restore();
    // Its colours, broken up in the water below.
    for (let s = 0; s < 13; s++) {
      const y = 1.2 + s * 0.95,
        w = (s < 4 ? 21 : 15 - s * 0.5) * (0.72 + 0.28 * sin(s * 2.1 + t * 2)),
        dx = 2 + 1.6 * sin(s * 1.3 - t * 2.2);
      oval(x + dx, at(dx) + y, w, 0.3, s < 4 ? "#5a2f2a66" : "#ffa43a70");
    }

    // Foam is left behind in the water itself: each fleck keeps its place while the ship sails on.
    const foam = dark ? "#dbe8fa" : "#ffffff",
      sailed = cam * gap * own[3],
      bow = 27,
      step = 1.5,
      reach = tall ? 46 : 72;
    for (let k = Math.floor(sailed / step), i = 0; i < 100; i++, k--) {
      const behind = sailed - k * step,
        dx = bow - behind;
      set.seed(mod(k * 7919, 99991) + 7);
      random();
      const a = random(),
        b = random(),
        c = random(),
        life = 0.7 + 0.6 * random();
      const fade =
        behind < 50
          ? 0.85
          : 0.85 * clamp(1 - (behind - 50) / reach / life) ** 1.3;
      if (!fade) continue;
      g.globalAlpha = fade * (0.45 + 0.55 * c) * (dark ? 0.65 : 1);
      oval(
        x + dx,
        at(dx) +
          0.2 +
          a * Math.min(behind * 0.045, 2.3) +
          (a - 0.35) * clamp((behind - 50) / 70) * 3.4,
        (0.6 + b * b * 2.6) * (1 - behind * 0.003),
        0.28 + c * 0.42,
        foam,
      );
    }
    // The bow throws up more water the deeper it digs in.
    const dig = ride.y + bow * Math.tan(ride.tilt) - at(bow),
      rise = Math.min(3.6, Math.max(1, 1.9 + dig * 1.2));
    g.globalAlpha = dark ? 0.65 : 0.92;
    place(x + bow - 1, at(bow) + 0.5, 1, () => {
      shape(
        "M4.500 .6C2.8 .4 2.6 -" +
          rise * 0.8 +
          " .6 -" +
          rise +
          "C-1.4 -" +
          rise * 1.1 +
          " -2.2 -" +
          rise * 0.3 +
          " -13 .7Z",
        foam,
      );
      // Puffs and droplets start at the stem and are swept aft with the water.
      for (let k = 0; k < 7; k++) {
        const q = mod(sailed / 20 + k / 7, 1);
        oval(
          3.4 - q * 20,
          -rise * 0.4 * (1 - q) ** 2 + q * 0.5,
          1.1 + q * 0.7,
          (0.95 - q * 0.5) * (0.8 + 0.2 * sin(k * 3)),
          foam,
        );
      }
      for (let k = 0; k < 9; k++) {
        const q = mod(sailed / 18 + k * 0.37, 1);
        oval(
          2.5 - q * (10 + k * 1.3),
          -rise * (0.5 + (2.4 + k * 0.3) * q * (1 - q) * 2) + q * rise * 0.6,
          0.55 * (1 - q * 0.5),
          0.55 * (1 - q * 0.5),
          foam,
        );
      }
    });
    g.globalAlpha = 1;
    swell(4);
  }
  const moving = () => running || jump !== null;
  function say(cam: number) {
    const port = mod(Math.round(cam), n),
      hush = moving() && Math.abs(cam - Math.round(cam)) > 0.42;
    if (
      port === shown &&
      hush === hushed &&
      dark === wasNight &&
      running === wasSailing
    )
      return;
    shown = port;
    hushed = hush;
    wasNight = dark;
    wasSailing = running;
    onChange({ port, hush, night: dark, sailing: running });
  }
  function frame(ms: number) {
    const dt = Math.min(0.05, (ms - last) / 1000 || 0);
    last = ms;
    if (devicePixelRatio !== density) size();
    if (jump) {
      jump.t = Math.min(1, jump.t + dt / jump.time);
      phase = jump.from + jump.by * smooth(jump.t) + jump.cruise * jump.t;
      clock += dt;
      if (jump.t === 1) jump = null;
    } else if (running) {
      phase += dt / LEG;
      clock += dt;
    }
    paint(phase, clock);
    say(phase);
    request = moving() ? requestAnimationFrame(frame) : 0;
  }
  // Draw at least one more frame, and keep going while the ship moves.
  function wake() {
    if (!request) request = requestAnimationFrame(frame);
  }
  const onResize = () => {
    clearTimeout(wait);
    wait = window.setTimeout(size, 80);
  };
  addEventListener("resize", onResize);
  const sail = (on: boolean) => {
    running = on;
    if (!on) jump = null;
    wake();
  };
  const onReduce = () => sail(!reduce.matches);
  reduce.addEventListener("change", onReduce);
  size();
  // On a phone the art fills what the words leave, so measure again once the font is in.
  document.fonts.ready.then(() => {
    if (tall && !stopped) size();
  });

  return {
    sail,
    goTo(port: number) {
      if (port === shown && !jump) return;
      wake();
      const from = phase,
        next = Math.ceil(from - 0.02),
        to = next + mod(port - next, n);
      if (reduce.matches) {
        phase = to;
        return;
      }
      // A jump rides on top of the cruise, so the ship arrives already at sailing speed.
      const time = 0.8 + 0.6 * (to - from),
        cruise = running ? time / LEG : 0;
      jump = { from, by: to - from - cruise, cruise, t: 0, time };
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(request);
      screen?.removeEventListener("change", size);
      build++;
      clearTimeout(wait);
      removeEventListener("resize", onResize);
      reduce.removeEventListener("change", onReduce);
    },
  };
}
