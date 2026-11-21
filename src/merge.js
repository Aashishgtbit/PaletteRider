// Colour Merge: a board of paint tiles on a stand near the front of the Mind Games pavilion.
// Swipe, and every tile slides that way as far as it can; two tiles of the same colour that
// meet mix into the next colour up the palette, and a fresh dab of paint appears. There is no
// finish line: the game runs until the board is full and nothing can move, and the score is
// what you chase.
import * as THREE from 'three';

// the palette, from the first dab to the masterpiece
const PAINTS = [
  null,
  { name: 'Chalk', a: '#fbf4e4', b: '#e6d9bd' },
  { name: 'Lemon', a: '#fbf08a', b: '#e9cf45' },
  { name: 'Apricot', a: '#ffbd72', b: '#ee8f3c' },
  { name: 'Coral', a: '#ff8672', b: '#e2523f' },
  { name: 'Rose', a: '#f2649a', b: '#c7306a' },
  { name: 'Violet', a: '#b47be8', b: '#7a3fc0' },
  { name: 'Cobalt', a: '#5d8df2', b: '#2a55c4' },
  { name: 'Teal', a: '#3fc9bf', b: '#12897f' },
  { name: 'Leaf', a: '#74d06a', b: '#35933a' },
  { name: 'Gold', a: '#ffe27a', b: '#d99a1c', rim: '#fff3c0' },
  { name: 'Ultramarine', a: '#3a49c9', b: '#141a66', rim: '#f6c634' },
  { name: 'Masterpiece', a: '#ff7aa8', b: '#5d8df2', rim: '#ffffff', rainbow: true },
];
const GOAL = 10; // Gold: the colour to reach
const SIZES = { '4×4': 4, '5×5': 5 };
const BOARD = 2.0, CENTRE_Y = 2.08, TILT = -0.1;
const UI = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const DIRS = { l: [0, -1], r: [0, 1], u: [-1, 0], d: [1, 0] };

