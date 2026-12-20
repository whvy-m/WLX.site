/* ============================================================
   neonz • Profile — hành vi trang
   Mọi tùy chỉnh (tên, link, ảnh nền, khung...) được lưu tự động
   vào localStorage/IndexedDB của trình duyệt.
   Mở bằng ?edit=1 để hiện bảng tùy chỉnh.
   ============================================================ */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const STORAGE_KEY = "neonz-profile";

// Chủ trang: mở bằng ?edit=1 một lần, trình duyệt sẽ ghi nhớ
// (người xem thường không bao giờ thấy nút chỉnh sửa)
const OWNER_KEY = "neonz-owner";
const canEditParam =
  new URLSearchParams(location.search).get("edit") === "1" ||
  ["#edit", "#edit=1"].includes(location.hash);
let canEdit = false;
try {
  if (canEditParam) localStorage.setItem(OWNER_KEY, "1");
  canEdit = canEditParam || localStorage.getItem(OWNER_KEY) === "1";
} catch {
  canEdit = canEditParam;
}

/* ---------- Trạng thái ---------- */
const DEFAULTS = {
  name: "neonz",
  handle: "neonz",
  bio: "Xin chào, mình là neonz ✨ Mình thích code, nghe nhạc và những buổi chiều ngắm hoa anh đào rơi.",
  palette: "palette-pink",
  frame: "gradient",
  font: "default",
  effect: "glow",
  moodText: "",
  musicTitle: "Sakura Memories",
  musicArtist: "neonz",
  musicUrl: "",
  badge: "none",
  cursor: "default",
  likeCount: 0,
  nameFont: "default",
  nameEffect: "solid",
  nameColor: "#ffffff",
  cardBorder: "#ffffff",
  discordId: "",
  discordStatus: "ngủ....",
  discordAvatar: "",
  links: { facebook: "", instagram: "", tiktok: "", discord: "", x: "" },
};

const FONTS = {
  default: {
    display: '"Quicksand", "Segoe UI", system-ui, sans-serif',
    body: '"Be Vietnam Pro", "Segoe UI", system-ui, sans-serif',
  },
  soft: {
    display: '"Nunito", "Segoe UI", system-ui, sans-serif',
    body: '"Nunito", "Segoe UI", system-ui, sans-serif',
  },
  classic: {
    display: '"Playfair Display", Georgia, serif',
    body: '"Be Vietnam Pro", "Segoe UI", system-ui, sans-serif',
  },
};

const BADGES = {
  og: { label: "OG", cls: "badge-og" },
  vip: { label: "VIP", cls: "badge-vip" },
  verified: { label: "✓", cls: "badge-verified" },
  premium: { label: "💎", cls: "badge-premium" },
};

const emojiCursor = (emoji) => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28'><text x='2' y='21' font-size='20'>${emoji}</text></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 14 14, auto`;
};

const CURSORS = {
  default: "auto",
  heart: emojiCursor("💗"),
  star: emojiCursor("✨"),
  flower: emojiCursor("🌸"),
  pickaxe: "var(--cursor-pickaxe)",
};

const NAME_FONTS = {
  cherry: '"Cherry Bomb One", cursive',
  pacifico: '"Pacifico", cursive',
  dancing: '"Dancing Script", cursive',
  pixelify: '"Pixelify Sans", monospace',
  bungee: '"Bungee", cursive',
  lobster: '"Lobster", cursive',
  fredoka: '"Fredoka", sans-serif',
  pressstart: '"Press Start 2P", monospace',
  caveat: '"Caveat", cursive',
  bangers: '"Bangers", cursive',
  anton: '"Anton", sans-serif',
  archivo: '"Archivo Black", sans-serif',
  playfair: '"Playfair Display", Georgia, serif',
  nunito: '"Nunito", sans-serif',
};

const NAME_EFFECTS = ["solid", "gradient", "neon", "toon", "pop", "gummy", "prism"];

const clone = (obj) => JSON.parse(JSON.stringify(obj));

function normalize(data) {
  return {
    ...clone(DEFAULTS),
    ...data,
    links: { ...DEFAULTS.links, ...(data?.links || {}) },
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return clone(DEFAULTS);
    delete saved.bg; // phiên bản cũ lưu ảnh nền trong localStorage
    return normalize(saved);
  } catch {
    return clone(DEFAULTS);
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* bỏ qua khi trình duyệt chặn lưu */
  }
}

