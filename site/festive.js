// festive.js: the holiday look. Snow over the hero, lights under the menu, a season's greetings
// stamp, and a snow button in the menu that each visitor can switch, remembered.
//
// The switch for the whole site: set on to false to turn it off. It also ends by itself after
// the until day. ?festive=on or ?festive=off in the address overrides both, for a preview.
export const FESTIVE = { on: true, until: "2026-12-31" };

/**
 * Whether the holiday look shows.
 *
 * :param now: The date to check.
 * :param config: { on, until } with until as YYYY-MM-DD, the last day it shows.
 * :param search: The page's query string, for ?festive=on or off.
 * :return: true when it shows.
 */
export function festiveActive(now = new Date(), config = FESTIVE, search = "") {
  const asked = new URLSearchParams(search).get("festive");
  if (asked === "on") return true;
  if (asked === "off") return false;
  if (!config.on) return false;
  const [y, m, d] = String(config.until).split("-").map(Number);
  return now < new Date(y, m - 1, d + 1);
}

const SNOW_KEY = "agent-customs-snow";
const NS = "http://www.w3.org/2000/svg";

function svg(tag, attrs = {}, children = []) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const c of children) el.append(c);
  return el;
}

function snowflakeIcon(size) {
  const spokes = [];
  for (let i = 0; i < 6; i++) {
    spokes.push(svg("g", { transform: `rotate(${i * 60} 12 12)` }, [
      svg("path", { d: "M12 12V2.5M12 6l-2.6-2.4M12 6l2.6-2.4" }),
    ]));
  }
  return svg("svg", { viewBox: "0 0 24 24", width: size, height: size, "aria-hidden": "true", class: "festive-flake" }, spokes);
}

// ---- Snow ----------------------------------------------------------------------------
function mountSnow(host) {
  const canvas = document.createElement("canvas");
  canvas.className = "festive-snow";
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let flakes = [];
  let width = 0;
  let height = 0;
  let running = false;
  let visible = true;
  let burstUntil = 0;
  let last = 0;

  const make = (anywhere) => ({
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -10,
    r: 1 + Math.random() * Math.random() * 3.2,
    speed: 16 + Math.random() * 28,
    sway: 8 + Math.random() * 18,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.35 + Math.random() * 0.5,
  });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = host.clientWidth;
    height = host.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(170, Math.round((width * height) / 9000));
    flakes = Array.from({ length: count }, () => make(true));
    if (!running) draw(0);
  };

  const color = () => getComputedStyle(document.documentElement).getPropertyValue("--c2").trim() || "#ece4d3";
  let ink = color();
  document.addEventListener("palettechange", () => { ink = color(); });

  function draw(dt) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = ink;
    const t = performance.now() / 1000;
    const fast = performance.now() < burstUntil ? 2.6 : 1;
    for (const f of flakes) {
      f.y += f.speed * fast * dt;
      const x = f.x + Math.sin(t * 0.6 + f.phase) * f.sway;
      if (f.y > height + 10) Object.assign(f, make(false));
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    draw(dt);
    requestAnimationFrame(frame);
  }

  const update = () => {
    const on = canvas.dataset.on !== "false" && visible && !document.hidden && !reduced.matches;
    if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    if (!on) running = false;
  };

  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(host);
  document.addEventListener("visibilitychange", update);
  reduced.addEventListener?.("change", update);
  resize();

  return {
    set(on) { canvas.dataset.on = String(on); if (!on) ctx.clearRect(0, 0, width, height); else if (!running) draw(0); update(); },
    burst() {
      burstUntil = performance.now() + 4000;
      const extra = Math.min(120, flakes.length);
      for (let i = 0; i < extra; i++) flakes.push({ ...make(false), y: -Math.random() * height * 0.5 });
      setTimeout(() => { flakes.splice(-extra); }, 6000);
    },
  };
}

