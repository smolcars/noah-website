// Original motion reference: https://x.com/ozkanhancioglu/status/2135008599252582621
// Paper scenery in design points, 252 tall with the waterline at 222. Each city is an island from about 140 to `end`.

export const horizon = 222;
export const tau = Math.PI * 2;
const { sin, cos } = Math;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));

export type City = "en" | "es" | "ja" | "ko" | "sv";
type Sun = [x: number, y: number, r: number, color: string];

// The brush every drawing below shares. Other modules read these and change them through `set`.
export let g: CanvasRenderingContext2D;
export let dark = false;
let seed = 1947;
let lang: City = "en";
let end = 430;
export const suns: Partial<Record<City, Sun>> = {};
export const set = {
  g(value: CanvasRenderingContext2D) {
    g = value;
  },
  dark(value: boolean) {
    dark = value;
  },
  seed(value: number) {
    seed = value;
  },
  city(value: City, edge: number) {
    lang = value;
    end = edge;
  },
};

export function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
export function pick(colors: string[]) {
  return colors[Math.floor(random() * colors.length)];
}
export function gradient(y: number, bottom: number, ...colors: string[]) {
  const ink = g.createLinearGradient(0, y, 0, bottom);
  colors.forEach((c, i) => {
    ink.addColorStop(i / (colors.length - 1), c);
  });
  return ink;
}
export function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  c: string | CanvasGradient,
) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
export function oval(
  x: number,
  y: number,
  w: number,
  h: number,
  c: string | CanvasGradient,
  angle = 0,
) {
  g.beginPath();
  g.ellipse(x, y, w, h, angle, 0, tau);
  g.fillStyle = c;
  g.fill();
}
export function shape(d: string, c: string | CanvasGradient) {
  g.fillStyle = c;
  g.fill(new Path2D(d));
}
export function line(d: string, c: string, w = 1) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke(new Path2D(d));
}
export function place(x: number, y: number, k: number, draw: () => void) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  draw();
  g.restore();
}
function grove(x: number, y: number, r: number, inks: string[]) {
  oval(x, y, r * 0.77, r * 0.8, inks[0]);
  for (let i = 0; i < 85; i++) {
    const a = random() * tau,
      b = Math.sqrt(random()),
      dx = b * cos(a),
      dy = b * sin(a);
    const light = clamp(0.42 - 0.18 * dx - 0.37 * dy + 0.48 * (random() - 0.5));
    const size = (0.065 + random() * 0.21) * r;
    oval(
      x + dx * r,
      y + dy * r * 0.86,
      size,
      size * 0.9,
      inks[Math.round(light * (inks.length - 1))],
    );
  }
}
const green = ["#18373b", "#32554c", "#477158", "#809951", "#adc061"];
export const blossom = ["#a84968", "#d26989", "#f593a3", "#ffc4d2", "#ffe0e3"];
export const maple = ["#751f26", "#ba3125", "#e25621", "#ff9525", "#ffcc4d"];
function tree(x: number, y: number, r: number, inks = green) {
  place(x, y, r / 10, () => {
    shape("M-1 0L-1 -8 -6 -15 0 -10 4 -18 1 -8 1.5 0", "#503937");
    grove(-5, -12, 5.4, inks);
    grove(4, -14, 6, inks);
    grove(-1, -18, 7.5, inks);
  });
}
function pines(x: number, y: number, n: number, h: number) {
  for (let i = 0; i < n; i++) {
    const a = x + i * 4,
      b = h * (0.45 + random() * 0.6);
    shape(`M${a - 5} ${y}l5 -${b} 5 ${b}`, pick(green.slice(0, 3)));
  }
}
function windows(
  x: number,
  y: number,
  cols: number,
  rows: number,
  dx: number,
  dy: number,
  w: number,
  h: number,
  c: string,
) {
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const u = x + i * dx,
        v = y + j * dy;
      rect(
        u,
        v,
        w,
        h,
        dark && random() < 0.42 ? pick(["#ffd682", "#ffecbc", "#ffac47"]) : c,
      );
      if (random() > 0.64) rect(u, v, w, h * 0.55, "#ffffff4d");
    }
}
function shore(x: number, y: number) {
  rect(
    x,
    y,
    end - x,
    222 - y,
    gradient(y, 222, "#cbb390", "#887c73", "#504e52"),
  );
  for (let i = x; i < end; i += 9) rect(i, y + 1.5, 0.6, 222 - y, "#2c425961");
  rect(x, y, end - x, 0.8, "#ffefce");
}
function ridge(x: number, y: number, h: number, c: string) {
  let d = `M${x} 224`;
  for (let i = x; i <= end + 8; i += 3) {
    const height =
      sin(i * 0.05) * 0.15 +
      sin(i * 0.024 + 3) * 0.2 +
      sin(i * 0.18) * 0.04 +
      random() * 0.08;
    const slope = sin((Math.PI / 2) * clamp(Math.min(i - x, end + 8 - i) / 75));
    d += `L${i} ${224 - (224 - y + h * height) * slope}`;
  }
  shape(`${d}V224Z`, c);
}
// One sun travels with the ship, so each city only says where it hangs.
function sun(...place: Sun) {
  suns[lang] = place;
}

