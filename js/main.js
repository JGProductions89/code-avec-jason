/* CODE AVEC JASON — interactions */
(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ——— Theme ——— */
  const body = document.body;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const stored = localStorage.getItem("cav-theme");
  if (stored === "light") body.classList.add("theme-light");
  function updateThemeLabel() {
    if (themeLabel) themeLabel.textContent = body.classList.contains("theme-light") ? "Sombre" : "Clair";
  }
  updateThemeLabel();
  themeBtn?.addEventListener("click", () => {
    body.classList.toggle("theme-light");
    localStorage.setItem("cav-theme", body.classList.contains("theme-light") ? "light" : "dark");
    updateThemeLabel();
  });

  /* ——— Header scroll + progress ——— */
  const header = document.getElementById("site-header");
  const progress = document.getElementById("scroll-progress");
  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    header?.classList.toggle("is-scrolled", y > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && max > 0) progress.style.width = `${Math.min(100, (y / max) * 100)}%`;
  }
  let scrollRaf = null;
  window.addEventListener("scroll", () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = null;
      onScroll();
    });
  }, { passive: true });
  onScroll();

  /* ——— Year ——— */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ——— Custom cursor ——— */
  const cursor = document.querySelector(".cursor");
  if (cursor && !prefersReduced && !isCoarse) {
    body.classList.add("has-custom-cursor");
    let mx = 0, my = 0, cx = 0, cy = 0;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
    }, { passive: true });
    const hoverables = "a, button, .brace, .sig-brace, .xp-card, .magnetic-btn, input";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(hoverables)) body.classList.add("is-cursor-hover");
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(hoverables)) body.classList.remove("is-cursor-hover");
    });
    let cursorRaf = null;
    let idleFrames = 0;
    function loopCursor() {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      if (Math.abs(mx - cx) > 0.1 || Math.abs(my - cy) > 0.1) {
        cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
        idleFrames = 0;
      } else {
        idleFrames++;
      }
      cursorRaf = idleFrames < 60 ? requestAnimationFrame(loopCursor) : null;
    }
    window.addEventListener("mousemove", () => {
      if (!cursorRaf) {
        idleFrames = 0;
        cursorRaf = requestAnimationFrame(loopCursor);
      }
    }, { passive: true });
    cursorRaf = requestAnimationFrame(loopCursor);
  }

  /* ——— Accent from braces ——— */
  function setAccent(accent) {
    body.dataset.accent = accent || "blue";
  }

  /* ——— Hero braces (decorative focus) ——— */
  const braceLeft = document.getElementById("brace-left");
  const braceRight = document.getElementById("brace-right");
  [braceLeft, braceRight].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("mouseenter", () => {
      setAccent(btn.dataset.accent);
      btn.classList.add("is-active");
    });
    btn.addEventListener("mouseleave", () => {
      btn.classList.remove("is-active");
    });
    btn.addEventListener("focus", () => setAccent(btn.dataset.accent));
  });

  /* ——— Signature braces + panels ——— */
  const sigLeft = document.getElementById("sig-brace-left");
  const sigRight = document.getElementById("sig-brace-right");
  const panelLeft = document.getElementById("sig-panel-left");
  const panelRight = document.getElementById("sig-panel-right");

  function closePanels() {
    [panelLeft, panelRight].forEach((p) => {
      if (!p) return;
      p.classList.remove("is-open");
      p.hidden = true;
    });
    [sigLeft, sigRight].forEach((b) => {
      if (!b) return;
      b.classList.remove("is-active");
      b.setAttribute("aria-expanded", "false");
    });
  }

  function openPanel(btn, panel, accent) {
    const wasOpen = panel?.classList.contains("is-open");
    closePanels();
    if (wasOpen) {
      setAccent("blue");
      return;
    }
    if (panel) {
      panel.hidden = false;
      requestAnimationFrame(() => panel.classList.add("is-open"));
    }
    btn?.classList.add("is-active", "is-drawn");
    btn?.setAttribute("aria-expanded", "true");
    setAccent(accent);
  }

  sigLeft?.addEventListener("click", () => openPanel(sigLeft, panelLeft, "blue"));
  sigRight?.addEventListener("click", () => openPanel(sigRight, panelRight, "violet"));
  sigLeft?.addEventListener("mouseenter", () => {
    if (!prefersReduced) sigLeft.classList.add("is-drawn");
    setAccent("blue");
  });
  sigRight?.addEventListener("mouseenter", () => {
    if (!prefersReduced) sigRight.classList.add("is-drawn");
    setAccent("violet");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const activeBrace = document.querySelector(".sig-brace.is-active");
      closePanels();
      if (activeBrace) activeBrace.focus();
    }
  });

  /* ——— Reveal on scroll ——— */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ——— Magnetic buttons ——— */
  if (!prefersReduced && !isCoarse) {
    document.querySelectorAll(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ——— Copy email ——— */
  const copyBtn = document.getElementById("copy-email");
  copyBtn?.addEventListener("click", async () => {
    const email = copyBtn.dataset.email || "jgproductions_inc@hotmail.com";
    try {
      await navigator.clipboard.writeText(email);
      const prev = copyBtn.textContent;
      copyBtn.textContent = "Copié ✓";
      setTimeout(() => (copyBtn.textContent = prev), 1800);
    } catch {
      copyBtn.textContent = "Erreur";
      setTimeout(() => (copyBtn.textContent = "Copier"), 1800);
    }
  });

  /* ——— Terminal ——— */
  const termOut = document.getElementById("terminal-output");
  const termIn = document.getElementById("terminal-input");
  const commands = {
    help: "Commandes : help, whoami, stack, contact, clear, ls, echo",
    whoami: "CODE AVEC JASON — WEB • IA • 3D • DATA",
    stack: "HTML • CSS • JS • WebGL / Three.js • IA agents • Data viz",
    contact: "jgproductions_inc@hotmail.com",
    ls: "index.html  css/  js/  assets/  README.md",
    clear: null,
  };

  function printLine(text, color) {
    if (!termOut) return;
    const line = document.createElement("div");
    line.textContent = text;
    if (color) line.style.color = color;
    termOut.appendChild(line);
    termOut.scrollTop = termOut.scrollHeight;
  }

  // Boot sequence
  if (termOut && !prefersReduced) {
    const boot = [
      { t: "Initialisation de l'identité…", d: 200 },
      { t: "Chargement des modules WEB / IA / 3D / DATA…", d: 500 },
      { t: "Accolades synchronisées.", d: 900 },
      { t: "Prêt. Tapez « help » pour la liste des commandes.", d: 1200 },
    ];
    boot.forEach(({ t, d }) => setTimeout(() => printLine(t), d));
  } else if (termOut) {
    printLine("Prêt. Tapez « help ».");
  }

  termIn?.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const raw = termIn.value.trim();
    const cmd = raw.toLowerCase();
    printLine("PS C:\\Users\\Jason\\projets> " + raw, "#c9a0ff");
    termIn.value = "";
    if (!cmd) return;
    if (cmd === "clear") {
      termOut.innerHTML = "";
      return;
    }
    if (cmd.startsWith("echo ")) {
      printLine(raw.slice(5));
      return;
    }
    if (commands[cmd] !== undefined) {
      if (commands[cmd]) printLine(commands[cmd], "#8bff8b");
    } else {
      printLine("Commande inconnue : " + cmd + ". Essayez « help ».", "#ff8b8b");
    }
  });

  /* ——— Particles ——— */
  const canvas = document.getElementById("particles");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, particles = [], raf = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = canvas.width = Math.floor(rect.width * dpr);
      h = canvas.height = Math.floor(rect.height * dpr);
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn() {
      const count = Math.min(70, Math.floor((w * h) / 18000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * (w / dpr),
        y: Math.random() * (h / dpr),
        r: 0.6 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        a: 0.15 + Math.random() * 0.45,
        hue: Math.random() > 0.5 ? 198 : 285,
      }));
    }

    function tick() {
      const cw = w / dpr;
      const ch = h / dpr;
      ctx.clearRect(0, 0, cw, ch);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > cw) p.vx *= -1;
        if (p.y < 0 || p.y > ch) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, 60%, ${p.a})`;
        ctx.fill();
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 120 * 120) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(0,162,255,${0.08 * (1 - Math.sqrt(d2) / 120)})`;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(tick);
    }

    resize();
    spawn();
    tick();

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        spawn();
      }, 180);
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !raf) {
          raf = requestAnimationFrame(tick);
        } else if (!entries[0].isIntersecting && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }, { threshold: 0 });
      heroObserver.observe(canvas);
    }
  }
})();