// ---- Lights under the menu -----------------------------------------------------------
function mountLights(nav) {
  const holder = document.createElement("div");
  holder.className = "festive-lights";
  holder.setAttribute("aria-hidden", "true");
  nav.append(holder);
  const colors = ["var(--c3)", "#f2665a", "var(--c2)", "#e9c46a"];
  const draw = () => {
    const w = holder.clientWidth;
    if (!w) return;
    const sag = 9;
    const span = 92;
    const spans = Math.max(2, Math.round(w / span));
    const step = w / spans;
    let d = "M0 2";
    for (let i = 0; i < spans; i++) d += ` Q${step * i + step / 2} ${2 + sag * 2} ${step * (i + 1)} 2`;
    const bulbs = [];
    let n = 0;
    for (let i = 0; i < spans; i++) {
      for (const at of [0.3, 0.7]) {
        const x = step * (i + at);
        const u = at;
        const y = 2 + 2 * sag * 2 * u * (1 - u);
        bulbs.push(svg("g", { class: "festive-bulb", style: `--bulb:${colors[n % colors.length]};--i:${n}`, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(u - 0.5) * 50})` }, [
          svg("rect", { x: -1.6, y: -1, width: 3.2, height: 2.6, rx: 0.6, class: "festive-cap" }),
          svg("ellipse", { cx: 0, cy: 5.4, rx: 2.8, ry: 4, class: "festive-glass" }),
        ]));
        n++;
      }
    }
    holder.replaceChildren(svg("svg", { width: w, height: 30, viewBox: `0 0 ${w} 30` }, [svg("path", { d, class: "festive-wire" }), ...bulbs]));
  };
  new ResizeObserver(draw).observe(holder);
  draw();
}

// ---- The stamp -----------------------------------------------------------------------
function makeStamp(onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "festive-stamp";
  button.title = "Season's greetings from Agent Customs. Click for more snow.";
  button.setAttribute("aria-label", "Season's greetings from Agent Customs. Click for more snow.");
  const ring = "SEASON'S GREETINGS \u2022 AGENT CUSTOMS \u2022 ";
  const flake = snowflakeIcon(34);
  flake.setAttribute("x", "63");
  flake.setAttribute("y", "40");
  const art = svg("svg", { viewBox: "0 0 160 160", "aria-hidden": "true" }, [
    svg("defs", {}, [
      svg("path", { id: "festive-ring", d: "M80 80 m-58 0 a58 58 0 1 1 116 0 a58 58 0 1 1 -116 0" }),
      svg("filter", { id: "festive-ink" }, [
        svg("feTurbulence", { type: "fractalNoise", baseFrequency: "0.9", numOctaves: "2", seed: "7" }),
        svg("feDisplacementMap", { in: "SourceGraphic", scale: "2.2" }),
      ]),
    ]),
    svg("g", { filter: "url(#festive-ink)" }, [
      svg("circle", { cx: 80, cy: 80, r: 74, class: "festive-line" }),
      svg("circle", { cx: 80, cy: 80, r: 46, class: "festive-line thin" }),
      svg("text", { class: "festive-ring-text" }, [svg("textPath", { href: "#festive-ring", textLength: "360" }, [ring])]),
      flake,
      svg("rect", { x: 34, y: 82, width: 92, height: 22, rx: 3, class: "festive-band" }),
      svg("text", { x: 80, y: 98, class: "festive-band-text", "text-anchor": "middle" }, ["NICE LIST"]),
      svg("text", { x: 80, y: 118, class: "festive-year", "text-anchor": "middle" }, ["2026"]),
    ]),
  ]);
  button.append(art);
  button.addEventListener("click", () => {
    button.classList.remove("stamped");
    void button.offsetWidth;
    button.classList.add("stamped");
    onClick();
  });
  return button;
}

// ---- The snow button -----------------------------------------------------------------
function makeSnowButton(initial, onChange) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "ghost small nav-snow";
  button.title = "Snow on or off";
  button.setAttribute("aria-pressed", String(initial));
  const label = document.createElement("span");
  label.className = "visually-hidden";
  label.textContent = "Snow";
  button.append(snowflakeIcon(16), label);
  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(on));
    try { localStorage.setItem(SNOW_KEY, on ? "on" : "off"); } catch { /* storage blocked */ }
    onChange(on);
  });
  return button;
}

function mount() {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("festive.css", import.meta.url).href;
  document.head.append(link);
  document.documentElement.classList.add("festive");

  let snowOn = true;
  try { snowOn = localStorage.getItem(SNOW_KEY) !== "off"; } catch { /* storage blocked */ }

  const ground = document.querySelector(".hero-ground");
  const snow = ground ? mountSnow(ground) : null;
  snow?.set(snowOn);

  const nav = document.querySelector(".nav");
  if (nav) {
    mountLights(nav);
    const button = makeSnowButton(snowOn, (on) => snow?.set(on));
    nav.insertBefore(button, nav.querySelector(".nav-tour") || nav.querySelector(".nav-cta"));
  }

  const demo = document.getElementById("hero-demo");
  demo?.append(makeStamp(() => {
    snow?.set(true);
    nav?.querySelector(".nav-snow")?.setAttribute("aria-pressed", "true");
    try { localStorage.setItem(SNOW_KEY, "on"); } catch { /* storage blocked */ }
    snow?.burst();
  }));
}

if (typeof document !== "undefined" && festiveActive(new Date(), FESTIVE, location.search)) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
}
