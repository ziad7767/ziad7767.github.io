const $ = (id) => document.getElementById(id);
const calm = !document.documentElement.classList.contains("go"); // decided in the page head

// ---------- Videos and thumbnails (edit them in projects.js) ----------
const make = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
};

// Turns a normal YouTube, Vimeo or Drive link into its player address.
const player = (link) => {
  const yt = link.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
  if (yt) return { src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0`, cover: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg` };
  const vimeo = link.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return { src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1` };
  const drive = link.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (drive) return { src: `https://drive.google.com/file/d/${drive[1]}/preview` };
  return { file: link };
};

const show = (p) => {
  const v = p.video ? player(p.video) : {};
  const el = make(!p.video ? "img" : v.file ? "video" : "iframe");
  if (!p.video) {
    el.alt = p.title;
  } else if (v.file) {
    el.controls = el.autoplay = el.playsInline = true;
    if (p.image) el.poster = p.image; // cover while the video loads
  } else {
    el.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
    el.allowFullscreen = true;
    el.referrerPolicy = "strict-origin-when-cross-origin";
    el.title = p.title;
  }
  el.src = !p.video ? p.image : v.file || v.src;
  $("stage").className = p.tall ? "tall" : "";
  $("stage").replaceChildren(el);
  $("viewer").showModal();
};

// Resting the mouse on a reel plays it silently in place.
const preview = (card, shot, file) => {
  let timer, clip;
  const stop = () => {
    clearTimeout(timer);
    if (!clip) return;
    clip.pause(); clip.removeAttribute("src"); clip.load(); clip.remove();
    clip = null;
  };
  card.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    timer = setTimeout(() => {
      clip = make("video", "peek");
      clip.muted = clip.loop = clip.playsInline = true;
      clip.onplaying = (ev) => ev.target.classList.add("on");
      clip.src = file;
      shot.append(clip);
      clip.play().catch(() => {});
    }, 220);
  });
  card.addEventListener("pointerleave", stop);
  card.addEventListener("click", stop);
};

projects.forEach((p) => {
  const card = make("button", "card");
  card.type = "button";
  card.onclick = () => show(p);

  const v = p.video ? player(p.video) : {};
  const cover = p.image || v.cover;
  const shot = make("span", "shot");
  if (cover) {
    const img = make("img");
    img.src = cover;
    img.alt = "";
    img.loading = "lazy";
    shot.append(img);
  } else if (v.file) {
    const clip = make("video");
    clip.src = v.file + "#t=0.5";
    clip.muted = true;
    clip.preload = "metadata";
    shot.append(clip);
  }
  if (p.video) shot.append(make("span", "play", "تشغيل"));
  if (v.file && !calm) preview(card, shot, v.file);

  const head = make("span", "head");
  head.append(make("strong", "", p.title));
  if (p.type) head.append(make("span", "type", p.type));
  card.append(shot, head);
  if (p.text) card.append(make("span", "info", p.text));
  $(!p.video ? "thumbs" : p.tall ? "tall" : "wide").append(card);
});

$("thumbsTitle").hidden = !$("thumbs").children.length;
if (!projects.length) $("wide").append(make("p", "soon", "أعمالي الجديدة في الطريق. راسلني وسأرسل لك نماذج."));

// Stops the video and cancels its download, so the next one gets the full connection.
const clearStage = () => {
  const v = $("stage").querySelector("video");
  if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
  $("stage").replaceChildren();
};
const closeViewer = () => {
  clearStage();
  $("viewer").close();
};
$("close").onclick = closeViewer;
$("viewer").onclick = (e) => { if (e.target === $("viewer")) closeViewer(); };
$("viewer").oncancel = clearStage; // Escape key
// ---------- Top bar ----------
const links = [...document.querySelectorAll("#nav a")];
const openMenu = (open) => {
  $("top").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", open);
  $("menu").textContent = open ? "إغلاق" : "القائمة";
};
$("menu").onclick = () => openMenu(!$("top").classList.contains("open"));
links.forEach((a) => a.addEventListener("click", () => openMenu(false)));
addEventListener("keydown", (e) => { if (e.key === "Escape") openMenu(false); });

// Editing timeline: one clip per section, and a playhead that follows the page
const sections = [...document.querySelectorAll("main section")];
const clips = sections.map((s) => {
  const clip = make("span", "", s.id === "home" ? "البداية" : links.find((a) => a.hash === "#" + s.id).textContent);
  $("track").append(clip);
  return clip;
});
const root = document.documentElement;
const room = () => Math.max(1, root.scrollHeight - innerHeight);
let trackWidth = 0;