/* ---------- Áp dụng lên trang ---------- */
function apply() {
  const name = state.name.trim() || DEFAULTS.name;
  const handle = state.handle.trim() || DEFAULTS.handle;
  const initial = name.charAt(0).toUpperCase() || "N";

  $("#name-text").textContent = name;
  $("#presence-name").textContent = name;
  $("#presence-handle").textContent = `@${handle}`;
  $("#presence-avatar").textContent = initial;
  $("#avatar-letter").textContent = initial;
  $("#bio").textContent = state.bio || DEFAULTS.bio;
  $("#track-title").textContent = state.musicTitle.trim() || DEFAULTS.musicTitle;
  $("#track-artist").textContent = state.musicArtist || "";

  // Pill Discord: avatar + trạng thái + hành vi khi bấm
  const pAvatar = $("#presence-avatar");
  if (state.discordAvatar) {
    pAvatar.textContent = "";
    pAvatar.classList.add("has-img");
    pAvatar.style.backgroundImage = `url("${state.discordAvatar}")`;
  } else {
    pAvatar.textContent = initial;
    pAvatar.classList.remove("has-img");
    pAvatar.style.backgroundImage = "";
  }
  $(".presence-status").textContent = state.discordStatus || DEFAULTS.discordStatus;
  $("#presence").title = state.discordId.trim() ? "Mở Discord của bạn" : "Bấm để copy username";
  document.title = `${name} • Profile`;

  // Tâm trạng
  const moodEl = $("#mood-text");
  const mood = state.moodText.trim();
  moodEl.textContent = mood || "Thêm tâm trạng...";
  moodEl.classList.toggle("empty", !mood);

  // Bảng màu
  document.body.classList.remove("palette-pink", "palette-purple", "palette-blue", "palette-none", "palette-white");
  document.body.classList.add(state.palette);
  $$(".swatch").forEach((s) => s.classList.toggle("active", s.dataset.palette === state.palette));

  // Khung avatar
  $("#avatar").dataset.frame = state.frame;
  const frameImg = $("#frame-img");
  const khungHinhThat = state.frame === "frostbloom";
  frameImg.hidden = !khungHinhThat;
  if (khungHinhThat && !frameImg.getAttribute("src")) frameImg.src = "assets/frost-bloom-anim.png";

  // Font chữ
  const font = FONTS[state.font] || FONTS.default;
  document.documentElement.style.setProperty("--font-display", font.display);
  document.documentElement.style.setProperty("--font-body", font.body);

  // Huy hiệu
  const badge = BADGES[state.badge] || null;
  const badgeEl = $("#name-badge");
  badgeEl.hidden = !badge;
  badgeEl.className = "badge" + (badge ? ` ${badge.cls}` : "");
  badgeEl.textContent = badge ? badge.label : "";

  // Con trỏ chuột
  document.body.style.cursor = CURSORS[state.cursor] || "auto";
  document.body.classList.toggle("cursor-pickaxe", state.cursor === "pickaxe");

  // Font / hiệu ứng / màu của tên
  $("#name-text").style.fontFamily = NAME_FONTS[state.nameFont] || "";
  NAME_EFFECTS.forEach((fx) => document.body.classList.toggle(`name-fx-${fx}`, state.nameEffect === fx));
  document.body.style.setProperty("--name-color", state.nameColor || "#ffffff");
  $$(".color-swatch").forEach((s) => s.classList.toggle("active", s.dataset.color === state.nameColor));

  // Màu viền khung card
  document.body.style.setProperty("--card-line", state.cardBorder || "#ffffff");

  // Link mạng xã hội
  $$(".social[data-key]").forEach((a) => {
    const url = state.links[a.dataset.key];
    a.href = url || "#";
    a.classList.toggle("empty", !url);
  });
}

/* ---------- Đồng bộ form ---------- */
function syncForm() {
  $("#in-name").value = state.name;
  $("#in-handle").value = state.handle;
  $("#in-bio").value = state.bio;
  $("#in-frame").value = state.frame;
  $("#in-font").value = state.font;
  $("#in-effect").value = state.effect;
  $("#in-badge").value = state.badge;
  $("#in-cursor").value = state.cursor;
  $("#in-music-title").value = state.musicTitle;
  $("#in-music-artist").value = state.musicArtist;
  $("#in-music").value = state.musicUrl;
  $("#in-mood").value = state.moodText;
  $("#in-discord-id").value = state.discordId;
  $("#in-discord-status").value = state.discordStatus;
  $("#in-discord-avatar").value = state.discordAvatar;
  $("#in-name-font").value = state.nameFont;
  $("#in-name-effect").value = state.nameEffect;
  $("#in-card-border").value = state.cardBorder || "#ffffff";
  $$("[data-link]").forEach((inp) => { inp.value = state.links[inp.dataset.link] || ""; });
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
}

