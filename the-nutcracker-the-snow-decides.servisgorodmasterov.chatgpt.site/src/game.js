"use strict";
const el = (id) => document.getElementById(id),
  canvas = el("scene"),
  c = canvas.getContext("2d", { alpha: false });
const held = new Set(),
  tapped = new Set();
const bindings = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "jump",
  ArrowUp: "jump",
  KeyW: "jump",
  KeyJ: "hit",
  KeyH: "ball",
  KeyI: "wall",
  KeyK: "storm",
  KeyL: "trap",
};
let mode = "title",
  chapter = 0,
  room = 0,
  area,
  player,
  cam = 0,
  clock = 0,
  kills = 0,
  elapsed = 0,
  chapterStart = 0,
  objects = [],
  fx = [],
  note = "",
  noteTime = 0,
  beat = 0,
  lessonUsed = false;
const soundtrack = new Audio('music/melody.m4a');
soundtrack.loop = true;
soundtrack.preload = 'auto';
let audio, musicGain;
function syncVolumes(){
  soundtrack.volume=profile.music;
}
function tone(freq, duration = 0.14, type = "sine", volume = 0.045) {
  if (!profile.sfx || !audio) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    now = audio.currentTime;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(Math.max(.0001,volume*profile.sfx), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  osc.stop(now + duration);
}
function unlock() {
  if(window.AudioContext && !audio){
    audio=new AudioContext();

  }
  syncVolumes();
  if(audio?.state==='suspended')audio.resume();
  if(soundtrack.paused)soundtrack.play().catch(()=>{});
}
document.addEventListener('pointerdown',unlock,{once:true});
document.addEventListener('keydown',unlock,{once:true});
let longRoute = false,
  fragments = 0;
const juryRooms = [
  [0, 3],
  [0, 2, 4],
  [0, 1, 3, 4],
];
function newRun() {
  fragments = chapter = room = kills = elapsed = chapterStart = 0;
  profile.slots={}; profile.unlocked=0;profile.finished=[]; longRoute=profile.route;
  enterRoom();
}
function enterRoom() {
  area = createRoom(chapter, room);
  objects = [];
  fx = [];
  cam = 0;
  lessonUsed = false;
  respawn();
  snapshot();
  message("Зажги все звёздные фонари и иди к воротам →", 5);
}
function respawn() {
  player = {
    x: area.checkpoint,
    y: FLOOR,
    vx: 0,
    vy: 0,
    on: true,
    face: 1,
    hp: 7,
    inv: 2,
    shield: 0,
    slash: 0,
    cd: {},
  };
  objects = [];
  cam = Math.max(0, Math.min(area.len - 800, player.x - 310));
  resume();
}
function resume() {
  mode = "play";
  el("game").dataset.page="play";
  held.clear();
  tapped.clear();
  el("screen").hidden = true;
  el("hud").hidden = false;
  el("touch").hidden = false;
  hud();
}
function pause() {
  if (mode === "pause") return resume();
  if(mode==="play"){snapshot();pauseMenu()}
}
el("pause").onclick=pause;
function message(s, time = 3) {
  note = s;
  noteTime = time;
}
function hurt() {
  if (player.inv > 0 || training()) return;
  player.hp--;
  player.inv = 1.55;
  tone(105, 0.22, "triangle");
  burst(player.x, player.y - 22, "#ffcba7");
  if(!player.hp){defeat();snapshot()}
}
function training() {
  return area.lesson && area.lessonStep < LESSONS.length;
}
function burst(x, y, color) {
  for (let j = 0; j < 9; j++)
    fx.push({
      x,
      y,
      vx: Math.cos(j * 0.78) * 55,
      vy: -40 + Math.sin(j * 0.78) * 45,
      t: 0.4,
      color,
    });
}
function snowBurst(x,y){
  for(let j=0;j<12;j++){
    const a=j*2.4,v=34+(j%4)*17;
    fx.push({snow:true,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-24,r:2+j%4,t:.28+j%4*.06});
  }
}
function passed(action) {
  if (!training() || LESSONS[area.lessonStep][0] !== action) return;
  area.lessonStep++;
  lessonUsed = false;
  tone(780);
  objects = objects.filter((o) => !o.practice);
}
function armored(e) {
  return e.kind === "golem" || (e.kind === "king" && e.phase === 3);
}
function combo(e, key) {
  if (!armored(e) || e.open > 0) return;
  if (["ball", "storm", "trap"][e.combo] !== key) return;
  e.combo++;
  tone(440 + 140 * e.combo, 0.22);
  if (e.combo === 3) {
    e.open = 4.5;
    e.stun = 3.5;
    e.combo = 0;
    burst(e.x, e.y - 38, "#f7e9ad");
    message("Корона погасла! Атакуй.", 3);
  }
}
function hit(e, power) {
  if (e.hp <= 0 || e.kind === "practice") return;
  if (armored(e) && e.open <= 0) return;
  if (e.kind === "king" && e.phase < 3 && e.wind <= 0 && e.open <= 0) return;
  if (e.kind === "king" && e.flash > 0) return;
  e.hp -= power;
  e.flash = e.kind === "king" ? 0.65 : 0.15;
  burst(e.x, e.y - 22, "#ffe188");
  tone(375, 0.09);
  if (e.hp <= 0) {
    kills++;
    area.practiceWins++;
    if (e === area.guard) {
      area.guard = null;
      area.cleared = true;
      finishRoom();
    }
  }
}
function action(key, delay) {
  if (player.cd[key] > 0 || (!held.has(key) && !tapped.has(key))) return false;
  player.cd[key] = delay;
  return true;
}
function cast() {
  const p = player;
  if (action("ball", 0.5)) {
    objects.push({
      kind: "ball",
      x: p.x + 15 * p.face,
      y: p.y - 22,
      vx: p.face * 295,
      vy: -28,
      t: 1.6,
    });
    tone(710, 0.11, "triangle");
  }
  if (action("hit", 0.42)) {
    p.slash = 0.24;
    tone(195, 0.1, "triangle");
    for (const e of targets())
      if (Math.abs(e.x - p.x - 18 * p.face) < 46 && Math.abs(e.y - p.y) < 55)
        hit(e, 2);
    if (training() && area.lessonStep === 2 && Math.abs(p.x - trainingX()) < 64)
      passed("hit");
  }
  if (action("wall", 4)) {
    const x=Math.min(area.len-35,Math.max(35,p.x+54*p.face));
    const surface=area.platforms.filter(pl=>pl.type==="stone"&&x>pl.x+12&&x<pl.x+pl.w-12&&pl.y>=p.y-2);
    const y=Math.min(FLOOR,...surface.map(pl=>pl.y));
    if(!area.walls.some(w=>Math.abs(w.x-x)<44&&Math.abs(w.y-y)<24)){
      area.walls.push({x,y}); snowBurst(x,y-12);
    }
    tone(235, 0.3, "triangle");
  }
  if (action("storm", 6)) {
    p.shield = 2.7;
    tone(570, 0.35, "triangle");
    for (const e of targets())
      if (Math.abs(e.x - p.x) < 110) {
        combo(e, "storm");
        if (!armored(e) && e.kind !== "king") e.stun = 2;
        hit(e, 1);
      }
  }
  if (action("trap", 4)) {
    objects.push({ kind: "trap", x: p.x + 24 * p.face, y: FLOOR, t: 9 });
    tone(880, 0.15);
  }
}
function targets() {
  return area.guard ? [...area.foes, area.guard] : area.foes;
}
function trainingX() {
  return [130, 230, 365, 540, 685, 845, 975][area.lessonStep] || 0;
}
function tutorial(dt) {
  if (!training()) return;
  const step = area.lessonStep,
    x = trainingX();
  player.x = Math.min(player.x, x + (step === 6 ? 20 : 8));
  if (step === 0 && player.x >= x) passed("right");
  if (step === 1 && player.x > x - 55 && player.y < FLOOR - 12) passed("jump");
  if ((step === 4 || step === 5) && player.x > x - 110) {
    area.practiceCd = (area.practiceCd || 0) - dt;
    if (area.practiceCd <= 0) {
      if(step===4)projectile(x+110,FLOOR-24,-110,true);
      else objects.push({kind:'bolt',x:player.x,y:player.y-100,vx:0,vy:115,t:2,practice:true});
      area.practiceCd = 1.7;
    }
  }
  if (step === 6 && player.x > x - 100 && !lessonUsed) {
    area.foes.push({
      x: x + 95,
      y: FLOOR,
      home: x + 95,
      kind: "practice",
      hp: 99,
      cd: 2,
      wind: 0,
      stun: 0,
      flash: 0,
      dir: -1,
    });
    lessonUsed = true;
  }
}
function projectile(x, y, vx, practice = false) {
  objects.push({ kind: "bolt", x, y, vx, vy: 0, t: 4, practice });
}
function guardAI(e, dt) {
  e.phase = e.hp > e.max * 0.66 ? 1 : e.hp > e.max * 0.32 ? 2 : 3;
  e.open = Math.max(0, e.open - dt);
  const dx = player.x - e.x;
  e.dir = Math.sign(dx) || 1;
  if (Math.abs(dx) > (armored(e) ? 38 : 110)) e.x += e.dir * 39 * dt;
  if (e.wind > 0) {
    e.wind -= dt;
    if (e.wind <= 0) {
      e.turn++;
      const speed = e.kind === "king" ? 190 + 15 * e.phase : 145;
      if (e.kind === "king") {
        const head = e.turn % 7;
        projectile(
          e.x + e.dir * 22,
          e.y - [23, 34, 19, 46, 28, 36, 16][head],
          e.dir * (speed + head * 6),
        );
        if (
          e.turn % 7 === 0 &&
          area.foes.filter(
            (f) => f.kind === "runner" && Math.abs(f.x - e.x) < 600,
          ).length < 2
        ) {
          area.foes.push({
            kind: "runner",
            home: e.x,
            x: e.x,
            y: FLOOR,
            hp: 2,
            stun: 0,
            wind: 0,
            flash: 0,
            dir: e.dir,
            cd: 1,
          });
        }
        if (e.phase === 2) {
          objects.push({
            kind: "drift",
            x: Math.max(20, player.x + e.dir * 55),
            y: FLOOR,
            t: 5,
          });
        }
      } else projectile(e.x, e.y - 22, e.dir * speed);
      if (e.phase > 1 && e.turn % 2 === 0)
        projectile(e.x - e.dir * 35, e.y - 45, e.dir * speed);
      e.cd = 1.8 - 0.22 * e.phase;
      tone(160, 0.16, "triangle");
    }
  } else if ((e.cd -= dt) <= 0) e.wind = 0.9;
}
function enemies(dt) {
  for (const e of targets()) {
    if (e.hp <= 0 || Math.abs(e.x - player.x) > 560) continue;
    e.flash = Math.max(0, e.flash - dt);
    if (e.stun > 0) {
      e.stun -= dt;
      continue;
    }
    if (e === area.guard) {
      guardAI(e, dt);
      continue;
    }
    const dx = player.x - e.x;
    e.dir = Math.sign(dx) || 1;
    e.cd -= dt;
    if (e.wind > 0) {
      e.wind -= dt;
      if (e.wind <= 0) {
        if (e.kind === "archer") projectile(e.x, e.y - 22, e.dir * 170);
        else if (Math.abs(dx) < 38 && Math.abs(player.y - e.y) < 36) hurt();
        e.cd = e.kind === "archer" ? 2.8 : 1.4;
      }
      continue;
    }
    if (e.kind === "archer") {
      if (e.cd <= 0 && Math.abs(dx) < 310) e.wind = 0.75;
    } else if (Math.abs(dx) > 15)
      e.x += e.dir * (e.kind === "practice" ? 30 : 38 + chapter * 12) * dt;
    else if (e.cd <= 0) e.wind = 0.65;
  }
  area.foes = area.foes.filter((e) => e.hp > 0);
}
function objectStep(dt) {
  for (const o of objects) {
    o.t -= dt;
    if (o.t <= 0) continue;
    if (o.kind === "trap") {
      for (const e of targets())
        if (Math.abs(e.x - o.x) < (e === area.guard ? 66 : 36)) {
          combo(e, "trap");
          if (!armored(e) && e.kind !== "king") {
            e.stun = 2.8;
            e.open = 3;
          }
          o.t = 0;
          burst(e.x, e.y - 10, "#95ffff");
          if (e.kind === "practice") {
            e.hp = 0;
            passed("trap");
          }
          break;
        }
      continue;
    }
    if (o.kind === "drift") continue;
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    if (o.kind === "ball") {
      o.vy += 51 * dt;
      if (
        training() &&
        area.lessonStep === 3 &&
        Math.abs(o.x - trainingX()) < 22 &&
        Math.abs(o.y - FLOOR + 21) < 32
      ) {
        o.t = 0;
        snowBurst(o.x,o.y);
        passed("ball");
        continue;
      }
      for (const e of targets())
        if (
          Math.abs(e.x - o.x) < (e === area.guard ? 30 : 18) &&
          Math.abs(e.y - 23 - o.y) < 33
        ) {
          snowBurst(o.x,o.y);
          combo(e, "ball");
          hit(e, 1);
          o.t = 0;
          break;
        }
    } else {
      const wall = area.walls.find(w=>Math.abs(w.x-o.x)<27&&o.y<=w.y&&o.y>w.y-57);
      const shield =
        player.shield > 0 &&
        Math.hypot(player.x - o.x, player.y - 24 - o.y) < 57;
      if (wall || shield) {
        o.t = 0;
        snowBurst(o.x,o.y);
        if (area.guard && !armored(area.guard)) area.guard.open = 1.8;
        burst(o.x, o.y, "#c0faff");
        tone(950, 0.08);
        if (o.practice) passed(shield && area.lessonStep===5 ? "storm" : "wall");
      } else if (
        Math.abs(o.x - player.x) < 13 &&
        Math.abs(o.y - player.y + 22) < 23
      ) {
        if (!o.practice) hurt();
        o.t = 0;
      }
    }
  }
  objects = objects.filter((o) => o.t > 0);
}
function finishRoom() {
  if (room < CHAPTERS[chapter].length - 2) {
    room++;
    enterRoom();
    return;
  }
  profile.lastTimes ??= {};
  profile.lastTimes[chapter] = Math.max(0, elapsed - chapterStart);
  chapterStart = elapsed;
  delete profile.slots[chapter];
  if(!profile.finished.includes(chapter))profile.finished.push(chapter);persist();
  if (chapter < 2) {
    profile.unlocked=Math.max(profile.unlocked,chapter+1);
    fragments++;
    chapter++;
    room = 0;
    enterRoom();
    message(tr("Осколок Звезды получен")+" • "+tr(CHAPTERS[chapter][0]),6);
    return;
  }
  panel(
    "win",
    "ЗВЕЗДА РОЖДЕСТВА",
    "Снова светло",
    tr('Мышиный король снял корону. Когда-то он был забытой игрушкой. Щелкунчик протянул ему руку, а Мари повесила собранную звезду на ёлку.')+' '+tr('Время')+' '+timeText(elapsed),
    'Главное меню',
    title,
  );
  tone(990, 0.8);
}
function timeText(v) {
  return Math.floor(v / 60) + ":" + String(Math.floor(v % 60)).padStart(2, "0");
}
function step(dt) {
  if (mode !== "play") return;
  elapsed += dt;
  clock += dt;
  noteTime -= dt;
  if((beat-=dt)<=0){snapshot();beat=8}
  const p = player;
  for (const k of Object.keys(p.cd)) p.cd[k] -= dt;
  p.inv -= dt;
  p.shield -= dt;
  p.slash -= dt;
  const dir = Number(held.has("right")) - Number(held.has("left"));
  const ice =
    chapter === 1 || (area.guard?.kind === "king" && area.guard.phase > 1);
  const deep = chapter === 1 && Math.floor(p.x / 410) % 5 === 3 && p.y >= FLOOR;
  const piled = objects.some(
    (o) => o.kind === "drift" && Math.abs(o.x - p.x) < 32 && p.y >= FLOOR - 3,
  );
  const speed = dir * SPEED * (deep || piled ? 0.69 : 1),
    a = (ice ? 360 : 1350) * dt;
  p.vx += Math.max(-a, Math.min(a, speed - p.vx));
  if (dir) p.face = dir;
  if (tapped.has("jump") && p.on) {
    p.vy = -348;
    p.on = false;
    tone(330, 0.12, "triangle");
  }
  p.x = Math.max(12, Math.min(area.len - 15, p.x + p.vx * dt));
  const old = p.y;
  p.vy += 795 * dt;
  p.y += p.vy * dt;
  p.on = false;
  for (const pl of area.platforms) {
    const lastX = pl.x;
    if (pl.type === "move") pl.x = pl.base + Math.sin(clock + pl.base) * 22;
    if (pl.down > 0) {
      pl.down -= dt;
      continue;
    }
    if (pl.time > 0 && (pl.time -= dt) <= 0) {
      pl.down = 2;
      continue;
    }
    if (
      p.vy >= 0 &&
      p.x > pl.x - 5 &&
      p.x < pl.x + pl.w + 5 &&
      old <= pl.y + 0.2 &&
      p.y >= pl.y
    ) {
      p.y = pl.y;
      p.vy = 0;
      p.on = true;
      p.x += pl.x - lastX;
      if (pl.type === "crumble" && pl.time <= 0) pl.time = 0.9;
    }
  }
  for(const w of area.walls){
    const top=w.y-55;
    if(Math.abs(p.x-w.x)<20&&p.vy>=0&&old<=top&&p.y>=top){p.y=top;p.vy=0;p.on=true}
  }
  if (p.y >= FLOOR) {
    p.y = FLOOR;
    p.vy = 0;
    p.on = true;
  }
  tutorial(dt);
  cast();
  if (mode !== "play" || p !== player) return;
  enemies(dt);
  objectStep(dt);
  if (mode !== "play" || p !== player) return;
  for(const crystal of area.crystals){
    if(profile.found[crystal.id])continue;
    const ledge=area.platforms[crystal.platform];
    if(Math.abs(p.x-ledge.x-55)<23&&Math.abs(p.y-ledge.y)<36){
      profile.found[crystal.id]=true;profile.wallet++;persist();tone(1080,.24);snowBurst(p.x,p.y-24);
      message('◈ +1 · '+tr('Кристаллы')+' '+profile.wallet,2)
    }
  }
  for (const l of area.lights) {
    l.x = l.p.x + 53;
    if (!l.lit && Math.abs(l.x - p.x) < 26 && Math.abs(l.y - p.y + 20) < 38) {
      l.lit = true;
      area.checkpoint = l.x;
      p.hp = Math.min(7, p.hp + 2);
      burst(l.x, l.y, "#ffdb79");
      tone(880, 0.5);
      message("Фонарь зажжён • контрольная точка");
    }
  }
  const missing = area.lights.find((l) => !l.lit);
  if (!training() && p.x > area.len - 320) {
    if (area.lesson && area.practiceWins < 2) {
      message(
        tr("Победи мышей у ворот")+" · " +
          (2 - area.practiceWins),
        0.4,
      );
      for (const e of area.foes)
        if (e.x < p.x - 500) {
          e.x = p.x + 80 + area.foes.indexOf(e) * 45;
          e.home = e.x;
        }
    } else if (missing)
      message(
        tr("Найди пропущенный фонарь")+" ← " +
          Math.round(Math.abs(p.x - missing.x) / 50) +
          (profile.lang==="en"?" m":" м"),
        0.4,
      );
    else if (!area.end && p.x >= area.len - 70) {
      finishRoom();
      return;
    } else if (area.end && !area.guard && !area.cleared) {
      if (chapter === 2) fragments = 3;
      area.guard = createGuard(chapter, area.len - 83);
      message(
        tr(["Мышиный капитан", "Снежный голем", "Семиглавый Мышиный король"][chapter]),
        3,
      );
    }
  }
  for (const f of fx) {
    f.t -= dt;if(f.snow)f.vy+=125*dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
  }
  fx = fx.filter((f) => f.t > 0);
  cam +=
    (Math.max(0, Math.min(area.len - 800, p.x - 300)) - cam) *
    Math.min(1, dt * 6);
  tapped.clear();
}
function hud() {
  el("stage").textContent =
    ["I", "II", "III"][chapter] +
    "　" +
    tr(CHAPTERS[chapter][0]) +
    " / " +
    tr(CHAPTERS[chapter][room + 1]);
  el("stats").textContent =
    "♥ " +
    player.hp +
    "/7　 ✦ " +
    area.lights.filter((l) => l.lit).length +
    "/" +
    area.lights.length +
    "　 ⚔ " +
    kills +
    "　 ★ " +
    fragments +
    "/3　 ◈ "+profile.wallet + (profile.lastTimes?.[chapter] != null ? "　 ⏱ " + tr("Прошлый раз") + " " + timeText(profile.lastTimes[chapter]) : "");
  el("progress").style.width =
    (100 * (room + player.x / area.len)) / (CHAPTERS[chapter].length - 1) + "%";
  const boss = area.guard;
  const battleTip =
    boss && armored(boss) && boss.open <= 0
      ? [
          "Снежная броня • Попади снежком (H)",
          "Приблизься и вызови бурю (K)",
          "Поставь ловушку (L) перед боссом",
        ][boss.combo]
      : "Укройся от залпа и контратакуй.";
  const hint = training()
    ? LESSONS[area.lessonStep][1]
    : noteTime > 0
      ? note
      : area.guard
        ? battleTip
        : "";
  el("hint").hidden = !hint;
  el("hint").textContent = tr(hint);
  el("skills").textContent = training()
    ? tr("Обучение")+"　" + (area.lessonStep + 1) + " / " + LESSONS.length
    : "H "+tr("снежок")+"　 J "+tr("сабля")+"　 " +
      [
        ["wall", "I стена"],
        ["storm", "K буря"],
        ["trap", "L ловушка"],
      ]
        .map(
          ([key, name]) =>
            name.slice(0,2)+tr(name.slice(2)) +
            (player.cd[key] > 0 ? " " + Math.ceil(player.cd[key]) + (profile.lang==="en"?"s":"с") : ""),
        )
        .join("　 ");
}
function press(key) {
  if (!held.has(key)) tapped.add(key);
  held.add(key);
}
onkeydown = (e) => {
  if (e.code === "Escape" || e.code === "KeyP") {
    if (!e.repeat) pause();
    return;
  }
  if (mode === "play" && bindings[e.code]) {
    e.preventDefault();
    press(bindings[e.code]);
  }
};
onkeyup = (e) => held.delete(bindings[e.code]);
onblur = () => {
  if (mode === "play") pause();
};
for (const [key, label] of Object.entries({
  left: "←",
  right: "→",
  jump: "↑",
  hit: "J",
  ball: "H",
  wall: "I",
  storm: "K",
  trap: "L",
})) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    press(key);
  };
  b.onpointerup = b.onpointercancel = () => held.delete(key);
  el("touch").append(b);
}
let last = 0,
  acc = 0,
  paint = 0,
  uiTime = 0,
  drawInterval = 1000 / 60,
  drawnMode;
