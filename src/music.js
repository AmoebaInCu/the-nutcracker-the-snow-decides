// Фоновая музыка: кладёшь MP3 в папку art/ — игра сама найдёт и запустит.
// Имена: music.mp3, music1.mp3, music2.mp3 ... music9.mp3
(() => {
  const DIR = "art/", MAX = 9, VOL = 0.4;
  const names = ["music.mp3", ...Array.from({ length: MAX }, (_, i) => `music${i + 1}.mp3`)];
  const list = [];
  let cur = 0, audio = null, started = false;
  let muted = localStorage.getItem("musicMuted") === "1";

  const probe = (name) =>
    new Promise((ok) => {
      const a = new Audio();
      a.preload = "metadata";
      a.onloadedmetadata = () => ok(DIR + name);
      a.oncanplay = () => ok(DIR + name);
      a.onerror = () => ok(null);
      setTimeout(() => ok(null), 6000);
      a.src = DIR + name;
    });

  const next = () => {
    if (!list.length) return;
    cur = (cur + 1) % list.length;
    audio.src = list[cur];
    audio.play().catch(() => {});
  };

  const start = () => {
    if (started === true) return;
    if (!list.length) {
      started = "wait";
      return;
    }
    started = true;
    audio = new Audio(list[0]);
    audio.volume = VOL;
    audio.muted = muted;
    audio.loop = list.length === 1;
    audio.onended = next;
    audio.play().catch(() => (started = false));
  };

  const btn = document.createElement("button");
  btn.id = "music";
  btn.hidden = true;
  const paint = () => {
    btn.textContent = muted ? "🔇" : "🎵";
    btn.setAttribute("aria-label", muted ? "Включить музыку" : "Выключить музыку");
  };
  const toggle = () => {
    muted = !muted;
    localStorage.setItem("musicMuted", muted ? "1" : "0");
    if (audio) audio.muted = muted;
    paint();
  };
  btn.onclick = (e) => {
    e.stopPropagation();
    toggle();
  };
  paint();

  const st = document.createElement("style");
  st.textContent =
    "#music{position:absolute;right:1.2cqw;bottom:1.2cqw;z-index:5;font-size:clamp(12px,1.8cqw,26px);padding:.25em .5em;border-radius:8px;background:#152238cc;border:1px solid #a88c6480}";
  document.head.appendChild(st);

  const go = () => start();
  ["pointerdown", "keydown", "touchstart"].forEach((ev) =>
    addEventListener(ev, go, { once: false, passive: true })
  );
  addEventListener("keydown", (e) => {
    if (e.code === "KeyM") toggle();
  });
  document.addEventListener("visibilitychange", () => {
    if (!audio) return;
    document.hidden ? audio.pause() : started && audio.play().catch(() => {});
  });

  document.getElementById("game").appendChild(btn);
  btn.hidden = false;
  btn.textContent = "⏳";

  Promise.all(names.map(probe)).then((r) => {
    r.filter(Boolean).forEach((f) => list.push(f));
    console.log("music:", list.length ? list : "no mp3 found in art/");
    if (!list.length) {
      btn.textContent = "⚠️";
      btn.title = "MP3 не найден в папке art (нужно music.mp3)";
      return;
    }
    paint();
    if (started === "wait") start();
  });
})();