/* ---------- Hiệu ứng nền: đốm sáng / hoa anh đào / tuyết ---------- */
function renderEffect() {
  const wrap = $("#particles");
  wrap.innerHTML = "";
  const type = state.effect;
  if (reduceMotion || type === "off") return;

  const count = type === "glow" ? 18 : 26;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");

    if (type === "glow") {
      const size = 4 + Math.random() * 8;
      el.className = "particle";
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.left = `${Math.random() * 100}%`;
      el.style.top = `${Math.random() * 100}%`;
      el.style.setProperty("--dur", `${10 + Math.random() * 12}s`);
      el.style.setProperty("--delay", `${-Math.random() * 10}s`);
      el.style.setProperty("--dx", `${(Math.random() - 0.5) * 60}px`);
      el.style.setProperty("--dy", `${-10 - Math.random() * 40}px`);
    } else if (type === "sakura") {
      const size = 7 + Math.random() * 7;
      el.className = "petal";
      el.style.width = `${size}px`;
      el.style.height = `${size * 0.85}px`;
      el.style.left = `${Math.random() * 100}%`;
      el.style.animationDuration = `${8 + Math.random() * 9}s`;
      el.style.animationDelay = `${-Math.random() * 12}s`;
      el.style.setProperty("--sway", `${(Math.random() - 0.5) * 140}px`);
      el.style.setProperty("--spin", `${180 + Math.random() * 360}deg`);
      el.style.opacity = `${0.5 + Math.random() * 0.4}`;
    } else {
      const size = 3 + Math.random() * 5;
      el.className = "snowflake";
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.left = `${Math.random() * 100}%`;
      el.style.animationDuration = `${9 + Math.random() * 10}s`;
      el.style.animationDelay = `${-Math.random() * 12}s`;
      el.style.setProperty("--sway", `${(Math.random() - 0.5) * 120}px`);
      el.style.setProperty("--spin", `${90 + Math.random() * 180}deg`);
      el.style.opacity = `${0.5 + Math.random() * 0.5}`;
    }

    wrap.appendChild(el);
  }
}

/* ---------- Bảng tùy chỉnh ---------- */
const panel = $("#panel");
const gear = $("#gear");

if (!canEdit) gear.style.display = "none";

function setPanel(open) {
  if (open && !canEdit) return;
  panel.classList.toggle("open", open);
  panel.setAttribute("aria-hidden", String(!open));
  gear.setAttribute("aria-expanded", String(open));
  if (open) { apply(); syncForm(); }
}

gear.addEventListener("click", () => setPanel(!panel.classList.contains("open")));
$("#panel-close").addEventListener("click", () => setPanel(false));

$("#btn-exit-edit").addEventListener("click", () => {
  try { localStorage.removeItem(OWNER_KEY); } catch { /* bỏ qua */ }
  setPanel(false);
  gear.style.display = "none";
  toast("Đã ẩn bảng chỉnh sửa — mở lại bằng ?edit=1");
});

/* ---------- Form: thông tin ---------- */
$("#in-name").addEventListener("input", (e) => { state.name = e.target.value; apply(); saveState(); });
$("#in-handle").addEventListener("input", (e) => { state.handle = e.target.value; apply(); saveState(); });
$("#in-bio").addEventListener("input", (e) => { state.bio = e.target.value; apply(); saveState(); });
$("#in-frame").addEventListener("change", (e) => { state.frame = e.target.value; apply(); saveState(); });
$("#in-font").addEventListener("change", (e) => { state.font = e.target.value; apply(); saveState(); });
$("#in-effect").addEventListener("change", (e) => { state.effect = e.target.value; renderEffect(); saveState(); });
$("#in-badge").addEventListener("change", (e) => { state.badge = e.target.value; apply(); saveState(); });
$("#in-cursor").addEventListener("change", (e) => { state.cursor = e.target.value; apply(); saveState(); });
$("#in-music-title").addEventListener("input", (e) => { state.musicTitle = e.target.value; apply(); saveState(); });
$("#in-music-artist").addEventListener("input", (e) => { state.musicArtist = e.target.value; apply(); saveState(); });
$("#in-music").addEventListener("input", (e) => { state.musicUrl = e.target.value; saveState(); });
$("#in-music").addEventListener("change", () => ensureAudio());
$("#in-mood").addEventListener("input", (e) => { state.moodText = e.target.value; apply(); saveState(); });

$("#in-discord-id").addEventListener("input", (e) => { state.discordId = e.target.value.trim(); apply(); saveState(); });
$("#in-discord-status").addEventListener("input", (e) => { state.discordStatus = e.target.value; apply(); saveState(); });
$("#in-discord-avatar").addEventListener("input", (e) => { state.discordAvatar = e.target.value.trim(); apply(); saveState(); });

$("#in-name-font").addEventListener("change", (e) => { state.nameFont = e.target.value; apply(); saveState(); });
$("#in-name-effect").addEventListener("change", (e) => { state.nameEffect = e.target.value; apply(); saveState(); });

$("#name-colors").addEventListener("click", (e) => {
  const btn = e.target.closest(".color-swatch");
  if (!btn) return;
  state.nameColor = btn.dataset.color;
  apply();
  saveState();
});

$("#in-card-border").addEventListener("input", (e) => { state.cardBorder = e.target.value; apply(); saveState(); });

$("#swatches").addEventListener("click", (e) => {
  const btn = e.target.closest(".swatch");
  if (!btn) return;
  state.palette = btn.dataset.palette;
  apply();
  saveState();
});

/* ---------- Link mạng xã hội ---------- */
$$("[data-link]").forEach((inp) => {
  inp.addEventListener("input", () => {
    state.links[inp.dataset.link] = inp.value.trim();
    apply();
    saveState();
  });
});

