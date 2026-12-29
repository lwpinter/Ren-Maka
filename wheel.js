function landscape() {
  const leaf = '<path d="M0 0Q50 -62 122 -7L94 -13L98 -6L78 -14L82 -6L58 -13L64 -7Q31 -14 0 0"/>';
  const palm =
    '<path d="M0 360Q85 96 0 0Q115 99 32 360"/>' +
    [-165, -120, -70, -20, 18, 62, 117, 165]
      .map((a) => '<g transform="rotate(' + a + ')">' + leaf + "</g>")
      .join("");
  return `<svg viewBox="0 0 420 850" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#68dfdb"/><stop offset=".6" stop-color="#178cb2"/><stop offset="1" stop-color="#295581"/></linearGradient>
 <linearGradient id="hill" x2=".2" y2="1"><stop stop-color="#657d89"/><stop offset="1" stop-color="#276f79"/></linearGradient></defs>
 <g data-act="sun" class="orb"><circle cx="343" cy="432" r="73" fill="#fff8b455"/><circle cx="343" cy="432" r="56" fill="#fff6bc"/></g>
 <g fill="#fff9ec" opacity=".8" data-act="cloud" style="animation:drift 16s infinite alternate"><path d="M-50 204q31 -29 47 -17q24 -62 65 -8q30 -9 46 25M246 292q14 -24 36 -14q21 -42 44 -9q18 -5 34 23M325 119q16 -25 35 -17q28 -53 63 -5l25 22"/></g>
 <path d="M-40 540V423l51 -17 29 31 27 2 76 61 56 -15 44 16 51 -45 23 -3 36 35 31 -9 56 21v80" fill="url(#hill)"/>
 <path fill="#399e8d" d="M0 448l49 21 64 52 153 -5 45 -33 22 17 66 -6 26 -34v99H0"/>
 <path d="M0 530H420V850H0Z" fill="url(#sea)"/>
 ${Array.from({ length: 34 }, (_, i) => `<path d="M${((i * 97) % 500) - 72} ${540 + i * 9}q27 -5 68 0t54 0" stroke="#fff9e9" stroke-width="${(i % 4) + 1}" fill="none" opacity=".45" style="animation:drift ${3 + (i % 5)}s -${i}s infinite alternate"/><rect x="${320 + 15 * Math.sin(i)}" y="${532 + i * 4}" width="${50 - i}" height="2" rx="2" fill="#ffe5a1" style="animation:pulse 1s -${i / 7}s infinite alternate"/>`).join("")}
 <path d="M0 647Q104 692 214 669T420 622V850H0" fill="#fff7dc" style="animation:bob 4s infinite alternate"/>
 <path d="M0 661Q104 706 214 683T420 636V850H0" fill="#ffc58e"/>
 <path d="M0 720Q115 675 420 738V850H0" fill="#ffac86"/>
 <g fill="#17425c" data-act="palm"><g transform="translate(12 314) rotate(12)">${palm}</g><g transform="translate(415 370) scale(-.83 .83) rotate(13)">${palm}</g></g>
 <g fill="#19616a">${[0, 420].map((x) => Array.from({ length: 12 }, (_, i) => `<ellipse cx="${x}" cy="862" rx="22" ry="${100 + 61 * Math.sin(i * 7)}" transform="rotate(${i * 16} ${x} 862)"/>`).join("")).join("")}</g>
 <g stroke="#342e54" stroke-width="2" fill="none" style="animation:drift 10s linear infinite alternate"><path d="M284 209q7 -4 12 4q3 -10 12 -9M310 216q4 -3 8 3q3 -8 8 -6M17 249q7 -5 13 4q3 -10 10 -9"/></g>
 ${[26, 378, 48].map((x, i) => `<g transform="translate(${x} ${[752, 713, 810][i]})" data-act="flower" data-v="${i}"><g style="animation:bob ${3 + i}s infinite alternate">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-10" rx="8" ry="12" transform="rotate(${a})" fill="#fff7ea"/>`).join("")}<circle r="6" fill="#ffd166"/></g></g>`).join("")}
 <text data-act="turtle" x="366" y="821" font-size="25">🐢</text></svg>`;
}
function wheel(items, act = "spin", label = "SPIN") {
  const n = items.length,
    d = 360 / n,
    r = 170,
    angle = Math.PI / n;
  return `<div class="wheel ${act ? "" : "preview"}"><svg viewBox="-200 -200 400 400"><circle r="196" fill="#fff5e4" stroke="#342e54" stroke-width="8"/><circle r="180" fill="#342e54"/>
 ${items.map((it, i) => `<g transform="rotate(${i * d})"><path d="${n === 1 ? "M0 -170a170 170 0 1 0 1 0Z" : `M0 0L${-r * Math.sin(angle)} ${-r * Math.cos(angle)}A170 170 0 0 1 ${r * Math.sin(angle)} ${-r * Math.cos(angle)}Z`}" fill="${[C.colors[0], "#ffd166", C.colors[1], "#ffb088", "#56ccf2", "#ffd6e0", "#ff9563", "#93dfad", "#a9abef"][i % 9]}" stroke="#342e54" stroke-width="3"/><text y="-103" text-anchor="middle" font-size="${Math.min(53, 510 / n)}">${it.icon}</text></g>`).join("")}
 ${Array.from({ length: 32 }, (_, i) => `<circle cy="-186" r="4.6" transform="rotate(${i * 11.25})" fill="${i % 2 ? "#ff7676" : "#ffd166"}" stroke="#342e54" stroke-width="1.8"/>`).join("")}</svg><div class="pointer"></div>${act ? btn(label, act) : '<div class="hub">🌺</div>'}</div>`;
}
let spinning = false,
  pool = [];
function rotateTo(index, n, finish) {
  if (spinning) return;
  spinning = true;
  const el = $(".wheel svg"),
    start = Date.now(),
    duration = reduced ? 220 : 4600,
    step = 360 / n,
    end = 2160 - index * step;
  let tick = 0;
  function frame() {
    const t = Math.min(1, (Date.now() - start) / duration),
      deg = end * (1 - (1 - t) ** 4 * (1 + 4 * t));
    el.style.transform = "rotate(" + deg + "deg)";
    if (Math.round(deg / step) !== tick) {
      tick = Math.round(deg / step);
      sound("tick");
    }
    if (t < 1) requestAnimationFrame(frame);
    else
      setTimeout(() => {
        spinning = false;
        navigator.vibrate?.(45);
        celebrate();
        finish();
      }, 350);
  }
  frame();
}
function available() {
  let valid = catalog.filter(
    (a) =>
      !S.done.includes(a.id) &&
      (!S.custom || S.custom.includes(a.id)) &&
      (a.zones.includes(S.zone) || S.locations?.[a.id] === S.zone) &&
      (!S.locations || S.locations[a.id] === undefined || S.locations[a.id] === S.zone) &&
      (S.mode !== 3 || a.indoor),
  );
  if (S.custom && S.ordered) valid.sort((a, b) => S.custom.indexOf(a.id) - S.custom.indexOf(b.id));
  return valid;
}
function board() {
  if (S.active) return activity();
  const list = available(),
    left = S.goal - S.done.length;
  const phase = Math.min(3, Math.floor((4 * S.done.length) / S.goal));
  const preferred = [
    ["hunt", "kind", "booth", "laugh", "emoji", "secret", "draw", "mini"],
    ["arcade", "food", "duel", "match", "lie", "rank", "basket"],
    ["outfit", "gift", "dessert", "either", "likely", "truth"],
    ["picnic", "senses", "know", "sentence", "truth", "draw"],
  ][phase];
  const priority = (a) => (preferred.includes(a.id) ? 3 : 0) + (S.mode === 4 && !a.cost ? 2 : 0);
  const ordered = (arr) => shuffle(arr).sort((a, b) => priority(b) - priority(a));
  const physical = ordered(list.filter((a) => !a.game)),
    portable = ordered(list.filter((a) => a.game));
  const size = Math.min(8, list.length);
  const featured = ordered(list.filter((a) => preferred.includes(a.id)));
  const candidates = [
    ...new Set([...featured.slice(0, 4), ...physical.slice(0, 4), ...portable, ...physical]),
  ];
  pool = S.ordered ? list.slice(0, 1) : shuffle(candidates.slice(0, size));
  const p = S.turn;
  return (
    progress() +
    scores() +
    (left === 0
      ? panel("✉️", "Every little adventure brought us here.", primary("See the postcard", "prize"))
      : `<div class="row">${btn("📍 " + esc(C.places[S.zone]) + " ▾", "map")}<span class="tag">${nameOf(p)}’s turn · ↻ ${S.tokens[p]}</span></div>` +
        (pool.length
          ? wheel(pool.map((a, i) => (i === 3 ? { icon: "❓" } : a))) +
            '<div class="progress">' +
            pool.map((a, i) => (i === 3 ? "❓ Mystery" : a.icon + " " + esc(a.title))).join(" · ") +
            "</div>"
          : panel("📍", "New neighborhood needed", primary("Choose a checkpoint", "map"))) +
        (list.length ? btn("Choose an alternative", "alt") : "") +
        (!S.missions && !S.done.length ? btn("Secret missions", "bonus", "secret") : ""))
  );
}
function selectActivity(id) {
  if (S.active && S.active !== id) archivePhotos();
  S.active = id;
  S.round = {};
  save();
  go("spin");
}
function spin() {
  if (!pool.length || S.active || S.done.length >= S.goal) return;
  const i = Math.floor(Math.random() * pool.length);
  S.active = pool[i].id;
  S.round = {};
  save();
  rotateTo(i, pool.length, () => go("spin"));
}
function alternatives() {
  const choices = available().filter((a) => a.id !== S.active);
  modal(
    "<h2>Change plans</h2>No penalty. Pick another or change neighborhoods." +
      choices.map((a) => btn(a.icon + " " + esc(a.title), "pick", a.id)).join("") +
      btn("Change area", "relocate"),
  );
}
function reroll() {
  if (!S.tokens[S.turn]) return;
  pool = shuffle(available().filter((a) => a.id !== S.active)).slice(0, 10);
  if (!pool.length) return alternatives();
  archivePhotos();
  S.tokens[S.turn]--;
  S.active = null;
  main.innerHTML = wheel(pool);
  spin();
}
