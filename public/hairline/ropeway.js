/**
 * Ropeway: a cable loop strung from a low station (the client) over one tower
 * to a tall one up the slope (the server). Its cabins are requests: they ride
 * up the near side, turn round the server's bullwheel, and come back down the
 * far side as responses. The line always runs. The pointer on the stage slows
 * it, so one cabin can be followed, and the cabin nearest the pointer along
 * the cable is bright. The slider is how slow the line gets, as a share of its
 * speed.
 *
 * The pattern: dilate time. One spring on the rate, an ambient phase, and a
 * hit test against the cable's path, which never moves.
 */
const {
  Cam, clamp, facing, fit, hull, lerp, open, poly, prism, proj, ringAt, rings, rrect, run, seg,
  spring, stepS, reducedMotion, disposer, mk, pointer, put, reflect, register, solid,
} = HL;

const L = 170, G = 8, ZS = 80, ZC = 36, ZT = 61, SAG = 4, HANG = 6, N = 6, PERIOD = 18;
const CX = 5, CY = 3.8, CZ = 4.2;
const T = 2 * L + 2 * Math.PI * G;
const PATHS = ["/users", "/posts", "/todos", "/comments", "/albums", "/photos"];

/** The cable's height at x: straight through the three supports, sagging between them. */
function zAt(x) {
  const h = L / 2, t = clamp(x, 0, L);
  const [a, b, x0] = t <= h ? [ZS, ZT, 0] : [ZT, ZC, h], s = (t - x0) / h;
  return lerp(a, b, s) - SAG * 4 * s * (1 - s);
}

/** A point on the loop at u in [0, 1): up the near side, round the server, down the far side, round the client. */
function along(u) {
  const s = (((u % 1) + 1) % 1) * T, arc = Math.PI * G;
  if (s < L) { const x = L - s; return [x, G, zAt(x)]; }
  if (s < L + arc) { const a = (s - L) / G; return [-G * Math.sin(a), G * Math.cos(a), ZS]; }
  if (s < 2 * L + arc) { const x = s - L - arc; return [x, -G, zAt(x)]; }
  const a = (s - 2 * L - arc) / G;
  return [L + G * Math.sin(a), -G * Math.cos(a), ZC];
}