$$(".social[data-key]").forEach((a) => {
  a.addEventListener("click", (e) => {
    if (!a.getAttribute("href") || a.getAttribute("href") === "#") {
      e.preventDefault();
      toast("Chưa cài link — bấm ⚙ để thêm");
    }
  });
});

/* ---------- Chia sẻ ---------- */
$("#share").addEventListener("click", async () => {
  const url = location.href;
  if (navigator.share) {
    try { await navigator.share({ title: document.title, url }); return; } catch { /* người dùng hủy */ }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast("Đã copy link profile");
  } catch {
    toast(url);
  }
});

/* ---------- Hình ảnh / GIF ----------
   Lưu nguyên file gốc vào IndexedDB nên GIF vẫn chạy animation.
   Giới hạn: 20MB mỗi ảnh.
   ------------------------------------ */
const IMG_LIMIT = 20 * 1024 * 1024;
const imageUrls = { banner: null, avatar: null, bg: null, cover: null };

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("neonz-profile", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("images");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbTx(mode, run) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("images", mode);
    const req = run(tx.objectStore("images"));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
  });
}

const idbPut = (key, blob) => idbTx("readwrite", (s) => s.put(blob, key));
const idbGet = (key) => idbTx("readonly", (s) => s.get(key));
const idbDelete = (key) => idbTx("readwrite", (s) => s.delete(key));

function applyImages() {
  document.documentElement.style.setProperty("--bg-img", imageUrls.bg ? `url("${imageUrls.bg}")` : "none");
  document.documentElement.style.setProperty("--banner-img", imageUrls.banner ? `url("${imageUrls.banner}")` : "none");
  document.body.classList.toggle("has-bg", Boolean(imageUrls.bg));

  const avatar = $("#avatar");
  avatar.classList.toggle("has-img", Boolean(imageUrls.avatar));
  avatar.style.backgroundImage = imageUrls.avatar ? `url("${imageUrls.avatar}")` : "";

  const art = $("#player-art");
  art.classList.toggle("has-img", Boolean(imageUrls.cover));
  art.style.backgroundImage = imageUrls.cover ? `url("${imageUrls.cover}")` : "";

  syncColors(imageUrls.bg);
}

function setImage(key, url) {
  if (imageUrls[key] && imageUrls[key].startsWith("blob:")) URL.revokeObjectURL(imageUrls[key]);
  imageUrls[key] = url;
  applyImages();
}

async function initImages() {
  for (const key of Object.keys(imageUrls)) {
    try {
      const blob = await idbGet(key);
      if (blob) imageUrls[key] = URL.createObjectURL(blob);
    } catch { /* trình duyệt không cho dùng IndexedDB */ }
  }
}

/* ---------- Đồng bộ màu theo ảnh nền ---------- */
function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}

function extractColors(img) {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  let r = 0, g = 0, b = 0, weight = 0;
  const buckets = new Map();

  for (let i = 0; i < data.length; i += 4) {
    const pr = data[i], pg = data[i + 1], pb = data[i + 2];
    const max = Math.max(pr, pg, pb);
    const min = Math.min(pr, pg, pb);
    if (max < 24) continue;
    const sat = max ? (max - min) / max : 0;
    const w = 0.25 + sat;
    r += pr * w; g += pg * w; b += pb * w; weight += w;

    const key = `${pr >> 5}-${pg >> 5}-${pb >> 5}`;
    const bucket = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0 };
    bucket.r += pr; bucket.g += pg; bucket.b += pb; bucket.count++;
    buckets.set(key, bucket);
  }

  const avg = weight ? { r: r / weight, g: g / weight, b: b / weight } : { r: 200, g: 140, b: 210 };

  let dominant = avg;
  let bestScore = -1;
  for (const bucket of buckets.values()) {
    const c = { r: bucket.r / bucket.count, g: bucket.g / bucket.count, b: bucket.b / bucket.count };
    const max = Math.max(c.r, c.g, c.b);
    const min = Math.min(c.r, c.g, c.b);
    const sat = max ? (max - min) / max : 0;
    const score = bucket.count * (0.35 + sat);
    if (score > bestScore) { bestScore = score; dominant = c; }
  }

  return { avg, dominant };
}

let lastSyncedBg;

function syncColors(url) {
  if (url === lastSyncedBg) return;
  lastSyncedBg = url;

  const body = document.body;
  if (!url) {
    ["--banner-a", "--banner-b", "--accent"].forEach((p) => body.style.removeProperty(p));
    return;
  }

  const img = new Image();
  img.onload = () => {
    if (lastSyncedBg !== url) return; // ảnh đã bị thay trong lúc xử lý
    const { dominant } = extractColors(img);
    const d = rgbToHsl(dominant);
    const hue = Math.round(d.h);
    const sat = Math.round(Math.max(35, Math.min(72, d.s * 100)));
    body.style.setProperty("--banner-a", `hsl(${hue} ${sat}% 82%)`);
    body.style.setProperty("--banner-b", `hsl(${(hue + 45) % 360} ${sat}% 76%)`);
    body.style.setProperty("--accent", `hsl(${hue} ${Math.min(85, sat + 12)}% 64%)`);
  };
  img.src = url;
}

