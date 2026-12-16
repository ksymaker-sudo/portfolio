const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const work = (id) => WORKS.find((w) => w.id === id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const time = (s) => (s >= 60 ? `${Math.floor(s / 60)}분 ${s % 60 ? (s % 60) + "초" : ""}`.trim() : `${s}초`);

/* 영상 열기 */
const dlg = $("player"), vid = $("pVideo"); let now = null, list = WORKS;
function show(id) {
  const w = work(id); now = id;
  vid.poster = `media/${id}.jpg`; vid.src = `media/${id}.mp4`;
  $("pTitle").textContent = w.title; $("pMeta").textContent = `${KINDS[w.kind]}, ${time(w.sec)}`; $("pDesc").textContent = w.desc;
  dlg.querySelector(".pl").classList.toggle("wide", w.wide);
  if (!dlg.open) dlg.showModal();
  stage.pause(); vid.play().catch(() => {});
}
const step = (d) => { const i = list.findIndex((w) => w.id === now); show(list[(i + d + list.length) % list.length].id); };
$("pPrev").onclick = () => step(-1); $("pNext").onclick = () => step(1); $("pClose").onclick = () => dlg.close();
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener("close", () => { vid.pause(); vid.removeAttribute("src"); vid.load(); if (!calm) stage.play().catch(() => {}); });
const playBtn = (id, eager) => { const w = work(id), b = el("button", { type: "button", className: "play" }, el("img", { src: `media/${id}.jpg`, alt: "", loading: eager ? "eager" : "lazy", width: w.wide ? 1280 : 540, height: w.wide ? 720 : 960 })); b.setAttribute("aria-label", `${w.title} 재생`); b.onclick = () => show(id); return b; };

/* 첫 화면 */
const stage = $("stage"), line = $("line"); let cur = -1, timer;
function pick(i, auto) {
  cur = i; const [id, text] = LINES[i];
  line.classList.remove("on"); line.textContent = text; void line.offsetWidth; line.classList.add("on");
  stage.poster = `media/${id}.jpg`; stage.src = `media/${id}_loop.mp4`; stage.setAttribute("aria-label", work(id).title + " 장면");
  if (!calm) stage.play().catch(() => {});
  [...$("picker").children].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  clearTimeout(timer); if (auto && !calm) timer = setTimeout(() => (dlg.open || document.hidden ? pick(cur, true) : pick((cur + 1) % LINES.length, true)), 6000);
}
LINES.forEach(([id, text], i) => { const b = el("button", { type: "button" }); b.style.backgroundImage = `url(media/${id}.jpg)`; b.setAttribute("aria-label", text); b.onclick = () => pick(i, false); $("picker").append(b); });
$("stageBtn").onclick = () => { list = WORKS; show(LINES[cur][0]); };
pick(0, true);

/* 대표작 */
CASES.forEach((c) => { const w = work(c.id);
  $("caseList").append(el("article", { className: "case" }, playBtn(c.id),
    el("div", {}, el("h3", { textContent: c.head }), el("p", { className: "kind", textContent: c.kind }), el("p", { className: "source" }, el("mark", { textContent: c.src })),
      el("dl", {}, ...[...c.rows, ["영상", `${w.title}, ${time(w.sec)}`]].map(([k, v]) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v }))))))); });

/* 전체 영상 */
const cards = WORKS.map((w) => { const a = el("article", { className: "card" + (w.wide ? " wide" : "") }, playBtn(w.id), el("h3", { textContent: w.title }), el("p", { className: "meta", textContent: time(w.sec) })); a.dataset.kind = w.kind; return a; });
$("grid").append(...cards);
const filters = [["all", "전체"], ...Object.entries(KINDS)].map(([k, t]) => { const n = k === "all" ? WORKS.length : WORKS.filter((w) => w.kind === k).length, b = el("button", { type: "button", textContent: `${t} ${n}` }); b.setAttribute("aria-pressed", k === "all");
  b.onclick = () => { list = k === "all" ? WORKS : WORKS.filter((w) => w.kind === k); cards.forEach((c) => (c.hidden = k !== "all" && c.dataset.kind !== k)); filters.forEach((f) => f.setAttribute("aria-pressed", f === b)); }; return b; });
$("filter").append(...filters);

/* 제안 콘티 */
BOARD.forEach(([t, l, m], i) => $("board").append(el("li", {}, el("img", { src: `img/on${i + 1}.jpg`, alt: `콘티 ${t}`, loading: "lazy", width: 1400, height: 788 }), el("p", { textContent: l }), el("span", { textContent: `${t}, ${m}` }))));
PLAN.forEach(([k, v]) => $("plan").append(el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v }))));
STACK.forEach(([k, t, v]) => $("stack").append(el("div", {}, el("dt", { textContent: k }), el("dd", {}, el("b", { textContent: t }), v))));

/* 그림 크게 보기 */
const zoom = $("zoom");
document.querySelectorAll("[data-full]").forEach((b) => { const im = b.querySelector("img"); b.setAttribute("aria-label", `${im.alt}, 크게 보기`); b.onclick = () => { $("zImg").src = b.dataset.full; $("zImg").alt = im.alt; zoom.showModal(); }; });
$("zClose").onclick = () => zoom.close(); zoom.addEventListener("click", (e) => { if (e.target !== $("zImg")) zoom.close(); });
document.querySelectorAll("[data-play]").forEach((b) => (b.onclick = () => { list = WORKS; show(b.dataset.play); }));
