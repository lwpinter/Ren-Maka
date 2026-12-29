let slide = 0,
  sceneTimer,
  track,
  yesSession = false,
  datePool = [],
  dateIdea = "",
  lineIndex = 0;
function story(html, night = false) {
  clearTimeout(sceneTimer);
  cleanup();
  cleanup = () => {};
  document.body.className = "story " + (night ? "night" : "dusk");
  $("nav").innerHTML = $("header").innerHTML = "";
  main.innerHTML = html;
  window.scrollTo(0, 0);
  hydrate();
  main.ontouchstart = null;
  main.ontouchend = null;
}
function locked() {
  return !S.goal || S.done.length !== S.goal;
}
function recap() {
  if (locked()) return;
  slide = 0;
  story(
    panel(
      "🌺",
      "Your favorite moments",
      [0, 1]
        .map(
          (i) =>
            "<label>" +
            nameOf(i) +
            '<select id="fav' +
            i +
            '">' +
            opts(["Choose a moment", ...S.book.map((m) => m.title)], 0) +
            "</select></label>",
        )
        .join("") +
        primary("Start Wrapped", "wrapped") +
        btn("Back", "prize"),
    ),
  );
}
function photosHTML(keys) {
  return keys
    .map(
      (k) =>
        '<img style="width:46%;max-height:29svh;object-fit:contain;animation:flip 1s" data-photo="' +
        esc(k) +
        '">',
    )
    .join("");
}
function wrapped() {
  if (locked()) return;
  const [x, y] = S.wins,
    imgs = S.book.flatMap((m) => m.photos);
  let slides = [
    [
      "Time together",
      Math.floor(elapsed() / 60) + "h " + (elapsed() % 60) + "m",
      S.names.map(esc).join(" + "),
    ],
    ["Island adventures", S.done.length, S.done.map((id) => find(id).icon).join(" ")],
    [
      "Most competitive",
      x === y ? "Evenly matched" : nameOf(+(y > x)),
      x + " to " + y + " mini-game wins",
    ],
    ["Mini-games won", x + y, x + y ? "Bragging rights earned." : "All on the same team."],
    [
      "Matching answers",
      S.matches + " / " + S.total,
      S.total ? "Only counting game answers." : "No comparisons played.",
    ],
    [
      "Funniest drawing",
      S.funny ? "Our masterpiece" : "No sketches today",
      S.funny ? photosHTML([S.funny]) : "🎨",
    ],
    ["In the scrapbook", photoCount() + " photos", S.book.length + " memories"],
    [
      "Secret missions",
      "🕵️",
      S.missions
        ? S.missions
            .map(
              (v, i) =>
                "<p>" +
                nameOf(i) +
                " · " +
                esc(v) +
                "</p>" +
                btn(S.missionDone[i] ? "✓ Completed" : "Mark complete", "mission", i),
            )
            .join("")
        : "No secret assignments today.",
    ],
    [
      "Favorite moments",
      "⭐",
      S.favorites.map((t, i) => "<p>" + nameOf(i) + " · " + esc(t) + "</p>").join(""),
    ],
    [
      "One unforgettable day",
      "",
      imgs.length ? photosHTML(imgs) : '<img src="assets/images/postcard.svg">',
    ],
  ];
  let [t, value, body] = slides[slide];
  story(
    '<div class="panel" style="background:' +
      ["#ffd166", "#ffd6e0", "#7ed6c4", "#ffb088", "#bde9fa"][slide % 5] +
      '"><b>OUR ADVENTURE WRAPPED</b><progress max="10" value="' +
      (slide + 1) +
      '"></progress><h2>' +
      t +
      '</h2><div class="title big">' +
      value +
      "</div><div>" +
      body +
      "</div>" +
      btn("‹", "prev") +
      btn(slide === 9 ? "But there’s still one last thing…" : "Next ›", "next") +
      "</div>" +
      btn("Return to map", "map"),
  );
  let start;
  main.ontouchstart = (e) => (start = e.touches[0].clientX);
  main.ontouchend = (e) => {
    let d = e.changedTouches[0].clientX - start;
    if (Math.abs(d) > 65) finalActions[d < 0 ? "next" : "prev"]();
  };
}
function envelope() {
  if (locked()) return;
  story(
    panel(
      "",
      "Congratulations!",
      '<div style="font-size:104px;animation:bob 2s infinite alternate;color:#f2a522">✉︎</div><h3>You survived an entire adventure with me.</h3><p>And somehow, you’re still here.</p><div style="animation:fade 1s 2.5s both"><p>There’s just one more challenge.</p>' +
        primary("Open Your Final Surprise", "openLetter") +
        "</div>" +
        btn("Back to postcard", "prize"),
    ),
  );
}
function openLetter() {
  if (locked()) return;
  if (C.music && local(C.music) && S.sound) {
    track = new Audio(C.music);
    track.play().catch(() => {});
  }
  let frames = [
    ...S.book.flatMap((m) => m.photos),
    ...personal(),
    ...S.art,
    ...S.book.filter((m) => m.funny).map((m) => ({ text: m.funny })),
  ];
  if (!frames.length) frames = ["assets/images/postcard.svg"];
  let i = 0;
  function show() {
    let frame = frames[i++];
    if (!frame) {
      lineIndex = 0;
      letter();
      return;
    }
    story(
      '<div class="paper" style="animation:fade 1.6s">' +
        (frame.text
          ? '<p class="pen">' + esc(frame.text) + "</p>"
          : '<img data-photo="' + esc(frame) + '">') +
        "</div>" +
        btn("Read the letter", "letter"),
    );
    rain("🌸");
    sceneTimer = setTimeout(show, 2400);
  }
  main.style.transition = "opacity .7s";
  main.style.opacity = 0;
  sceneTimer = setTimeout(() => {
    main.style.opacity = 1;
    show();
  }, 750);
}
function letter() {
  if (locked()) return;
  const line = C.letter[lineIndex++];
  if (line === undefined) return question();
  const pause = lineIndex === C.letter.length - 1 ? 3000 : 0;
  story(
    '<div class="line" style="color:white">' +
      esc(line.replaceAll("{her}", S.names[1])) +
      "</div>" +
      (track ? btn("♫ Sound", "music") : ""),
    lineIndex >= Math.ceil(C.letter.length / 3),
  );
  rain("🌸");
  sceneTimer = setTimeout(letter, Math.max(3200, line.length * 64) + pause);
}
function question() {
  if (locked()) return;
  story(
    '<h1 style="font:normal clamp(36px,7svh,62px) Georgia;animation:fade 2s">WILL YOU GO OUT WITH ME?</h1>' +
      ["Yes ❤️", "Let me think about it", "No"].map((t, i) => primary(t, "answer", i)).join(""),
    true,
  );
}
function answer(i) {
  if (locked()) return;
  track?.pause();
  track = null;
  if (i !== 0)
    return story(
      panel(
        "🌙",
        i === 1 ? "Take your time. There’s no pressure." : "That’s completely okay.",
        (i === 1
          ? "I’m just really happy I got to spend today with you."
          : "I appreciate you being honest with me, and I’m still really glad we got to make these memories.") +
          primary("Our scrapbook", "memories"),
      ),
      true,
    );
  yesSession = true;
  story(
    '<div class="paper" style="animation:flip 1s"><img src="assets/images/postcard.svg"><b>ACHIEVEMENT UNLOCKED</b><h2>She Said Yes!</h2><div style="animation:fade 1s 1.5s both">Okay, good.<p>Because that would’ve been a really awkward drive home.</p></div><div style="animation:fade 1s 4.5s both">Now I actually have to plan a date.<h3>Chapter One Complete.</h3>Our next adventure starts here.' +
      primary("Our next spin", "dateWheel") +
      btn("Scrapbook", "memories") +
      "</div></div>",
    true,
  );
  celebrate();
  rain("💗");
  rain("🌸");
  if (!reduced)
    for (let j = 0; j < 6; j++)
      setTimeout(() => {
        let x = Math.random() * 90,
          y = Math.random() * 55;
        for (let n = 0; n < 22; n++) {
          let star = document.createElement("span");
          star.className = "particle";
          star.textContent = "✦";
          star.style.cssText = "left:" + x + "vw;top:" + y + "vh;color:#ffd166;animation:none";
          document.body.append(star);
          star.animate(
            [
              { transform: "translate(0,0)" },
              {
                transform:
                  "translate(" + Math.cos(n * 2.4) * 110 + "px," + Math.sin(n * 2.4) * 110 + "px)",
                opacity: 0,
              },
            ],
            1100,
          );
          setTimeout(() => star.remove(), 1050);
        }
      }, j * 550);
}
function dateWheel() {
  if (!yesSession) return;
  datePool = shuffle(C.dates).slice(0, 8);
  story(
    "<h2>Next time, on Oahu</h2>" +
      wheel(
        datePool.map((t, i) => ({ icon: i + 1 })),
        "dateSpin",
      ) +
      panel("", "", datePool.map((t, i) => i + 1 + ". " + esc(t)).join(" · ")) +
      btn("Scrapbook", "memories"),
    true,
  );
}
function invite() {
  const [a, b] = S.points;
  story(
    panel(
      "💌",
      esc(dateIdea),
      (a === b ? "Pick together" : nameOf(+(b > a)) + " picks the time") +
        '<label>Location<input id="where" value="Honolulu, Oahu"></label><label>Hawaii date and time<input type="datetime-local" id="when"></label>' +
        btn("Invitation PNG", "png") +
        btn("Calendar .ics", "ics") +
        btn("Spin again", "dateWheel") +
        btn("Scrapbook", "memories"),
    ),
    true,
  );
}
async function makeDate(ics) {
  if (!yesSession) return;
  const where = $("#where").value.trim(),
    when = $("#when").value;
  if (!where || !when) return toast("Choose a place and time first");
  const d = new Date(when + ":00-10:00");
  if (ics) {
    const fmt = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const safe = (s) => s.replace(/([,;\\])/g, "\\$1").replace(/\r?\n/g, "\\n");
    return download(
      new Blob(
        [
          [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//One More Spin//EN",
            "BEGIN:VEVENT",
            "UID:" + Date.now() + "@onemorespin",
            "DTSTAMP:" + fmt(new Date()),
            "DTSTART:" + fmt(d),
            "DTEND:" + fmt(new Date(+d + 7200000)),
            "SUMMARY:" + safe(dateIdea),
            "LOCATION:" + safe(where),
            "DESCRIPTION:" + safe(C.messages.invite),
            "END:VEVENT",
            "END:VCALENDAR",
            "",
          ].join("\r\n"),
        ],
        { type: "text/calendar" },
      ),
      "next-adventure.ics",
    );
  }
  let c = newCanvas(900, 1200),
    ctx = c.getContext("2d");
  ctx.fillStyle = "#fff5e4";
  ctx.fillRect(0, 0, 900, 1200);
  ctx.drawImage(await loadPic("assets/images/postcard.svg"), 0, 0, 900, 600);
  ctx.fillStyle = "#342e54";
  ctx.textAlign = "center";
  [
    S.names.join(" + "),
    dateIdea,
    where,
    when.replace("T", " · ") + " HST",
    C.messages.invite,
  ].forEach((v, i) => {
    ctx.font = i === 1 ? "62px Poster" : "56px Pen";
    ctx.fillText(v, 450, 710 + i * 100, 830);
  });
  savePNG(c, "our-next-adventure");
}
const finalActions = {
  recap,
  wrapped: () => {
    S.favorites = [0, 1].map((i) => $("#fav" + i).selectedOptions[0].textContent);
    save();
    wrapped();
  },
  mission: (i) => {
    S.missionDone[i] = !S.missionDone[i];
    save();
    wrapped();
  },
  prev: () => {
    if (slide) slide--;
    wrapped();
  },
  next: () => {
    if (slide === 9) envelope();
    else {
      slide++;
      wrapped();
    }
  },
  openLetter,
  letter: () => {
    lineIndex = 0;
    letter();
  },
  answer: (v) => answer(+v),
  music: () => (track.paused ? track.play() : track.pause()),
  dateWheel,
  dateSpin: () => {
    let i = Math.floor(Math.random() * datePool.length);
    dateIdea = datePool[i];
    rotateTo(i, datePool.length, invite);
  },
  png: () => makeDate(false),
  ics: () => makeDate(true),
};