/* ---------- Tải ảnh / GIF từ máy ---------- */
$$(".img-input").forEach((input) => {
  input.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > IMG_LIMIT) {
      toast("Ảnh/GIF phải dưới 20MB");
      e.target.value = "";
      return;
    }
    const key = input.dataset.img;
    try {
      await idbPut(key, file);
    } catch {
      toast("Không lưu được ảnh lâu dài — chỉ dùng trong phiên này");
    }
    setImage(key, URL.createObjectURL(file));
    toast("Đã đặt ảnh");
    e.target.value = "";
  });
});

$$(".clear-img").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const key = btn.dataset.img;
    try { await idbDelete(key); } catch { /* bỏ qua */ }
    setImage(key, null);
    toast("Đã xóa ảnh");
  });
});

/* ---------- Xuất / Nhập cấu hình ---------- */
function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function dataURLToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

$("#btn-export").addEventListener("click", async () => {
  const payload = { ...state, images: {} };
  for (const key of Object.keys(imageUrls)) {
    try {
      const blob = await idbGet(key);
      if (blob) payload.images[key] = await blobToDataURL(blob);
    } catch { /* bỏ qua */ }
  }
  if (!Object.keys(payload.images).length) delete payload.images;

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "profile.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("Đã xuất profile.json");
});

async function importConfig(data) {
  const images = data.images || {};
  delete data.images;
  state = normalize(data);
  saveState();

  for (const [key, dataUrl] of Object.entries(images)) {
    if (!(key in imageUrls)) continue;
    try {
      const blob = await dataURLToBlob(dataUrl);
      await idbPut(key, blob);
      setImage(key, URL.createObjectURL(blob));
    } catch { /* bỏ qua ảnh lỗi */ }
  }

  apply();
  syncForm();
  renderEffect();
  ensureAudio();
}

$("#in-import").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    await importConfig(JSON.parse(await file.text()));
    toast("Đã nhập cấu hình");
  } catch {
    toast("File cấu hình không hợp lệ");
  }
  e.target.value = "";
});

/* ---------- Xuất 1 file HTML tự chứa ----------
   Gộp index.html + style.css + script.js + cấu hình hiện tại (kèm ảnh)
   thành một file duy nhất. Cần chạy qua http (localhost hoặc đã deploy). */
