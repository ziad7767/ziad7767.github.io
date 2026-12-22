const $ = (id) => document.getElementById(id);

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

const onScroll = () => {
  $("top").classList.toggle("on", scrollY > innerHeight * 0.5);
  let current = "";
  document.querySelectorAll("main section").forEach((s) => {
    if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id;
  });
  links.forEach((a) => a.classList.toggle("active", a.hash === "#" + current));
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- Typing effect ----------
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  gsap.to("#progress", { "--s": 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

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
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: scrub(row, "top 92%", "top 62%") })
      .from(row.children, { opacity: 0.12, x: -40 }, 0)
      .fromTo(row, { "--line": 0 }, { "--line": 1 }, 0);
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