const light = (hex) => { // is this colour pale enough to want dark lettering?
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150;
};
const faces = [];
function drawTile(c, level) {
  const p = PAINTS[Math.min(level, PAINTS.length - 1)], g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);
  g.globalAlpha = 1;
  const body = () => { g.beginPath(); g.roundRect(10, 10, 236, 236, 44); };
  g.shadowColor = 'rgba(0, 0, 0, 0.45)'; g.shadowBlur = 10; g.shadowOffsetY = 5;
  const grad = g.createLinearGradient(20, 10, 236, 246);
  if (p.rainbow) ['#ff6b8a', '#ffb24a', '#ffe66b', '#5fd07a', '#4aa3f0', '#9a6be0'].forEach((col, i) => grad.addColorStop(i / 5, col));
  else { grad.addColorStop(0, p.a); grad.addColorStop(1, p.b); }
  body(); g.fillStyle = grad; g.fill();
  g.shadowColor = 'transparent';
  g.save(); body(); g.clip();
  // wet paint: a few broad brush marks and a soft shine across the top
  for (let i = 0; i < 7; i++) {
    g.strokeStyle = i % 2 ? 'rgba(255, 255, 255, 0.13)' : 'rgba(0, 0, 0, 0.07)';
    g.lineWidth = 14 + (i * 7) % 16;
    const y = 30 + i * 33;
    g.beginPath(); g.moveTo(-10, y); g.bezierCurveTo(70, y - 16, 170, y + 14, 270, y - 8); g.stroke();
  }
  const shine = g.createLinearGradient(0, 10, 0, 130);
  shine.addColorStop(0, 'rgba(255, 255, 255, 0.34)'); shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
  g.fillStyle = shine; g.fillRect(0, 0, 256, 130);
  g.restore();
  body(); g.lineWidth = p.rim ? 7 : 3; g.strokeStyle = p.rim || 'rgba(0, 0, 0, 0.22)'; g.stroke();
  const ink = p.rainbow || !light(p.b) ? '#ffffff' : '#3a2412';
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 104px ${UI}`;
  g.fillText(String(level), 128, 112);
  g.font = `700 ${p.name.length > 9 ? 25 : 30}px ${UI}`;
  g.globalAlpha = 0.85;
  g.fillText(p.name.toUpperCase(), 128, 196);
}
function tileTexture(level) {
  if (faces[level]) return faces[level];
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  drawTile(c, level);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return (faces[level] = tex);
}
// the lettering wants its font: draw every tile again once it has loaded
document.fonts?.load(`700 30px ${UI}`).then(() => faces.forEach((tex, level) => { drawTile(tex.image, level); tex.needsUpdate = true; })).catch(() => {});

export function createMerge({ root, at, toWorld, camera, tone, won, mats }) {
  const { glow, walnut, oak, brass, GOLD, AMBER } = mats;
  const box = (w, h, d, m, x, y, z, parent = root) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  // ---------- the stand ----------
  box(2.6, 0.95, 1.1, walnut, at.x, 0.475, at.z); // a walnut cabinet
  box(2.64, 0.035, 0.035, brass, at.x, 0.96, at.z + 0.56);
  const board = new THREE.Group();
  board.position.set(at.x, CENTRE_Y, at.z - 0.1);
  board.rotation.x = TILT;
  root.add(board);
  box(BOARD + 0.34, BOARD + 0.34, 0.1, walnut, 0, 0, -0.07, board);
  box(BOARD + 0.12, BOARD + 0.12, 0.02, new THREE.MeshStandardMaterial({ color: 0x241710, roughness: 0.9 }), 0, 0, -0.012, board);
  const frameMat = glow(GOLD);
  const E = BOARD / 2 + 0.17;
  for (const [w, h, x, y] of [[2 * E + 0.04, 0.04, 0, E], [2 * E + 0.04, 0.04, 0, -E], [0.04, 2 * E, -E, 0], [0.04, 2 * E, E, 0]]) box(w, h, 0.04, frameMat, x, y, 0, board);
  for (const s of [-1, 1]) {
    const leg = box(0.07, 1.3, 0.07, oak, at.x + s * 0.8, 1.55, at.z - 0.35);
    leg.rotation.x = 0.12;
  }
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.3), new THREE.MeshBasicMaterial({ map: mats.neonTexture(['COLOUR MERGE'], { w: 768, h: 136, size: 70 }), transparent: true, toneMapped: false }));
  label.position.set(at.x, 0.8, at.z + 0.56);
  root.add(label);
  // a lantern over it
  box(0.02, 1.1, 0.02, brass, at.x, 4.6, at.z + 0.5);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 0.34, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.3, metalness: 0.85, side: THREE.DoubleSide }));
  shade.position.set(at.x, 3.95, at.z + 0.5);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), glow(0xfff0c8));
  bulb.position.set(at.x, 3.84, at.z + 0.5);
  root.add(shade, bulb);
  // the palette along the top of the frame: every colour there is, lit once it has been made
  const chips = [];
  for (let l = 1; l < PAINTS.length; l++) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.062, 20), new THREE.MeshBasicMaterial({ color: PAINTS[l].b, transparent: true, toneMapped: false }));
    m.position.set((l - (PAINTS.length) / 2) * 0.172, E + 0.15, 0.01);
    board.add(m);
    chips[l] = m;
  }
  box(BOARD + 0.34, 0.22, 0.06, walnut, 0, E + 0.15, -0.05, board);

  // ---------- the game ----------
  const S = { size: '4×4', n: 4, moves: 0, score: 0, top: 1, started: false, time: 0, done: false };
  const tileGeo = new THREE.PlaneGeometry(1, 1);
  const slotMat = new THREE.MeshBasicMaterial({ color: 0x3a281b, toneMapped: false });
  let grid = [], tiles = [], slots = [], cell = BOARD / 4, drag = null, goldDone = false;
  const at3 = (r, c) => [(c - (S.n - 1) / 2) * cell, ((S.n - 1) / 2 - r) * cell];
  function addTile(r, c, level) {
    const mesh = new THREE.Mesh(tileGeo, new THREE.MeshBasicMaterial({ map: tileTexture(level), transparent: true, toneMapped: false }));
    const [x, y] = at3(r, c);
    mesh.position.set(x, y, 0.02);
    mesh.scale.setScalar(0.001);
    board.add(mesh);
    const t = { level, r, c, mesh, born: 0, pop: 0, dying: false };
    tiles.push(t);
    grid[r][c] = t;
    return t;
  }
  function spawn() {
    const free = [];
    for (let r = 0; r < S.n; r++) for (let c = 0; c < S.n; c++) if (!grid[r][c]) free.push([r, c]);
    if (!free.length) return;
    const [r, c] = free[Math.floor(Math.random() * free.length)];
    addTile(r, c, Math.random() < 0.9 ? 1 : 2);
  }
  function setup(size = S.size) {
    for (const t of tiles) { board.remove(t.mesh); t.mesh.material.dispose(); }
    for (const s of slots) board.remove(s);
    const n = SIZES[size];
    Object.assign(S, { size, n, moves: 0, score: 0, top: 1, started: false, time: 0, done: false });
    tiles = []; slots = []; drag = null; goldDone = false;
    cell = BOARD / n;
    grid = Array.from({ length: n }, () => Array(n).fill(null));
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const s = new THREE.Mesh(tileGeo, slotMat);
        const [x, y] = at3(r, c);
        s.position.set(x, y, 0.004);
        s.scale.setScalar(cell * 0.9);
        board.add(s);
        slots.push(s);
      }
    spawn(); spawn();
    for (const t of tiles) S.top = Math.max(S.top, t.level);
  }
  const stuck = () => {
    for (let r = 0; r < S.n; r++)
      for (let c = 0; c < S.n; c++) {
        const t = grid[r][c];
        if (!t) return false;
        if ((c + 1 < S.n && grid[r][c + 1]?.level === t.level) || (r + 1 < S.n && grid[r + 1][c]?.level === t.level)) return false;
      }
    return true;
  };
  // slide everything one way. Along each line, working from the far end: a tile runs until it
  // meets the wall or another tile, and mixes with that tile if it is the same colour and has
  // not already been mixed this move.
  function move(d) {
    if (S.done) return false;
    const [dr, dc] = DIRS[d], n = S.n;
    let moved = false, best = 0;
    for (let i = 0; i < n; i++) {
      const line = []; // cells from the far end backwards
      for (let k = 0; k < n; k++) line.push(dr ? [dr > 0 ? n - 1 - k : k, i] : [i, dc > 0 ? n - 1 - k : k]);
      let put = 0, last = null; // next free place in the line; the tile just placed
      for (const [r, c] of line) {
        const t = grid[r][c];
        if (!t) continue;
        grid[r][c] = null;
        if (last && last.level === t.level && !last.mixed) {
          t.dying = true; t.r = last.r; t.c = last.c; // slides under the one it joins
          last.level++; last.mixed = true; last.pop = 1;
          last.mesh.material.map = tileTexture(last.level);
          S.score += 2 ** last.level;
          best = Math.max(best, last.level);
          moved = true;
        } else {
          const [tr, tc] = line[put++];
          if (tr !== r || tc !== c) moved = true;
          t.r = tr; t.c = tc;
          grid[tr][tc] = t;
          last = t;
        }
      }
    }
    for (const t of tiles) t.mixed = false;
    if (!moved) return false;
    if (!S.started) { S.started = true; S.time = 0; }
    S.moves++;
    S.top = Math.max(S.top, best);
    spawn();
    if (best) tone(300 + best * 55, 0.28, 0.07, 'triangle'); else tone(220, 0.07, 0.03, 'triangle');
    if (best >= GOAL && !goldDone) { goldDone = true; [1046.5, 1318.5, 1568, 2093].forEach((f, i) => setTimeout(() => tone(f, 0.6, 0.06), i * 100)); }
    if (stuck()) { S.done = true; won(); }
    return true;
  }

  // ---------- input ----------
  // a swipe anywhere on the screen: it counts as soon as the finger has gone far enough
  function pointer(type, e) {
    if (type === 'down') drag = { x: e.clientX, y: e.clientY };
    else if (type === 'move' && drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return;
      drag = null;
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u');
    } else if (type === 'up') drag = null;
  }
  function key(e) {
    const d = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }[e.code];
    if (!d) return false;
    e.preventDefault();
    move(d);
    return true;
  }

  // ---------- each frame ----------
  function update(dt, t) {
    const k = Math.min(1, dt * 22), size = cell * 0.9;
    for (let i = tiles.length - 1; i >= 0; i--) {
      const tl = tiles[i], m = tl.mesh, [x, y] = at3(tl.r, tl.c);
      m.position.x += (x - m.position.x) * k;
      m.position.y += (y - m.position.y) * k;
      if (tl.dying) {
        m.position.z = 0.015;
        if (Math.abs(x - m.position.x) + Math.abs(y - m.position.y) < 0.03) { board.remove(m); m.material.dispose(); tiles.splice(i, 1); }
        continue;
      }
      tl.born = Math.min(1, tl.born + dt * 7);
      tl.pop = Math.max(0, tl.pop - dt * 5);
      m.position.z = 0.02 + tl.pop * 0.05;
      const wave = S.done ? 0.03 * Math.sin(t * 5 + tl.r + tl.c) : 0;
      m.scale.setScalar(size * (0.3 + 0.7 * tl.born) * (1 + 0.2 * Math.sin(tl.pop * Math.PI) + wave));
    }
    for (let l = 1; l < PAINTS.length; l++) {
      const on = l <= S.top;
      chips[l].material.opacity += ((on ? 1 : 0.18) - chips[l].material.opacity) * Math.min(1, dt * 6);
      chips[l].scale.setScalar(l === S.top ? 1.25 + 0.1 * Math.sin(t * 4) : 1);
    }
    frameMat.color.setHex(S.done && Math.sin(t * 8) > 0 ? AMBER : GOLD);
  }
  // square on to the board, close enough to fill the view without cutting it off
  function cameraPose(pos, look) {
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const d = Math.max(3.1, 2.2 / tanV, 1.4 / (tanV * camera.aspect));
    toWorld(at.x, CENTRE_Y + 0.02, at.z - 0.1 + d, pos);
    toWorld(at.x, CENTRE_Y + 0.02, at.z - 0.1, look);
  }

  setup();
  const paint = (l = S.top) => PAINTS[Math.min(l, PAINTS.length - 1)].name;
  const stars = () => (S.top >= GOAL ? 3 : S.top >= 8 ? 2 : 1);
  return {
    id: 'merge',
    name: 'Colour Merge',
    doneWord: 'BOARD FULL',
    prompt: 'Play Colour Merge',
    hint: '<b>Swipe</b> (or use the arrow keys) to slide every tile. Two of the <b>same colour</b> mix into the next one up the palette. Can you mix <b>Gold</b> before the board fills up?',
    S,
    bestKey: 'paletterider-merge-best',
    bestId: () => S.size,
    bestSub: () => `${S.size} board`,
    bestText: (b) => [String(b.s), `top: ${paint(b.m)}`],
    record: () => ({ s: S.score, t: Math.round(S.time * 10) / 10, m: S.top }),
    beats: (a, b) => a.s > b.s,
    options: () => [{ label: 'BOARD', value: S.size, choices: Object.keys(SIZES).map((s) => ({ v: s, label: s })), set: (s) => setup(s) }],
    hud: () => ({ moves: S.top, max: PAINTS.length - 1, label: `TOP · ${paint().toUpperCase()}`, clock: String(S.score) }),
    setup: () => setup(),
    pointer, key, update, cameraPose,
    leave() { drag = null; },
    // for tests
    move, grid: () => grid.map((row) => row.map((t) => (t ? t.level : 0))),
    fill: (levels) => { setup(); for (const t of tiles) board.remove(t.mesh); tiles = []; levels.forEach((row, r) => row.forEach((l, c) => { grid[r][c] = null; if (l) { addTile(r, c, l); S.top = Math.max(S.top, l); } })); },
    card: () => {
      const st = stars();
      return {
        title: 'Colour Merge',
        badge: '◎ BOARD FULL',
        chip: `${S.size} BOARD · TOP: ${paint().toUpperCase()}`,
        big: { label: 'SCORE', value: String(S.score) },
        tiles: [
          ['TOP COLOUR', paint(), `colour ${S.top} of ${PAINTS.length - 1}`, 'ui'],
          ['MOVES', String(S.moves), 'slides', 'mono'],
          ['RATING', '★'.repeat(st) + '☆'.repeat(3 - st), ['', 'MIXING', 'COLOURIST', 'GOLD'][st], 'stars'],
        ],
        focusY: 0.5,
        file: `colour-merge-${S.n}x${S.n}`,
        fileTag: `${S.score}-points`,
        share: () => `I scored ${S.score} in Colour Merge and mixed my way up to ${paint()} in PaletteRider.`,
      };
    },
  };
}