// Japan · Fuji, a five-storey pagoda and the lakeside railway
function fuji() {
  sun(253, 91, 24, "#ff6652");
  const mountain =
    "M120 216 Q250 171 303 70 L309 68 313 69 316 67 326 68 Q368 146 465 183 Q505 199 540 216 V221 H120Z";
  shape(mountain, gradient(70, 212, "#546a9e", "#6c96bf", "#dce5e4"));
  g.save();
  g.clip(new Path2D(mountain));
  shape("M324 67L309 126 276 161 354 122 379 110Z", "#526e9d");
  for (let i = 0; i < 220; i++) {
    const x = 278 + random() * 82,
      end = 110 + random() * 80,
      slope = (x - 315) * 0.033;
    const y = 87 + random() * 24;
    const a = x + (end - y) * slope;
    shape(
      "M" +
        x +
        " " +
        y +
        "Q" +
        (x + slope * 30) +
        " " +
        (y + 34) +
        " " +
        a +
        " " +
        end +
        "L" +
        (x + random() * 7) +
        " " +
        y,
      pick(["#3448742b", "#effaff26", "#36528833", "#f9eede30"]),
    );
  }
  let snow = "M253 37H375V135";
  for (let x = 372; x >= 256; x -= 1.6) {
    const y = 102 + Math.abs(x - 315) * 0.31 + random() * 14;
    snow += `L${x} ${y}`;
  }
  shape(snow, gradient(67, 124, "#ffede2", "#fff", "#e8f3ff"));
  for (let i = 0; i < 50; i++) {
    const x = 283 + random() * 67,
      dx = (x - 315) * 0.73;
    shape(
      "M" +
        x +
        " " +
        (90 + random() * 20) +
        "l" +
        -dx * 0.92 +
        " -33 " +
        (dx + random() * 5) +
        " 43",
      x > 314 ? "#7386ac48" : "#f4d5c82c",
    );
  }
  g.restore();
  ridge(169, 184, 32, "#7e9eaa");
  ridge(161, 198, 35, "#4c7480");
}
function templeRoof(y: number, k: number, temple: boolean) {
  place(0, y, k, () => {
    shape(
      "M-27 0 Q-17 1 -6 -8 H6 Q17 1 27 0 Q23 6 0 6 T-27 0",
      gradient(-8, 6, temple ? "#497486" : "#515566", "#162735", "#191e24"),
    );
    for (let i = -8; i <= 8; i++)
      line(`M${i} -6 L${i * 2.85} 1`, "#b2cfcd56", 0.48);
    line("M-27 0 Q0 6 27 0", temple ? "#7cb296" : "#bf9b62", 1.15);
    line("M-26 2 Q0 9 26 2", temple ? "#0d5b56" : "#bb3920", 2.3);
    for (let i = -8; i < 9; i++)
      oval(i * 2.75, 5.4 - i * i * 0.043, 0.55, 0.6, "#ffcd74");
    rect(-16, 6.4, 32, 1.4, "#69281c");
  });
}
function pagoda() {
  rect(-1, -112, 2, 37, "#5d4634");
  for (let i = 0; i < 9; i++) {
    oval(0, -92 - i * 1.8, 3.4 - i * 0.24, 1, "#433437");
    oval(-1, -92.4 - i * 1.8, 1.2, 0.5, "#f7b640");
  }
  oval(0, -108, 1.6, 2, "#e6a438");
  for (let i = 0; i < 5; i++) {
    const w = 16 - i * 1.2;
    const y = -17 - i * 16;
    rect(-w, y, 2 * w, 18, "#652a27");
    rect(-w, y, w * 1.15, 18, "#f45226");
    rect(-w + 3, y + 4, w * 1.55, 10, "#291e29");
    windows(-w + 4, y + 6, 4, 1, (w * 2 - 7) / 4, 0, 3, 7, "#fff0cc");
    for (let j = 0; j < 3; j++) rect(-w + j * w, y + 4, 2, 12, "#e43c1d");
    rect(-w - 1, y + 12, w * 2 + 2, 2, "#f2632c");
    templeRoof(y, 1 - i * 0.078, false);
  }
}
function japanFront() {
  pines(257, 222, 37, 42);
  place(349, 212, 1.06, pagoda);
  for (let i = 0; i < 15; i++)
    grove(247 + i * 12, 215, 7 + random() * 9, green);
  tree(393, 221, 17, blossom);
  tree(373, 220, 10, blossom);
  tree(322, 220, 8, blossom);
  tree(237, 222, 11, blossom);
  place(282, 222, 1, () => {
    for (const s of [-1, 1]) {
      g.save();
      g.scale(s, 1);
      shape("M12 -38L16 -38 19 0 14 0", "#b92418");
      line("M12 -36L14 0", "#ff7635", 1.6);
      rect(13, -5, 7, 5, "#303746");
      g.restore();
    }
    rect(-22, -28, 44, 3.6, "#d53315");
    rect(-2, -37, 4, 10, "#a73419");
    shape("M-28 -40 Q0 -36 28 -40 L25 -34 Q0 -31 -25 -34", "#ed4218");
    line("M-30 -41 Q0 -37 30 -41", "#17262d", 3.6);
    rect(-2.7, -34, 5.4, 8, "#42251c");
    rect(-1.4, -33, 2.8, 5, "#edb446");
  });
  for (let i = 0; i < 20; i++)
    grove(206 + i * 11, 222, 3 + random() * 4, green);
  shore(206, 218);
}
export function train(t: number, from: number) {
  const w = 206 - from;
  rect(from, 209, w, 3, "#56626c");
  rect(from, 211, w, 2, "#aaaabb");
  for (let x = 176; x > from; x -= 33) rect(x, 213, 5, 9, "#7a8893");
  for (let x = 204; x > from; x -= 62) rect(x, 194, 1, 15, "#7894a5");
  rect(from, 195, w, 0.5, "#728998");
  g.save();
  g.beginPath();
  g.rect(from, 192, w, 25);
  g.clip();
  place(from + ((110 + t * 103) % 900), 209, 0.88, () => {
    shape(
      "M-210 0V-10H-20Q-14 -10 -6 -5L7 -2 9 0Z",
      gradient(-10, 0, "#d8dfdf", "#fff", "#bfcada"),
    );
    shape("M-17 -9Q-13 -9 -7 -5H-12Z", "#112f4e");
    rect(-210, -3, 206, 1.65, "#134787");
    for (let j = -24; j > -211; j -= 5) rect(j, -8, 3, 2.7, "#23415d");
    for (let j = -40; j > -211; j -= 48) rect(j, -10, 1.3, 10, "#708197");
  });
  g.restore();
}

