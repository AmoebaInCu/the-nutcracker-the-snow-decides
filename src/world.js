"use strict";
const CHAPTERS = [
  ["Зимняя деревня", "Площадь часов", "Дом фонарщика"],
  ["Ледяной замок", "Ледяной мост", "Ворота голема"],
  ["Королевство Мышиного короля", "Дозорная тропа", "Тронный зал"],
];
const FLOOR = 360,
  SPEED = 147;
// Pond centers match the five lakes painted into trail-five-lakes.webp.
function lakesFor(ch, room){
  const length = area?.len || (ch===0 && room===0 ? 4650 : 5500+ch*640+room*74);
  return [297,2119,3484,4710,5510].map(x=>x*length/6000);
}
const LESSONS = [
  ["right", "Иди вправо стрелкой → или клавишей D."],
  ["jump", "Перепрыгни через озеро — пробел или ↑. В воду падать нельзя!"],
  ["ball", "Попади снежком в дальнюю мишень (H)."],
  ["wall", "Стрелок впереди. Поставь стену (I), чтобы остановить снаряд."],
  ["hit", "Подойди к стрелку и победи его саблей (J)."],
  ["storm", "Победи следующую крысу снежной бурей (K)."],
  ["trap", "Установи ловушку (L) на пути тренировочной мыши."],
];
function createRoom(ch, room) {
  const lesson = ch === 0 && room === 0;
  const len = lesson ? 4650 : 5500 + ch * 640 + room * 74;
  const end = room === CHAPTERS[ch].length - 2;
  const crystals = [];
  const platforms = [],
    foes = [],
    lights = [];
  const post = (x, y, type) =>
    platforms.push({ x, y, w: 115, type, base: x, time: 0, down: 0 });
  const enemy = (x, kind) =>
    foes.push({
      x,
      home: x,
      y: FLOOR,
      kind,
      hp: 3 + ch,
      cd: 1.2,
      wind: 0,
      stun: 0,
      flash: 0,
      dir: -1,
    });
  for (let i = 0; i < 3 + ch; i++) {
    const x = Math.round(850 + (i * (len - 1650)) / (2 + ch));
    const kind = ch === 0 ? "stone" : ch === 1 ? "crumble" : "move";
    post(x, FLOOR - 45, "stone");
    post(x + 139, FLOOR - 86, kind);
    lights.push({
      x: x + 192,
      y: FLOOR - 104,
      lit: false,
      p: platforms.at(-1),
    });
    // Upper paths branch off the lantern steps. Their layout is repeatable on reload.
    const steps = 2 + ((ch + room + i) % 3);
    for (let j = 0; j < steps; j++) {
      post(
        x + 270 + j * 128,
        FLOOR - 123 - j * 33,
        j === 1 && ch === 2 ? "move" : "stone",
      );
      if (j === steps - 1 || (j === 1 && steps === 4)) {
        crystals.push({
          id: [ch, room, i, j].join("-"),
          platform: platforms.length - 1,
        });
      }
    }
    if (!lesson || i > 0) {
      enemy(x + 385, i % 2 ? "archer" : "runner");
      if (ch > 0) enemy(x + 600, i % 2 ? "runner" : "archer");
    }
  }
  return {
    walls: [],
    crystals,
    practiceWins: 0,
    len,
    end,
    platforms,
    foes,
    lights,
    lesson,
    guard: null,
    checkpoint: 48,
    lessonStep: 0,
  };
}
function createGuard(ch, x) {
  const hp = [7, 18, 170][ch];
  return {
    x,
    y: FLOOR,
    home: x,
    hp,
    max: hp,
    kind: ["captain", "golem", "king"][ch],
    cd: 1.2,
    wind: 0,
    stun: 0,
    flash: 0,
    turn: 0,
    open: 0,
    combo: 0,
    phase: 1,
    dir: -1,
  };
}
