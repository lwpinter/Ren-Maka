const games = [
  ["draw", "🎨", "Picasso Challenge"],
  ["likely", "🤔", "Who’s More Likely To?"],
  ["rank", "🏆", "Blind Ranking"],
  ["know", "🔮", "How Well Do You Know Me?"],
  ["either", "⚖️", "This or That"],
  ["laugh", "😂", "Don’t Laugh"],
  ["lie", "🤥", "Two Truths and a Lie"],
  ["emoji", "💭", "Emoji Guess"],
  ["sentence", "💬", "Finish the Sentence"],
  ["match", "🍍", "Memory Match"],
  ["duel", "⚡", "Reaction Speed Duel"],
  ["secret", "🕵️", "Secret Mission"],
  ["truth", "🃏", "Truth or Dare"],
];
let G,
  gameFn = {},
  cleanup = () => {};
function arcade() {
  return panel(
    "🎮",
    "Pocket games",
    '<p>Play for bonus points. Pass the phone between turns.</p><div class="grid">' +
      games
        .map(([id, icon, t]) => btn('<span class="icon">' + icon + "</span>" + t, "bonus", id))
        .join("") +
      "</div>",
  );
}
function startGame(id, bonus = false) {
  G = S.game = { id, bonus, p: 0, answers: [], stage: "init", prior: S.round };
  S.round = {};
  go("playing");
}
function game() {
  const { id: k, p, answers: A } = G,
    a = find(k);
  gameFn = {};
  const action = (label, f, cl = "") => {
    let i = Object.keys(gameFn).length;
    gameFn[i] = f;
    return btn(label, "game", i, cl);
  };
  const next = (stage) => {
    G.stage = stage;
    render();
  };
  const done = (winner, match = 0, total = 0) => {
    G.result = [winner, match, total];
    next("result");
    celebrate();
  };
  const hand = (stage = "input") => {
    G.after = stage;
    next("pass");
  };
  const submit = (value) => {
    A[p] = value;
    if (!p) {
      G.p = 1;
      hand();
    } else reveal();
  };
  const reveal = () => {
    next("show");
    celebrate();
  };
  const wrap = (html) => panel(a.icon, a.title, html) + btn("Leave game", "exitGame");
  const input = (id, placeholder) =>
    `<input autocomplete="off" id="${id}" placeholder="${placeholder}" maxlength="140">`;
  const read = (id) => $("#" + id).value.trim();
  const head = "<h3>" + nameOf(p) + "</h3>";
  const compare = (html) =>
    '<div class="grid">' +
    [0, 1]
      .map(
        (i) =>
          '<div class="paper" style="margin:15px 0;padding:9px">' +
          nameOf(i) +
          "<hr>" +
          html(i) +
          "</div>",
      )
      .join("") +
    "</div>";
  if (G.stage === "result") {
    let [w, m, t] = G.result;
    return wrap(
      "<h2>" +
        (w == null ? "Team effort!" : nameOf(w) + " wins!") +
        "</h2>" +
        (t
          ? "<p>" +
            m +
            " / " +
            t +
            " matched · " +
            Math.round((m / t) * 100) +
            "%</p>Just for fun, based only on these answers."
          : "") +
        primary("Collect points", "collect"),
    );
  }
  if (G.stage === "pass")
    return wrap(
      "<h2>Pass to " +
        nameOf(p) +
        "</h2>Keep the screen private." +
        action("Ready", () => next(G.after), "primary"),
    );
  if (G.stage === "init") {
    if (k === "rank")
      return wrap(
        "Pick a category<br>" +
          Object.entries(groups)
            .map(([title, s]) =>
              action(title, () => {
                G.q = title;
                G.items = shuffle(split(s)).slice(0, 5);
                hand();
              }),
            )
            .join(""),
      );
    if (k === "truth")
      return wrap(
        "Skip anything, anytime. Only do what feels comfortable.<p>" +
          Object.keys(deck)
            .map((cat) =>
              action(cat, () => {
                G.cat = cat;
                next("deck");
              }),
            )
            .join("") +
          "</p>",
      );
    if (["likely", "either", "know", "sentence", "emoji", "lie", "draw", "secret"].includes(k)) {
      G.q =
        {
          likely: () =>
            "Who would " + pick(S.done.length < S.goal / 2 ? likely.slice(12, 50) : likely) + "?",
          either: () => pick(either),
          know: () => pick(know),
          sentence: () => pick(finishers),
          emoji: () =>
            pick([
              "Movie",
              "Food",
              "Memory",
              "Location",
              "Dream date",
              "Something about your teammate",
            ]),
        }[k]?.() || "";
      if (k === "secret") G.tasks = S.missions || shuffle(missions).slice(0, 2);
      G.stage = "pass";
      G.after = "input";
      return game();
    }
  }
  if (k === "truth") {
    const draw = (i) => {
      G.card = pick(split(deck[G.cat][i]).filter((s) => s !== G.card));
      G.type = i;
      next("deck");
    };
    return wrap(
      "<b>" +
        G.cat +
        "</b><h2>" +
        nameOf(p) +
        "</h2>" +
        action("Truth", () => draw(0)) +
        action("Dare", () => draw(1)) +
        (G.card
          ? '<div class="paper pen">' +
            G.card +
            "</div>" +
            action("Skip", () => draw(G.type)) +
            action("Next player", () => {
              G.p = 1 - p;
              delete G.card;
              next("deck");
            }) +
            action("Finish round", () => done(), "primary")
          : "") +
        action("Categories", () => {
          delete G.card;
          next("init");
        }),
    );
  }
  if (k === "laugh") {
    G.q ??= pick(laughs);
    return wrap(
      "<h2>" +
        G.q +
        "</h2>Try to make each other laugh." +
        clockUI() +
        btn("Start " + C.timers.laugh + " seconds", "timer", C.timers.laugh) +
        "<p>Who won?</p>" +
        [0, 1, null].map((i) => action(i === null ? "Draw" : nameOf(i), () => done(i))).join(""),
    );
  }
  if (k === "duel") return duel(wrap, done, action);
  if (k === "match") return matchGame(wrap, done, action);
  if (G.stage === "show") {
    if (k === "draw")
      return wrap(
        compare(
          (i) =>
            `<img data-photo="${A[i]}">` +
            btn("Save", "download", A[i]) +
            "<p>" +
            G.awards[i] +
            "</p>" +
            action("Funniest", () => {
              S.art.push(...A);
              S.funny = A[i];
              done(i);
            }),
        ) + "Choose the funniest portrait.",
      );
    if (k === "rank")
      return wrap(
        compare((i) => A[i].map((v, j) => "<p>" + (j + 1) + ". " + v + "</p>").join("")) +
          action(
            "Compare",
            () => done(null, A[0].filter((v, i) => v === A[1][i]).length, 5),
            "primary",
          ),
      );
    if (k === "lie" || k === "emoji") {
      const writer = 1 - p,
        v = A[writer],
        lie = k === "lie",
        correct = G.guess === v.falseIndex;
      return wrap(
        (lie
          ? "<h2>" +
            (correct ? "Caught it!" : "Fooled you!") +
            "</h2>The lie · " +
            esc(v.list[v.falseIndex])
          : "<h2>" +
            esc(v.clue) +
            "</h2>Answer · " +
            esc(v.answer) +
            "<p>Guess · " +
            esc(G.guess) +
            "</p>") +
          (lie
            ? action("Continue", () => advance(correct), "primary")
            : action("Got it", () => advance(true)) + action("Miss", () => advance(false))),
      );
    }
    const eq = (a, b) => a.toLowerCase() === b.toLowerCase();
    let score = k === "know" ? A.map((v, i) => +eq(v.guess, A[1 - i].self)) : null;
    let same = score ? score[0] + score[1] : +eq(A[0], A[1]);
    return wrap(
      "<h3>" +
        esc(G.q) +
        "</h3>" +
        compare((i) =>
          score
            ? "Me · " +
              esc(A[i].self) +
              "<p>Guess · " +
              esc(A[i].guess) +
              "</p>" +
              (score[i] ? "✓" : "—")
            : esc(A[i]),
        ) +
        (same ? "✨ Match!" : "") +
        action(
          "Results",
          () =>
            done(
              score && score[0] !== score[1] ? score.indexOf(1) : null,
              same,
              k === "sentence" ? 0 : score ? 2 : 1,
            ),
          "primary",
        ),
    );
  }
  function advance(ok) {
    G.points ??= [0, 0];
    G.points[ok ? p : 1 - p]++;
    if (!G.second) {
      G.second = true;
      G.p = 1;
      hand();
    } else done(G.points[0] === 1 ? null : G.points.indexOf(2));
  }
  if (k === "lie" || k === "emoji") {
    const lie = k === "lie";
    if (G.stage === "guess") {
      const v = A[1 - p];
      return wrap(
        head +
          (lie
            ? "Spot the lie<p>" +
              v.list
                .map((s, i) =>
                  action(esc(s), () => {
                    G.guess = i;
                    reveal();
                  }),
                )
                .join("") +
              "</p>"
            : "<h3>" +
              G.q +
              '</h3><div class="big">' +
              esc(v.clue) +
              "</div>" +
              input("guess", "Your guess") +
              action("Reveal", () => {
                if (read("guess")) {
                  G.guess = read("guess");
                  reveal();
                }
              })),
      );
    }
    return wrap(
      head +
        (lie
          ? [0, 1, 2].map((i) => input("s" + i, "Statement " + (i + 1))).join("") +
            'Which is false?<select id="false"><option>1</option><option>2</option><option>3</option></select>'
          : G.q + input("clue", "Emoji clue") + input("answer", "Secret answer")) +
        action(
          "Hide & pass",
          () => {
            const list = lie ? [0, 1, 2].map((i) => read("s" + i)) : [read("clue"), read("answer")];
            if (list.some((x) => !x)) return toast("Fill every line first");
            A[p] = lie
              ? { list, falseIndex: +read("false") - 1 }
              : { clue: list[0], answer: list[1] };
            G.p = 1 - p;
            hand("guess");
          },
          "primary",
        ),
    );
  }
  if (k === "secret")
    return wrap(
      head +
        "<h2>" +
        esc(G.tasks[p]) +
        "</h2>Keep it secret until the recap." +
        action(
          "Hide mission",
          () => {
            S.missions = G.tasks;
            if (!p) {
              G.p = 1;
              hand();
            } else done();
          },
          "primary",
        ),
    );
  if (k === "draw") return drawing(wrap, head, action, submit);
  if (k === "rank") {
    const ranks = (A[p] ??= Array(5).fill(null)),
      i = ranks.filter(Boolean).length,
      items = p ? [...G.items].reverse() : G.items;
    return wrap(
      head +
        G.q +
        " · 1 is best. Ranks lock immediately.<h2>" +
        items[i] +
        "</h2>" +
        ranks
          .map((v, j) =>
            v
              ? "<p>" + (j + 1) + ". " + v + "</p>"
              : action(
                  j + 1 + ". Place here",
                  () => {
                    ranks[j] = items[i];
                    i === 4 ? submit(ranks) : render();
                  },
                  "primary",
                ),
          )
          .join(""),
    );
  }
  if (k === "either" || k === "likely")
    return wrap(
      head +
        (k === "likely" ? "<h2>" + esc(G.q) + "</h2>" : "") +
        '<div class="grid">' +
        (k === "likely" ? S.names : G.q.split("/"))
          .map((v) => action(esc(v), () => submit(v), "paper pen"))
          .join("") +
        "</div>",
    );
  return wrap(
    head +
      "<h2>" +
      esc(G.q) +
      "</h2>" +
      input("self", k === "know" ? "My answer" : "Finish the sentence") +
      (k === "know" ? input("guess", "My guess for them") : "") +
      action(
        "Lock in",
        () => {
          let self = read("self");
          if (self && (k !== "know" || read("guess")))
            submit(k === "know" ? { self, guess: read("guess") } : self);
        },
        "primary",
      ),
  );
}
function duel(wrap, done, action) {
  const pads = () =>
    [0, 1]
      .map(
        (i) =>
          '<button id="pad' +
          i +
          '" style="width:96%;height:24svh;touch-action:none;transform:rotate(' +
          (i ? 0 : 180) +
          'deg)">' +
          nameOf(i) +
          "</button>",
      )
      .join("");
  if (G.stage === "race") {
    requestAnimationFrame(() => {
      if (!$("#pad0")) return;
      let green = false,
        over = false;
      const delay = setTimeout(
        () => {
          green = true;
          for (let i of [0, 1]) {
            let el = $("#pad" + i);
            el.style.background = "#50e698";
            el.textContent = "TAP!";
          }
        },
        1500 + Math.random() * 3500,
      );
      cleanup = () => clearTimeout(delay);
      for (let i of [0, 1])
        $("#pad" + i).onpointerdown = (e) => {
          e.preventDefault();
          if (over) return;
          over = true;
          toast(green ? "Fast hands!" : "False start!");
          done(green ? i : 1 - i);
        };
    });
    return wrap("Hover opposite ends. Tap on green." + pads());
  }
  return wrap(
    "One player at each end. Hover above your pad and tap on green. Early taps lose." +
      action(
        "Ready",
        () => {
          nextRace();
        },
        "primary",
      ),
  );
  function nextRace() {
    G.stage = "race";
    render();
  }
}
function matchGame(wrap, done, action) {
  G.cards ??= shuffle([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]);
  G.found ??= [];
  G.moves ??= 0;
  G.start ??= Date.now();
  function update() {
    if ($("#elapsed")) $("#elapsed").textContent = Math.floor((Date.now() - G.start) / 1000) + "s";
  }
  let timer = setInterval(update, 500),
    wait;
  cleanup = () => {
    clearInterval(timer);
    clearTimeout(wait);
  };
  if (G.found.length === 12)
    return wrap(
      "<h2>" + G.moves + " moves · " + G.time + "s</h2>" + action("Celebrate", () => done()),
    );
  if (G.open?.length === 2)
    wait = setTimeout(() => {
      G.open = [];
      render();
    }, 800);
  return wrap(
    G.moves +
      ' moves · <span id="elapsed"></span><div style="display:grid;grid-template-columns:repeat(3,1fr)">' +
      G.cards
        .map((v, i) => {
          let up = G.open?.includes(i) || G.found.includes(i),
            photo = personal()[v];
          return action(
            up
              ? photo
                ? '<img style="height:47px" data-photo="' + esc(photo) + '">'
                : ["🌴", "🐢", "🌺", "🍍", "🌊", "🥥"][v]
              : "?",
            () => {
              if (up || G.open?.length === 2) return;
              (G.open ??= []).push(i);
              if (G.open.length === 2 && G.cards[G.open[0]] === v) {
                G.found.push(...G.open);
                G.open = [];
              }
              if (!G.open.length || G.open.length === 2) G.moves++;
              if (G.found.length === 12) {
                G.time = Math.floor((Date.now() - G.start) / 1000);
                celebrate();
              }
              render();
            },
            up ? "on icon" : "icon",
          );
        })
        .join("") +
      "</div>",
  );
}
function drawing(wrap, head, action, submit) {
  if (!S.round.end)
    return wrap(
      head +
        "Draw the other player in private." +
        action(
          "Start " + C.timers.draw + "s",
          () => {
            S.round.end = Date.now() + C.timers.draw * 1000;
            render();
          },
          "primary",
        ),
    );
  let canvas,
    ctx,
    history = [],
    busy = false;
  async function lock() {
    if (!canvas || busy || !G) return;
    busy = true;
    G.timeout = null;
    const key = await putCanvas(canvas);
    if (!key) {
      busy = false;
      return;
    }
    if (!G || !canvas.isConnected) return;
    delete G.sketch;
    G.awards ??= shuffle(
      split(
        "Most Wanted Suspect|Future Museum Exhibit|Emotionally Accurate|Please Never Draw Again|Clearly Drawn From Memory|Artistic License Revoked",
      ),
    ).slice(0, 2);
    S.round = {};
    submit(key);
  }
  requestAnimationFrame(() => {
    canvas = $("#paint");
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 600, 600);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    function pos(e) {
      let b = canvas.getBoundingClientRect();
      return [((e.clientX - b.left) * 600) / b.width, ((e.clientY - b.top) * 600) / b.height];
    }
    if (G.sketch) {
      const image = new Image();
      image.onload = () => ctx.drawImage(image, 0, 0);
      image.src = G.sketch;
    }
    canvas.onpointerup = () => {
      G.sketch = canvas.toDataURL("image/png");
      save();
    };
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      history.push(ctx.getImageData(0, 0, 600, 600));
      if (history.length > 15) history.shift();
      ctx.beginPath();
      ctx.strokeStyle = $("#color").value;
      ctx.lineWidth = +$("#width").value;
      ctx.moveTo(...pos(e));
      ctx.lineTo(...pos(e));
      ctx.stroke();
    };
    canvas.onpointermove = (e) => {
      if (canvas.hasPointerCapture(e.pointerId)) {
        ctx.lineTo(...pos(e));
        ctx.stroke();
      }
    };
    G.timeout = lock;
    tick();
  });
  return wrap(
    head +
      clockUI() +
      '<canvas id="paint" width="600" height="600" style="touch-action:none;width:min(100%,45svh)"></canvas><div class="row"><input style="width:60px;height:45px;padding:4px" type="color" id="color" value="#342e54"><input style="width:35%" type="range" min="2" max="48" value="8" id="width"></div>' +
      action("Erase", () => ($("#color").value = "#ffffff")) +
      action("Ink", () => ($("#color").value = "#342e54")) +
      action("Undo", () => {
        if (history.length) {
          ctx.putImageData(history.pop(), 0, 0);
          canvas.onpointerup();
        }
      }) +
      action("Hide drawing", lock, "primary"),
  );
}