// English · Manhattan, the Brooklyn Bridge and its yellow cabs
function block(
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  side: string,
  dx = 3,
) {
  const front = w * 0.68;
  rect(x, y, w, h, base);
  rect(x + front, y, w - front, h, side);
  rect(x, y, w, 0.9, "#fff4dd");
  rect(x - 1, y + 1.1, w + 2, 1.5, side);
  windows(
    x + 1.2,
    y + 4,
    Math.floor((front - 1) / dx),
    Math.floor((h - 3) / 4),
    dx,
    4,
    dx * 0.51,
    2.1,
    "#24364aba",
  );
  windows(
    x + front + 1,
    y + 4,
    Math.floor((w - front - 1) / dx),
    Math.floor((h - 3) / 4),
    dx,
    4,
    dx * 0.53,
    2.1,
    "#1e2f40ba",
  );
  for (let i = 1; i < w; i += dx) rect(x + i, y + 2, 0.45, h - 2, "#ffffff55");
}
function newYork() {
  sun(250, 100, 25, "#ffbd58");
  const back = ["#c9d9dc", "#99b3c4", "#bdd3e0", "#a5c0cf"];
  for (let i = 0; i < 23; i++) {
    const x = 197 + i * 10,
      h = 20 + random() * Math.min(77, (x - 167) * 0.76);
    rect(x, 222 - h, 14, h, pick(back));
    rect(x + 2, 217 - h, 9, 8, pick(back));
    for (let u = x + 1; u < x + 13; u += 3) rect(u, 222 - h, 1, h, "#ffffff32");
  }
  place(302, 214, 1, () => {
    line("M0 -186V-142", "#7a7780", 1.1);
    rect(-1, -180, 2, 31, "#8f938f");
    for (let i = 0; i < 5; i++) {
      const [w, y] = [
        [5, -167],
        [10, -155],
        [16, -145],
        [22, -135],
        [29, -119],
      ][i];
      block(-w / 2, y, w, -y, "#e4cab0", "#888895", 2.45);
    }
    block(-20, -80, 40, 80, "#d7bca7", "#877e80");
    for (let i = -10; i <= 10; i += 6.5) rect(i, -119, 1.15, 40, "#fff4da");
  });
  place(367, 208, 1, () => {
    line("M0 -168V-132", "#708698", 1.2);
    shape("M-14 -78Q-8 -137 0 -151 Q10 -134 14 -78", "#7c8b97");
    for (let i = 0; i < 6; i++) {
      const w = 6 + i * 1.4,
        y = -131 + i * 7;
      oval(0, y, w, w * 1.5, i % 2 ? "#9aabb8" : "#adbeca");
      oval(-2, y, w * 0.65, w * 1.38, "#d6e0e1");
      for (let j = -1; j <= 1; j++)
        shape(
          "M" +
            (j * w * 0.66 - 1) +
            " " +
            (y - w * 0.7 + Math.abs(j) * 2) +
            "l1.4 -3 1 3",
          "#485774",
        );
    }
    block(-14, -97, 28, 98, "#b8c7cd", "#6b859b");
    rect(-5, -99, 3, 90, "#e8f4ee");
  });
  for (let x = 246; x < 416; x += 17) {
    const y = 120 + random() * 55;
    block(
      x,
      y,
      14 + random() * 12,
      222 - y,
      pick(["#d6aa8e", "#a1bbcb", "#e1d4bb", "#849caf"]),
      "#526578",
    );
  }
}
function liberty() {
  rect(-7, -8, 14, 9, "#7c7369");
  rect(-5, -14, 10, 8, "#d3b99d");
  rect(-6, -14, 12, 2, "#66665f");
  shape(
    "M-6 -14L-4 -28 -6 -35 -9 -50 -6 -50 -2 -39 3 -38 7 -33 5 -30 6 -14Z",
    "#337a74",
  );
  shape(
    "M-6 -14L-4 -28 4 -37 -1 -25 3 -14M-6 -36L-9 -50 -7 -50 -2 -37",
    "#70b29e",
  );
  line("M-5 -28L4 -34M-5 -21L0 -27M4 -26L4 -17", "#205560", 1);
  rect(4, -36, 4, 7, "#68a598");
  oval(0, -41, 3, 4, "#549889");
  for (let i = -3; i <= 3; i++)
    line(`M0 -42l${7 * sin(i * 0.54)} ${-7 * cos(i * 0.54)}`, "#39756d", 0.86);
  rect(-9.5, -52, 4, 3, "#684b36");
  shape("M-9 -52Q-11 -54 -7 -59Q-4 -53 -7 -52", "#ff982e");
}
function manhattanFront() {
  for (let i = 0; i < 8; i++) {
    const x = 260 + i * 19,
      y = 161 + random() * 32;
    block(
      x,
      y,
      23,
      222 - y,
      pick(["#b75438", "#bc8269", "#996551", "#c7653e"]),
      "#784949",
      4,
    );
    rect(x + 3, y - 3, 12, 3, "#5b453e");
    if (i % 3 === 0) {
      rect(x + 4, y - 12, 7, 11, "#8a5e3f");
      shape(`M${x + 2} ${y - 12}l5.5 -4 5.5 4`, "#425668");
    }
  }
  for (let i = 0; i < 13; i++)
    grove(243 + i * 14, 213, 7 + random() * 3, green);
  shore(221, 216);
  place(234, 217, 1.18, liberty);
  place(330, 220, 1, () => {
    for (let x = -8; x < 9; x += 8) rect(x - 1.8, -57, 4, 59, "#ad8460");
    rect(-11, -60, 22, 7, "#d6b394");
    rect(-11, -57, 22, 2, "#9a826b");
    for (let x = -10; x < 11; x += 5) rect(x, -62, 1.5, 3, "#8b6a57");
  });
  const cable = "#483f3a";
  line("M250 201Q308 201 330 160 Q350 196 411 198", cable, 1.4);
  line("M250 203Q308 203 330 162 Q350 199 411 201", "#c4a48f", 1.3);
  for (let i = 0; i < 79; i += 4) {
    const y = 201 - 41 * (1 - i / 80) ** 2.7;
    for (const side of [-1, 1]) rect(330 + i * side, y, 0.66, 204 - y, cable);
  }
  rect(250, 203, end - 250, 5, "#4b4647");
  rect(250, 205, end - 250, 1, "#d7b490");
}
export function cab(t: number) {
  const x = end - 20 - ((30 + t * 30) % (end - 275));
  g.globalAlpha *= clamp(Math.min(x - 250, end - 18 - x) / 10);
  place(x, 203, 0.78, () => {
    shape("M0 0V-4L5 -5 8 -9H16L20 -5 23 -4V0Z", "#fb9c04");
    shape("M7 -5 L9 -8H15L18 -5", "#243953");
    rect(11, -10, 4, 1.5, "#ffd577");
    rect(0, -4, 21, 1, "#ffd245");
    for (const x of [5, 18]) oval(x, 0, 2.3, 2.3, "#23242f");
  });
}

