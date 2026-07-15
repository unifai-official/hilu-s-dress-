/* ---------------- Data ---------------- */
const IMG = "images/";
const BRANDS = [
  {
    id: "rat-boa",
    name: "Rat & Boa",
    logo: IMG + "logos/rat-boa.png",
    items: [
      { name: "Absinthe Dress", imgs: img("rat-boa", "absinthe", 5) },
      { name: "Antonella Dress", imgs: img("rat-boa", "antonella", 4) },
      { name: "Sirena Dress",    imgs: img("rat-boa", "sirena", 3) },
      { name: "Marlowe Suit",    imgs: img("rat-boa", "marlowe", 4) },
      { name: "Cypress Set",     imgs: img("rat-boa", "cypress", 2) },
    ],
  },
  {
    id: "rococo-sand",
    name: "Rococo Sand",
    logo: IMG + "logos/rococo-sand.png",
    items: [
      { name: "Rococo Sand Gown", imgs: img("rococo-sand", "rococo", 3) },
    ],
  },
  {
    id: "misa",
    name: "MISA",
    logo: IMG + "logos/misa.png",
    items: [
      { name: "MISA Dress", imgs: img("misa", "misa", 3) },
    ],
  },
  {
    id: "katie-may",
    name: "Katie May",
    logo: IMG + "logos/katie-may.png",
    items: [
      { name: "Katie May Gown", imgs: img("katie-may", "katiemay", 3) },
    ],
  },
  {
    id: "natalie-rolt",
    name: "Natalie Rolt",
    logo: IMG + "logos/natalie-rolt.png",
    items: [
      { name: "Natalie Rolt · Look I",  imgs: img("natalie-rolt", "natalie-a", 3) },
      { name: "Natalie Rolt · Look II", imgs: img("natalie-rolt", "natalie-b", 3) },
    ],
  },
];

function img(folder, base, n) {
  const a = [];
  for (let i = 1; i <= n; i++) a.push(`${IMG}${folder}/${base}-${i}.png`);
  return a;
}

/* -------------- Lightbox state -------------- */
let lbList = [];
let lbIndex = 0;
const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");

function openLightbox(list, index) {
  lbList = list; lbIndex = index;
  lbImg.src = list[index];
  lb.classList.add("open");
  lb.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeLightbox() {
  lb.classList.remove("open");
  lb.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
function lbStep(d) {
  lbIndex = (lbIndex + d + lbList.length) % lbList.length;
  lbImg.src = lbList[lbIndex];
}
document.getElementById("lbClose").onclick = closeLightbox;
document.getElementById("lbPrev").onclick = () => lbStep(-1);
document.getElementById("lbNext").onclick = () => lbStep(1);
lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
document.addEventListener("keydown", (e) => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") lbStep(1);   // rtl-friendly
  if (e.key === "ArrowRight") lbStep(-1);
});

/* -------------- Build a slider card -------------- */
function buildCard(item, brandName) {
  const card = document.createElement("article");
  card.className = "card";

  const slider = document.createElement("div");
  slider.className = "slider";

  const track = document.createElement("div");
  track.className = "slider-track";

  item.imgs.forEach((src, i) => {
    const slide = document.createElement("div");
    slide.className = "slide";
    const im = document.createElement("img");
    im.loading = "lazy";
    im.src = src;
    im.alt = `${item.name} — ${i + 1}`;
    im.addEventListener("click", () => openLightbox(item.imgs, i));
    slide.appendChild(im);
    track.appendChild(slide);
  });
  slider.appendChild(track);

  const multi = item.imgs.length > 1;

  // counter
  const counter = document.createElement("div");
  counter.className = "counter";
  slider.appendChild(counter);

  // buttons (rtl: prev sits on the right)
  const prev = document.createElement("button");
  prev.className = "slider-btn prev"; prev.innerHTML = "&#8249;";
  const next = document.createElement("button");
  next.className = "slider-btn next"; next.innerHTML = "&#8250;";
  slider.appendChild(prev); slider.appendChild(next);

  // dots
  const dots = document.createElement("div");
  dots.className = "dots";
  const dotEls = item.imgs.map((_, i) => {
    const d = document.createElement("button");
    d.className = "dot-i";
    d.addEventListener("click", () => go(i));
    dots.appendChild(d);
    return d;
  });
  if (multi) slider.appendChild(dots);

  let idx = 0;
  function render() {
    track.style.transform = `translateX(-${idx * 100}%)`; // slider forced LTR in CSS
    dotEls.forEach((d, i) => d.classList.toggle("active", i === idx));
    counter.textContent = `${idx + 1} / ${item.imgs.length}`;
    prev.disabled = idx === 0;
    next.disabled = idx === item.imgs.length - 1;
  }
  function go(i) { idx = Math.max(0, Math.min(item.imgs.length - 1, i)); render(); }
  prev.addEventListener("click", () => go(idx - 1));
  next.addEventListener("click", () => go(idx + 1));

  // swipe (rtl aware)
  let x0 = null;
  slider.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  slider.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) go(dx < 0 ? idx - 1 : idx + 1);
    x0 = null;
  });

  if (!multi) { counter.style.display = "none"; }
  render();

  const meta = document.createElement("div");
  meta.className = "card-meta";
  meta.innerHTML = `<span class="card-name">${item.name}</span><span class="card-brand">${brandName}</span>`;

  card.appendChild(slider);
  card.appendChild(meta);
  return card;
}