async function buildStandalone() {
  const [html, css, js] = await Promise.all(
    ["index.html", "style.css", "script.js"].map((f) =>
      fetch(f, { cache: "no-store" }).then((r) => {
        if (!r.ok) throw new Error(f);
        return r.text();
      })
    )
  );

  const images = {};
  for (const key of Object.keys(imageUrls)) {
    try {
      const blob = await idbGet(key);
      if (blob) images[key] = await blobToDataURL(blob);
    } catch { /* bỏ qua */ }
  }

  const embedded = JSON.stringify({ ...state, images }).replace(/<\//g, "<\\/");
  // escape </script> bên trong source JS để không đóng thẻ script sớm
  const safeJs = js.replace(/<\/script/gi, "<\\/script");

  return html
    .replace(
      '<link rel="stylesheet" href="style.css" />',
      () => `<style>\n${css}\n</style>`
    )
    .replace(
      '<script src="script.js"></script>',
      () => `<script>window.__EMBEDDED_PROFILE__ = ${embedded};</script>\n<script>\n${safeJs}\n</script>`
    );
}

$("#btn-standalone").addEventListener("click", async () => {
  try {
    const out = await buildStandalone();
    const blob = new Blob([out], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "profile.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Đã xuất profile.html");
  } catch {
    toast("Cần chạy qua http (localhost hoặc đã deploy) để xuất file");
  }
});

/* ---------- Cấu hình đã "xuất bản" (profile.json) ----------
   Khi deploy kèm file profile.json cạnh index.html, người xem sẽ
   thấy đúng profile của bạn. Máy nào có cấu hình riêng thì ưu tiên
   cấu hình riêng đó. */
async function loadPublished() {
  if (localStorage.getItem(STORAGE_KEY)) return;
  try {
    let data;
    if (window.__EMBEDDED_PROFILE__) {
      // Cấu hình nhúng sẵn trong file HTML tự chứa
      data = window.__EMBEDDED_PROFILE__;
    } else {
      const res = await fetch("profile.json", { cache: "no-store" });
      if (!res.ok) return;
      data = await res.json();
    }
    const images = data.images || {};
    delete data.images;
    state = normalize(data);
    for (const [key, dataUrl] of Object.entries(images)) {
      if (key in imageUrls) imageUrls[key] = dataUrl; // data URL dùng trực tiếp được
    }
  } catch { /* không có profile.json - bỏ qua */ }
}

/* ---------- Đặt lại mặc định ---------- */
$("#btn-reset").addEventListener("click", async () => {
  state = clone(DEFAULTS);
  for (const key of Object.keys(imageUrls)) {
    try { await idbDelete(key); } catch { /* bỏ qua */ }
    setImage(key, null);
  }
  apply();
  syncForm();
  renderEffect();
  ensureAudio();
  saveState();
  toast("Đã đặt lại mặc định");
});

/* ---------- Trình phát nhạc ----------
   Có link nhạc (⚙ → Link nhạc) thì phát nhạc thật.
   Chưa có link thì thanh chạy mô phỏng.
   ------------------------------------- */
const DURATION = 3 * 60 + 24; // 3:24 cho chế độ mô phỏng

let elapsed = 0;
let playing = false;
let tickTimer;

const progress = $("#progress");
const timeCur = $("#t-cur");
const timeDur = $("#t-dur");
const playBtn = $("#play");
const barEl = $(".player-bar");
const playerEl = $(".player");
const embedWrap = $("#player-embed");
const musicEmbed = $("#music-embed");
const audio = new Audio();
audio.preload = "metadata";
let audioUrl = null;

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function render() {
  progress.style.width = `${(elapsed / DURATION) * 100}%`;
  timeCur.textContent = fmt(elapsed);
}

function setPlaying(next) {
  playing = next;
  playBtn.classList.toggle("is-playing", playing);
  playBtn.setAttribute("aria-label", playing ? "Tạm dừng" : "Phát nhạc");
  clearInterval(tickTimer);

  if (state.musicUrl.trim() && !getEmbed(state.musicUrl.trim())) {
    if (playing) {
      audio.play().catch((err) => {
        if (err.name === "NotAllowedError") {
          // Trình duyệt chặn tự phát: đợi người dùng bấm/ phím bất kỳ rồi phát
          const start = () => {
            document.removeEventListener("pointerdown", start);
            document.removeEventListener("keydown", start);
            audio.play().catch(() => setPlaying(false));
          };
          document.addEventListener("pointerdown", start);
          document.addEventListener("keydown", start);
          return;
        }
        toast("Không phát được link nhạc này");
        playing = false;
        playBtn.classList.remove("is-playing");
      });
    } else {
      audio.pause();
    }
    return;
  }

  // Mô phỏng khi chưa gán link (hoặc đang dùng Spotify embed)
  if (playing) {
    tickTimer = setInterval(() => {
      elapsed += 0.25;
      if (elapsed >= DURATION) { elapsed = 0; setPlaying(false); }
      render();
    }, 250);
  }
}

function spotifyEmbed(url) {
  try {
    const u = new URL(url);
    if (!/(^|\.)spotify\.com$/.test(u.hostname)) return null;
    const m = u.pathname.match(/^\/(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/);
    if (!m) return null;
    return `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0`;
  } catch {
    return null;
  }
}

function youtubeEmbed(url) {
  try {
    const u = new URL(url);
    if (!/(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname)) return null;
    let id = null;
    if (u.hostname.endsWith("youtu.be")) id = u.pathname.slice(1).split("/")[0];
    else if (u.pathname === "/watch") id = u.searchParams.get("v");
    else if (u.pathname.startsWith("/embed/")) id = u.pathname.split("/")[2];
    if (!id || !/^[A-Za-z0-9_-]{6,}$/.test(id)) return null;
    return `https://www.youtube.com/embed/${id}?rel=0`;
  } catch {
    return null;
  }
}

/* Link nhúng được (Spotify/YouTube) hay link file nhạc trực tiếp? */
function getEmbed(url) {
  return youtubeEmbed(url) || spotifyEmbed(url);
}

function ensureAudio() {
  const url = state.musicUrl.trim();
  const embed = getEmbed(url);
  const laYoutube = Boolean(youtubeEmbed(url));

  playerEl.classList.toggle("embed", Boolean(embed));
  playerEl.dataset.embedType = laYoutube ? "youtube" : "spotify";
  embedWrap.hidden = !embed;
  if (embed && musicEmbed.src !== embed) musicEmbed.src = embed;
  if (!embed && musicEmbed.getAttribute("src")) musicEmbed.removeAttribute("src");

  if (url === audioUrl) return;
  audioUrl = url;
  audio.pause();
  if (url && !embed) {
    audio.src = url;
    audio.load();
  } else {
    audio.removeAttribute("src");
    audio.load();
  }
  elapsed = 0;
  progress.style.width = "0%";
  timeCur.textContent = "0:00";
  timeDur.textContent = url && !embed ? "--:--" : fmt(DURATION);
  barEl.classList.toggle("seekable", Boolean(url) && !embed);
  setPlaying(false);
  renderMute();
}

/* ---------- Tắt/bật âm thanh + tự phát khi mở trang ---------- */
const MUTE_KEY = "neonz-muted";
let muted = localStorage.getItem(MUTE_KEY) === "1";

function renderMute() {
  const btn = $("#mute");
  const coNhac = Boolean(state.musicUrl.trim()) && !getEmbed(state.musicUrl.trim());
  btn.hidden = !coNhac;
  btn.classList.toggle("is-muted", muted);
  audio.muted = muted;
}

$("#mute").addEventListener("click", () => {
  muted = !muted;
  localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  renderMute();
  if (!muted && !playing && state.musicUrl.trim()) setPlaying(true);
});

audio.addEventListener("loadedmetadata", () => {
  if (Number.isFinite(audio.duration)) timeDur.textContent = fmt(audio.duration);
});

audio.addEventListener("timeupdate", () => {
  if (!state.musicUrl.trim()) return;
  const d = audio.duration || 0;
  progress.style.width = d ? `${(audio.currentTime / d) * 100}%` : "0%";
  timeCur.textContent = fmt(audio.currentTime);
});

audio.addEventListener("ended", () => setPlaying(false));

audio.addEventListener("error", () => {
  if (state.musicUrl.trim()) {
    toast("Không phát được link nhạc này");
    setPlaying(false);
  }
});

playBtn.addEventListener("click", () => setPlaying(!playing));

$("#prev").addEventListener("click", () => {
  if (state.musicUrl.trim() && Number.isFinite(audio.duration)) {
    audio.currentTime = 0;
    return;
  }
  elapsed = 0;
  render();
});

$("#repeat").addEventListener("click", () => {
  audio.loop = !audio.loop;
  $("#repeat").classList.toggle("active", audio.loop);
  toast(audio.loop ? "Đã bật lặp lại" : "Đã tắt lặp lại");
});

barEl.addEventListener("click", (e) => {
  if (!state.musicUrl.trim() || !Number.isFinite(audio.duration)) return;
  const rect = barEl.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  audio.currentTime = ratio * audio.duration;
});

timeDur.textContent = fmt(DURATION);
render();

/* ---------- Đồng hồ thời gian thực ---------- */
function tickClock() {
  const now = new Date();
  const time = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString("vi-VN");
  $("#clock-text").textContent = `${time} · ${date}`;
}
tickClock();
setInterval(tickClock, 15000);

/* ---------- Hiệu ứng khi bấm chuột ---------- */
document.addEventListener("click", (e) => {
  if (reduceMotion) return;
  const symbols = ["✦", "❤", "🌸"];
  for (let i = 0; i < 5; i++) {
    const fx = document.createElement("span");
    fx.className = "click-fx";
    fx.textContent = symbols[i % symbols.length];
    fx.style.left = `${e.clientX}px`;
    fx.style.top = `${e.clientY}px`;
    fx.style.fontSize = `${10 + Math.random() * 10}px`;
    fx.style.setProperty("--fx-x", `${(Math.random() - 0.5) * 90}px`);
    fx.style.setProperty("--fx-y", `${-30 - Math.random() * 70}px`);
    fx.style.setProperty("--fx-r", `${(Math.random() - 0.5) * 90}deg`);
    document.body.append(fx);
    fx.addEventListener("animationend", () => fx.remove());
  }
});

/* ---------- Nút like ---------- */
const LIKE_KEY = "neonz-liked";
let liked = localStorage.getItem(LIKE_KEY) === "1";

function renderLike() {
  $("#like").classList.toggle("liked", liked);
  $("#like-count").textContent = String((state.likeCount || 0) + (liked ? 1 : 0));
}

$("#like").addEventListener("click", () => {
  liked = !liked;
  localStorage.setItem(LIKE_KEY, liked ? "1" : "0");
  renderLike();
});

/* ---------- Lượt xem ----------
   Đếm qua dịch vụ counterapi.dev (dùng chung cho mọi người).
   Nếu mất mạng thì tự lùi về đếm trên máy.
   ------------------------------------ */
const VIEWS_API = "https://api.counterapi.dev/v1/neonz-profile/views";
const VIEWS_LOCAL_KEY = "neonz-views-local";
const VIEWS_SESSION_KEY = "neonz-view-counted";

async function initViews() {
  let counted = false;
  try { counted = sessionStorage.getItem(VIEWS_SESSION_KEY) === "1"; } catch { /* bỏ qua */ }

  let count = null;
  try {
    const res = await fetch(counted ? VIEWS_API : `${VIEWS_API}/up`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Number.isFinite(data.count)) {
        count = data.count;
        try { sessionStorage.setItem(VIEWS_SESSION_KEY, "1"); } catch { /* bỏ qua */ }
      }
    }
  } catch { /* offline hoặc bị chặn - dùng bản dự phòng */ }

  if (count === null) {
    let local = 0;
    try { local = Number(localStorage.getItem(VIEWS_LOCAL_KEY) || 0); } catch { /* bỏ qua */ }
    if (!counted) {
      local += 1;
      try {
        localStorage.setItem(VIEWS_LOCAL_KEY, String(local));
        sessionStorage.setItem(VIEWS_SESSION_KEY, "1");
      } catch { /* bỏ qua */ }
    }
    count = local;
  }

  $("#view-count").textContent = count.toLocaleString("vi-VN");
}

/* ---------- Trạng thái Discord live ----------
   Lấy trạng thái thật từ API công khai Lanyard nếu đã nhập ID Discord
   (cần tham gia server Lanyard). Mất mạng thì giữ thông tin tự nhập.
   ------------------------------------------- */
async function initDiscord() {
  const id = state.discordId.trim();
  if (!id) return;
  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${id}`, { cache: "no-store" });
    if (!res.ok) return;
    const json = await res.json();
    if (!json.success) return;
    const data = json.data;
    const user = data.discord_user;

    const avatarUrl = user.avatar
      ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${String(user.avatar).startsWith("a_") ? "gif" : "png"}?size=128`
      : "";
    const pAvatar = $("#presence-avatar");
    if (avatarUrl) {
      pAvatar.textContent = "";
      pAvatar.classList.add("has-img");
      pAvatar.style.backgroundImage = `url("${avatarUrl}")`;
    }

    const custom = (data.activities || []).find((a) => a.type === 4);
    const statusText =
      custom?.state ||
      (data.listening_to_spotify
        ? `🎧 ${data.spotify.song} — ${data.spotify.artist}`
        : data.activities?.[0]?.name) ||
      state.discordStatus;
    $(".presence-status").textContent = statusText;

    const colors = { online: "#4ade80", idle: "#facc15", dnd: "#f87171", offline: "#9ca3af" };
    const color = colors[data.discord_status] || colors.online;
    const dot = $(".presence .dot");
    dot.style.background = color;
    dot.style.boxShadow = `0 0 8px ${color}`;
  } catch { /* offline hoặc bị chặn: giữ thông tin thủ công */ }
}