// Spanish · Barcelona's basilica, port and red cable car
function barcelona() {
  sun(265, 101, 29, "#ffbc46");
  ridge(148, 167, 52, "#e7ba9c");
  ridge(152, 184, 48, "#ad7878");
  for (let i = 0; i < 21; i++) {
    const x = 165 + i * 12,
      y = 173 + random() * 22;
    block(
      x,
      y,
      18,
      222 - y,
      pick(["#f6cb91", "#e99763", "#ffffe6"]),
      "#b76941",
      3,
    );
  }
  place(335, 203, 1, () => {
    for (const i of [0, -1, 1, -2, 2, -3, 3]) {
      const h = 142 - Math.abs(i) * 16 - (i < 0 ? 7 : 0);
      const w = i === 0 ? 16 : 12;
      place(i * 13, -h, 1, () => {
        shape(
          `M-${w} ${h} Q-7 27 0 0 Q7 27 ${w} ${h}`,
          gradient(0, h, "#966847", "#edc995", "#c28652"),
        );
        shape(`M0 1Q9 50 ${w} ${h}H0`, "#8d503657");
        for (let y = 15; y < h; y += 6) {
          const step = 1.4 + y * 0.026;
          for (let j = -1; j <= 1; j++)
            oval(j * step, y, step * 0.31, 2.1, "#724536");
        }
        for (let j = 0; j < 3; j++)
          oval(
            0,
            4 * j,
            2.1 + j * 0.35,
            2.5,
            ["#ea7431", "#4f989a", "#e6ad38"][j],
          );
        if (!i) {
          rect(-1.5, -14, 3, 19, "#bd885c");
          rect(-6, -10, 12, 3, "#b3794f");
        }
      });
    }
    shape("M-44 1L-25 -55 -20 -38 0 -84 19 -38 27 -52 42 0", "#d39156");
    shape("M-28 0L0 -74 28 0", "#ffdb9e");
    for (let i = -1; i < 2; i++)
      oval(i * 15, -14, 5.4, 22 - Math.abs(i) * 10, "#653632");
    oval(0, -48, 6, 6, "#9b5035");
    oval(0, -48, 4, 4, "#466b77");
    for (let a = 0; a < tau; a += tau / 8)
      line(`M0 -48l${5 * sin(a)} ${5 * cos(a)}`, "#fdcf80", 0.65);
    for (let i = 0; i < 9; i++) {
      const x = i * 4 + 9;
      for (const s of [-1, 1])
        line(`M${s * x} -6l${-s * x * 0.52} -${55 - x * 1.2}`, "#ad673c", 1.25);
    }
  });
}
function palm(x: number, y: number, k: number) {
  place(x, y, k, () => {
    line("M0 0 Q-3 -21 2 -35", "#603c25", 2.3);
    for (let i = -3; i <= 3; i++) {
      g.save();
      g.translate(2, -35);
      g.rotate(i * 0.68);
      shape("M0 0 Q-5 -13 3 -17 Q0 -12 0 0", i % 2 ? "#235947" : "#50833a");
      g.restore();
    }
  });
}
function port() {
  for (let i = 0; i < 7; i++) {
    const x = 215 + i * 30,
      y = 184 + random() * 18;
    block(
      x,
      y,
      30,
      220 - y,
      pick(["#fff0c3", "#f9b75e", "#eb7141"]),
      "#b55535",
      5,
    );
    rect(x, y - 1, 31, 2, "#c45528");
    for (let j = 1; j < 4; j++) rect(x, y + j * 7, 27, 1.3, "#fff5cd");
    palm(x + 4, 218, 0.48 + random() * 0.41);
  }
  for (let i = 0; i < 17; i++)
    grove(189 + i * 14, 217, 5 + random() * 3, green);
  palm(203, 220, 0.8);
  palm(367, 220, 0.95);
  shore(176, 217);
  line("M197 133L286 87", "#67545d", 0.7);
  line(
    "M192 181L201 131H204L213 180M197 156H209M198 156L212 176H193L208 156M197 135H208",
    "#a85d48",
    1.4,
  );
  line(
    "M264 178L277 89H281L291 173M268 139H285M272 114H284M272 115L286 139H269L282 115M271 91H288",
    "#995648",
    1.5,
  );
}
export function cableCar(t: number) {
  const x = 262 - 26 * sin(t * 0.4);
  place(x, 133 - ((x - 197) * 46) / 89, 1, () => {
    line("M0 0V6L-4 10H4L0 6", "#2c3641", 1.2);
    rect(-7, 10, 14, 12, "#db211e");
    rect(-8, 9, 16, 2, "#ab3027");
    windows(-6, 12, 3, 1, 4, 0, 3.3, 5, "#233c4b");
    rect(-7, 18, 14, 1, "#fbdcba");
  });
}

