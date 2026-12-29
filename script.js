"use strict";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog");
const dev = CONFIG.developer && location.hash === "#dev",
  prefix = dev ? "oms-test-" : "oms-live-";
const readLocal = (k) => {
  try {
    return JSON.parse(localStorage.getItem(prefix + k));
  } catch {
    return null;
  }
};
const C = readLocal("settings") || { ...CONFIG, outings };
const local = (s) => {
  try {
    return new URL(s, location.href).origin === location.origin;
  } catch {
    return false;
  }
};
const catalog = [
  ...C.outings.map(([id, icon, title, zones, minutes, cost, indoor, text, free, at]) => ({
    id,
    icon,
    title,
    zones: zones.split("").map(Number),
    minutes,
    cost,
    indoor,
    text,
    free,
    at,
  })),
  ...games.map(([id, icon, title]) => ({
    id,
    icon,
    title,
    zones: [0, 1, 2, 3],
    indoor: true,
    game: true,
  })),
];
const find = (id) => catalog.find((a) => a.id === id),
  pick = (a) => a[Math.floor(Math.random() * a.length)];
function shuffle(a) {
  let b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (text, act, v = "", cls = "") =>
  `<button class="${cls}" data-act="${act}" data-v="${esc(v)}">${text}</button>`;
const primary = (t, a, v) => btn(t, a, v, "primary");
const panel = (icon, t, body) =>
  '<section class="panel"><span class="icon">' +
  icon +
  "</span><h2>" +
  esc(t) +
  "</h2>" +
  body +
  "</section>";
const opts = (arr, value, byText = false) =>
  arr
    .map(
      (v, i) =>
        '<option value="' +
        esc(byText ? v : i) +
        '" ' +
        (String(value) === String(byText ? v : i) ? "selected" : "") +
        ">" +
        esc(v) +
        "</option>",
    )
    .join("");
const fresh = () => ({
  page: dev ? "dev" : "home",
  names: [...C.names],
  avatars: ["🐢", "🐬"],
  mode: 1,
  goal: 8,
  zone: 0,
  turn: 0,
  points: [0, 0],
  wins: [0, 0],
  matches: 0,
  total: 0,
  bonus: 0,
  tokens: [2, 2],
  done: [],
  visits: [],
  book: [],
  art: [],
  personal: [],
  badges: [],
  flowers: [],
  missionDone: [],
  sound: false,
  round: {},
});
let S = readLocal("state") || fresh(),
  audioCtx,
  toastTimer,
  sunTaps = 0,
  rule = S.rule || 0;
G = S.game;
if (S.scenic) C.spots[3] = S.scenic;
if (dev) {
  if (G) S.round = G.prior;
  G = null;
  S.game = null;
  S.page = "dev";
}
if (G && ["input", "guess"].includes(G.stage)) {
  G.after = G.stage;
  G.stage = "pass";
}
function save() {
  S.rule = rule;
  try {
    localStorage.setItem(prefix + "state", JSON.stringify(S));
  } catch {
    toast("Cannot save progress. Check browser storage.");
  }
}
function toast(t) {
  $("aside").textContent = t;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("aside").textContent = ""), 3200);
}
function modal(html) {
  dialog.innerHTML = html + "<br>" + btn("Close", "close");
  dialog.showModal();
}
function sound(type) {
  if (!S.sound) return;
  try {
    if (C.sounds[type] && local(C.sounds[type]))
      return new Audio(C.sounds[type]).play().catch(() => {});
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
    let osc = audioCtx.createOscillator(),
      gain = audioCtx.createGain(),
      t = audioCtx.currentTime;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.value = type === "tick" ? 630 : 890;
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (type === "tick" ? 0.055 : 0.38));
    osc.start();
    osc.stop(t + 0.4);
  } catch {}
}
function rain(char) {
  if (reduced) return;
  for (let i = 0; i < 24; i++) {
    let el = document.createElement("i");
    el.className = "particle";
    el.textContent = char || pick(["✦", "●", "▰"]);
    el.style.cssText =
      "top:-5vh;left:" +
      Math.random() * 98 +
      "vw;--dx:" +
      (Math.random() - 0.5) * 130 +
      "px;animation-delay:" +
      Math.random() +
      "s;color:" +
      pick([...C.colors, "#ffd166"]);
    document.body.append(el);
    setTimeout(() => el.remove(), 3100);
  }
}
function celebrate() {
  rain();
  sound("win");
}
const nameOf = (i) => esc(S.names[i]);
const players = (act) => [0, 1].map((i) => btn(nameOf(i), act, i)).join("");
const scores = () =>
  '<div class="grid">' +
  [0, 1]
    .map((i) =>
      btn(
        S.avatars[i] + " " + nameOf(i) + " · " + S.points[i],
        "joke",
        i,
        i === S.turn ? "on" : "",
      ),
    )
    .join("") +
  "</div>";
