/* =========================================================
   Roleta de Promoções — Havanna Plaza Shopping Itu
   ---------------------------------------------------------
   Para ajustar prêmios / chances, edite apenas o objeto CONFIG.
   ========================================================= */
const CONFIG = {
  // weight = proporção de saída. 10:5:1 => Espresso 62,5% | Cappuccino 31,25% | Pibe 6,25%
  prizes: [
    {
      id: "espresso",
      name: "Café Espresso",
      label: "ESPRESSO",
      sub: "Café",
      weight: 10,
      colors: ["#e9b54c", "#f4d58f"], // alterna tons para fatias vizinhas
      text: "#4a3229",
      img: "assets/voucher-espresso.jpg",
    },
    {
      id: "cappuccino",
      name: "Cappuccino Havanna",
      label: "CAPPUCCINO",
      sub: "Havanna",
      weight: 5,
      colors: ["#c8473f", "#d9625a"],
      text: "#fbf8f2",
      img: "assets/voucher-cappuccino.jpg",
    },
    {
      id: "pibe",
      name: "Copo Pibe",
      label: "PIBE",
      sub: "Helado",
      weight: 1,
      colors: ["#9fd3cf"],
      text: "#4a3229",
      img: "assets/voucher-pibe.jpg",
    }
  ],
  // Quantas vezes o conjunto de proporções se repete na roleta.
  // 1 => 10 + 5 + 1 = 16 fatias.
  repeat: 1,
  // Urna: os prêmios saem "sem reposição" de um ciclo com weight × cycleRepeat bilhetes.
  // 1 => a cada 16 giros saem exatamente 10 Espresso, 5 Cappuccino e 1 Pibe.
  cycleRepeat: 1,
  spinMs: 5600,
  minTurns: 6,
  maxTurns: 8,
};

/* ---------- Utilidades ---------- */
const $ = (id) => document.getElementById(id);
const SVGNS = "http://www.w3.org/2000/svg";

function rand() {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 2 ** 32;
}

function polar(r, deg) {
  const t = (deg * Math.PI) / 180;
  return [r * Math.sin(t), -r * Math.cos(t)];
}

/* ---------- Monta as fatias distribuídas de forma proporcional ---------- */
function buildSlices() {
  const entries = [];
  const total = CONFIG.prizes.reduce((s, p) => s + p.weight * CONFIG.repeat, 0);
  CONFIG.prizes.forEach((p, pi) => {
    const n = p.weight * CONFIG.repeat;
    const step = total / n;
    // posições ideais espalhadas uniformemente; o deslocamento evita colisões
    for (let k = 0; k < n; k++) entries.push({ prize: p, pos: k * step + step * (pi * 0.37 % 1), pi });
  });
  entries.sort((a, b) => a.pos - b.pos || a.pi - b.pi);

  const shade = {};
  return entries.map((e, i) => {
    const s = (shade[e.prize.id] = (shade[e.prize.id] ?? -1) + 1);
    return { prize: e.prize, index: i, color: e.prize.colors[s % e.prize.colors.length] };
  });
}

const slices = buildSlices();
const RAREST = Math.min(...CONFIG.prizes.map((p) => p.weight));
const N = slices.length;
const SLICE = 360 / N;