// Korean · Namsan and an autumn palace
function seoul() {
  sun(289, 97, 32, "#ff8267");
  ridge(167, 158, 54, "#b9acc4");
  ridge(172, 179, 71, "#9587a6");
  for (let i = 0; i < 15; i++) {
    const x = 190 + i * 15,
      y = 149 + random() * 53;
    block(x, y, 17, 215 - y, "#b6b2c8", "#8482a1", 3);
  }
  place(346, 140, 1, () => {
    rect(-3, -65, 6, 78, "#6d7087");
    rect(-2.8, -65, 3, 76, "#fff1db");
    rect(-0.9, -111, 1.8, 46, "#ca5943");
    for (let i = 0; i < 4; i++) rect(-1.1, -104 + 7 * i, 2.2, 4, "#f8c7a6");
    rect(-2, -87, 4, 17, "#a44a45");
    for (let i = 0; i < 3; i++) {
      const y = -75 + i * 6;
      rect(-10 + i, y, 20 - i * 2, 4, "#50516b");
      rect(-10 + i, y, 20 - i * 2, 1.3, "#f8c284");
      rect(-9 + i, y + 3.7, 18 - i * 2, 2.4, "#c4a89e");
    }
    rect(-6, -36, 12, 3, "#a04a34");
    line("M-6 -32H6", "#72545d", 1.2);
  });
  shape(
    "M136 223 Q222 196 282 159 Q349 99 405 125Q440 146 478 218V223H136",
    gradient(125, 220, "#695776", "#323e5e"),
  );
  for (let i = 0; i < 36; i++)
    grove(235 + i * 5, 153 + 25 * cos(i * 0.13 + 0.15), 5 + random() * 5, [
      "#56435c",
      "#864d4d",
      "#b75844",
      "#f38945",
    ]);
}
function palace() {
  rect(213, 207, 190, 15, "#dbcab6");
  for (let i = 0; i < 32; i++) rect(213 + i * 6, 209, 1, 10, "#978578");
  place(307, 204, 1.77, () => {
    for (let i = 1; i >= 0; i--) {
      const w = 22 - i * 4,
        y = -14 - i * 13;
      rect(-w, y, w * 2, 15, "#b03823");
      rect(-w, y, w * 2, 5, "#1b6c60");
      windows(-w + 2, y + 6, 6, 1, (w * 2 - 3) / 6, 0, w * 0.18, 8, "#252b32");
      for (let j = -3; j <= 3; j++) rect((w * j) / 3, y + 4, 1, 10, "#f9763c");
      templeRoof(y, 1.17 - i * 0.27, true);
    }
    rect(-26, 0, 52, 2, "#283636");
    rect(-23, 2, 46, 2, "#f4d9a1");
    for (let i = 0; i < 3; i++)
      rect(-8 - i, 4 + 1.4 * i, 16 + 2 * i, 1, "#a18f86");
  });
  tree(224, 219, 15, maple);
  tree(243, 219, 9);
  tree(391, 221, 21, maple);
  tree(367, 221, 10, ["#9b4b2b", "#c98527", "#f5ad25", "#ffda59"]);
  for (let i = 0; i < 13; i++) grove(184 + i * 18, 221, 7, green);
  shore(178, 218);
}

