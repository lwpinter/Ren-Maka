// ID, icon, title, neighborhoods (0–3), minutes, suggested spend cap per person, indoor-friendly, directions, free version, suggested map overrides by neighborhood
const outings = [
  [
    "gift",
    "🎁",
    "The $10 Gift Challenge",
    "012",
    10,
    10,
    true,
    "Split up for ten minutes. Find something that reminds you of each other, fits their personality, makes them laugh or feels like a secret favorite. Keep it hidden!",
    "Photograph the find instead.",
  ],
  [
    "dessert",
    "🍧",
    "Dessert Roulette",
    "012",
    20,
    10,
    true,
    "Check allergies first, then secretly pick each other’s flavors. Trade treats and review the surprise.",
    "Invent a flavor for each other and rate the idea.",
    { 0: "7Gradi Gelato Kakaako" },
  ],
  [
    "hunt",
    "📸",
    "Photo Scavenger Hunt",
    "0123",
    25,
    0,
    false,
    "Find five shots. Try the street murals in Kakaako. Ask before taking photos.",
    "Use your phone or just strike the poses.",
    { 0: "Kakaako street murals", 1: "Ala Moana Beach Park" },
  ],
  [
    "arcade",
    "🕹️",
    "Arcade Showdown",
    "2",
    35,
    20,
    true,
    "Best of three. Try racing, hoops, air hockey, bowling or the claw. Record each round.",
    "Play three rounds of thumb wars.",
    { 2: "Ohana Entertainment Center Waikiki" },
  ],
  [
    "food",
    "🍜",
    "Rock Paper Scissors Food Challenge",
    "012",
    40,
    20,
    true,
    "Throw on three! Winner chooses each course. Skip anything you don’t want.",
    "Build an imaginary menu.",
  ],
  [
    "outfit",
    "👕",
    "Pick My Outfit",
    "012",
    20,
    0,
    true,
    "Take ten minutes each to style the other person. Ridiculous or runway? Rate both looks. Take pictures where allowed.",
    "Try window shopping. No purchase needed.",
    { 2: "Waikiki shopping" },
  ],
  [
    "senses",
    "🌺",
    "Five Senses",
    "0123",
    20,
    10,
    false,
    "Find five small things for each other. Share one sense at a time.",
    "Use the scenery and snacks you already have.",
  ],
  [
    "picnic",
    "🌅",
    "Sunset Picnic",
    "123",
    45,
    15,
    false,
    "Bring snacks and settle in for golden hour. Set today’s local sunset if you like.",
    "Bring water and enjoy the view.",
    { 1: "Magic Island" },
  ],
  [
    "booth",
    "🎞️",
    "Photo Booth Challenge",
    "0123",
    10,
    0,
    true,
    "Take four photos in order and make a strip.",
    "Use your own phone.",
  ],
  [
    "kind",
    "💌",
    "Random Act of Kindness",
    "0123",
    10,
    0,
    true,
    "Choose something small to do together.",
    "Write an encouraging note.",
  ],
  [
    "basket",
    "🧺",
    "Build Each Other’s Snack Basket",
    "012",
    20,
    12,
    true,
    "Find a drink, something sweet, something salty and a surprise each. Trade and rate.",
    "Point out your choices without buying.",
    { 2: "Waikiki convenience store" },
  ],
  [
    "mini",
    "🎳",
    "Mini Adventure",
    "0123",
    40,
    25,
    false,
    "Try this nearby if available. Swap freely.",
    "Do a beach game or find the funniest book title.",
  ],
];
const hunts =
  "Awkward prom pose|Album cover|Two celebrities|Dramatic breakup|Peak tourist|Match an outfit color|No smiling|Ridiculous movie poster|Something that reminds you of me|Childhood pose|Candid with permission|The prettiest view".split(
    "|",
  );
const optionsMini =
  "Mini golf|Bowling|Karaoke|Pottery painting|Beach games|Escape room|Bookstore challenge|Cafe hopping".split(
    "|",
  );
