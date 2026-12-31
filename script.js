/* ==========================================================================
   A Sky Full of Wishes — Anindita 2027
   Cinematic Night Environment, Location-Based Fireworks & 6-Wish Bengali Fanush
   Scroll-safe mobile pointer handling (< 10px tap threshold)
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------------
     1. Exact 6 Complete Wishes (Verbatim, No Numbers, No Shortening)
     ------------------------------------------------------------------------ */
  const WISHES = [
    {
      id: "w1",
      title: "Fully Charged Days",
      body: "May your phone never run out of battery, especially when you need it the most. May you always find a charger nearby, and may your battery percentage never give you unnecessary anxiety.",
    },
    {
      id: "w2",
      title: "Never Miss Your Bus",
      body: "May you always catch your route bus on time, find a comfortable seat when you need one, and never have to run after a bus. May traffic be kind to you and every journey be a smooth one.",
    },
    {
      id: "w3",
      title: "A Happy Family",
      body: "May your family stay healthy, happy, and surrounded by peace throughout the year. May your home always be filled with laughter, warmth, good news, and countless beautiful memories.",
    },
    {
      id: "w4",
      title: "Wonderful People",
      body: "May you always find yourself surrounded by people who bring kindness, laughter, positivity, and genuine happiness into your life. May you meet wonderful people and make unforgettable memories.",
    },
    {
      id: "w5",
      title: "Beautiful Opportunities",
      body: "May 2027 bring you wonderful opportunities that take you closer to everything you dream of achieving. May your hard work pay off, your confidence grow, and new doors open when you least expect them.",
    },
    {
      id: "w6",
      title: "A Good K-drama Season",
      body: "May your year have wonderful characters, unforgettable episodes, beautiful locations, and the best plot twists. May every difficult episode lead to a happy ending, and may there be absolutely no unnecessary heartbreak.",
    },
  ];

  /* ------------------------------------------------------------------------
     2. Gentle Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal-on-scroll");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     3. Celebration Scene References & State
     ------------------------------------------------------------------------ */
  const celebration = document.getElementById("celebration");
  const celebrationHeader = celebration
    ? celebration.querySelector(".celebration-header")
    : null;
  const backdropCanvas = document.getElementById("night-backdrop-canvas");
  const fwCanvas = document.getElementById("fireworks-canvas");
  const fanushLayer = document.getElementById("fanush-layer");
  const wishModal = document.getElementById("wish-modal");
  const wishModalTitle = document.getElementById("wish-modal-title");
  const wishModalBody = document.getElementById("wish-modal-body");
  const wishModalClose = document.getElementById("wish-modal-close");

  if (!celebration || !backdropCanvas || !fwCanvas || !fanushLayer) return;

  const bgCtx = backdropCanvas.getContext("2d");
  const ctx = fwCanvas.getContext("2d");

  let width = 0;
  let height = 0;
  let dpr = 1;
  let isVisible = true;
  let rafId = null;
  let lastTime = 0;
  let lastAmbientFirework = 0;
  let lastWishLanternSpawn = 0;

  const rockets = [];
  const particles = [];
  const lanterns = [];
  let nextWishIndex = 0;
  let nextDecorativeVariant = 0;
  let activePausedLantern = null;
  let lastFocusedElement = null;
  let svgUid = 0;

  // Scroll-safe tap tracking (vertical swipe scrolls page, never fires sky/horizon)
  let pointerTap = null;

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function getMaxParticles() {
    return width < 640 ? 240 : 420;
  }

  function getMaxDecorativeLanterns() {
    return width < 640 ? 8 : 12;
  }

  function getTargetWishLanternCount() {
    if (width < 420) return 3;
    if (width < 760) return 4;
    return 5;
  }

  function getWishLanes() {
    if (width < 420) return [0.18, 0.5, 0.82];
    if (width < 760) return [0.15, 0.38, 0.62, 0.85];
    return [0.13, 0.31, 0.5, 0.69, 0.87];
  }

  function getHorizonThresholdY() {
    return height * 0.74;
  }

  /* ------------------------------------------------------------------------
     4. Photorealistic Cinematic Night Backdrop (No Moon, Realistic Distant City)
     ------------------------------------------------------------------------ */
  function renderNightBackdrop() {
    const rand = seededRandom(20270101);
    bgCtx.clearRect(0, 0, width, height);

    const skyGrad = bgCtx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0.0, "#040714");
    skyGrad.addColorStop(0.28, "#08102b");
    skyGrad.addColorStop(0.56, "#12153a");
    skyGrad.addColorStop(0.76, "#1c193f");
    skyGrad.addColorStop(0.89, "#241d3c");
    skyGrad.addColorStop(1.0, "#090814");
    bgCtx.fillStyle = skyGrad;
    bgCtx.fillRect(0, 0, width, height);

    // Warm city-light atmospheric horizon haze
    const hazeY = height * 0.86;
    const hazeGrad = bgCtx.createRadialGradient(
      width * 0.5,
      hazeY,
      width * 0.04,
      width * 0.5,
      hazeY,
      Math.max(width * 0.65, height * 0.45)
    );
    hazeGrad.addColorStop(0, "rgba(235, 170, 96, 0.2)");
    hazeGrad.addColorStop(0.38, "rgba(184, 117, 150, 0.12)");
    hazeGrad.addColorStop(0.72, "rgba(38, 36, 86, 0.06)");
    hazeGrad.addColorStop(1, "rgba(8, 10, 28, 0)");
    bgCtx.fillStyle = hazeGrad;
    bgCtx.fillRect(0, 0, width, height);

    [0.2, 0.78].forEach((rx) => {
      const pool = bgCtx.createRadialGradient(
        width * rx,
        height * 0.88,
        10,
        width * rx,
        height * 0.88,
        width * 0.34
      );
      pool.addColorStop(0, "rgba(242, 178, 108, 0.12)");
      pool.addColorStop(0.55, "rgba(150, 96, 138, 0.06)");
      pool.addColorStop(1, "rgba(0, 0, 0, 0)");
      bgCtx.fillStyle = pool;
      bgCtx.fillRect(0, 0, width, height);
    });

    // Subtle distant stars
    const starCount = width < 640 ? 95 : 175;
    for (let i = 0; i < starCount; i++) {
      const sx = rand() * width;
      const sy = Math.pow(rand(), 1.35) * height * 0.72;
      const radius = 0.45 + rand() * 1.05;
      const alpha = (0.14 + rand() * 0.56) * (1 - sy / (height * 0.82));
      const tintPick = rand();
      let color = `rgba(247, 240, 232, ${alpha.toFixed(3)})`;
      if (tintPick > 0.82) color = `rgba(255, 232, 198, ${alpha.toFixed(3)})`;
      else if (tintPick < 0.14) color = `rgba(244, 198, 216, ${alpha.toFixed(3)})`;

      bgCtx.fillStyle = color;
      bgCtx.beginPath();
      bgCtx.arc(sx, sy, radius, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // Soft atmospheric night cloud wisps
    for (let i = 0; i < 11; i++) {
      const cx = rand() * width;
      const cy = height * (0.16 + rand() * 0.5);
      const rx = width * (0.16 + rand() * 0.24);
      const ry = height * (0.03 + rand() * 0.055);

      bgCtx.save();
      bgCtx.translate(cx, cy);
      bgCtx.scale(1, ry / rx);
      const cg = bgCtx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      cg.addColorStop(0, "rgba(38, 44, 92, 0.16)");
      cg.addColorStop(0.55, "rgba(28, 30, 68, 0.08)");
      cg.addColorStop(1, "rgba(12, 14, 34, 0)");
      bgCtx.fillStyle = cg;
      bgCtx.beginPath();
      bgCtx.arc(0, 0, rx, 0, Math.PI * 2);
      bgCtx.fill();
      bgCtx.restore();
    }

    // 3-plane distant illuminated city skyline
    const baseLine = height;
    const layers = [
      {
        color: "rgba(22, 22, 48, 0.72)",
        minH: height * 0.05,
        maxH: height * 0.15,
        minW: Math.max(12, width * 0.014),
        maxW: Math.max(30, width * 0.034),
        litChance: 0.28,
        windowAlpha: 0.24,
        hazeAfter: "rgba(36, 30, 64, 0.28)",
      },
      {
        color: "rgba(14, 15, 34, 0.9)",
        minH: height * 0.035,
        maxH: height * 0.115,
        minW: Math.max(14, width * 0.016),
        maxW: Math.max(36, width * 0.042),
        litChance: 0.48,
        windowAlpha: 0.46,
        hazeAfter: "rgba(24, 20, 44, 0.22)",
      },
      {
        color: "#090816",
        minH: height * 0.018,
        maxH: height * 0.062,
        minW: Math.max(18, width * 0.022),
        maxW: Math.max(48, width * 0.056),
        litChance: 0.32,
        windowAlpha: 0.36,
        hazeAfter: null,
      },
    ];

    layers.forEach((layer, layerIdx) => {
      let x = -10;
      while (x < width + 16) {
        const bw = layer.minW + rand() * (layer.maxW - layer.minW);
        const clusterBoost =
          0.72 +
          0.35 * Math.sin((x / width) * Math.PI * 2.2 + layerIdx * 1.1) +
          0.25 * rand();
        const bh = Math.min(
          layer.maxH * 1.2,
          (layer.minH + rand() * (layer.maxH - layer.minH)) * clusterBoost
        );
        const by = baseLine - bh;

        bgCtx.fillStyle = layer.color;
        bgCtx.fillRect(x, by, bw + 1, bh + 2);

        if (bh > height * 0.08 && rand() > 0.55) {
          const capW = bw * (0.45 + rand() * 0.3);
          const capH = 4 + rand() * 10;
          bgCtx.fillRect(x + (bw - capW) * 0.5, by - capH, capW, capH + 1);
          if (rand() > 0.65) {
            const spireH = 8 + rand() * 16;
            bgCtx.fillRect(x + bw * 0.5 - 0.5, by - capH - spireH, 1, spireH);
            bgCtx.fillStyle = "rgba(255, 92, 92, 0.55)";
            bgCtx.beginPath();
            bgCtx.arc(x + bw * 0.5, by - capH - spireH, 1.1, 0, Math.PI * 2);
            bgCtx.fill();
          }
        }

        if (rand() < layer.litChance && bw > 14 && bh > 22) {
          const cols = Math.max(2, Math.floor((bw - 5) / 5));
          const rows = Math.max(2, Math.floor((bh - 8) / 6));
          for (let r = 0; r < rows; r++) {
            if (rand() > 0.52) continue;
            for (let c = 0; c < cols; c++) {
              if (rand() > 0.36) continue;
              const wx = x + 3 + c * ((bw - 6) / cols);
              const wy = by + 4 + r * 5.5;
              if (wy > baseLine - 6) continue;
              const warm = rand() > 0.25;
              const a = layer.windowAlpha * (0.45 + rand() * 0.55);
              bgCtx.fillStyle = warm
                ? `rgba(255, 214, 148, ${a.toFixed(3)})`
                : `rgba(216, 232, 255, ${(a * 0.72).toFixed(3)})`;
              bgCtx.fillRect(wx, wy, 1.8, 2.2);
            }
          }
        }

        x += bw - rand() * 3;
      }

      if (layer.hazeAfter) {
        const mistGrad = bgCtx.createLinearGradient(
          0,
          baseLine - layer.maxH * 1.1,
          0,
          baseLine
        );
        mistGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
        mistGrad.addColorStop(0.65, layer.hazeAfter);
        mistGrad.addColorStop(1, "rgba(9, 8, 22, 0.4)");
        bgCtx.fillStyle = mistGrad;
        bgCtx.fillRect(0, baseLine - layer.maxH * 1.1, width, layer.maxH * 1.1);
      }
    });

    const roadGlow = bgCtx.createLinearGradient(0, baseLine - 22, 0, baseLine);
    roadGlow.addColorStop(0, "rgba(255, 194, 115, 0)");
    roadGlow.addColorStop(0.55, "rgba(255, 194, 115, 0.08)");
    roadGlow.addColorStop(1, "rgba(6, 5, 18, 0.92)");
    bgCtx.fillStyle = roadGlow;
    bgCtx.fillRect(0, baseLine - 22, width, 22);
  }

  function resizeScene() {
    const rect = celebration.getBoundingClientRect();
    const newWidth = Math.max(1, Math.floor(rect.width));
    const newHeight = Math.max(1, Math.floor(rect.height));
    const newDpr = Math.min(window.devicePixelRatio || 1, 2);

    if (newWidth === width && newHeight === height && newDpr === dpr) return;

    width = newWidth;
    height = newHeight;
    dpr = newDpr;

    backdropCanvas.width = Math.floor(width * dpr);
    backdropCanvas.height = Math.floor(height * dpr);
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderNightBackdrop();

    fwCanvas.width = Math.floor(width * dpr);
    fwCanvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ------------------------------------------------------------------------
     5. Location-Based Fireworks (Left: Gold, Centre: Pink/Purple, Right: White Willow)
     ------------------------------------------------------------------------ */
  function getFireworkZone(x) {
    const ratio = x / Math.max(1, width);
    if (ratio < 0.34) return "left";
    if (ratio > 0.66) return "right";
    return "center";
  }

  function launchRocket(targetX, targetY, forcedZone = null) {
    if (width <= 0 || height <= 0) resizeScene();

    const clampedX = Math.min(Math.max(targetX, 24), width - 24);
    const clampedY = Math.min(
      Math.max(targetY, height * 0.08),
      getHorizonThresholdY() - 12
    );
    const zone = forcedZone || getFireworkZone(clampedX);

    const startX = Math.min(
      Math.max(clampedX + randomBetween(-36, 36), 24),
      width - 24
    );
    const startY = height - 18;
    const distance = Math.hypot(clampedX - startX, clampedY - startY);
    const duration = Math.min(0.95, Math.max(0.46, distance / 680));

    const tailColors = {
      left: "rgba(255, 224, 152, 0.78)",
      center: "rgba(244, 198, 216, 0.78)",
      right: "rgba(255, 248, 232, 0.78)",
    };

    rockets.push({
      x: startX,
      y: startY,
      vx: (clampedX - startX) / duration,
      vy: (clampedY - startY) / duration,
      targetX: clampedX,
      targetY: clampedY,
      elapsed: 0,
      duration,
      zone,
      tailColor: tailColors[zone],
      trail: [],
    });

    ensureLoop();
  }

  function pushParticle(p) {
    const maxP = getMaxParticles();
    if (particles.length >= maxP) {
      particles.shift();
    }
    particles.push(p);
  }

  function explodeFirework(x, y, zone) {
    const isMobile = width < 640;
    const variation = Math.random();

    if (zone === "left") {
      // LEFT: Champagne-gold chrysanthemum
      const colors = ["#f8dc96", "#ffe9b8", "#d8b68c", "#f7f0e8"];
      const count = isMobile ? 54 : 84;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + randomBetween(-0.06, 0.06);
        const speed = randomBetween(85, 195);
        pushParticle({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: randomBetween(0.44, 0.72),
          gravity: randomBetween(54, 78),
          friction: 0.978,
          size: randomBetween(1.4, 2.6),
          color: colors[Math.floor(Math.random() * colors.length)],
          twinkle: true,
          crackle: variation > 0.45 && Math.random() > 0.78,
        });
      }
      if (variation > 0.62) {
        for (let i = 0; i < 16; i++) {
          const angle = (Math.PI * 2 * i) / 16;
          const speed = randomBetween(38, 72);
          pushParticle({
            x,
            y,
            prevX: x,
            prevY: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.68,
            gravity: 40,
            friction: 0.974,
            size: 2.1,
            color: "#f7f0e8",
            twinkle: true,
            crackle: false,
          });
        }
      }
    } else if (zone === "center") {
      // CENTRE: Blush-pink, rose-pink, rose-gold & purple peony
      const colors = [
        "#F4C6D8",
        "#DE96B7",
        "#D8B68C",
        "#B87596",
        "#c99bff",
        "#F7F0E8",
      ];
      const count = isMobile ? 48 : 74;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = randomBetween(50, 178) * (0.65 + Math.random() * 0.45);
        pushParticle({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: randomBetween(0.5, 0.82),
          gravity: randomBetween(46, 68),
          friction: 0.972,
          size: randomBetween(1.5, 2.8),
          color: colors[Math.floor(Math.random() * colors.length)],
          twinkle: Math.random() > 0.45,
          crackle: false,
        });
      }
      if (variation > 0.58) {
        window.setTimeout(() => {
          if (!isVisible) return;
          const innerCount = isMobile ? 22 : 34;
          for (let i = 0; i < innerCount; i++) {
            const angle = (Math.PI * 2 * i) / innerCount;
            const speed = randomBetween(62, 118);
            pushParticle({
              x: x + randomBetween(-14, 14),
              y: y + randomBetween(-10, 10),
              prevX: x,
              prevY: y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              alpha: 0.95,
              decay: 0.64,
              gravity: 52,
              friction: 0.974,
              size: 1.9,
              color: i % 2 === 0 ? "#D8B68C" : "#F4C6D8",
              twinkle: true,
              crackle: false,
            });
          }
          ensureLoop();
        }, 210);
      }
    } else {
      // RIGHT: Warm-white willow with long drooping trails
      const colors = ["#fffaf0", "#fff0d1", "#d8b68c", "#f7f0e8"];
      const count = isMobile ? 42 : 64;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + randomBetween(-0.08, 0.08);
        const speed = randomBetween(58, 152);
        pushParticle({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          alpha: 1,
          decay: randomBetween(0.28, 0.48),
          gravity: randomBetween(92, 128),
          friction: 0.986,
          size: randomBetween(1.3, 2.3),
          color: colors[Math.floor(Math.random() * colors.length)],
          twinkle: true,
          crackle: variation > 0.68 && Math.random() > 0.84,
        });
      }
    }

    if (variation < 0.24) {
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6 + randomBetween(-0.2, 0.2);
        const speed = randomBetween(135, 195);
        pushParticle({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.55,
          gravity: 60,
          friction: 0.985,
          size: 2.7,
          color: "#fff6e0",
          twinkle: false,
          crackle: false,
        });
      }
    }
  }

  function drawStaticBurst(x, y) {
    ctx.clearRect(0, 0, width, height);
    particles.length = 0;
    explodeFirework(x, y, getFireworkZone(x));
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x + p.vx * 0.26, p.y + p.vy * 0.26, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  /* ------------------------------------------------------------------------
     6. Wish Card Modal Controls
     ------------------------------------------------------------------------ */
  function openWishModal(lanternObj) {
    if (!wishModal || !lanternObj.wish) return;

    if (activePausedLantern && activePausedLantern !== lanternObj) {
      activePausedLantern.paused = false;
      activePausedLantern.el.classList.remove("is-paused");
    }

    activePausedLantern = lanternObj;
    lanternObj.paused = true;
    lanternObj.el.classList.add("is-paused");

    lastFocusedElement = document.activeElement;

    if (wishModalTitle) wishModalTitle.textContent = lanternObj.wish.title;
    if (wishModalBody) wishModalBody.textContent = lanternObj.wish.body;

    wishModal.hidden = false;
    if (wishModalClose) wishModalClose.focus();
  }

  function closeWishModal() {
    if (!wishModal || wishModal.hidden) return;
    wishModal.hidden = true;

    if (activePausedLantern) {
      activePausedLantern.paused = false;
      activePausedLantern.el.classList.remove("is-paused");
      activePausedLantern = null;
    }

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  if (wishModalClose) {
    wishModalClose.addEventListener("click", (e) => {
      e.stopPropagation();
      closeWishModal();
    });
  }

  if (wishModal) {
    wishModal.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
    });
    wishModal.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target.hasAttribute("data-close-wish")) {
        closeWishModal();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && wishModal && !wishModal.hidden) {
      closeWishModal();
    }
  });

  /* ------------------------------------------------------------------------
     7. Realistic Traditional Bengali Paper Fanush (6 Wish + Horizon Decorative)
     ------------------------------------------------------------------------ */
  const FANUSH_STYLES = {
    wish: {
      top: "#c45c23",
      mid: "#ee983e",
      core: "#fff7db",
      rib: "rgba(116, 44, 16, 0.34)",
      edge: "rgba(255, 224, 156, 0.35)",
      flame: "#fffef2",
    },
    orange: {
      top: "#b4461d",
      mid: "#e87a2e",
      core: "#ffe9b3",
      rib: "rgba(104, 34, 12, 0.38)",
      edge: "rgba(255, 198, 128, 0.3)",
      flame: "#fff8de",
    },
    golden: {
      top: "#b87a22",
      mid: "#f0bc58",
      core: "#fffbe6",
      rib: "rgba(122, 74, 14, 0.34)",
      edge: "rgba(255, 238, 178, 0.38)",
      flame: "#ffffff",
    },
    ivory: {
      top: "#b39a7d",
      mid: "#ead9be",
      core: "#fffdf6",
      rib: "rgba(114, 88, 62, 0.3)",
      edge: "rgba(255, 250, 238, 0.42)",
      flame: "#fff6d6",
    },
    red: {
      top: "#8c262a",
      mid: "#cc4e3f",
      core: "#ffd7a6",
      rib: "rgba(78, 16, 20, 0.4)",
      edge: "rgba(255, 178, 146, 0.3)",
      flame: "#fff2cc",
    },
  };

  const FANUSH_SHAPES = [
    "M21 5 C30 2.5, 42 2.5, 51 5 C59 12, 64 25, 62 42 C60 56, 53 68, 48 75 L24 75 C19 68, 12 56, 10 42 C8 25, 13 12, 21 5 Z",
    "M23 4 C31 2, 41 2, 49 4 C56 12, 60 27, 58 45 C56 59, 51 69, 47 75 L25 75 C21 69, 16 59, 14 45 C12 27, 16 12, 23 4 Z",
    "M19 6 C29 3, 43 3, 53 6 C62 14, 66 28, 63 44 C60 57, 54 68, 49 75 L23 75 C18 68, 12 57, 9 44 C6 28, 10 14, 19 6 Z",
  ];

  function createFanushSVG(styleKey, shapeIdx) {
    const uid = ++svgUid;
    const palette = FANUSH_STYLES[styleKey] || FANUSH_STYLES.wish;
    const pathD = FANUSH_SHAPES[shapeIdx % FANUSH_SHAPES.length];

    return `
      <svg class="lantern-svg" viewBox="0 0 72 88" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="fg-${uid}" cx="50%" cy="68%" r="60%" fx="50%" fy="76%">
            <stop offset="0%" stop-color="${palette.core}" />
            <stop offset="38%" stop-color="${palette.mid}" />
            <stop offset="88%" stop-color="${palette.top}" />
            <stop offset="100%" stop-color="${palette.top}" stop-opacity="0.92" />
          </radialGradient>
          <radialGradient id="bg-${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${palette.flame}" stop-opacity="0.95" />
            <stop offset="55%" stop-color="#ffd57a" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#f39c3d" stop-opacity="0" />
          </radialGradient>
        </defs>
        <path d="${pathD}" fill="url(#fg-${uid})" stroke="${palette.edge}" stroke-width="0.9" />
        <path d="M27 4.2 C22 24, 21 50, 29 75" stroke="${palette.rib}" stroke-width="0.95" />
        <path d="M36 3.5 C35.6 25, 36.2 50, 36 75" stroke="${palette.rib}" stroke-width="0.85" />
        <path d="M45 4.2 C50 24, 51 50, 43 75" stroke="${palette.rib}" stroke-width="0.95" />
        <path d="M12 31 Q36 35 60 31" stroke="${palette.rib}" stroke-width="0.6" stroke-opacity="0.55" />
        <path d="M15 54 Q36 58 57 54" stroke="${palette.rib}" stroke-width="0.6" stroke-opacity="0.5" />
        <ellipse cx="36" cy="75.5" rx="12.5" ry="2.4" fill="rgba(54, 24, 14, 0.72)" stroke="rgba(130, 74, 42, 0.85)" stroke-width="1" />
        <line x1="25" y1="75.5" x2="47" y2="75.5" stroke="rgba(170, 114, 68, 0.7)" stroke-width="0.8" />
        <circle class="lantern-burner-glow" cx="36" cy="71" r="10.5" fill="url(#bg-${uid})" />
        <ellipse cx="36" cy="72.5" rx="2.8" ry="4.2" fill="${palette.flame}" />
      </svg>
    `;
  }

  function getHeaderSafeY() {
    if (!celebrationHeader) return Math.min(240, height * 0.32);
    const secRect = celebration.getBoundingClientRect();
    const hdrRect = celebrationHeader.getBoundingClientRect();
    return Math.max(195, hdrRect.bottom - secRect.top + 48);
  }

  function pickFreeWishLane() {
    const lanes = getWishLanes();
    let bestLaneIndex = 0;
    let bestClearance = -Infinity;

    for (let i = 0; i < lanes.length; i++) {
      let minDist = Infinity;
      for (const l of lanterns) {
        if (l.type === "wish" && l.laneIndex === i) {
          const dist = height - l.y;
          if (dist < minDist) minDist = dist;
        }
      }
      if (minDist > bestClearance) {
        bestClearance = minDist;
        bestLaneIndex = i;
      }
    }
    return bestLaneIndex;
  }

  function getNextAvailableWish() {
    const activeIds = new Set(
      lanterns.filter((l) => l.type === "wish").map((l) => l.wish.id)
    );
    for (let offset = 0; offset < WISHES.length; offset++) {
      const idx = (nextWishIndex + offset) % WISHES.length;
      if (!activeIds.has(WISHES[idx].id)) {
        nextWishIndex = (idx + 1) % WISHES.length;
        return WISHES[idx];
      }
    }
    return null;
  }

  function spawnWishLantern(initialY = null, forcedLaneIndex = null) {
    if (width <= 0 || height <= 0) resizeScene();

    const wish = getNextAvailableWish();
    if (!wish) return;

    const lanes = getWishLanes();
    const laneIndex =
      forcedLaneIndex !== null
        ? forcedLaneIndex % lanes.length
        : pickFreeWishLane();

    const laneRatio = Math.min(
      Math.max(lanes[laneIndex] + randomBetween(-0.025, 0.025), 0.13),
      0.87
    );
    const y = initialY !== null ? initialY : height + 36;
    const size = width < 480 ? randomBetween(46, 54) : randomBetween(52, 62);
    const speed = randomBetween(18, 28);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lantern lantern-wish";
    btn.dataset.lanternType = "wish";
    btn.setAttribute("aria-label", `Open wish: ${wish.title}`);
    btn.style.setProperty("--size", `${size}px`);
    btn.style.setProperty("--sway-dur", `${randomBetween(4.5, 6.5)}s`);
    btn.innerHTML = createFanushSVG("wish", nextWishIndex);

    const lanternObj = {
      type: "wish",
      el: btn,
      wish,
      laneIndex,
      laneRatio,
      y,
      speed,
      phase: Math.random() * Math.PI * 2,
      swayAmp: randomBetween(6, 14),
      swaySpeed: randomBetween(0.42, 0.7),
      paused: false,
    };

    // Priority 1: Tapping a wish lantern NEVER triggers sky fireworks or horizon lanterns
    btn.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
    });
    btn.addEventListener("pointerup", (e) => {
      e.stopPropagation();
    });
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openWishModal(lanternObj);
    });

    fanushLayer.appendChild(btn);
    lanterns.push(lanternObj);
    positionLanternElement(lanternObj, 0);
  }

  const DECORATIVE_VARIANTS = ["orange", "golden", "ivory", "red"];

  function spawnDecorativeLantern(x, y) {
    if (width <= 0 || height <= 0) resizeScene();

    const decorativeList = lanterns.filter((l) => l.type === "decorative");
    if (decorativeList.length >= getMaxDecorativeLanterns()) {
      const oldest = decorativeList[0];
      oldest.el.remove();
      const idx = lanterns.indexOf(oldest);
      if (idx !== -1) lanterns.splice(idx, 1);
    }

    const variant =
      DECORATIVE_VARIANTS[nextDecorativeVariant % DECORATIVE_VARIANTS.length];
    const shapeIdx = nextDecorativeVariant % FANUSH_SHAPES.length;
    nextDecorativeVariant += 1;

    const laneRatio = Math.min(Math.max(x / width, 0.08), 0.92);
    const size = width < 480 ? randomBetween(34, 46) : randomBetween(38, 52);
    const speed = randomBetween(24, 38);

    const el = document.createElement("div");
    el.className = `lantern lantern-decorative lantern-${variant}`;
    el.dataset.lanternType = "decorative";
    el.dataset.variant = variant;
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--size", `${size}px`);
    el.style.setProperty("--sway-dur", `${randomBetween(3.8, 6.2)}s`);
    el.innerHTML = createFanushSVG(variant, shapeIdx);

    const lanternObj = {
      type: "decorative",
      variant,
      el,
      wish: null,
      laneIndex: -1,
      laneRatio,
      driftVel: randomBetween(-0.008, 0.008),
      y: Math.min(height - 16, Math.max(y, getHorizonThresholdY() - 10)),
      speed,
      phase: Math.random() * Math.PI * 2,
      swayAmp: randomBetween(8, 18),
      swaySpeed: randomBetween(0.5, 0.85),
      paused: false,
    };

    fanushLayer.appendChild(el);
    lanterns.push(lanternObj);
    positionLanternElement(lanternObj, performance.now() / 1000);
    ensureLoop();
  }

  function positionLanternElement(l, timeSec) {
    const swayOffset = Math.sin(timeSec * l.swaySpeed + l.phase) * l.swayAmp;
    const minEdge = Math.min(48, width * 0.12);
    const renderX = Math.min(
      Math.max(l.laneRatio * width + swayOffset, minEdge),
      width - minEdge
    );

    const headerSafeZone = getHeaderSafeY();
    let opacity = l.type === "wish" ? 0.96 : 0.88;

    if (l.y > height - 48) {
      opacity *= Math.max(0.25, 1 - (l.y - (height - 48)) / 85);
    } else if (l.y < headerSafeZone + 50) {
      opacity *= Math.max(0, (l.y - (headerSafeZone - 28)) / 78);
    }

    if (l.paused) opacity = 1;

    l.el.style.transform = `translate3d(${renderX}px, ${l.y}px, 0) translate(-50%, -50%)`;
    l.el.style.opacity = opacity.toFixed(3);
  }

  function seedInitialWishLanterns() {
    if (lanterns.some((l) => l.type === "wish")) return;
    const initialCount = Math.min(3, getTargetWishLanternCount());
    const minY = Math.max(getHeaderSafeY() + 70, height * 0.44);
    const maxY = Math.max(minY + 110, getHorizonThresholdY() - 36);

    for (let i = 0; i < initialCount; i++) {
      const ratio = initialCount === 1 ? 0.5 : i / (initialCount - 1);
      const startY = minY + ratio * (maxY - minY);
      spawnWishLantern(startY, i);
    }
  }

  /* ------------------------------------------------------------------------
     8. Single requestAnimationFrame Loop
     ------------------------------------------------------------------------ */
  function animate(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    const timeSec = timestamp / 1000;

    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";

    // Occasional subtle automatic background firework
    if (isVisible && timestamp - lastAmbientFirework > 4400) {
      lastAmbientFirework = timestamp;
      launchRocket(
        randomBetween(width * 0.15, width * 0.85),
        randomBetween(height * 0.15, height * 0.42)
      );
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.elapsed += dt;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx * dt;
      r.y += r.vy * dt;

      if (r.trail.length > 1) {
        ctx.strokeStyle = r.tailColor;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let j = 1; j < r.trail.length; j++) {
          ctx.lineTo(r.trail[j].x, r.trail[j].y);
        }
        ctx.stroke();
      }

      ctx.fillStyle = "#fffaf0";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      ctx.fill();

      if (r.elapsed >= r.duration || r.y <= r.targetY) {
        explodeFirework(r.targetX, r.targetY, r.zone);
        rockets.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.prevX = p.x;
      p.prevY = p.y;

      const drag = Math.pow(p.friction, dt * 60);
      p.vx *= drag;
      p.vy = p.vy * drag + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha -= p.decay * dt;

      if (p.alpha <= 0.02 || p.y > height + 30) {
        if (
          p.crackle &&
          p.alpha <= 0.08 &&
          particles.length < getMaxParticles() - 3
        ) {
          for (let k = 0; k < 3; k++) {
            const a = Math.random() * Math.PI * 2;
            const sp = randomBetween(18, 42);
            particles.push({
              x: p.x,
              y: p.y,
              prevX: p.x,
              prevY: p.y,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp,
              alpha: 0.75,
              decay: 1.5,
              gravity: 40,
              friction: 0.96,
              size: 1.2,
              color: "#fff4cf",
              twinkle: true,
              crackle: false,
            });
          }
        }
        particles.splice(i, 1);
        continue;
      }

      const alpha = p.twinkle
        ? p.alpha * (0.72 + Math.sin(timestamp * 0.022 + i) * 0.28)
        : p.alpha;

      ctx.strokeStyle = p.color;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.lineWidth = p.size;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.prevX, p.prevY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    const exitY = getHeaderSafeY() - 28;
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      if (!l.paused) {
        l.y -= l.speed * dt;
        if (l.type === "decorative" && l.driftVel) {
          l.laneRatio = Math.min(
            Math.max(l.laneRatio + l.driftVel * dt, 0.06),
            0.94
          );
        }
      }

      if (l.y < exitY && !l.paused) {
        l.el.remove();
        lanterns.splice(i, 1);
        continue;
      }

      positionLanternElement(l, timeSec);
    }

    const activeWishCount = lanterns.filter((l) => l.type === "wish").length;
    const targetWishCount = Math.min(WISHES.length, getTargetWishLanternCount());
    if (
      activeWishCount < targetWishCount &&
      timestamp - lastWishLanternSpawn > 2200
    ) {
      lastWishLanternSpawn = timestamp;
      spawnWishLantern();
    }

    if (isVisible || rockets.length > 0 || particles.length > 0) {
      rafId = window.requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  }

  function ensureLoop() {
    if (!prefersReducedMotion && rafId === null) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(animate);
    }
  }

  /* ------------------------------------------------------------------------
     9. Scroll-Safe 3-Way Pointer Interaction (< 10px movement = stationary tap)
     ------------------------------------------------------------------------ */
  celebration.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".lantern-wish, .wish-modal, button, a")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    pointerTap = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  });

  celebration.addEventListener("pointermove", (e) => {
    if (!pointerTap || pointerTap.id !== e.pointerId) return;
    if (
      Math.hypot(e.clientX - pointerTap.startX, e.clientY - pointerTap.startY) >=
      10
    ) {
      pointerTap.moved = true;
    }
  });

  celebration.addEventListener("pointerup", (e) => {
    if (!pointerTap || pointerTap.id !== e.pointerId) return;
    const state = pointerTap;
    pointerTap = null;

    // Never trigger fireworks or fanush on a vertical scroll swipe
    if (state.moved) return;
    if (e.target.closest(".lantern-wish, .wish-modal, button, a")) return;

    const rect = fwCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (y >= getHorizonThresholdY()) {
      spawnDecorativeLantern(x, y);
    } else {
      if (prefersReducedMotion) {
        drawStaticBurst(x, y);
      } else {
        launchRocket(x, y);
      }
    }
  });

  celebration.addEventListener("pointercancel", () => {
    pointerTap = null;
  });

  /* ------------------------------------------------------------------------
     10. Initialization & Resize Sync
     ------------------------------------------------------------------------ */
  resizeScene();
  seedInitialWishLanterns();

  if ("ResizeObserver" in window) {
    new ResizeObserver(() => resizeScene()).observe(celebration);
  }
  window.addEventListener("resize", resizeScene);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible) {
          resizeScene();
          ensureLoop();
        }
      },
      { threshold: 0.05 }
    ).observe(celebration);
  }

  if (!prefersReducedMotion) {
    ensureLoop();
    window.setTimeout(() => {
      if (isVisible) {
        launchRocket(width * 0.25, height * 0.28, "left");
      }
    }, 700);
  }
})();