/* ---------- Hiệu ứng phù phép của rìu Netherite ----------
   Đốm sáng tím lấp lánh rơi theo con trỏ chuột.
   --------------------------------------------------- */
let lastSpark = 0;

document.addEventListener("mousemove", (e) => {
  if (state.cursor !== "pickaxe" || reduceMotion) return;
  const now = performance.now();
  if (now - lastSpark < 45) return;
  lastSpark = now;

  const spark = document.createElement("span");
  spark.className = "enchant-spark";
  spark.textContent = Math.random() > 0.5 ? "✦" : "✧";
  spark.style.left = `${e.clientX + (Math.random() - 0.5) * 16}px`;
  spark.style.top = `${e.clientY + (Math.random() - 0.5) * 16}px`;
  spark.style.fontSize = `${8 + Math.random() * 6}px`;
  spark.style.setProperty("--sx", `${(Math.random() - 0.5) * 40}px`);
  spark.style.setProperty("--sy", `${-10 - Math.random() * 30}px`);
  document.body.append(spark);
  spark.addEventListener("animationend", () => spark.remove());
});

/* ---------- Copy username / mở Discord ---------- */
$("#presence").addEventListener("click", async () => {
  const id = state.discordId.trim();
  if (id) {
    window.open(`https://discord.com/users/${id}`, "_blank", "noopener");
    return;
  }
  const username = state.handle.trim() || DEFAULTS.handle;
  try {
    await navigator.clipboard.writeText(username);
    toast(`Đã copy username: ${username}`);
  } catch {
    toast(`Username: ${username}`);
  }
});

