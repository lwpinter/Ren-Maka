const badges = [
  ["🎙️", "Professional Yapper", "Finish a sentence", "sentence"],
  ["🍜", "Certified Foodie", "Play for a meal", "food"],
  ["🖌️", "Questionable Artist", "Draw portraits", "draw"],
  ["👑", "Passenger Princess", "Visit two areas", () => new Set(S.visits).size >= 2],
  ["👾", "Arcade Champion", "Finish the showdown", "arcade"],
  ["🍦", "Dessert Critic · Sweet Tooth", "Review a dessert", "dessert"],
  ["📷", "Photogenic Disaster", "Finish a photo hunt", "hunt"],
  ["🎯", "Master of Side Quests", "Play three bonus games", () => S.bonus >= 3],
  ["🎬", "Main Character Energy", "Make a photo strip", "booth"],
  ["💭", "Professional Overthinker", "Lock five ranks", "rank"],
  ["🥊", "Competitive Menace", "Win three games", () => Math.max(...S.wins) >= 3],
  ["🛍️", "Shopping Addict", "Swap gifts", "gift"],
  ["🔮", "Mind Reader", "Match an answer", () => S.matches > 0],
  ["🍀", "Green Flag Detected", "Share some kindness", "kind"],
  ["👕", "Best Dressed", "Style each other", "outfit"],
  ["🧭", "Human GPS", "Complete three areas", () => new Set(S.visits).size >= 3],
  ["🤣", "Certified Comedian", "Play Don’t Laugh", "laugh"],
  ["📔", "Memory Maker", "Save a photo", () => photoCount() > 0],
  ["🌇", "Golden Hour", "Share a picnic", "picnic"],
  ["🏝️", "Adventure Completed", "Collect every piece", () => S.done.length === S.goal],
  ["🐢", "Slow and Steady", "Find the turtle", "turtle", 1],
  ["☀️", "Professional Button Presser", "Tap the sun five times", "sun", 1],
  ["🌼", "Flower Finder", "Collect three flowers", "flower", 1],
];
function award(id) {
  let earned = [];
  badges.forEach(([icon, title, , check], i) => {
    if (!S.badges.includes(i) && (typeof check === "function" ? check() : id === check)) {
      S.badges.push(i);
      earned.push(icon + " " + title);
    }
  });
  if (earned.length) toast(earned.join(" · "));
  save();
  return earned;
}
const elapsed = () => Math.max(0, Math.floor(((S.end || Date.now()) - S.start) / 60000));
function trophy() {
  return (
    scores() +
    panel(
      "🏆",
      "Badge book",
      S.badges.length +
        " unlocked · " +
        elapsed() +
        " min together<p>" +
        S.done.length +
        " adventures · " +
        S.matches +
        "/" +
        S.total +
        " matches · " +
        photoCount() +
        " photos · " +
        (S.missionDone || []).filter(Boolean).length +
        " missions</p>" +
        [0, 1]
          .map((i) => nameOf(i) + " · " + S.wins[i] + " game wins · " + S.tokens[i] + " rerolls")
          .join("<br>") +
        '<div class="grid">' +
        badges
          .map(([icon, title, text, , secret], i) =>
            S.badges.includes(i) || !secret
              ? '<div class="panel" style="padding:7px;opacity:' +
                (S.badges.includes(i) ? 1 : 0.55) +
                '"><svg viewBox="0 0 100 100" width="88"><path fill="' +
                C.colors[i % 2] +
                '" stroke="#342e54" stroke-width="3" d="M30 56L17 97L37 89L46 98L55 59L67 98L78 90L92 97L75 54Z"/><circle cx="50" cy="43" r="40" fill="#ffd166" stroke="#342e54" stroke-width="3"/><circle cx="50" cy="43" r="33" fill="#fff5e4" stroke="#342e54" stroke-dasharray="3 5"/><text x="50" y="56" font-size="40" text-anchor="middle">' +
                icon +
                "</text></svg><br>" +
                title +
                "<br><small>" +
                text +
                "</small></div>"
              : "",
          )
          .join("") +
        "</div>",
    )
  );
}
function finish(winner, matched = 0, total = 0) {
  let bonus = G?.bonus,
    id = G?.id || S.active;
  if (!id || (!bonus && S.done.includes(id))) return;
  let a = find(id),
    r = G ? G.prior : S.round,
    earned;
  S.matches += total ? matched : 0;
  S.total += total;
  let reward = "";
  if (winner != null) {
    S.points[winner] += 5;
    if (a.game) S.wins[winner]++;
    reward =
      nameOf(winner) +
      " gets to " +
      pick([
        "pick the next snack",
        "choose the next photo pose",
        "pick the next song",
        "receive a compliment",
        "choose dessert",
      ]) +
      "!";
  }
  if (bonus) {
    S.bonus++;
    S.round = r;
  } else {
    S.points = S.points.map((n) => n + (S.double ? 20 : 10));
    S.double = false;
    S.done.push(id);
    S.visits.push(S.zone);
    S.turn = 1 - S.turn;
    S.active = null;
    S.round = {};
    if (S.done.length === S.goal) S.end = Date.now();
  }
  S.game = G = null;
  const m = {
    id,
    title: a.title,
    icon: a.icon,
    loc: C.places[S.zone],
    time: Date.now(),
    photos: bonus ? [] : r.photos || [],
    winner,
    caption: bonus
      ? ""
      : [
          r.reaction,
          ...[0, 1].map((i) =>
            +r["rating" + i] ? S.names[i] + " " + r["rating" + i] + "/10" : "",
          ),
        ]
          .filter(Boolean)
          .join(" · "),
  };
  S.book.unshift(m);
  earned = m.earned = award(id);
  celebrate();
  if (!bonus && S.done.length < S.goal && Math.random() < 0.34)
    S.event = Math.floor(Math.random() * events.length);
  go(bonus ? "games" : "prize");
  modal(
    '<div class="big">' +
      a.icon +
      "</div><h2>" +
      esc(a.title) +
      "</h2>" +
      (bonus ? "Bonus round complete" : "Piece " + S.done.length + " collected!") +
      "<p>" +
      reward +
      "</p>" +
      earned.join("<br>") +
      primary("Continue", "continue") +
      btn("Add a memory", "memories"),
  );
}
const events = [
  ["Double points", "Next adventure is worth 20 each."],
  ["Free reroll", "An extra token for the next spinner."],
  ["Snack break", "Hydrate and split a snack if you like."],
  ["Plot twist", "Do your best impression of each other."],
  ["Switch roles", "The previous spinner goes again."],
  ["Bonus photo", "Try a movie-poster pose."],
  ["Secret challenge", "Sneak a compliment into your next sentence."],
  ["Compliment break", "Name a tiny detail you appreciate."],
  ["Lucky spin", "Five bonus points each!"],
  ["Mystery question", "What would today’s movie title be?"],
  ["Choose your own adventure", "Choose instead of spinning."],
];
function eventCard() {
  let i = S.event;
  delete S.event;
  if (i == null) return go("spin");
  if (i === 0) S.double = true;
  if (i === 1) S.tokens[S.turn]++;
  if (i === 4) S.turn = 1 - S.turn;
  if (i === 8) S.points = S.points.map((v) => v + 5);
  go("spin");
  modal(
    '<div style="animation:' +
      ["pop", "flip", "bob", "rotate", "rise", "pulse", "drift", "fade", "pop", "flip", "rise"][i] +
      " " +
      (0.4 + i * 0.055) +
      's"><div class="big">🎲</div><h2>' +
      events[i][0] +
      "</h2>" +
      events[i][1] +
      "</div>" +
      primary("Got it", i === 10 ? "alt" : "close"),
  );
}
function route() {
  const coords = [
    [55, 67],
    [143, 126],
    [243, 96],
    [291, 196],
  ];
  return (
    progress() +
    panel(
      "🗺️",
      "Island trail",
      `<svg viewBox="0 0 350 242" style="background:#83d8eb;border-radius:20px"><path fill="#96d59a" stroke="#368a7e" stroke-width="4" d="M-4 23L70 4l49 27 41 -15 62 30 25 -12 41 31 -9 29 45 21 -19 32 35 61 -52 20 -44 -44 -30 -5 -43 -33 -30 22 -70 -39 -48 -6Z"/><path d="M55 67Q73 127 143 126T243 96T291 196" fill="none" stroke="#342e54" stroke-width="4" stroke-dasharray="4 8">${reduced ? "" : '<animate attributeName="stroke-dashoffset" to="-24" dur="2s" repeatCount="indefinite"/>'}</path>
 ${coords.map(([x, y], i) => `<g transform="translate(${x} ${y})" font-size="22" data-act="zone" data-v="${i}" opacity="${S.visits.includes(i) || S.zone === i ? 1 : 0.65}"><circle r="19" fill="#fff5e4"/><text style="animation:pop .6s" text-anchor="middle" y="8">${S.visits.includes(i) ? "✅" : i === 3 ? "🔒" : i + 1}</text><text y="34" text-anchor="middle" font-size="11">${esc(C.places[i])}</text></g>`).join("")}
 <text x="${coords[S.zone][0] - 14}" y="${coords[S.zone][1] - 23}" font-size="29" style="animation:bob 1s infinite alternate">${S.avatars[S.turn]}</text></svg><p>Choose where you are</p>` +
        C.places
          .map((l, i) =>
            btn((S.visits.includes(i) ? "✓ " : "") + esc(l), "zone", i, i === S.zone ? "on" : ""),
          )
          .join("") +
        '<label>Scenic stop<select id="scenic">' +
        opts(C.scenic, C.spots[3], true) +
        "</select></label>" +
        btn("✉ Mystery prize", "prize"),
    )
  );
}