/** Whether u is on the way up (a request still pending) or on the way down (its response). */
const upward = (u) => (((u % 1) + 1) % 1) * T < L + (Math.PI * G) / 2;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let slow = value;

  const C3 = Cam(45, 0.5, 1.5);
  fit(C3, [[-22, -24, -3], [L + 22, 24, -3], [L + 22, -24, 0], [-22, 24, 0], [0, 0, ZS + 2], [L + 14, 12, ZC - 20]], 200, 166);
  const P = proj(C3), front = facing(C3);

  const g = mk("g", {}, svg);
  const [plate, plateIn] = rings(-22, -24, L + 22, 24, 10, 2);
  reflect(svg, g, P, front, plate, -3, 14);
  put(solid(g), prism(P, front, plate, plateIn, -3, 0));

  /** A station: a block whose height says which end it is, a post, and the bullwheel the cable turns on. */
  function station(x, zc, floors) {
    const top = zc - 20, [ring, inner] = rings(x - 13, -13, x + 13, 13, 4, 1.4);
    put(solid(g), prism(P, front, ring, inner, 0, top));
    for (const z of floors) mk("path", { d: open(ringAt(P, run(ring, front), z)), class: "nf lo" }, g);
    mk("path", { d: seg(P(x, 0, top), P(x, 0, zc - 1.2)), class: "nf" }, g);
    const wr = rrect(x - G + 0.8, -G + 0.8, x + G - 0.8, G - 0.8, G - 0.8, 14);
    const wi = rrect(x - G + 2.2, -G + 2.2, x + G - 2.2, G - 2.2, G - 2.2, 14);
    put(solid(g), prism(P, front, wr, wi, zc - 1.2, zc + 0.3));
  }

  // the cable, split into its far and near halves, each a polyline from samples along the loop
  const half = (keep) => {
    const pts = [];
    for (let k = 0; k <= 360; k++) { const q = along(k / 360); if (keep(q)) pts.push(q); else if (pts.length && pts[pts.length - 1] !== null) pts.push(null); }
    const parts = [[]];
    for (const q of pts) { if (q === null) parts.push([]); else parts[parts.length - 1].push(P(...q)); }
    return parts.filter((p) => p.length > 1).map(open).join("");
  };

  station(0, ZS, [16, 28, 40, 52]);
  mk("path", { d: half((q) => q[1] < 0), class: "nf" }, g);
  const far = mk("g", {}, g);

  // the tower: a pylon narrowing to its top, and a crossarm that carries both sides of the cable
  const xm = L / 2, zt = zAt(xm) - 1.5;
  const foot = rrect(xm - 4.5, -4.5, xm + 4.5, 4.5, 1.6, 4), tip = rrect(xm - 2, -2, xm + 2, 2, 0.8, 4);
  const tipIn = rrect(xm - 1.5, -1.5, xm + 1.5, 1.5, 0.5, 4);
  put(solid(g), { sil: poly(hull(ringAt(P, foot, 0).concat(ringAt(P, tip, zt)))), crease: open(ringAt(P, run(tipIn, front), zt)) });
  const [arm, armIn] = rings(xm - 1.6, -G - 2, xm + 1.6, G + 2, 1, 0.5);
  put(solid(g), prism(P, front, arm, armIn, zt, zt + 1.5));

  station(L, ZC, [8]);
  mk("path", { d: half((q) => q[1] >= 0), class: "nf sil" }, g);
  const near = mk("g", {}, g);

  const cabins = [];
  for (let i = 0; i < N; i++) {
    const s = solid(far), win = mk("path", { class: "nf lo" }, s.g), hanger = mk("path", { class: "nf" }, s.g);
    s.g.prepend(hanger);
    cabins.push({ i, s, win, hanger, u: 0, q: null });
  }

  function drawCabin(c) {
    const [x, y, z] = c.q, cz = z - HANG - CZ;
    const [ring, inner] = rings(x - CX, y - CY, x + CX, y + CY, 2, 0.8);
    put(c.s, prism(P, front, ring, inner, cz - CZ, cz + CZ));
    c.win.setAttribute("d", open(ringAt(P, run(ring, front), cz + 1.2)));
    c.hanger.setAttribute("d", seg(P(x, y, z), P(x, y, cz + CZ)));
  }

  // the hit path: where each cabin's body sits on screen, sampled along the loop; it never moves
  const marks = [];
  for (let k = 0; k < 240; k++) { const q = along(k / 240); marks.push([k / 240, P(q[0], q[1], q[2] - HANG - CZ)]); }
  /** The loop position nearest the pointer, or null when the pointer is off the cable. */
  function onLoop([px, py]) {
    let best = null, bd = 28 * 28;
    for (const [u, [sx, sy]] of marks) { const d = (sx - px) ** 2 + (sy - py) ** 2; if (d < bd) { bd = d; best = u; } }
    return best;
  }

  const rate = spring(1);
  let phase = 0.02, over = false, at = null, act = -2;

  function choose() {
    let a = -1;
    if (at !== null) {
      let bd = 1;
      for (const c of cabins) { const d = Math.abs(((c.u - at + 1.5) % 1) - 0.5); if (d < bd) { bd = d; a = c.i; } }
    }
    if (a === act && (a < 0 || upward(cabins[a].u) === cabins[a].up)) return;
    act = a;
    for (const c of cabins) c.s.sil.classList.toggle("hi", a < 0 ? c.i === 0 : c.i === a);
    if (a < 0) { read.textContent = "rest"; return; }
    cabins[a].up = upward(cabins[a].u);
    read.textContent = "GET " + PATHS[a] + " · " + (cabins[a].up ? "pending" : "200");
  }

  function frame() {
    for (const c of cabins) { c.u = (phase + c.i / N) % 1; c.q = along(c.u); drawCabin(c); }
    // a cabin goes behind or in front of the tower with its side of the loop, back to front within it
    const sorted = cabins.slice().sort((a, b) => a.q[0] + a.q[1] - (b.q[0] + b.q[1]));
    for (const c of sorted) (c.q[1] < 0 ? far : near).append(c.s.g);
    choose();
  }

  const B = register(stage, (dt) => {
    rate.t = over ? slow : 1;
    stepS(rate, dt);
    if (!reducedMotion()) phase = (phase + (dt * rate.x) / PERIOD) % 1;
    frame();
    return true;
  });
  bag.add(B.unregister);
  frame();

  bag.add(pointer(stage, {
    move: (p) => { over = true; at = onLoop(p); B.wake(); },
    leave: () => { over = false; at = null; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { slow = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "ropeway",
  means: "Requests ride a cable up to the server and come back down as responses; the pointer slows the line to follow one.",
  rules: [1, 5, 7, 8],
  range: [0.5, 0.25, 0.1],
  tour: [[234, 185], [101, 65], [182, 118], null],
  mount,
});
