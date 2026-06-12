/* ============================================================
   CASA TOLEDO — Tour Imersivo
   Scroll-scrub cinematográfico + parallax
   ============================================================ */

(() => {
  "use strict";

  gsap.registerPlugin(ScrollTrigger);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.matchMedia("(max-width: 820px)").matches;

  const $ = (sel) => document.querySelector(sel);

  /* ----------------------------------------------------------
     CAPÍTULOS DO TOUR  (fração do vídeo 0–1)
  ---------------------------------------------------------- */
  const CHAPTERS = [
    { t: 0.0,   floor: "Térreo",             title: "Chegada",          sub: "A rua tranquila e o portão de entrada" },
    { t: 0.042, floor: "Térreo",             title: "Garagem",          sub: "Espaço coberto para vários veículos" },
    { t: 0.128, floor: "Térreo",             title: "Living",           sub: "Amplitude e porcelanato espelhado" },
    { t: 0.215, floor: "Térreo",             title: "Lavabo",           sub: "Mármore do piso ao teto" },
    { t: 0.258, floor: "Térreo",             title: "Cozinha",          sub: "Planejada, com armários sob medida" },
    { t: 0.385, floor: "Térreo",             title: "Deck & Piscina",   sub: "Sol da tarde e deck de madeira" },
    { t: 0.475, floor: "Térreo",             title: "Área Gourmet",     sub: "O coração dos encontros" },
    { t: 0.52,  floor: "Subindo…",           title: "Escada",           sub: "Mármore preto esculpido" },
    { t: 0.605, floor: "Pavimento Superior", title: "Quartos",          sub: "Luz natural em todos os ambientes" },
    { t: 0.78,  floor: "Pavimento Superior", title: "Suíte Master",     sub: "Banho duplo e amplitude" },
    { t: 0.865, floor: "Pavimento Superior", title: "Varanda & Vista",  sub: "O horizonte aberto de Toledo" },
  ];

  /* ----------------------------------------------------------
     FOTOS DA GALERIA
  ---------------------------------------------------------- */
  const PHOTOS = [
    { src: "assets/photos/p03.jpg", cap: "Fachada" },
    { src: "assets/photos/p04.jpg", cap: "Living" },
    { src: "assets/photos/p06.jpg", cap: "Cozinha planejada" },
    { src: "assets/photos/p07.jpg", cap: "Cozinha" },
    { src: "assets/photos/p08.jpg", cap: "Deck" },
    { src: "assets/photos/p09.jpg", cap: "Piscina" },
    { src: "assets/photos/p02.jpg", cap: "Vista aérea" },
    { src: "assets/photos/p10.jpg", cap: "Dormitório" },
    { src: "assets/photos/p11.jpg", cap: "Banheiro" },
    { src: "assets/photos/p12.jpg", cap: "Dormitório" },
    { src: "assets/photos/p13.jpg", cap: "Banheiro da suíte" },
    { src: "assets/photos/p14.jpg", cap: "Bancada dupla" },
    { src: "assets/photos/p15.jpg", cap: "Varanda" },
    { src: "assets/photos/p16.jpg", cap: "Dormitório" },
    { src: "assets/photos/p17.jpg", cap: "Hall superior" },
    { src: "assets/photos/p18.jpg", cap: "Suíte com vista" },
    { src: "assets/photos/p05.jpg", cap: "Hall de entrada" },
    { src: "assets/photos/p01.jpg", cap: "O bairro do alto" },
  ];

  /* ----------------------------------------------------------
     SMOOTH SCROLL (Lenis + GSAP)
  ---------------------------------------------------------- */
  let lenis = null;
  if (!reduced && typeof Lenis !== "undefined") {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const scrollToY = (y) => {
    if (lenis) lenis.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  };

  /* ----------------------------------------------------------
     PRELOADER  (gateia no hero)
  ---------------------------------------------------------- */
  const preloader = $("#preloader");
  const preloaderFill = $("#preloaderFill");
  const preloaderPct = $("#preloaderPct");
  const heroVideo = $("#heroVideo");
  let siteEntered = false;

  function setPreloaderProgress(p) {
    const pct = Math.round(Math.min(1, Math.max(0, p)) * 100);
    preloaderFill.style.width = pct + "%";
    preloaderPct.textContent = pct + "%";
  }

  function enterSite() {
    if (siteEntered) return;
    siteEntered = true;
    setPreloaderProgress(1);
    setTimeout(() => {
      preloader.classList.add("is-done");
      $("#nav").classList.add("is-in");
      heroVideo.play().catch(() => {});
      revealHero();
      startTourFetch();
    }, 350);
  }

  function watchHeroLoading() {
    let fake = 0;
    const tick = setInterval(() => {
      // progresso real do buffer quando disponível; senão, avanço suave
      let real = 0;
      try {
        if (heroVideo.buffered.length && heroVideo.duration) {
          real = heroVideo.buffered.end(heroVideo.buffered.length - 1) / heroVideo.duration;
        }
      } catch (e) { /* noop */ }
      fake = Math.min(fake + 0.02, 0.92);
      setPreloaderProgress(Math.max(real * 0.98, fake * 0.6));
      if (real > 0.96 || heroVideo.readyState >= 4) {
        clearInterval(tick);
        enterSite();
      }
    }, 120);
    // segurança: nunca prender o usuário no preloader
    setTimeout(() => { clearInterval(tick); enterSite(); }, 9000);
  }

  /* ----------------------------------------------------------
     HERO — revelação + parallax
  ---------------------------------------------------------- */
  function revealHero() {
    gsap.to(".reveal-line > span", {
      y: 0, duration: 1.4, ease: "power4.out", stagger: 0.12, delay: 0.25,
    });
  }

  function setupHeroParallax() {
    if (reduced) return;
    gsap.to(heroVideo, {
      scale: 1.18, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
    });
    gsap.to(".hero__content", {
      yPercent: -28, autoAlpha: 0, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "75% top", scrub: true },
    });
    gsap.to(".hero__scrollcue", {
      autoAlpha: 0, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "25% top", scrub: true },
    });
  }

  /* ----------------------------------------------------------
     MANIFESTO — palavras que acendem com o scroll
  ---------------------------------------------------------- */
  function setupManifesto() {
    const el = $("#manifestoText");
    const wrapWords = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((tok) => {
            if (/^\s+$/.test(tok) || tok === "") {
              frag.appendChild(document.createTextNode(tok));
            } else {
              const s = document.createElement("span");
              s.className = "w";
              s.textContent = tok;
              frag.appendChild(s);
            }
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
          wrapWords(child);
        }
      });
    };
    wrapWords(el);
    const words = el.querySelectorAll(".w");
    if (reduced) { words.forEach((w) => w.classList.add("on")); return; }
    ScrollTrigger.create({
      trigger: el, start: "top 82%", end: "bottom 45%", scrub: true,
      onUpdate: (st) => {
        const n = Math.floor(st.progress * words.length);
        words.forEach((w, i) => w.classList.toggle("on", i <= n));
      },
    });
  }

  /* ----------------------------------------------------------
     TOUR — vídeo conduzido pelo scroll
  ---------------------------------------------------------- */
  const tourSection = $("#tour");
  const tourVideo = $("#tourVideo");
  const tourLoading = $("#tourLoading");
  const tourLoadingArc = $("#tourLoadingArc");
  const tourLoadingPct = $("#tourLoadingPct");
  const chapterTitle = $("#chapterTitle");
  const chapterSub = $("#chapterSub");
  const tourFloor = $("#tourFloor");
  const topbar = $("#topbar");
  const topbarFill = $("#topbarFill");
  const rail = $("#tourRail");

  let tourReady = false;
  let tourActive = false;
  let targetTime = 0;
  let currentTime = 0;
  let activeChapter = -1;
  let tourProgress = 0;

  const TOUR_SRC = isMobile ? "assets/video/tour-540.mp4" : "assets/video/tour-1080.mp4";
  const ARC = 226.2; // circunferência do anel de loading

  function setTourLoadProgress(p) {
    const pct = Math.round(p * 100);
    tourLoadingArc.style.strokeDashoffset = String(ARC * (1 - p));
    tourLoadingPct.textContent = pct + "%";
  }

  async function startTourFetch() {
    try {
      const res = await fetch(TOUR_SRC);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const total = +res.headers.get("Content-Length") || 0;
      const reader = res.body.getReader();
      const chunks = [];
      let received = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;
        if (total) setTourLoadProgress(received / total);
      }
      const blob = new Blob(chunks, { type: "video/mp4" });
      tourVideo.src = URL.createObjectURL(blob);
    } catch (e) {
      // fallback: streaming direto (scrub menos suave, mas funcional)
      tourVideo.preload = "auto";
      tourVideo.src = TOUR_SRC;
    }
    tourVideo.addEventListener("loadedmetadata", () => {
      tourReady = true;
      setTourLoadProgress(1);
      tourLoading.classList.remove("is-on");
      try { tourVideo.currentTime = 0.001; } catch (e) { /* noop */ }
    }, { once: true });
    tourVideo.load();
  }

  function buildRail() {
    CHAPTERS.forEach((ch, i) => {
      const b = document.createElement("button");
      b.innerHTML = `<span class="lbl">${ch.title}</span><span class="dot"></span>`;
      b.setAttribute("aria-label", ch.title);
      b.addEventListener("click", () => {
        const vh = window.innerHeight;
        const start = tourSection.offsetTop;
        const len = tourSection.offsetHeight - vh;
        scrollToY(start + ch.t * len + 2);
      });
      rail.appendChild(b);
    });
  }

  function setChapter(idx) {
    if (idx === activeChapter || idx < 0) return;
    activeChapter = idx;
    const ch = CHAPTERS[idx];
    [...rail.children].forEach((b, i) => b.classList.toggle("is-active", i === idx));
    tourFloor.textContent = ch.floor;
    if (reduced) {
      chapterTitle.textContent = ch.title;
      chapterSub.textContent = ch.sub;
      return;
    }
    gsap.timeline()
      .to([chapterTitle, chapterSub], { y: 14, autoAlpha: 0, duration: 0.28, ease: "power2.in" })
      .add(() => { chapterTitle.textContent = ch.title; chapterSub.textContent = ch.sub; })
      .to([chapterTitle, chapterSub], { y: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out", stagger: 0.06 });
  }

  function setupTour() {
    // altura proporcional à duração: ~10.5vh por segundo de vídeo
    const DUR = 138.3;
    tourSection.style.height = Math.round(DUR * (isMobile ? 8.5 : 10.5)) + "vh";
    buildRail();

    ScrollTrigger.create({
      trigger: tourSection,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (st) => { tourProgress = st.progress; },
      onToggle: (st) => {
        tourActive = st.isActive;
        topbar.style.opacity = st.isActive ? 1 : 0;
        if (st.isActive && !tourReady) tourLoading.classList.add("is-on");
        if (st.isActive && tourReady) tourLoading.classList.remove("is-on");
      },
    });

    // loop de scrub com suavização
    gsap.ticker.add(() => {
      if (!tourActive) return;
      topbarFill.style.width = (tourProgress * 100).toFixed(2) + "%";

      // capítulo ativo segue o alvo do scroll (resposta imediata)
      let idx = 0;
      for (let i = 0; i < CHAPTERS.length; i++) if (tourProgress >= CHAPTERS[i].t) idx = i;
      setChapter(idx);

      if (!tourReady || !tourVideo.duration) return;
      targetTime = tourProgress * (tourVideo.duration - 0.05);
      const delta = targetTime - currentTime;
      currentTime = reduced ? targetTime : currentTime + delta * 0.14;
      if (Math.abs(delta) > 0.004) {
        try { tourVideo.currentTime = currentTime; } catch (e) { /* noop */ }
      }
    });
  }

  /* ----------------------------------------------------------
     GALERIA — grid 3D com parallax e lightbox
  ---------------------------------------------------------- */
  const grid = $("#galleryGrid");
  let lbIndex = 0;

  function buildGallery() {
    PHOTOS.forEach((ph, i) => {
      const fig = document.createElement("figure");
      fig.className = "gallery__item";
      fig.innerHTML = `<img src="${ph.src}" alt="${ph.cap}" loading="lazy" /><figcaption>${ph.cap}</figcaption>`;
      fig.addEventListener("click", () => openLightbox(i));
      grid.appendChild(fig);
    });

    const items = grid.querySelectorAll(".gallery__item");
    if (reduced) return;

    items.forEach((item, i) => {
      gsap.from(item, {
        y: 90, autoAlpha: 0, duration: 1.3, ease: "power3.out",
        scrollTrigger: { trigger: item, start: "top 92%" },
      });
      // profundidade: colunas flutuam em velocidades diferentes
      const depth = (i % 3 - 1) * 46 + (i % 2 ? -22 : 22);
      gsap.to(item, {
        y: depth, ease: "none",
        scrollTrigger: { trigger: item, start: "top bottom", end: "bottom top", scrub: 1.2 },
      });
    });
  }

  /* ---------- lightbox ---------- */
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxCaption = $("#lightboxCaption");

  function openLightbox(i) {
    lbIndex = i;
    updateLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
  }
  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
  }
  function updateLightbox() {
    const ph = PHOTOS[lbIndex];
    lightboxImg.src = ph.src;
    lightboxImg.alt = ph.cap;
    lightboxCaption.textContent = ph.cap;
  }
  function navLightbox(dir) {
    lbIndex = (lbIndex + dir + PHOTOS.length) % PHOTOS.length;
    updateLightbox();
  }

  $("#lightboxClose").addEventListener("click", closeLightbox);
  $("#lightboxPrev").addEventListener("click", () => navLightbox(-1));
  $("#lightboxNext").addEventListener("click", () => navLightbox(1));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  window.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") navLightbox(-1);
    if (e.key === "ArrowRight") navLightbox(1);
  });

  /* ----------------------------------------------------------
     DESTAQUES + FINAL
  ---------------------------------------------------------- */
  function setupReveals() {
    if (reduced) return;
    gsap.utils.toArray(".feature").forEach((el, i) => {
      gsap.from(el, {
        y: 50, autoAlpha: 0, duration: 1, ease: "power3.out", delay: (i % 3) * 0.08,
        scrollTrigger: { trigger: el, start: "top 90%" },
      });
    });
    gsap.from(".gallery__head", {
      y: 60, autoAlpha: 0, duration: 1.2, ease: "power3.out",
      scrollTrigger: { trigger: ".gallery__head", start: "top 85%" },
    });
    gsap.from(".final__content", {
      y: 70, autoAlpha: 0, duration: 1.3, ease: "power3.out",
      scrollTrigger: { trigger: ".final", start: "top 70%" },
    });
  }

  function setupFinalVideo() {
    const v = $("#finalVideo");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); }
        else v.pause();
      });
    }, { threshold: 0.15 });
    io.observe(v);
  }

  /* ----------------------------------------------------------
     INIT
  ---------------------------------------------------------- */
  buildGallery();
  setupManifesto();
  setupHeroParallax();
  setupTour();
  setupReveals();
  setupFinalVideo();
  watchHeroLoading();

  window.addEventListener("resize", () => ScrollTrigger.refresh());
})();
