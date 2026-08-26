/* ==========================================================================
   NOMADIC OPERATOR — interactions & atmosphere
   Rain / ember particle pass on the hero, nav state, scroll reveals.
   No dependencies.
   ========================================================================== */

(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Sticky nav ------------------------------------------------------ */

  const nav = document.querySelector(".nav");

  if (nav) {
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const toggle = nav.querySelector(".nav__toggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });

      nav.querySelectorAll(".nav__link").forEach((link) =>
        link.addEventListener("click", () => {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        })
      );
    }
  }

  /* ---- Scroll reveals --------------------------------------------------- */

  const revealables = document.querySelectorAll(".reveal");

  if (revealables.length && "IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("is-in"));
  }

  /* ---- Hero atmosphere: rain + embers + pointer parallax ----------------- */

  const canvas = document.querySelector(".hero__rain canvas");

  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    const hero = canvas.closest(".hero");

    // Depth-layered parallax: layers drift opposite the pointer, scaled
    // by their data-depth (foreground moves most).
    const layers = hero.querySelectorAll("[data-depth]");
    let targetX = 0;
    let targetY = 0;
    let lookX = 0;
    let lookY = 0;

    if (window.matchMedia("(pointer: fine)").matches) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        targetX = ((e.clientX - r.left) / r.width - 0.5) * 2;
        targetY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      });
      hero.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
      });
    }
    let w = 0;
    let h = 0;
    let dpr = 1;
    let drops = [];
    let embers = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const seed = () => {
      const dropCount = Math.floor(w / 9);
      drops = Array.from({ length: dropCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        len: 9 + Math.random() * 14,
        speed: 380 + Math.random() * 420,
        drift: 60 + Math.random() * 50,
        alpha: 0.05 + Math.random() * 0.14,
      }));

      const emberCount = Math.floor(w / 90);
      embers = Array.from({ length: emberCount }, () => spawnEmber(true));
    };

    const spawnEmber = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? h * (0.55 + Math.random() * 0.45) : h + 6,
      r: 0.8 + Math.random() * 1.6,
      rise: 14 + Math.random() * 26,
      sway: 12 + Math.random() * 26,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.45,
      life: 0,
    });

    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      ctx.clearRect(0, 0, w, h);

      // Rain — thin wind-slanted streaks
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      for (const d of drops) {
        d.y += d.speed * dt;
        d.x -= d.drift * dt;
        if (d.y - d.len > h) {
          d.y = -d.len;
          d.x = Math.random() * (w * 1.15);
        }
        const slantX = d.drift / d.speed;
        ctx.strokeStyle = `rgba(158, 189, 216, ${d.alpha})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.len * slantX, d.y - d.len);
        ctx.stroke();
      }

      // Embers — sparse orange motes rising from the lower third
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.life += dt;
        e.y -= e.rise * dt;
        const x = e.x + Math.sin(e.phase + e.life * 0.9) * e.sway * 0.12;
        const fade = Math.max(0, e.alpha - e.life * 0.045);
        if (fade <= 0.01 || e.y < h * 0.3) {
          embers[i] = spawnEmber(false);
          continue;
        }
        ctx.fillStyle = `rgba(255, 138, 60, ${fade})`;
        ctx.shadowColor = "rgba(255, 122, 31, 0.8)";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Parallax — ease the camera toward the pointer
      lookX += (targetX - lookX) * 0.055;
      lookY += (targetY - lookY) * 0.055;
      for (const layer of layers) {
        const depth = parseFloat(layer.dataset.depth) || 0;
        layer.style.setProperty("--px", `${(-lookX * 24 * depth).toFixed(2)}px`);
        layer.style.setProperty("--py", `${(-lookY * 14 * depth).toFixed(2)}px`);
      }

      rafId = requestAnimationFrame(frame);
    };

    let rafId = null;

    // Only animate while the hero is on screen
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && rafId === null) {
        last = performance.now();
        rafId = requestAnimationFrame(frame);
      } else if (!entry.isIntersecting && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });

    resize();
    visibility.observe(hero);
    window.addEventListener("resize", resize);
  }

  /* ---- Footer year ------------------------------------------------------- */

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