const onScroll = () => {
  const on = scrollY > innerHeight * 0.5;
  $("top").classList.toggle("on", on);
  $("timeline").classList.toggle("on", on);
  let current = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
  links.forEach((a) => a.classList.toggle("active", a.hash === "#" + sections[current].id));
  clips.forEach((c, i) => c.classList.toggle("active", i === current));

  const at = Math.min(1, Math.max(0, scrollY / room()));
  $("head").style.transform = `translateX(${-at * trackWidth}px)`;
  const frame = Math.round(at * 60 * 25), two = (n) => String(n).padStart(2, "0");
  $("code").textContent = `00:${two(Math.floor(frame / 1500))}:${two(Math.floor(frame / 25) % 60)}:${two(frame % 25)}`;
};
const layClips = () => {
  const tops = sections.map((s) => s.getBoundingClientRect().top + scrollY), all = root.scrollHeight;
  trackWidth = $("track").clientWidth;
  clips.forEach((c, i) => {
    const from = i ? tops[i] / all : 0, to = i + 1 < tops.length ? tops[i + 1] / all : 1;
    c.style.right = `${from * 100}%`;
    c.style.width = `calc(${(to - from) * 100}% - 3px)`;
  });
  onScroll();
};
addEventListener("scroll", onScroll, { passive: true });
new ResizeObserver(layClips).observe(document.body);
addEventListener("resize", layClips);
layClips();

// Drag to scrub through the page, click a clip to jump to its section
let grab = null;
$("track").addEventListener("pointerdown", (e) => {
  if (e.button || grab) return;
  grab = { id: e.pointerId, x: e.clientX, clip: clips.indexOf(e.target), moved: false };
  $("track").setPointerCapture(e.pointerId);
});
$("track").addEventListener("pointermove", (e) => {
  if (!grab || e.pointerId !== grab.id) return;
  if (Math.abs(e.clientX - grab.x) > 4) grab.moved = true;
  if (!grab.moved) return;
  const box = $("track").getBoundingClientRect();
  scrollTo({ top: Math.min(1, Math.max(0, (box.right - e.clientX) / box.width)) * room(), behavior: "instant" });
});
$("track").addEventListener("pointerup", () => {
  if (grab && !grab.moved && grab.clip >= 0) sections[grab.clip].scrollIntoView();
  grab = null;
});
$("track").addEventListener("pointercancel", () => { grab = null; });

// ---------- Motion switch: the visitor can turn motion on or off ----------
document.querySelectorAll("[data-motion]").forEach((b) => {
  b.hidden = b.classList.contains("wake") && !calm;
  b.textContent = calm ? "شغّل الحركة" : "أوقف الحركة";
  b.onclick = () => {
    try { localStorage.motion = calm ? "on" : "off"; } catch (e) { return; }
    location.reload();
  };
});

// ---------- Typing effect ----------
if (!calm) {
  const words = ["مونتير فيديو", "مصمم صور مصغرة", "صانع محتوى"];
  let w = 0, n = words[0].length, step = -1;
  $("role").classList.add("typing");
  const tick = () => {
    n += step;
    $("role").textContent = words[w].slice(0, n);
    let wait = step > 0 ? 80 : 40;
    if (n === 0) { w = (w + 1) % words.length; step = 1; wait = 300; }
    else if (step > 0 && n === words[w].length) { step = -1; wait = 2400; }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 2400);
}

// ---------- Contact form: opens WhatsApp with the message ready ----------
$("form").onsubmit = (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const text = `مرحبًا زياد، أنا ${f.get("name")}.\nأحتاج: ${f.get("need")}\n\n${f.get("msg")}`;
  window.open("https://wa.me/201094657335?text=" + encodeURIComponent(text), "_blank", "noopener");
};

// ---------- Motion ----------
$("curtain").onclick = () => $("curtain").classList.add("gone");