const courses = ["Drinks", "Appetizers", "Main meal", "Dessert", "Next snack"];
function activity() {
  const a = find(S.active),
    r = S.round,
    k = a.id,
    z = S.zone;
  if (a.game)
    return panel(
      a.icon,
      a.title,
      "<p>Pass the phone as prompted. Play anywhere.</p>" +
        primary("Start game", "play", k) +
        swaps(),
    );
  const loc = a.at?.[z] || C.spots[z];
  const remaining = Math.max(0, (S.cap ?? Infinity) - (S.spent || 0));
  const cap = Math.min(a.cost, remaining);
  const budget =
    S.mode === 4
      ? "<label>Remaining per player:$" +
        remaining.toFixed(2) +
        '<input type="number" min="0" step=".01" max="' +
        remaining +
        '" placeholder="Spend per player (optional)" data-field="spent" value="' +
        esc(r.spent || "") +
        '"></label>'
      : "";
  let ui = "",
    ready = true;
  const timer = () =>
    clockUI() + btn("Start " + Math.round(C.timers[k] / 60) + " min", "timer", C.timers[k]);
  if (k === "gift")
    ui =
      timer() +
      btn(
        r.open ? "🎁 Trade gifts now! Tell the story behind your pick." : "Reveal together",
        "gift",
      );
  if (k === "hunt") r.tasks ??= shuffle(hunts).slice(0, 5);
  if (k === "senses") r.tasks = ["Sight", "Smell", "Taste", "Sound", "Touch"];
  if (k === "basket") ui += "<p>Snack inspiration · " + esc(C.foods.join(" / ")) + "</p>";
  if (k === "basket") r.tasks = ["Drink", "Sweet", "Salty", "Surprise"];
  if (r.tasks)
    ui += r.tasks
      .map(
        (s, i) =>
          `<label><input style="width:auto" type="checkbox" data-task="${i}" ${r[i] ? "checked" : ""}> ${s}</label>`,
      )
      .join("");
  if (k === "outfit") ui += timer();
  if (["outfit", "basket", "dessert"].includes(k))
    ui += [0, 1]
      .map(
        (i) =>
          `<label>${nameOf(i)}’s review<select data-field="rating${i}">${opts(["Rate 1–10", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], r["rating" + i])}</select></label>`,
      )
      .join("");
  if (k === "dessert")
    ui += ["🤯 Genius", "😶 Plot twist", "🤤 Again!"]
      .map((v) => btn(v, "reaction", v, r.reaction === v ? "on" : ""))
      .join("");
  if (k === "food" || k === "arcade") {
    const arcade = k === "arcade",
      log = (r.log ??= []),
      score = [0, 1].map((i) => log.filter((v) => v === i).length),
      n = log.length;
    ready = arcade ? Math.max(...score) >= 2 : n >= 5;
    ui =
      "<h2>" +
      score.join(" : ") +
      "</h2>" +
      log
        .map(
          (v, i) =>
            (arcade ? "Game " + (i + 1) : courses[i]) + " · " + (v === 2 ? "Skipped" : nameOf(v)),
        )
        .join("<br>");
    if (ready) {
      r.winner = score[0] === score[1] ? null : Number(score[1] > score[0]);
      if (arcade)
        ui +=
          "<p>Runner-up · " +
          (r.forfeit ??= pick([
            "Narrate the victory replay",
            "Pose with the invisible trophy",
            "Give a sports interview",
          ])) +
          "</p>";
    } else
      ui +=
        "<h3>" +
        (arcade ? "Round " + (n + 1) : courses[n]) +
        "</h3>" +
        players("roundWin") +
        (arcade ? "" : btn("Skip", "roundWin", 2));
    if (n) ui += btn("Undo round", "roundUndo");
  }
  if (k === "picnic")
    ui +=
      '<label>Sunset today<input type="time" data-field="sunset" value="' +
      esc(r.sunset || "") +
      '"></label>' +
      clockUI() +
      btn("Open conversation", "talk") +
      '<div class="pen">' +
      esc(r.talk || "") +
      "</div>";
  if (k === "kind" || k === "mini") {
    const choices =
      k === "kind"
        ? [
            "Pick up litter",
            "Leave a tip within budget",
            "Write an encouraging note",
            "Give a respectful compliment",
          ]
        : optionsMini;
    ui += "<h3>" + esc((r.idea ??= pick(choices))) + "</h3>" + btn("Something else", "idea");
  }
  if (k === "booth")
    ui +=
      "<p>Normal · Funny · Dramatic · Cute</p>" +
      (r.photos?.length >= 4 ? btn("Download strip", "strip") : "");
  save();
  return panel(
    a.icon,
    a.title,
    `<b>~${a.minutes} min · ${a.indoor ? "Indoor option" : "Outdoors"} · ${a.cost ? "Plan up to $" + cap + " each" : "Free"}</b><p>${esc(a.text)}</p><small>Free option · ${esc(a.free)}</small><p><a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(loc + ", Honolulu, HI")}">↗ ${esc(loc)}</a></p>` +
      ui +
      budget +
      photoUI(r) +
      (ready ? primary("Adventure complete ✓", "complete") : "") +
      swaps(),
  );
}
function swaps() {
  return (
    "<br>" +
    btn("Alternative · free", "alt") +
    (S.tokens[S.turn] ? btn("↻ Reroll · " + S.tokens[S.turn], "reroll") : "")
  );
}
function clockUI() {
  return '<h2 id="clock"></h2>';
}
function tick() {
  const el = $("#clock");
  if (!el) return;
  const end = S.round.end;
  if (!end) return;
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  el.textContent = left
    ? Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0")
    : "Time!";
  if (!left && G?.timeout) {
    let f = G.timeout;
    G.timeout = null;
    f();
  }
}
setInterval(tick, 200);
const activityActions = {
  timer: (v) => {
    S.round.end = Date.now() + 1000 * v;
    save();
    tick();
  },
  gift: () => {
    S.round.open = true;
    celebrate();
    render();
  },
  reaction: (v) => {
    S.round.reaction = v;
    render();
  },
  roundWin: (v) => {
    S.round.log.push(+v);
    render();
  },
  roundUndo: () => {
    S.round.log.pop();
    delete S.round.winner;
    render();
  },
  idea: () => {
    let r = S.round;
    r.idea = pick(
      (S.active === "mini"
        ? optionsMini
        : [
            "Pick up litter",
            "Leave a tip within budget",
            "Write an encouraging note",
            "Give a respectful compliment",
          ]
      ).filter((a) => a !== r.idea),
    );
    render();
  },
  talk: () => {
    S.round.talk = pick(finishers.slice(3));
    render();
  },
  complete: () => {
    if (S.mode === 4) {
      const amount = Number(S.round.spent || 0);
      if (amount < 0 || amount + (S.spent || 0) > S.cap + 0.0001)
        return toast("Over budget. Try the free option.");
      S.spent = (S.spent || 0) + amount;
    }
    finish(S.round.winner);
  },
};