const progress = () =>
  '<div class="progress">' +
  S.done.length +
  " of " +
  S.goal +
  ' adventures completed<progress max="' +
  S.goal +
  '" value="' +
  S.done.length +
  '"></progress></div>';
function home() {
  return (
    '<h1 class="logo">ONE MORE<span>SPIN</span></h1><div class="pen" style="font-size:clamp(21px,5.7vw,29px)">Two people. One island. Zero planning skills.</div>' +
    wheel(catalog.slice(0, 8), "") +
    primary("Let’s Play", "setup") +
    '<div class="warning">Warning: May cause uncontrollable laughter, questionable decisions and unnecessary spending.</div>'
  );
}
const modes = [
  "Quick · 4 · 1–2 hours",
  "Standard · 8 · 3–5 hours",
  "Full day · 12 · 6–8 hours",
  "Rainy day · 8",
  "Broke College Student · 8",
  "Custom",
];
function setup() {
  return panel(
    "",
    "Meet the players",
    '<div class="grid">' +
      [0, 1]
        .map(
          (i) =>
            "<div><b>Player " +
            (i + 1) +
            '</b><input aria-label="Player ' +
            (i + 1) +
            '" data-name="' +
            i +
            '" maxlength="24" value="' +
            nameOf(i) +
            '">' +
            ["🐢", "🐬", "🐳", "🐙", "🐱", "🐼"]
              .map((v) => btn(v, "avatar", i + v, v === S.avatars[i] ? "on" : ""))
              .join("") +
            "</div>",
        )
        .join("") +
      '</div><label>Adventure mode<select id="mode">' +
      opts(modes, S.mode) +
      '</select></label><label>Starting neighborhood<select id="zone">' +
      opts(C.places, S.zone) +
      "</select></label>" +
      (S.mode === 4
        ? '<label>Maximum total spend per person ($)<input id="cap" type="number" min="0" value="' +
          (S.cap ?? 10) +
          '"></label>Use free alternatives whenever you reach your limit.'
        : "") +
      (S.mode === 5 ? customSetup() : "") +
      primary("Meet the rules", "rules"),
  );
}
function customSetup() {
  S.custom ??= [];
  S.locations ??= {};
  return (
    "<p>Tap in your preferred order. Assign each stop.</p>" +
    catalog
      .map((a) => {
        let i = S.custom.indexOf(a.id);
        return (
          btn(
            (i < 0 ? "+ " : i + 1 + ". ") + a.icon + " " + esc(a.title),
            "choose",
            a.id,
            i < 0 ? "" : "on",
          ) +
          (i < 0
            ? ""
            : '<select data-location="' +
              a.id +
              '">' +
              opts(C.places, S.locations[a.id]) +
              "</select>") +
          "<br>"
        );
      })
      .join("") +
    '<label>Required count<input type="number" id="goal" value="' +
    S.goal +
    '" min="1"></label>' +
    btn(S.ordered ? "Follow order ✓" : "Random order", "order")
  );
}
const rules = [
  "Take turns spinning the wheel.",
  "Complete whatever challenge the wheel selects.",
  "Earn points, unlock achievements and collect memories.",
  "Each player receives two reroll tokens.",
  "Either player can request an alternative at any time without a penalty.",
  "Complete every adventure to unlock the mystery prize.",
  "Have fun and don’t take yourself too seriously.",
];
function ruleCard() {
  return panel(
    ["🎡", "🎯", "🏆", "🎟️", "🤝", "🔒", "🌺"][rule],
    "Rule " + (rule + 1) + " / 7",
    "<h2>" +
      rules[rule] +
      "</h2>" +
      primary(rule === 6 ? "Sounds like a terrible idea. I’m in." : "Next →", "rule") +
      btn("Back", "backRule"),
  );
}
const tabs = [
  ["spin", "🎡", "Spin"],
  ["map", "🗺️", "Map"],
  ["games", "🎮", "Games"],
  ["memories", "📔", "Memories"],
  ["badges", "🏆", "Badges"],
  ["prize", "✉️", "Prize"],
];
const pages = {
  home,
  setup,
  rules: ruleCard,
  spin: board,
  map: route,
  games: arcade,
  playing: game,
  memories: scrapbook,
  badges: trophy,
  prize,
  dev: developer,
};
function go(page) {
  clearTimeout(sceneTimer);
  main.ontouchstart = main.ontouchend = null;
  S.page = page;
  render();
  scrollTo(0, 0);
}
function render() {
  cleanup();
  cleanup = () => {};
  dialog.close();
  const page = S.page,
    ratio = S.done.length / S.goal;
  document.body.className =
    page === "home" ? "home" : ratio >= 0.72 ? "dusk" : ratio >= 0.35 ? "gold" : "";
  $("header").innerHTML =
    (dev ? btn("TEST · Tools", "dev") : '<span class="tag">✦ Honolulu, Oʻahu</span>') +
    btn(S.sound ? "🔊 Sound on" : "🔇 Sound off", "sound", "", "small");
  $("nav").innerHTML = tabs.some((t) => t[0] === page)
    ? tabs
        .map(([id, ic, t]) =>
          btn('<span class="icon">' + ic + "</span>" + t, "tab", id, id === page ? "on" : ""),
        )
        .join("")
    : "";
  main.innerHTML = pages[page]();
  document
    .querySelectorAll("[data-act=flower]")
    .forEach((el) => (el.style.opacity = S.flowers.includes(el.dataset.v) ? 0 : 1));
  hydrate();
  tick();
  save();
}
function leaveGame() {
  S.round = G.prior;
  let b = G.bonus;
  G = S.game = null;
  go(b ? "games" : "spin");
}
function reset() {
  if (!confirm("Erase this " + (dev ? "test" : "live") + " adventure and all its saved photos?"))
    return;
  if (!confirm("This can’t be undone. Reset now?")) return;
  database.then((base) => {
    let tx = base.transaction("photos", "readwrite"),
      s = tx.objectStore("photos"),
      req = s.openCursor();
    req.onsuccess = () => {
      let c = req.result;
      if (c) {
        if (String(c.key).startsWith(prefix)) c.delete();
        c.continue();
      }
    };
    tx.oncomplete = () => {
      localStorage.removeItem(prefix + "state");
      location.reload();
    };
  });
}
function developer() {
  if (!dev) return home();
  return (
    panel(
      "🛠️",
      "Test studio",
      "Test progress is separate. Edit the JSON below. Save to test, or download config.js and replace the original to publish changes." +
        btn("Setup", "setup") +
        btn("Simulate one", "simulate") +
        btn("Preview finale", "testEnd") +
        btn("Question", "testQuestion") +
        [0, 1, 2].map((v, i) => btn(["Yes", "Think", "No"][i], "preview", v)).join("") +
        btn("Confetti", "confetti") +
        btn("Reset test", "reset") +
        '<a href="invitation.html">QR studio</a><label>Test photos<input type="file" multiple accept="image/*" data-upload="dev"></label><textarea id="json" style="height:44vh;font:14px monospace">' +
        esc(JSON.stringify(C, null, 2)) +
        "</textarea>" +
        btn("Save test settings", "settings") +
        btn("Download config.js", "config"),
    ) + arcade()
  );
}
function simulate(all) {
  if (!dev) return;
  S.start ??= Date.now();
  S.active = null;
  S.round = {};
  for (let a of catalog) {
    if (!S.done.includes(a.id) && locked()) {
      S.done.push(a.id);
      S.visits.push(S.zone);
      S.book.push({
        id: a.id,
        icon: a.icon,
        title: a.title,
        time: Date.now(),
        loc: C.places[S.zone],
        photos: [],
        earned: [],
      });
      if (!all) break;
    }
  }
  save();
}
const actions = {
  ...activityActions,
  ...finalActions,
  sound: () => {
    S.sound = !S.sound;
    sound("win");
    $("header button:last-child").textContent = S.sound ? "🔊 Sound on" : "🔇 Sound off";
    save();
  },
  setup: () => go("setup"),
  avatar: (v) => {
    S.avatars[+v[0]] = v.slice(1);
    render();
  },
  choose: (id) => {
    let i = S.custom.indexOf(id);
    if (i === -1) {
      S.custom.push(id);
      S.locations[id] = find(id).zones[0];
    } else S.custom.splice(i, 1);
    render();
  },
  order: () => {
    S.ordered = !S.ordered;
    render();
  },
  rules: () => {
    if (S.names.some((v) => !v.trim())) return toast("Enter both names");
    if (S.mode === 5) {
      if (!Number.isInteger(S.goal) || S.goal < 1 || S.goal > S.custom.length)
        return toast("Choose enough activities for the required count");
    } else {
      S.goal = [4, 8, 12, 8, 8][S.mode];
      delete S.custom;
      delete S.locations;
      S.ordered = false;
    }
    if (S.mode !== 4) delete S.cap;
    else S.cap ??= 10;
    rule = 0;
    go("rules");
  },
  rule: () => {
    if (rule < 6) {
      rule++;
      render();
    } else {
      S.start = Date.now();
      go("spin");
    }
  },
  backRule: () => {
    if (rule) {
      rule--;
      render();
    } else go("setup");
  },
  spin,
  alt: alternatives,
  pick: selectActivity,
  reroll,
  close: () => dialog.close(),
  tab: (v) => go(v),
  map: () => go("map"),
  memories: () => go("memories"),
  prize: () => go("prize"),
  zone: (v) => {
    if (S.active && +v !== S.zone && !confirm("Replace the current challenge for free?")) return;
    if (+v !== S.zone) {
      archivePhotos();
      S.active = null;
      S.round = {};
    }
    S.zone = +v;
    go("spin");
  },
  relocate: () => go("map"),
  joke: (i) => toast(C.nicknames[i] + " · " + pick([...C.jokes, ...C.memories])),
  sun: () => {
    if (++sunTaps % 5 === 0) {
      toast(C.messages.sun);
      award("sun");
    }
  },
  cloud: () => toast(C.messages.cloud),
  palm: () => rain("🥥"),
  turtle: () => award("turtle"),
  flower: (i) => {
    if (S.flowers.includes(i)) return;
    S.flowers.push(i);
    document.querySelector('[data-act=flower][data-v="' + i + '"]').style.opacity = 0;
    toast(S.flowers.length + " / 3 flowers");
    if (S.flowers.length === 3) {
      S.book.unshift({
        icon: "🌼",
        title: C.flowers.join(" + "),
        caption: C.messages.flower,
        time: Date.now(),
        photos: [],
        earned: [],
        loc: C.places[S.zone],
      });
      award("flower");
    }
    save();
  },
  play: (id) => startGame(id),
  bonus: (id) => startGame(id, true),
  game: (v) => gameFn[v]?.(),
  exitGame: () => {
    if (confirm("Leave this round? Unfinished answers will be discarded.")) leaveGame();
  },
  collect: () => finish(...G.result),
  continue: () => (locked() ? eventCard() : go("prize")),
  strip: (v) => collage(v === "" ? S.round.photos : S.book[v].photos),
  collage: () => collage(),
  export: exportBook,
  download: async (k) => download(await imageFile(k), "memory.jpg"),
  remove: (i) => {
    if (confirm("Delete this memory and its photos?")) {
      S.book.splice(i, 1)[0].photos.forEach((k) => db("delete", k));
      render();
    }
  },
  dev: () => {
    if (dev) {
      if (G) {
        S.round = G.prior;
        G = S.game = null;
      }
      go("dev");
    }
  },
  reset,
  simulate: () => {
    simulate(false);
    go("prize");
  },
  testEnd: () => {
    simulate(true);
    recap();
  },
  testQuestion: () => {
    simulate(true);
    question();
  },
  preview: (i) => {
    simulate(true);
    answer(+i);
  },
  confetti: celebrate,
  settings: () => {
    let c = JSON.parse($("#json").value);
    if (!c.names || !c.outings?.length || !c.letter?.length) throw Error();
    S.names = c.names;
    save();
    localStorage.setItem(prefix + "settings", JSON.stringify(c));
    location.reload();
  },
  config: () => {
    let c = JSON.parse($("#json").value);
    c.developer = false;
    download(new Blob(["const CONFIG=" + JSON.stringify(c, null, 2)]), "config.js");
  },
};
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-act]");
  if (!el || spinning) return;
  const { act, v } = el.dataset;
  if (
    !dev &&
    ["simulate", "testEnd", "testQuestion", "preview", "settings", "config", "reset"].includes(act)
  )
    return;
  if (el.closest("#scene") && document.body.classList.contains("story")) return;
  if (dialog.open && act !== "close") dialog.close();
  try {
    await actions[act]?.(v);
  } catch (err) {
    console.error(err);
    toast("Could not finish that action. Check your inputs and storage.");
  }
});
document.addEventListener("input", (e) => {
  const el = e.target,
    d = el.dataset,
    v = el.value;
  if (d.name !== undefined) S.names[d.name] = v;
  if (d.mem !== undefined) S.book[d.mem][d.key] = v;
  if (d.field) {
    S.round[d.field] = v;
    if (d.field === "sunset") {
      let t = new Date();
      t.setHours(...v.split(":").map(Number), 0, 0);
      S.round.end = v ? +t : 0;
    }
  }
  if (d.task !== undefined) S.round[d.task] = el.checked;
  if (d.location) S.locations[d.location] = +v;
  if (el.id === "goal") S.goal = +v;
  if (el.id === "cap") S.cap = Math.max(0, +v);
  if (el.id === "zone") S.zone = +v;
  if (el.id === "scenic") S.scenic = C.spots[3] = v;
  if (el.id === "mode") {
    S.mode = +v;
    if (S.mode === 4) S.cap ??= 10;
    render();
  }
  save();
});
document.addEventListener("change", (e) => {
  if (e.target.dataset.upload !== undefined) upload(e.target);
});
$("#scene").innerHTML = landscape();
if (reduced) document.querySelectorAll("animate").forEach((el) => el.remove());
document.documentElement.style.setProperty("--red", C.colors[0]);
document.documentElement.style.setProperty("--mint", C.colors[1]);
function routeTools() {
  if (location.hash === "#reset") {
    history.replaceState(null, "", location.pathname);
    reset();
  } else if (CONFIG.developer && dev !== (location.hash === "#dev")) location.reload();
}
window.addEventListener("hashchange", routeTools);
routeTools();
render();
if ("serviceWorker" in navigator && window.isSecureContext && !dev)
  navigator.serviceWorker
    .register("./service-worker.js")
    .then(() => navigator.serviceWorker.ready)
    .then((reg) =>
      reg.active.postMessage({
        extras: [...C.photos, C.music, ...Object.values(C.sounds)].filter(Boolean),
      }),
    )
    .catch(() => toast("Offline mode unavailable"));