// Swedish · Gamla Stan's gilded spires
function stockholm() {
  sun(243, 98, 25, "#ffca6e");
  ridge(140, 196, 40, "#96abb6");
  for (let i = 0; i < 14; i++) {
    const x = 183 + i * 16,
      y = 154 + random() * 45;
    rect(x, y, 20, 224 - y, "#deb784");
    windows(x + 3, y + 7, 3, Math.floor((214 - y) / 9), 5, 9, 3, 5, "#8c6a55");
    shape(`M${x} ${y}l10 -12 10 12`, "#944748");
  }
  for (const [x, y, s] of [
    [257, 176, 0.64],
    [361, 174, 0.75],
    [308, 171, 1.03],
  ]) {
    place(x, y, s, () => {
      rect(-13, -45, 26, 68, "#ad573d");
      rect(4, -45, 9, 65, "#733a35");
      rect(-14, -48, 28, 5, "#e7ad74");
      rect(-13, -72, 26, 24, "#4c655e");
      rect(3, -72, 10, 24, "#294c4a");
      shape(
        "M-16 -70Q-4 -81 -7 -92Q-11 -101 -3 -108L0 -131 3 -108Q11 -101 7 -92Q4 -81 16 -70Z",
        "#28514d",
      );
      shape("M-16 -70Q-4 -81 -7 -92Q-11 -101 -3 -108L0 -131V-70Z", "#44807a");
      rect(-7, -94, 14, 2, "#b5a679");
      rect(-0.55, -139, 1.1, 11, "#8f643e");
      oval(0, -130, 2, 2, "#edaf4c");
      oval(-4, -60, 6, 6, "#edd9aa");
      oval(-4, -60, 5, 5, "#293942");
      line("M-4 -64v4l3 1", "#fff2b2", 1);
      windows(-11, -40, 3, 2, 5, 13, 3, 10, "#462f32");
    });
  }
}
function oldTown() {
  for (let i = 0; i < 9; i++) {
    const x = 185 + i * 25,
      y = 155 + random() * 28 + (i === 0 ? 20 : 0);
    const color = [
      "#d29c6c",
      "#ffcf6f",
      "#ba4a32",
      "#f4b04e",
      "#ffdc9b",
      "#c9502f",
      "#d58b46",
      "#f7cb7a",
      "#edd3a5",
    ][i];
    rect(x, y, 25, 70, color);
    shape(`M${x} ${y}l12 -19 13 19`, color);
    line(`M${x} ${y}l12 -19 13 19`, "#5e3934", 2.6);
    rect(x + 19, y - 14, 3, 11, "#743e31");
    rect(x + 22, y, 3, 70, "#713c373c");
    oval(x + 12, y - 5, 2.4, 2.9, "#ffe5bb");
    oval(x + 12, y - 5, 1.6, 2.2, "#534040");
    for (let a = x + 3; a < x + 20; a += 7) {
      for (let b = y + 3; b < 207; b += 11) {
        rect(a, b, 4.9, 8.4, "#fff0c8");
        rect(a + 0.65, b + 0.7, 3.5, 6.5, dark ? "#ffbe46" : "#364555");
        rect(a + 2, b + 1, 0.55, 6, "#d6c9a0");
        rect(a, b + 3, 4.9, 0.7, "#f9e6bd");
      }
    }
    rect(x, y + 1, 24, 1, "#fbdaab");
    rect(x, 209, 25, 11, "#a7855f");
    oval(x + 12, 216, 3.8, 6, "#47332c");
  }
  for (let i = 0; i < 5; i++) tree(190 + i * 48, 220, 6);
  shore(172, 217);
  for (let i = 180; i < 400; i += 19) rect(i, 214, 2, 7, "#352e2c");
}
export function ferry(x: number, y: number) {
  place(x, y, 0.88, () => {
    shape("M-29 -8H26L21 0H-20Z", "#2f4655");
    rect(-22, -13, 42, 6, "#fffee7");
    rect(-17, -17, 21, 4, "#fff3d8");
    rect(1, -23, 5, 7, "#e59328");
    rect(1, -24, 5, 2, "#151d2d");
    line("M-11 -16v-10", "#454445", 0.8);
    windows(-20, -12, 9, 1, 4.4, 0, 3, 3, "#355572");
    windows(-15, -16, 3, 1, 4, 0, 3, 2, "#355572");
    rect(-21, -6, 44, 1, "#efe0ad");
  });
}