/* ---------- Desenha a roleta em SVG ---------- */
function drawWheel() {
  const svg = $("wheel");
  const R = 200;
  const g = document.createElementNS(SVGNS, "g");
  g.id = "wheelRot";

  slices.forEach((s, i) => {
    const a0 = i * SLICE;
    const a1 = a0 + SLICE;
    const [x0, y0] = polar(R, a0);
    const [x1, y1] = polar(R, a1);
    const path = document.createElementNS(SVGNS, "path");
    path.setAttribute("d", `M0 0 L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z`);
    path.setAttribute("fill", s.color);
    path.setAttribute("stroke", "#fbf8f2");
    path.setAttribute("stroke-width", "2.5");
    g.appendChild(path);

    const c = a0 + SLICE / 2;
    const tg = document.createElementNS(SVGNS, "g");
    tg.setAttribute("transform", `rotate(${c - 90})`);

    const isLong = s.prize.label.length > 6;
    const main = document.createElementNS(SVGNS, "text");
    main.setAttribute("x", 186);
    main.setAttribute("y", 0);
    main.setAttribute("text-anchor", "end");
    main.setAttribute("dominant-baseline", "central");
    main.setAttribute("font-size", isLong ? 15 : 19);
    main.setAttribute("letter-spacing", isLong ? 0.3 : 1.2);
    main.setAttribute("fill", s.prize.text);
    main.textContent = s.prize.label;
    tg.appendChild(main);

    const sub = document.createElementNS(SVGNS, "text");
    sub.setAttribute("x", 186);
    sub.setAttribute("y", isLong ? 13 : 15);
    sub.setAttribute("text-anchor", "end");
    sub.setAttribute("dominant-baseline", "central");
    sub.setAttribute("font-size", 8.5);
    sub.setAttribute("font-weight", 500);
    sub.setAttribute("letter-spacing", 1.5);
    sub.setAttribute("fill", s.prize.text);
    sub.setAttribute("opacity", ".8");
    sub.textContent = s.prize.sub.toUpperCase();
    tg.appendChild(sub);

    if (s.prize.weight === RAREST) {
      // estrelinha para destacar o prêmio raro
      const star = document.createElementNS(SVGNS, "path");
      star.setAttribute("d", starPath(70, 0, 7, 3));
      star.setAttribute("fill", s.prize.id === "cappuccino" ? "#f4d58f" : "#c8473f");
      tg.appendChild(star);
    }
    g.appendChild(tg);
  });

  // aro interno dourado
  const ring = document.createElementNS(SVGNS, "circle");
  ring.setAttribute("r", 197);
  ring.setAttribute("fill", "none");
  ring.setAttribute("stroke", "#b8976c");
  ring.setAttribute("stroke-width", "4");
  g.appendChild(ring);

  // "lâmpadas" nas divisões
  for (let i = 0; i < N; i++) {
    const [x, y] = polar(190, i * SLICE);
    const dot = document.createElementNS(SVGNS, "circle");
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
    dot.setAttribute("r", 3.6);
    dot.setAttribute("fill", "#fbf8f2");
    dot.setAttribute("stroke", "#b8976c");
    dot.setAttribute("stroke-width", "1.2");
    g.appendChild(dot);
  }

  svg.appendChild(g);
  return g;
}

function starPath(cx, cy, R, r) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r : R;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    d += (i ? "L" : "M") + (cx + rad * Math.cos(a)).toFixed(2) + " " + (cy + rad * Math.sin(a)).toFixed(2);
  }
  return d + "Z";
}

const wheelG = drawWheel();

/* ---------- Áudio (gerado, sem arquivos) ---------- */
let audio;
function ac() {
  if (!audio) {
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; }
  }
  if (audio && audio.state === "suspended") audio.resume();
  return audio;
}
function beep(freq, dur, type = "square", vol = 0.05, when = 0) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
const tickSound = () => beep(1400, 0.03, "square", 0.03);
function winSound() {
  [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.22, "triangle", 0.12, i * 0.12));
}

/* ---------- Giro ---------- */
let rotation = 0;
let spinning = false;
const pointer = $("pointer");

/* ---------- Urna de prêmios (salva no aparelho) ----------
   Em vez de sortear cada giro de forma independente, monta-se um ciclo
   embaralhado com a quantidade exata de cada prêmio. Cada giro retira um
   bilhete. Quando o ciclo acaba, um novo é embaralhado. Assim a proporção é
   cumprida à risca e o prêmio raro sempre sai dentro de cada ciclo.
   O estado fica no localStorage: recarregar a página ou fechar o navegador
   não reinicia o ciclo. */
const URN_KEY = "havanna-roleta-urna";
const PENDING_KEY = "havanna-roleta-pendente";
const URN_SIG = CONFIG.prizes.map((p) => p.id + ":" + p.weight).join(",") + "x" + CONFIG.cycleRepeat;
let memUrn = null; // reserva, caso o localStorage esteja indisponível

