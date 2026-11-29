// Shared browser helpers for both game modes.
import { dayIndexFor } from "./daily.js";

export const $ = (id) => document.getElementById(id);

// Storage is wrapped: private mode or blocked storage must not break the game.
export const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },
};

// `?day=N` plays puzzle #N as practice: it never touches stats or streaks.
export function resolvePuzzle() {
  const todayIndex = dayIndexFor();
  const requested = Number.parseInt(new URLSearchParams(location.search).get("day"), 10);
  const practice = Number.isInteger(requested) && requested >= 1 && requested - 1 !== todayIndex;
  const dayIndex = practice ? requested - 1 : todayIndex;
  return { todayIndex, dayIndex, practice, puzzle: dayIndex + 1 };
}

let toastTimer;
export function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
}

export function shake(el) {
  el.classList.remove("shake");
  void el.offsetWidth; // restart the animation
  el.classList.add("shake");
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Result copied to clipboard");
  } catch {
    // Clipboard API unavailable (plain http, older browsers): hidden textarea fallback.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    toast(ok ? "Result copied to clipboard" : "Couldn't copy, sorry");
  }
}

export function startCountdown(el, { todayIndex, practice }) {
  const tick = () => {
    const now = new Date();
    if (!practice && dayIndexFor(now) !== todayIndex) return location.reload();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const s = Math.floor((next - now) / 1000);
    const pad = (v) => String(v).padStart(2, "0");
    el.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  };
  tick();
  setInterval(tick, 1000);
}

export function renderStatsDialog(stats, { streak, highlight, footer }) {
  const winPct = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
  $("stat-grid").innerHTML = [
    [stats.played, "Played"],
    [winPct, "Win %"],
    [streak, "Current streak"],
    [stats.maxStreak, "Max streak"],
  ].map(([v, l]) => `<div><strong>${v}</strong><span>${l}</span></div>`).join("");

  const max = Math.max(1, ...stats.distribution);
  $("dist").innerHTML = stats.distribution.map((count, i) => `
    <div class="dist-row"><span>${i + 1}</span>
      <span class="dist-bar${i === highlight ? " hl" : ""}" style="width:${Math.max(8, (count / max) * 100)}%">${count}</span>
    </div>`).join("");

  const el = $("stats-footer");
  el.innerHTML = "";
  if (footer) el.append(footer);
}

export function practiceNote() {
  const p = document.createElement("p");
  p.className = "muted";
  p.innerHTML = `Practice games don't count toward stats. <a href="${location.pathname}">Play today's puzzle</a>`;
  return p;
}

export function shareButton(onClick) {
  const btn = document.createElement("button");
  btn.className = "primary";
  btn.type = "button";
  btn.textContent = "Share result";
  btn.addEventListener("click", onClick);
  return btn;
}

// Header buttons, backdrop-click-to-close, and showing "how to play" once.
export function wireChrome({ helpKey, onStats }) {
  $("help-btn").addEventListener("click", () => $("help-dialog").showModal());
  $("stats-btn").addEventListener("click", onStats);
  for (const d of document.querySelectorAll("dialog")) {
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  }
  if (!store.get(helpKey, false)) {
    store.set(helpKey, true);
    $("help-dialog").showModal();
  }
}
