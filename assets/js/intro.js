/* ==========================================================================
   NOMADIC OPERATOR — tactical intro driver
   Arms the CSS timeline, types the boot log and coordinates, runs the ember
   particle pass, and handles skip / replay / audio. No dependencies.

   The CSS in assets/css/intro.css owns all choreography; this file only
   toggles `is-armed` / `is-done` and paints the things CSS can't:
   text streams, particles, and the (opt-in) audio sting.
   ========================================================================== */

(() => {
  "use strict";

  const intro = document.querySelector(".intro");
  if (!intro) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Timeline landmarks — keep in sync with intro.css */
  const T = {
    boot: 260,      // boot log starts typing
    impact: 3050,   // shockwave / flash / stems
    coords: 4900,   // coordinate readout types
    bits: 5050,     // bit strip decodes
    end: 7100,      // everything settled
  };

  const COORDS = "69.1827° N  045.207° E";
  const BITS = 24;

  const BOOT_LINES = [
    "> NOC-5 BOOT SEQUENCE",
    "> LOADING NAV CORE .......... <i>OK</i>",
    "> UPLINK / SAT-04 .......... <i>OK</i>",
    "> THERMAL / OPTICS ......... <i>OK</i>",
    "> ENCRYPTION AES-256 ....... <i>OK</i>",
    "> TARGET PACKAGE ........... <b>ACQUIRED</b>",
    "> OPERATOR STATUS .......... <b>READY</b>",
  ];

  const timers = new Set();

  /** setTimeout that is tracked so a skip/replay can cancel everything. */
  const later = (fn, ms) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  const clearTimers = () => {
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
  };

  /* ---- Elements ---------------------------------------------------------- */

  const bootEl = intro.querySelector("[data-boot]");
  const coordsEl = intro.querySelector("[data-coords]");
  const bitsEl = intro.querySelector("[data-bits]");
  const utcEl = intro.querySelector("[data-utc]");
  const skipBtn = intro.querySelector("[data-skip]");
  const replayBtn = intro.querySelector("[data-replay]");
  const audioBtn = intro.querySelector("[data-audio]");
  const canvas = intro.querySelector(".intro__embers");

  /* ---- Bit strip ---------------------------------------------------------- */

  if (bitsEl) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < BITS; i++) {
      const bit = document.createElement("i");
      bit.style.setProperty("--i", String(i));
      // A fixed pseudo-random pattern reads as encoded data rather than noise.
      if ([1, 2, 5, 8, 9, 13, 16, 17, 21].includes(i)) bit.classList.add("is-hot");
      frag.appendChild(bit);
    }
    bitsEl.appendChild(frag);
  }

  /* ---- Zulu clock --------------------------------------------------------- */

  if (utcEl) {
    const tick = () => {
      const d = new Date();
      const p = (n) => String(n).padStart(2, "0");
      utcEl.textContent = `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}Z`;
    };
    tick();
    window.setInterval(tick, 1000);
  }

  /* ---- Text streams -------------------------------------------------------- */

  /** Types HTML-tagged boot lines one character at a time, line by line. */
  const typeBoot = () => {
    if (!bootEl) return;
    bootEl.innerHTML = "";
    let line = 0;

    const nextLine = () => {
      if (line >= BOOT_LINES.length) return;
      const raw = BOOT_LINES[line];
      const holder = document.createElement("span");
      bootEl.appendChild(holder);
      let i = 0;

      const step = () => {
        if (i >= raw.length) {
          holder.innerHTML = raw + "\n";
          line += 1;
          later(nextLine, 55);
          return;
        }
        // Skip past whole tags so partial markup never renders.
        i = raw[i] === "<" ? raw.indexOf(">", i) + 1 : i + 1;
        holder.innerHTML = raw.slice(0, i);
        later(step, 7);
      };

      step();
    };

    nextLine();
  };

  const typeCoords = () => {
    if (!coordsEl) return;
    coordsEl.textContent = "";
    let i = 0;
    const step = () => {
      if (i > COORDS.length) return;
      coordsEl.textContent = COORDS.slice(0, i);
      i += 1;
      later(step, 42);
    };
    step();
  };

  const fillText = () => {
    if (bootEl) bootEl.innerHTML = BOOT_LINES.join("\n");
    if (coordsEl) coordsEl.textContent = COORDS;
  };

  /* ---- Ember / spark particles --------------------------------------------- */

  let rafId = null;

  const startEmbers = () => {
    if (!canvas || reduced || rafId !== null) return;

    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let dpr = 1;
    let motes = [];

    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 8,
      r: 0.6 + Math.random() * 1.7,
      rise: 12 + Math.random() * 34,
      sway: 8 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.2 + Math.random() * 0.5,
      life: 0,
      hot: Math.random() > 0.72,
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = intro.clientWidth;
      h = intro.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      motes = Array.from({ length: Math.max(14, Math.floor(w / 26)) }, () => spawn(true));
    };

    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.life += dt;
        m.y -= m.rise * dt;
        const x = m.x + Math.sin(m.phase + m.life * 1.1) * m.sway * 0.16;
        const fade = Math.max(0, m.alpha - m.life * 0.035);

        if (fade <= 0.01 || m.y < -10) {
          motes[i] = spawn(false);
          continue;
        }

        ctx.fillStyle = m.hot
          ? `rgba(255, 190, 130, ${fade})`
          : `rgba(255, 122, 31, ${fade * 0.85})`;
        ctx.shadowColor = "rgba(255, 122, 31, 0.9)";
        ctx.shadowBlur = m.hot ? 10 : 6;
        ctx.beginPath();
        ctx.arc(x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && rafId === null) {
        last = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    });

    rafId = requestAnimationFrame(frame);
  };

  /* ---- Audio sting ---------------------------------------------------------
     Synthesized with the Web Audio API — no asset to load, and nothing runs
     until the operator opts in (browsers require a gesture anyway).
  --------------------------------------------------------------------------- */

  let audioCtx = null;
  let audioOn = false;

  const beep = (freq, at, dur, gain, type) => {
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + at);
    amp.gain.setValueAtTime(0.0001, audioCtx.currentTime + at);
    amp.gain.exponentialRampToValueAtTime(gain, audioCtx.currentTime + at + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + at + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(audioCtx.currentTime + at);
    osc.stop(audioCtx.currentTime + at + dur + 0.02);
  };

  /** Low sub-drop that reads as the impact hit. */
  const boom = (at) => {
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    const t = audioCtx.currentTime + at;
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(32, t + 0.55);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(0.34, t + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 1.2);
  };

  const playSting = (fromMs) => {
    if (!audioOn || !audioCtx) return;
    const cue = (ms, fn) => {
      const at = (ms - fromMs) / 1000;
      if (at >= 0) fn(at);
    };
    cue(1400, (at) => beep(880, at, 0.06, 0.05, "square"));
    cue(1700, (at) => beep(1180, at, 0.06, 0.05, "square"));
    cue(2100, (at) => beep(1480, at, 0.05, 0.06, "square"));
    cue(2680, (at) => beep(2200, at, 0.14, 0.07, "sawtooth"));
    cue(3050, (at) => { boom(at); beep(660, at, 0.3, 0.06, "triangle"); });
    cue(4350, (at) => beep(440, at, 0.5, 0.04, "triangle"));
  };

  /* ---- Timeline ------------------------------------------------------------- */

  const settle = () => {
    clearTimers();
    fillText();
    intro.classList.remove("is-armed");
    // Force a reflow so removing is-armed reliably cancels the running
    // animations before the settled state pins the final values.
    void intro.offsetWidth;
    intro.classList.add("is-done");
  };

  const arm = () => {
    clearTimers();
    intro.classList.remove("is-done", "is-armed");
    if (bootEl) bootEl.innerHTML = "";
    if (coordsEl) coordsEl.textContent = "";
    void intro.offsetWidth;

    if (reduced) {
      fillText();
      intro.classList.add("is-done");
      return;
    }

    intro.classList.add("is-armed");
    later(typeBoot, T.boot);
    later(typeCoords, T.coords);
    later(settle, T.end);
    playSting(0);
  };

  /* ---- Controls -------------------------------------------------------------- */

  if (skipBtn) {
    skipBtn.addEventListener("click", () => {
      settle();
      if (replayBtn) replayBtn.focus();
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      arm();
      if (skipBtn) skipBtn.focus();
    });
  }

  if (audioBtn) {
    audioBtn.addEventListener("click", () => {
      audioOn = !audioOn;
      audioBtn.setAttribute("aria-pressed", String(audioOn));
      audioBtn.innerHTML = audioOn ? "AUDIO&nbsp;:&nbsp;ON" : "AUDIO&nbsp;:&nbsp;OFF";

      if (!audioOn) return;

      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      // Turning audio on mid-run replays the sequence with sound.
      if (!reduced) arm();
    });
  }

  /* Keyboard: Esc / S skips, R replays, Enter follows through. */
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.toLowerCase();

    if (key === "escape" || key === "s") {
      settle();
    } else if (key === "r") {
      arm();
    } else if (key === "enter" && intro.classList.contains("is-done")) {
      const target = intro.dataset.next;
      if (target && document.activeElement === document.body) window.location.href = target;
    }
  });

  /* ---- Go -------------------------------------------------------------------- */

  startEmbers();
  arm();
})();