/* -------------- Render brands -------------- */
const brandsRoot = document.getElementById("brands");

BRANDS.forEach((brand) => {
  const section = document.createElement("section");
  section.className = "brand-section";
  section.id = "brand-" + brand.id;
  section.dataset.brand = brand.id;

  const head = document.createElement("div");
  head.className = "brand-head";
  head.innerHTML = `
    <img class="brand-logo" src="${brand.logo}" alt="${brand.name}" />
    <div class="brand-name">${brand.name}</div>
    <div class="brand-count">${brand.items.length} ${brand.items.length === 1 ? "piece" : "pieces"}</div>`;
  section.appendChild(head);

  const grid = document.createElement("div");
  grid.className = "grid" + (brand.items.length === 1 ? " single" : "");
  brand.items.forEach((it) => grid.appendChild(buildCard(it, brand.name)));
  section.appendChild(grid);

  brandsRoot.appendChild(section);
});

/* -------------- Tabs -------------- */
const tabbar = document.getElementById("tabbar");
const tabsData = [{ id: "all", name: "הכל" }, ...BRANDS.map((b) => ({ id: b.id, name: b.name }))];

const tabEls = tabsData.map((t, i) => {
  const btn = document.createElement("button");
  btn.className = "tab" + (i === 0 ? " active" : "");
  btn.textContent = t.name;
  btn.addEventListener("click", () => selectTab(t.id, btn));
  tabbar.appendChild(btn);
  return btn;
});

function selectTab(id, btn) {
  tabEls.forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  document.querySelectorAll(".brand-section").forEach((sec) => {
    sec.style.display = (id === "all" || sec.dataset.brand === id) ? "" : "none";
  });
  revealCards();
  const y = document.getElementById("brands").offsetTop - 120;
  window.scrollTo({ top: id === "all" ? 0 : y, behavior: "smooth" });
  if (window.innerWidth <= 720) tabbar.classList.add("collapsed");
}

/* -------------- Reveal on scroll -------------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.12 });

function revealCards() {
  document.querySelectorAll(".card").forEach((c) => {
    if (c.closest(".brand-section").style.display === "none") return;
    io.observe(c);
  });
}
revealCards();

/* -------------- Mobile menu toggle -------------- */
const menuToggle = document.getElementById("menuToggle");
menuToggle.addEventListener("click", () => tabbar.classList.toggle("collapsed"));