/* ---------- Card nghiêng theo chuột ---------- */
const cardEl = $(".card");

// Animation xuất hiện giữ transform ở fill-mode "both" -> tắt nó khi chạy xong
cardEl.addEventListener("animationend", () => { cardEl.style.animation = "none"; });

if (!reduceMotion) {
  const MAX_TILT = 7; // độ nghiêng tối đa
  let tiltRaf = 0;

  window.addEventListener("mousemove", (e) => {
    cancelAnimationFrame(tiltRaf);
    tiltRaf = requestAnimationFrame(() => {
      const rect = cardEl.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)));
      const y = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)));
      cardEl.style.transform =
        `perspective(900px) rotateX(${(-y * MAX_TILT).toFixed(2)}deg) rotateY(${(x * MAX_TILT).toFixed(2)}deg)`;
    });
  });

  document.addEventListener("mouseleave", () => { cardEl.style.transform = ""; });
}

/* ---------- Khởi động ---------- */
(async function init() {
  await initImages();   // ảnh đã lưu trong máy
  await loadPublished(); // profile.json đã deploy (nếu máy chưa có cấu hình riêng)
  apply();
  syncForm();
  ensureAudio();
  renderEffect();
  applyImages();
  renderLike();
  initViews();
  initDiscord();
  renderMute();
  // Tự phát nhạc khi mở trang (nếu có nhạc và chưa tắt âm)
  if (state.musicUrl.trim() && !muted && !getEmbed(state.musicUrl.trim())) setPlaying(true);
})();