function store(key, val) {
  try {
    if (val === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch { return false; }
}
function load(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

function newCycle() {
  const items = [];
  CONFIG.prizes.forEach((p) => {
    for (let i = 0; i < p.weight * CONFIG.cycleRepeat; i++) items.push(p.id);
  });
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return { sig: URN_SIG, items, cycle: 1, size: items.length };
}

function getUrn() {
  const u = load(URN_KEY) || memUrn;
  if (u && u.sig === URN_SIG && Array.isArray(u.items)) return u;
  return newCycle();
}

function pickPrize() {
  let urn = getUrn();
  if (!urn.items.length) {
    const next = newCycle();
    next.cycle = (urn.cycle || 0) + 1;
    urn = next;
  }
  const id = urn.items.pop();
  memUrn = urn;
  store(URN_KEY, urn); // grava antes de girar: recarregar não "re-sorteia"
  return CONFIG.prizes.find((p) => p.id === id) || CONFIG.prizes[0];
}

function setRotation(deg) {
  wheelG.setAttribute("transform", `rotate(${deg})`);
}

const ease = (t) => 1 - Math.pow(1 - t, 4);

function spin() {
  if (spinning) return;
  spinning = true;
  ac();
  $("spinBtn").disabled = true;

  const prize = pickPrize();
  record(prize.id);
  store(PENDING_KEY, { id: prize.id, ts: Date.now() });
  const options = slices.filter((s) => s.prize.id === prize.id);
  const target = options[Math.floor(rand() * options.length)];
  const jitter = (rand() - 0.5) * SLICE * 0.7; // não para exatamente no centro
  const sliceAngle = target.index * SLICE + SLICE / 2 + jitter;

  const turns = CONFIG.minTurns + Math.floor(rand() * (CONFIG.maxTurns - CONFIG.minTurns + 1));
  const start = rotation;
  const base = (((-sliceAngle - start) % 360) + 360) % 360;
  const end = start + turns * 360 + base;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dur = reduce ? 1200 : CONFIG.spinMs;
  const t0 = performance.now();
  let lastIdx = null;

  function frame(now) {
    const t = Math.min(1, (now - t0) / dur);
    const deg = start + (end - start) * ease(t);
    setRotation(deg);

    const under = Math.floor(((((-deg) % 360) + 360) % 360) / SLICE);
    if (lastIdx !== null && under !== lastIdx) {
      tickSound();
      pointer.classList.remove("tick");
      void pointer.offsetWidth;
      pointer.classList.add("tick");
    }
    lastIdx = under;

    if (t < 1) requestAnimationFrame(frame);
    else {
      rotation = end % 360;
      setRotation(rotation);
      spinning = false;
      setTimeout(() => showResult(prize), 350);
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- Resultado ---------- */
function showResult(prize) {
  store(PENDING_KEY, null);
  $("resPrize").textContent = prize.name;
  const img = $("resImg");
  img.src = prize.img;
  img.alt = `Voucher: você ganhou um ${prize.name}`;
  const card = $("modalCard");
  card.className = "modal-card " + prize.id;
  $("modal").hidden = false;
  winSound();
  if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
  confetti();
  $("againBtn").focus({ preventScroll: true });
}

function closeResult() {
  $("modal").hidden = true;
  $("spinBtn").disabled = false;
}

/* ---------- Confete ---------- */
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("confetti");
  const ctx = cv.getContext("2d");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
  ctx.scale(dpr, dpr);
  const colors = ["#e9b54c", "#9fd3cf", "#c8473f", "#b8976c", "#fbf8f2"];
  const parts = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2 + (rand() - 0.5) * 80,
    y: innerHeight * 0.35,
    vx: (rand() - 0.5) * 14,
    vy: -rand() * 14 - 4,
    s: 5 + rand() * 6,
    r: rand() * Math.PI,
    vr: (rand() - 0.5) * 0.3,
    c: colors[Math.floor(rand() * colors.length)],
  }));
  const t0 = performance.now();
  (function loop(now) {
    const el = now - t0;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts.forEach((p) => {
      p.vy += 0.35;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - el / 3000);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    });
    if (el < 3000) requestAnimationFrame(loop);
    else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}

/* ---------- Contagem (painel da equipe) ---------- */
const STATS_KEY = "havanna-roleta-stats-v2"; // { "AAAA-MM-DD": { espresso: n, ... } }
const today = () => new Date().toLocaleDateString("sv-SE"); // AAAA-MM-DD no fuso local
function loadStats() { return load(STATS_KEY) || {}; }
function record(id) {
  const s = loadStats();
  const d = (s[today()] = s[today()] || {});
  d[id] = (d[id] || 0) + 1;
  store(STATS_KEY, s);
}
function renderStats() {
  const s = loadStats();
  const day = s[today()] || {};
  const all = {};
  Object.values(s).forEach((d) => Object.entries(d).forEach(([k, n]) => (all[k] = (all[k] || 0) + n)));
  const sum = (o) => CONFIG.prizes.reduce((a, p) => a + (o[p.id] || 0), 0);
  const urn = getUrn();
  const left = {};
  urn.items.forEach((id) => (left[id] = (left[id] || 0) + 1));

  let html = "<tr><th>Prêmio</th><th>Hoje</th><th>Total</th><th>Faltam</th></tr>";
  CONFIG.prizes.forEach((p) => {
    html += `<tr><td>${p.name}</td><td>${day[p.id] || 0}</td><td>${all[p.id] || 0}</td><td>${left[p.id] || 0}</td></tr>`;
  });
  html += `<tr class="total"><td>Total</td><td>${sum(day)}</td><td>${sum(all)}</td><td>${urn.items.length}</td></tr>`;
  $("statsTable").innerHTML = html;
  $("cycleInfo").textContent =
    `Ciclo nº ${urn.cycle || 1}: ${urn.size - urn.items.length} de ${urn.size} giros feitos. ` +
    `A cada ${urn.size} giros saem exatamente ` +
    CONFIG.prizes.map((p) => `${p.weight * CONFIG.cycleRepeat} ${p.name}`).join(", ") + ".";
}

let taps = 0;
let tapTimer;
$("brand").addEventListener("click", () => {
  taps++;
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => (taps = 0), 1500);
  if (taps >= 5) {
    taps = 0;
    renderStats();
    $("staff").hidden = false;
  }
});
$("closeStaff").addEventListener("click", () => ($("staff").hidden = true));
$("resetStats").addEventListener("click", () => {
  if (confirm("Zerar a contagem de prêmios deste aparelho?")) {
    store(STATS_KEY, null);
    renderStats();
  }
});
$("resetCycle").addEventListener("click", () => {
  if (confirm("Descartar o ciclo atual e embaralhar um novo?")) {
    const u = getUrn();
    const next = newCycle();
    next.cycle = (u.cycle || 0) + 1;
    memUrn = next;
    store(URN_KEY, next);
    renderStats();
  }
});

/* ---------- Eventos ---------- */
$("spinBtn").addEventListener("click", spin);
$("hub").addEventListener("click", spin);
$("wheel").addEventListener("click", spin);
$("againBtn").addEventListener("click", closeResult);

// Se a página foi recarregada no meio de um giro, mostra o prêmio já sorteado
// (evita "girar de novo" atualizando a página).
const pending = load(PENDING_KEY);
if (pending && Date.now() - pending.ts < 15 * 60 * 1000) {
  const p = CONFIG.prizes.find((x) => x.id === pending.id);
  if (p) {
    const target = slices.find((s) => s.prize.id === p.id);
    rotation = -(target.index * SLICE + SLICE / 2);
    setRotation(rotation);
    $("spinBtn").disabled = true;
    setTimeout(() => showResult(p), 300);
  }
} else store(PENDING_KEY, null);

// pré-carrega as imagens dos vouchers
CONFIG.prizes.forEach((p) => { const i = new Image(); i.src = p.img; });

// funciona offline depois do primeiro acesso
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