function frame(ms) {
  const dt = Math.min(0.12, (ms - last) / 1000 || 0);
  last = ms;
  acc += dt;
  while (acc >= 1 / 60) {
    step(1 / 60);
    acc -= 1 / 60;
  }
  if ((mode === "play" || drawnMode !== mode) && ms - paint >= drawInterval - 0.3) {
    const started = performance.now();
    render();
    drawnMode = mode;
    drawInterval = performance.now() - started > 10 ? 1000 / 30 : 1000 / 60;
    paint += drawInterval;
    if (ms - paint > drawInterval) paint = ms;
  }
  if (mode === "play" && ms - uiTime >= 120) {
    hud();
    uiTime = ms;
  }
  drawSnow(ms);
  requestAnimationFrame(frame);
}
const snowCanvas = el("snow-overlay");
const snowContext = snowCanvas.getContext("2d");
function drawSnow(ms) {
  snowContext.clearRect(0,0,800,450);
  for(let i=0;i<52;i++){
    const x=(i*137+Math.sin(ms*.0007+i)*13)%800;
    const y=(i*83+ms*(.009+i%4*.003))%450;
    const size=1.5+(i%4)*.45;
    snowContext.strokeStyle="rgba(242,251,255,.75)";
    snowContext.lineWidth=.8;
    snowContext.beginPath();
    snowContext.moveTo(x-size,y);snowContext.lineTo(x+size,y);
    snowContext.moveTo(x,y-size);snowContext.lineTo(x,y+size);
    snowContext.moveTo(x-size*.7,y-size*.7);snowContext.lineTo(x+size*.7,y+size*.7);
    snowContext.moveTo(x+size*.7,y-size*.7);snowContext.lineTo(x-size*.7,y+size*.7);
    snowContext.stroke();
  }
}
prepareArt().then(() => {
  title();
  requestAnimationFrame(frame);
});
