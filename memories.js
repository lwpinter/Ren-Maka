const database = new Promise((ok, no) => {
  const req = indexedDB.open("one-more-spin-media", 1);
  req.onupgradeneeded = () => req.result.createObjectStore("photos");
  req.onsuccess = () => ok(req.result);
  req.onerror = () => no(req.error);
});
async function db(mode, key, blob) {
  let base = await database;
  return new Promise((ok, no) => {
    let tx = base.transaction("photos", "readwrite"),
      store = tx.objectStore("photos");
    let req = mode === "put" ? store.put(blob, key) : store[mode](key);
    tx.oncomplete = () => ok(req.result);
    tx.onabort = () => no(tx.error);
  });
}
const personal = () => [...C.photos, ...S.personal];
const photoCount = () => S.book.reduce((a, m) => a + m.photos.length, 0);
function archivePhotos() {
  const photos = S.round.photos;
  if (photos?.length)
    S.book.unshift({
      icon: "📸",
      title: "Along the way",
      photos,
      earned: [],
      loc: C.places[S.zone],
      time: Date.now(),
    });
}
function photoUI(m, i = "r") {
  return (
    "<div>" +
    (m.photos ??= [])
      .map(
        (k) =>
          '<img style="width:100%" alt="Memory" data-photo="' +
          esc(k) +
          '">' +
          btn("↓ Save", "download", k),
      )
      .join("") +
    '</div><label>📷 Camera or photos<input type="file" accept="image/*" multiple data-upload="' +
    i +
    '"></label>'
  );
}
function imageFile(k) {
  return k.startsWith("oms-") ? db("get", k) : Promise.resolve(k);
}
async function loadPic(k) {
  let src = await imageFile(k);
  if (!src || (typeof src === "string" && !local(src))) throw Error("Missing photo");
  let img = new Image();
  img.src = typeof src === "string" ? src : URL.createObjectURL(src);
  try {
    await img.decode();
    return img;
  } finally {
    if (typeof src !== "string") URL.revokeObjectURL(img.src);
  }
}
function hydrate() {
  document.querySelectorAll("[data-photo]").forEach(async (el) => {
    try {
      let src = await imageFile(el.dataset.photo);
      if (!src || (typeof src === "string" && !local(src))) throw Error();
      if (typeof src === "string") el.src = src;
      else {
        let url = URL.createObjectURL(src);
        el.onload = el.onerror = () => URL.revokeObjectURL(url);
        el.src = url;
      }
    } catch {
      el.alt = "Photo unavailable";
    }
  });
}
function newCanvas(w, h) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
async function putCanvas(c) {
  try {
    let key = prefix + Date.now() + "-" + Math.random();
    let blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9));
    if (!blob) throw Error();
    await db("put", key, blob);
    return key;
  } catch {
    toast("Unable to store photo. Check device storage.");
  }
}
async function upload(el) {
  const id = el.dataset.upload,
    target = id === "dev" ? S.personal : id === "r" ? (S.round.photos ??= []) : S.book[id].photos;
  for (let file of el.files) {
    try {
      let url = URL.createObjectURL(file),
        im = new Image();
      im.src = url;
      try {
        await im.decode();
      } finally {
        URL.revokeObjectURL(url);
      }
      const scale = Math.min(1, 1500 / Math.max(im.width, im.height)),
        c = newCanvas(im.width * scale, im.height * scale);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      let key = await putCanvas(c);
      if (key) target.push(key);
    } catch {
      toast("Unable to read photo. Try JPEG or PNG.");
    }
  }
  if (id !== "r" && id !== "dev") award();
  save();
  render();
}
function download(blob, file) {
  if (!blob) return toast("File unavailable");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const savePNG = (c, file) => c.toBlob((b) => download(b, file + ".png"));
function scrapbook() {
  return (
    panel(
      "📔",
      "Our scrapbook",
      S.book.length
        ? btn("Collage PNG", "collage") + btn("Export book", "export")
        : "Your first adventure goes here.",
    ) +
    S.book
      .map(
        (m, i) =>
          `<article class="paper" style="animation:flip .5s"><h3>${m.icon} ${esc(m.title)}</h3><small>${esc(m.loc)} · ${new Date(m.time).toLocaleString()}<br>${m.winner == null ? "Together" : nameOf(m.winner) + " won"} · ${esc(m.earned.join(", "))}</small>${photoUI(m, i)}${m.id === "booth" && m.photos.length >= 4 ? btn("Photo strip", "strip", i) : ""}${["caption", "funny", "note"].map((k, j) => `<input class="pen" data-mem="${i}" data-key="${k}" placeholder="${["Caption", "Funny moment", "Personal note"][j]}" value="${esc(m[k] || "")}">`).join("")}${btn("Delete memory", "remove", i)}</article>`,
      )
      .join("") +
    S.art
      .map((k) => '<img width="45%" data-photo="' + k + '">' + btn("Save portrait", "download", k))
      .join("")
  );
}
async function collage(strip) {
  const list = strip
    ? strip.slice(0, 4).map((k, i) => [k, ["Normal", "Funny", "Dramatic", "Cute"][i]])
    : S.book
        .flatMap((m) =>
          (m.photos.length ? m.photos : ["assets/images/postcard.svg"]).map((k) => [
            k,
            m.caption || m.title,
          ]),
        )
        .slice(0, 40);
  const cols = strip ? 1 : Math.min(3, list.length),
    c = newCanvas(cols * 420, Math.ceil(list.length / cols) * 420 + 90),
    x = c.getContext("2d");
  x.fillStyle = "#ffb088";
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = "#342e54";
  x.font = "44px Poster";
  x.fillText("ONE MORE SPIN 🌺", 22, 58);
  for (let [i, [k, t]] of list.entries()) {
    const a = (i % cols) * 420 + 10,
      b = Math.floor(i / cols) * 420 + 80;
    x.fillStyle = "white";
    x.fillRect(a, b, 400, 400);
    try {
      let im = await loadPic(k),
        s = Math.min(380 / im.width, 320 / im.height);
      x.drawImage(
        im,
        a + 200 - (im.width * s) / 2,
        b + 170 - (im.height * s) / 2,
        im.width * s,
        im.height * s,
      );
    } catch {}
    x.fillStyle = "#342e54";
    x.font = "34px Pen";
    x.fillText(t, a + 16, b + 374, 368);
  }
  savePNG(c, strip ? "photo-strip" : "island-collage");
}
async function exportBook() {
  let html =
    "<meta charset=utf-8><title>Our scrapbook</title><style>body{text-align:center;background:#fff5e4;color:#342e54;font:20px sans-serif}img{max-width:90%;max-height:65vh}article{padding:20px;background:white;margin:30px;break-inside:avoid}</style><h1>One More Spin</h1>";
  for (let m of [...S.book, { title: "Portraits", photos: S.art, earned: [] }]) {
    html +=
      "<article><h2>" +
      esc(m.title) +
      "</h2>" +
      [
        m.loc,
        m.time && new Date(m.time).toLocaleString(),
        m.winner != null && S.names[m.winner],
        ...m.earned,
        m.caption,
        m.funny,
        m.note,
      ]
        .filter(Boolean)
        .map((v) => "<p>" + esc(v) + "</p>")
        .join("");
    for (let k of m.photos) {
      let b = await imageFile(k);
      if (b)
        html +=
          '<img src="' +
          (await new Promise((ok) => {
            let r = new FileReader();
            r.onload = () => ok(r.result);
            r.readAsDataURL(b);
          })) +
          '">';
    }
    html += "</article>";
  }
  download(new Blob([html], { type: "text/html" }), "scrapbook.html");
}
function prize() {
  const n = S.goal,
    cols = n % 4 === 0 ? 4 : Math.ceil(Math.sqrt(n)),
    rows = Math.ceil(n / cols);
  return (
    progress() +
    panel(
      "✉️",
      "Mystery postcard",
      '<div style="display:grid;grid-template-columns:repeat(' +
        cols +
        ',1fr);aspect-ratio:1.5;background:#342e54;border:6px solid white">' +
        Array.from({ length: rows * cols }, (_, i) =>
          i < S.done.length || S.done.length === n
            ? `<div style="background:url(assets/images/postcard.svg) ${(100 * (i % cols)) / Math.max(1, cols - 1)}% ${(100 * Math.floor(i / cols)) / Math.max(1, rows - 1)}% / ${100 * cols}% ${100 * rows}%;animation:flip .8s"></div>`
            : '<div style="border:1px dashed #fff6;display:grid;place-items:center;color:white">?</div>',
        ).join("") +
        "</div>" +
        (S.done.length === n
          ? '<p class="pen">Every little adventure brought us here.</p>' +
            primary("Open Adventure Wrapped", "recap")
          : "<p>🔒 " +
            (n - S.done.length) +
            " pieces left</p>" +
            primary("Keep going", "continue")),
    )
  );
}