// The little orange-sailed longship travels with you.
export function longship(t: number) {
  const wood = gradient(-12, 0, "#c67738", "#7a3925", "#331f22");
  rect(-1, -43, 1.7, 39, "#713321");
  shape(
    "M0 -43Q6 " +
      (-46 + sin(t * 7)) +
      " 13 " +
      (-41 + 0.8 * sin(t * 7 - 1)) +
      " Q8 -42 0 -40",
    "#fb6615",
  );
  line("M-26 -9L-1 -38L26 -9", "#774f39", 0.56);
  const v = sin(t * 5) * 1.35;
  g.save();
  const sail =
    "M-17 -39 Q1 -36 12 -33 Q" +
    (24 + v) +
    " -21 12 -10 Q3 -14 -12 -9 Q" +
    (-2 + v) +
    " -26 -17 -39Z";
  shape(sail, gradient(-39, -11, "#ff8921", "#ffbc34", "#f7830c", "#df4d13"));
  g.clip(new Path2D(sail));
  shape(
    "M-13 -41 Q1 -23 -7 -9 L-12 -9 -19 -41M8 -36 Q19 -24 9 -10 L15 -9 25 -33",
    "#b4381740",
  );
  line("M-19 -38Q0 -34 14 -32", "#ffce56", 1.2);
  place(2, -24, 0.75, () => {
    g.rotate(0.23);
    shape("M-5 -6H1C6 -6 7 -1 3 0 C8 1 6 6 1 6H-5V4H-3V-4H-5Z", "#fff9e9");
    rect(-1, -8, 1.3, 16, "#fff9e9");
    rect(1.4, -8, 1.3, 16, "#fff9e9");
    oval(1, -2.6, 2.2, 1.45, "#f78e15");
    oval(1, 2.5, 2.6, 1.55, "#f78e15");
  });
  g.restore();
  shape(
    "M-29 -15Q-26 -7 -17 -7H16Q27 -7 26 -17 Q29 -10 21 -2 C13 1 -17 1 -23 -3 Q-29 -8 -29 -15",
    wood,
  );
  line(
    "M-29 -15Q-26 -7 -17 -7H16Q27 -7 26 -17L25 -21 30 -19 28 -18",
    "#562f25",
    1.8,
  );
  line("M26 -17Q28 -2 13 -1H-16Q-27 -2 -29 -15", "#e5a548", 1);
  for (let x = -16; x <= 16; x += 5.3) {
    oval(x, -7, 2.8, 2.8, "#42272a");
    oval(x, -7, 2.1, 2.1, "#dd8938");
    oval(x, -7, 0.94, 0.94, "#714231");
  }
}

export const cities: Record<
  City,
  [far: () => void, near: () => void, top: string, base: string]
> = {
  en: [newYork, manhattanFront, "#93bacc", "#5085a3"],
  es: [barcelona, port, "#92dfdd", "#2196aa"],
  ja: [fuji, japanFront, "#99cada", "#5285a8"],
  ko: [seoul, palace, "#dbb2b1", "#80789e"],
  sv: [stockholm, oldTown, "#94cbe1", "#376e9c"],
};
