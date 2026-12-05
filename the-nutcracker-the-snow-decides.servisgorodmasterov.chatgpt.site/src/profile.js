"use strict";
const SAVE_KEY = "nutcracker-winter-v2";
function readProfile() {
  const fresh = {
    lang: "ru",
    music: 0.53,
    sfx: 0.75,
    unlocked: 0,
    slots: {},
    finished: [],
    wallet: 0,
    found: {},
    owned: ["classic"],
    skin: "classic",
    route: false,
  };
  try {
    return Object.assign(
      fresh,
      JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"),
    );
  } catch {
    return fresh;
  }
}
const profile = readProfile();
function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(profile));
  } catch {}
}
function snapshot() {
  if (!area || !player || !["play", "pause", "lost"].includes(mode)) return;
  profile.slots[chapter] = {
    room,
    elapsed,
    chapterStart,
    kills,
    fragments,
    longRoute,
    area,
    player: { ...player, hp: Math.max(1, player.hp) },
    lessonUsed,
  };
  // Store a detached snapshot so replaying a different episode cannot mutate this one.
  profile.slots[chapter] = JSON.parse(JSON.stringify(profile.slots[chapter]));
  persist();
}
function openEpisode(ch) {
  chapter = ch;
  const saved = profile.slots[ch];
  if (!saved) {
    room = 0;
    kills = elapsed = chapterStart = 0;
    fragments = ch;
    longRoute = profile.route;
    enterRoom();
    return;
  }
  ({ room, elapsed, kills, fragments, longRoute, lessonUsed } = saved);
  chapterStart = saved.chapterStart ?? 0;
  if (room > 1) {
    room = 1;
    fragments = ch;
    enterRoom();
    return;
  }
  area = JSON.parse(JSON.stringify(saved.area));
  for (const l of area.lights)
    l.p = area.platforms.find((p) => p.base === l.p.base);
  player = { ...saved.player, inv: 2, cd: {}, vx: 0, vy: 0 };
  objects = [];
  fx = [];
  noteTime = 0;
  cam = Math.max(0, Math.min(area.len - 800, player.x - 300));
  resume();
}
window.addEventListener("pagehide", snapshot);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) snapshot();
});