if (!calm && "IntersectionObserver" in window) {
  // Quiet reveals for headings and text
  document.documentElement.classList.add("motion");
  const seen = new IntersectionObserver((list) => {
    list.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      seen.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll("main h2, .work h3, #wide .card, .about .lead ~ p, .direct li").forEach((el) => {
    el.classList.add("r");
    seen.observe(el);
  });
}

if (!calm && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const scrub = (trigger, start, end, amount = 0.6) => ({ trigger, start, end, scrub: amount, invalidateOnRefresh: true });

  gsap.to("#progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  // Hero: a camera move. The name drifts up behind, the portrait pushes in.
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: scrub(".hero", "top top", "bottom top", true) })
    .to(".name", { yPercent: -28 }, 0)
    .to(".fig", { scale: 1.16, yPercent: 5 }, 0);

  // Ticker: always running, faster while the visitor scrolls
  const run = gsap.to(".ticker div", { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
  const calmDown = gsap.to(run, { timeScale: 1, duration: 1.2, ease: "power2.out", paused: true });
  ScrollTrigger.create({
    trigger: ".ticker", start: "top bottom", end: "bottom top",
    onUpdate: (s) => {
      run.timeScale(1 + Math.min(Math.abs(s.getVelocity()) / 250, 9));
      calmDown.invalidate().restart();
    },
  });

  const mm = gsap.matchMedia();

  // Reels: a stacked deck that spreads into its places
  mm.add("(min-width: 761px)", () => {
    const row = $("tall"), cards = [...row.children];
    const mid = (cards.length - 1) / 2;
    gsap.from(cards, {
      x: (i, el) => row.clientWidth / 2 - (el.offsetLeft - row.offsetLeft + el.offsetWidth / 2),
      y: (i) => 60 + Math.abs(i - mid) * 26,
      rotation: (i) => (mid - i) * 7,
      scale: 0.86,
      ease: "power1.out",
      scrollTrigger: scrub(row, "top 95%", "top 28%"),
    });
    gsap.from("#tall .head, #tall .info", { opacity: 0, scrollTrigger: scrub(row, "top 45%", "top 22%") });
  });
  mm.add("(max-width: 760px)", () => {
    [...$("tall").children].forEach((el, i) => {
      gsap.from(el, { x: i % 2 ? -36 : 36, rotation: i % 2 ? -7 : 7, opacity: 0, ease: "power1.out", scrollTrigger: scrub(el, "top 100%", "top 68%") });
    });
  });

  // Thumbnails: the frame opens while the picture settles
  $("thumbs").querySelectorAll(".shot").forEach((shot) => {
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: scrub(shot, "top 98%", "top 45%") })
      .fromTo(shot, { clipPath: "inset(22% 30% 22% 30%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
      .fromTo(shot.querySelector("img"), { scale: 1.4 }, { scale: 1 }, 0);
  });

  // Services: he rises into the section while each service lights up in turn
  gsap.from(".cutout", { yPercent: 26, scale: 0.92, transformOrigin: "50% 100%", ease: "none", scrollTrigger: scrub(".cutout", "top 100%", () => (innerWidth > 760 ? "bottom 100%" : "bottom 85%")) });
  document.querySelectorAll("dl div").forEach((row) => {
    const line = make("i", "line");
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: scrub(row, "top 92%", "top 62%") })
      .from([...row.children], { opacity: 0.12, x: -40 }, 0)
      .fromTo(line, { scaleX: 0 }, { scaleX: 1 }, 0);
    row.append(line);
  });

  // About: the introduction lights up word by word
  const lead = document.querySelector(".lead");
  const words = lead.textContent.trim().split(/\s+/).map((w) => make("span", "", w));
  lead.replaceChildren(...words.flatMap((w) => [w, " "]));
  gsap.from(words, { opacity: 0.14, stagger: 0.1, ease: "none", scrollTrigger: scrub(lead, "top 82%", "bottom 48%") });

  // Contact: the panel widens to fill the screen
  gsap.fromTo(".contact", { clipPath: "inset(0% 2.5% 0% 2.5% round 48px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: scrub(".contact", "top 95%", "top 30%") });

  // Mouse: the portrait and the name move at different depths
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const hero = document.querySelector(".hero");
    const move = (el, p) => gsap.quickTo(el, p, { duration: 0.9, ease: "power3.out" });
    const figX = move(".fig", "x"), nameX = move(".name", "x"), nameR = move(".name", "rotation");
    hero.addEventListener("pointermove", (e) => {
      const x = e.clientX / innerWidth - 0.5;
      figX(x * 34);
      nameX(x * -46);
      nameR(x * 1.5);
    });
    hero.addEventListener("pointerleave", () => { figX(0); nameX(0); nameR(0); });
  }

  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
