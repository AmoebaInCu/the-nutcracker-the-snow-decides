"use strict";
const outfits = [
  { id: "classic", name: "Парадный мундир", cost: 0 },
  { id: "emerald", name: "Небо Казахстана", cost: 3 },
  { id: "frost", name: "Лунный иней", cost: 7 },
];
const chapterArt = ["village", "palace", "citadel"];
function node(tag, cls, text) {
  const element = document.createElement(tag);
  if (cls) element.className = cls;
  if (text) element.textContent = text;
  return element;
}
function button(label, action, cls) {
  const control = node("button", cls, tr(label));
  control.onclick = () => {
    unlock();
    action();
  };
  return control;
}
function extra(label, action) {
  el("more").append(button(label, action));
}
function panel(state, kicker, heading, copy, primary, action) {
  mode = state;
  held.clear();
  tapped.clear();
  document.documentElement.lang = profile.lang;
  el("game").dataset.page = state;
  el("screen").hidden = false;
  el("hud").hidden = true;
  el("touch").hidden = true;
  el("kicker").textContent = tr(kicker);
  el("heading").textContent = tr(heading);
  el("copy").textContent = tr(copy);
  el("choices").replaceChildren();
  el("more").replaceChildren();
  const play = el("play");
  play.hidden = !primary;
  play.textContent = tr(primary);
  play.disabled = false;
  play.onclick = () => {
    unlock();
    action();
  };
  el("scene").setAttribute("aria-label", tr("Игровое поле"));
  el("pause").setAttribute("aria-label", tr("Пауза"));
  el("touch").setAttribute("aria-label", tr("Сенсорное управление"));
  if (state === "pause" || state === "lost") {
    extra("С начала эпизода", restartEpisode);
    extra("Настройки", () => settings(state === "pause" ? pauseMenu : defeat));
    extra("Главное меню", () => {
      snapshot();
      title();
    });
  }
}
function restartEpisode() {
  room = 0;
  chapterStart = elapsed;
  fragments = chapter;
  delete profile.slots[chapter];
  enterRoom();
}
function title() {
  panel(
    "title",
    "РОЖДЕСТВЕНСКАЯ СКАЗКА",
    "The Nutcracker",
    "",
    "Начать игру",
    () => {
      if (Object.keys(profile.slots).length) {
        panel(
          "confirm",
          "The Snow Decides",
          "Начать новое прохождение?",
          "Прогресс эпизодов начнётся заново. Кристаллы и костюмы сохранятся.",
          "Начать сначала",
          story,
        );
        extra("Назад", title);
      } else story();
    },
  );
  el("heading").append(node("i", "", "The Snow Decides"));
  extra("Продолжить игру", () => episodes(true));
  extra("Магазин", shop);
  extra("Настройки", () => settings(title));
}
function story() {
  panel(
    "story",
    "КАНУН РОЖДЕСТВА",
    "Двенадцать ударов",
    "В полночь подарок Дроссельмейера ожил в руках Мари. Семиглавый Мышиный король разбил Звезду Рождества на три осколка. Зажги путевые фонари и помоги Щелкунчику собрать звезду.",
    "В зимнюю деревню",
    newRun,
  );
  extra("Назад", title);
}
function pauseMenu() {
  panel(
    "pause",
    "АНТРАКТ",
    "Пауза",
    "Сабля — J, снежок — H, стена — I, буря — K, ловушка — L. Стрелки — ходьба, пробел — прыжок.",
    "Продолжить",
    resume,
  );
}
function defeat() {
  panel(
    "lost",
    "ПОГАС ФОНАРЬ",
    "Метель стихает",
    "Зажжённые огни сохраняются. Фонарщик проводит тебя к ближайшему огню.",
    "От контрольной точки",
    respawn,
  );
}
function episodes(continuing) {
  panel(
    "episodes",
    "The Snow Decides",
    continuing ? "Продолжить игру" : "Выбери эпизод",
    "Сохранения хранятся в этом браузере.",
    "Назад",
    title,
  );
  CHAPTERS.forEach(([name], i) => {
    const locked = i > profile.unlocked,
      saved = profile.slots[i],
      done = profile.finished.includes(i);
    const card = button(
      "",
      () => {
        if (!locked) openEpisode(i);
      },
      "choice episode",
    );
    card.disabled = locked;
    card.style.backgroundImage =
      "linear-gradient(transparent 12%,#0e1a31 82%),url(art/" +
      chapterArt[i] +
      ".webp)";
    card.append(
      node(
        "small",
        "",
        locked ? "🔒　" + ["I", "II", "III"][i] : ["I", "II", "III"][i],
      ),
      node("strong", "", tr(name)),
      node(
        "span",
        "",
        locked
          ? tr("Пройди предыдущий эпизод")
          : saved
            ? tr("Сохранено") + " · " + tr(CHAPTERS[i][saved.room + 1])
            : done
              ? tr("Пройден")
              : tr("Начать эпизод"),
      ),
    );
    el("choices").append(card);
  });
}
function shop() {
  panel(
    "shop",
    "Магазин",
    "Выбери костюм",
    "Ищи кристаллы на верхних уступах у фонарей.",
    "Назад",
    title,
  );
  el("kicker").textContent = tr("Магазин") + "　 ◈ " + profile.wallet;
  for (const item of outfits) {
    const owns = profile.owned.includes(item.id),
      active = item.id === profile.skin;
    const card = button(
      "",
      () => {
        if (!owns) {
          if (profile.wallet < item.cost) return;
          profile.wallet -= item.cost;
          profile.owned.push(item.id);
        }
        profile.skin = item.id;
        persist();
        shop();
      },
      "choice uniform",
    );
    card.disabled = active || (!owns && profile.wallet < item.cost);
    const portrait = node("canvas");
    portrait.width = 176;
    portrait.height = 160;
    const im = images[item.id === "classic" ? "figures" : item.id];
    if (im)
      portrait.getContext("2d").drawImage(im, 0, 0, 176, 160, 0, 0, 176, 160);
    card.append(
      portrait,
      node("strong", "", tr(item.name)),
      node(
        "span",
        "",
        active
          ? "✓ " + tr("Надето")
          : owns
            ? tr("Надеть")
            : (card.disabled ? tr("Не хватает кристаллов") : tr("Купить")) +
              " · ◈ " +
              item.cost,
      ),
    );
    el("choices").append(card);
  }
}
function settings(back) {
  panel("settings", "The Snow Decides", "Настройки", "", "Назад", back);
  const add = (name, input) => {
    const l = node("label", "setting");
    l.append(node("span", "", tr(name)), input);
    el("choices").append(l);
  };
  for (const [name, key] of [
    ["Музыка", "music"],
    ["Звуковые эффекты", "sfx"],
  ]) {
    const slider = node("input");
    slider.type = "range";
    slider.min = 0;
    slider.max = 100;
    slider.value = Math.round(profile[key] * 100);
    slider.oninput = () => {
      profile[key] = Number(slider.value) / 100;
      syncVolumes();
      persist();
    };
    slider.onchange = () => {
      unlock();
      if (key === "sfx") tone(640, 0.14);
    };
    add(name, slider);
  }
  const langs = node("select");
  for (const [id, name] of [
    ["kk", "Қазақша"],
    ["ru", "Русский"],
    ["en", "English"],
  ]) {
    const opt = node("option", "", name);
    opt.value = id;
    langs.append(opt);
  }
  langs.value = profile.lang;
  langs.onchange = () => {
    profile.lang = langs.value;
    persist();
    settings(back);
  };
  add("Язык", langs);
  const route = node("select");
  for (const [i, label] of [
    "Для жюри · 3–10 мин",
    "Полный · 10–15 мин",
  ].entries()) {
    const opt = node("option", "", tr(label));
    opt.value = String(i);
    route.append(opt);
  }
  route.value = profile.route ? "1" : "0";
  route.onchange = () => {
    profile.route = route.value === "1";
    persist();
  };
  if (document.fullscreenEnabled) {
    const fs = button(
      document.fullscreenElement ? "Выключить" : "Включить",
      async () => {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await el("game").requestFullscreen();
        settings(back);
      },
    );
    add("Полный экран", fs);
  }
}
