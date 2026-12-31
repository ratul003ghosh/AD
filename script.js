/* ==========================================================================
   A Sky Full of Wishes — Anindita 2027 ("The Sky Comes Alive")
   True 3D Depth Celebration Engine:
   - Rich Cinematic Night Environment (#101629 -> #202344 -> #403052)
   - Always-Alive Distant Ambient Fireworks (3-6 active)
   - 10 Spectacular User-Controlled Firework Types (A-J) + Surprise Grand Celebration
   - 15-24 Desktop / 8-14 Mobile Multi-Depth Traditional Bengali Paper Fanush (6 colors)
   - Interactive Horizon Fanush Ignition & Lift-Off
   - 6 Special Wish-Bearing Fanush (Complete Verbatim Wishes, No Numbers)
   - Scroll-Safe Mobile Pointer Handling (< 10px tap threshold)
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------------
     1. Exact 6 Complete Personal Wishes (Preserved Verbatim)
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
     3. Scene DOM References & Engine State
     ------------------------------------------------------------------------ */
  const celebration = document.getElementById("celebration");
  const celebrationHeader = celebration
    ? celebration.querySelector(".celebration-header")
    : null;
  const backdropCanvas = document.getElementById("night-backdrop-canvas");
  const sceneCanvas = document.getElementById("fireworks-canvas");
  const fanushLayer = document.getElementById("fanush-layer");
  const wishModal = document.getElementById("wish-modal");
  const wishModalTitle = document.getElementById("wish-modal-title");
  const wishModalBody = document.getElementById("wish-modal-body");
  const wishModalClose = document.getElementById("wish-modal-close");

  if (!celebration || !backdropCanvas || !sceneCanvas || !fanushLayer) return;

  const bgCtx = backdropCanvas.getContext("2d");
  const ctx = sceneCanvas.getContext("2d");

  let width = 0;
  let height = 0;
  let dpr = 1;
  let isVisible = true;
  let rafId = null;
  let lastTime = 0;

  // Rhythm & surprise state
  let nextAmbientAt = 0;
  let ambientQuietPhase = false;
  let lastWishSpawnAt = 0;
  let userFireworkCount = 0;
  let nextGrandThreshold = 6; // triggers after 5-7 user fireworks
  let grandWarmthBoost = 0; // warms fanush glow during Grand Celebration

  // Active effect collections
  const rockets = [];
  const particles = [];
  const smokes = []; // realistic glowing firework smoke clouds
  const glitters = []; // long-lasting falling golden glitter dust
  const flashes = [];
  const ignitions = [];
  const decoLanterns = []; // 3-depth Canvas Bengali paper lanterns (15-24 desktop, 8-14 mobile)
  const wishLanterns = []; // 6 special interactive wish-bearing DOM lanterns
  let nextWishIndex = 0;
  let nextDecoColorIdx = 0;
  let activePausedWish = null;
  let lastFocusedEl = null;
  let svgUid = 0;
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

  function isMobileWidth() {
    return width < 640;
  }

  function getMaxParticles() {
    return isMobileWidth() ? 620 : 1150;
  }

  function getTargetDecoLanternCount() {
    if (width < 420) return 10; // 8-14 on ordinary mobile phones
    if (width < 768) return 13;
    if (width < 1100) return 18;
    return 22; // 15-24 on capable desktop
  }

  function getMaxDecoLanterns() {
    return isMobileWidth() ? 18 : 30;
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
     4. Cinematic Night Environment Backdrop (#101629 -> #202344 -> #403052)
        Multi-layer skyline, warm reflections, atmospheric clouds & subtle stars
        (No moon, no cartoon silhouettes)
     ------------------------------------------------------------------------ */
  function renderNightBackdrop() {
    const rand = seededRandom(20270414);
    bgCtx.clearRect(0, 0, width, height);

    // Rich deep sky gradient
    const sky = bgCtx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0.0, "#0b1020");
    sky.addColorStop(0.24, "#101629");
    sky.addColorStop(0.56, "#202344");
    sky.addColorStop(0.8, "#403052");
    sky.addColorStop(0.92, "#2a203b");
    sky.addColorStop(1.0, "#0d0f1d");
    bgCtx.fillStyle = sky;
    bgCtx.fillRect(0, 0, width, height);

    // Warm horizon city-light haze (champagne gold + blush/rose mist)
    const horizonY = height * 0.86;
    const haze = bgCtx.createRadialGradient(
      width * 0.5,
      horizonY,
      width * 0.04,
      width * 0.5,
      horizonY,
      Math.max(width * 0.72, height * 0.46)
    );
    haze.addColorStop(0, "rgba(232, 201, 155, 0.22)");
    haze.addColorStop(0.38, "rgba(222, 150, 183, 0.13)");
    haze.addColorStop(0.7, "rgba(64, 48, 82, 0.08)");
    haze.addColorStop(1, "rgba(16, 22, 41, 0)");
    bgCtx.fillStyle = haze;
    bgCtx.fillRect(0, 0, width, height);

    // Subtle distant stars
    const starCount = isMobileWidth() ? 95 : 185;
    for (let i = 0; i < starCount; i++) {
      const sx = rand() * width;
      const sy = Math.pow(rand(), 1.35) * height * 0.68;
      const r = 0.4 + rand() * 1.05;
      const a = (0.14 + rand() * 0.52) * (1 - sy / (height * 0.78));
      const t = rand();
      bgCtx.fillStyle =
        t > 0.82
          ? `rgba(232, 201, 155, ${a.toFixed(3)})`
          : t < 0.15
            ? `rgba(244, 198, 216, ${a.toFixed(3)})`
            : `rgba(247, 235, 221, ${a.toFixed(3)})`;
      bgCtx.beginPath();
      bgCtx.arc(sx, sy, r, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // Natural atmospheric cloud formations
    for (let i = 0; i < 12; i++) {
      const cx = rand() * width;
      const cy = height * (0.14 + rand() * 0.48);
      const rx = width * (0.15 + rand() * 0.24);
      const ry = height * (0.028 + rand() * 0.052);
      bgCtx.save();
      bgCtx.translate(cx, cy);
      bgCtx.scale(1, ry / rx);
      const cg = bgCtx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      cg.addColorStop(0, "rgba(64, 58, 102, 0.18)");
      cg.addColorStop(0.55, "rgba(44, 38, 76, 0.08)");
      cg.addColorStop(1, "rgba(16, 22, 41, 0)");
      bgCtx.fillStyle = cg;
      bgCtx.beginPath();
      bgCtx.arc(0, 0, rx, 0, Math.PI * 2);
      bgCtx.fill();
      bgCtx.restore();
    }
  }

  /* ------------------------------------------------------------------------
     5. 10-Type Fireworks Engine (Distant Ambient vs. Spectacular User Bursts)
        Types: A Gold Chrysanthemum, B Pink Peony, C Purple Dream,
               D White Willow, E Crackling Gold, F Double Burst,
               G Multi-Stage, H Comet Firework, I Ring Firework,
               J Grand Finale / Grand Celebration
     ------------------------------------------------------------------------ */
  const FIREWORK_TYPES = [
    "chrysanthemum", // A
    "pinkPeony", // B
    "purpleDream", // C
    "whiteWillow", // D
    "cracklingGold", // E
    "doubleBurst", // F
    "multiStage", // G
    "comet", // H
    "ring", // I
  ];

  function pickUserFireworkType(x) {
    const ratio = x / Math.max(1, width);
    // Horizontal position gently influences style while keeping high variety
    const pool =
      ratio < 0.33
        ? ["chrysanthemum", "cracklingGold", "comet", "doubleBurst", "ring"]
        : ratio > 0.67
          ? ["whiteWillow", "ring", "multiStage", "comet", "chrysanthemum"]
          : ["pinkPeony", "purpleDream", "doubleBurst", "multiStage", "ring"];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function pushParticle(p) {
    const maxP = getMaxParticles();
    if (particles.length >= maxP) {
      particles.shift();
    }
    particles.push(p);
  }

  function launchFirework(targetX, targetY, opts = {}) {
    if (width <= 0 || height <= 0) resizeScene();
    const isUser = Boolean(opts.isUser);
    const depth = isUser ? 1 : opts.depth ?? (Math.random() > 0.45 ? 0 : 1);
    const tx = Math.min(Math.max(targetX, 24), width - 24);
    const ty = Math.min(
      Math.max(targetY, height * 0.08),
      getHorizonThresholdY() - 18
    );

    const sx = Math.min(
      Math.max(tx + randomBetween(-40, 40), 20),
      width - 20
    );
    const sy = height - Math.max(24, height * 0.05);
    const dist = Math.hypot(tx - sx, ty - sy);
    const duration = isUser
      ? Math.min(0.84, Math.max(0.4, dist / 760))
      : Math.min(1.08, Math.max(0.55, dist / 580));

    const type =
      opts.type ||
      (isUser
        ? pickUserFireworkType(tx)
        : FIREWORK_TYPES[Math.floor(Math.random() * FIREWORK_TYPES.length)]);

    if (isUser) {
      // Immediate tiny ignition flash at tapped point for tactile responsiveness
      ignitions.push({ x: tx, y: ty, r: 22, alpha: 0.9, color: "#F7EBDD" });
    }

    rockets.push({
      x: sx,
      y: sy,
      vx: (tx - sx) / duration,
      vy: (ty - sy) / duration,
      targetX: tx,
      targetY: ty,
      elapsed: 0,
      duration,
      type,
      isUser,
      depth, // 0 = distant ambient behind mid lanterns, 1 = foreground/closer
      trail: [],
    });

    ensureLoop();
  }

  function spawnBurst(x, y, type, isUser, depth) {
    const mobileScale = isMobileWidth() ? 0.66 : 1;
    // Key creative distinction: HER fireworks are noticeably larger, brighter & richer!
    const sizeScale = isUser ? 1.32 : depth === 0 ? 0.56 : 0.78;
    const brightness = isUser ? 1.0 : depth === 0 ? 0.58 : 0.78;
    const countMult = mobileScale * (isUser ? 1.25 : depth === 0 ? 0.48 : 0.68);

    const flashColorMap = {
      chrysanthemum: "#E8C99B",
      pinkPeony: "#F4C6D8",
      purpleDream: "#C99BFF",
      whiteWillow: "#F7EBDD",
      cracklingGold: "#FFE4A3",
      doubleBurst: "#F4C6D8",
      multiStage: "#E8C99B",
      comet: "#FFF5DF",
      ring: "#DE96B7",
    };

    flashes.push({
      x,
      y,
      r: (isUser ? 240 : depth === 0 ? 110 : 155) * (isMobileWidth() ? 0.75 : 1),
      color: flashColorMap[type] || "#E8C99B",
      alpha: isUser ? 0.28 : depth === 0 ? 0.09 : 0.14,
      depth,
    });

    // Realistic glowing firework smoke clouds
    const smokeCount = isUser ? 3 : 1;
    for (let s = 0; s < smokeCount; s++) {
      if (smokes.length > 26) smokes.shift();
      smokes.push({
        x: x + randomBetween(-22, 22),
        y: y + randomBetween(-18, 18),
        r: (isUser ? 34 : 20) + randomBetween(0, 18),
        grow: isUser ? 26 : 16,
        vx: randomBetween(-6, 6),
        vy: randomBetween(-8, -2),
        alpha: isUser ? 0.16 : 0.07,
        color: flashColorMap[type] || "#E8C99B",
      });
    }

    // Long-lasting falling golden glitter dust for user fireworks & willow/gold bursts
    if (isUser || type === "whiteWillow" || type === "cracklingGold") {
      const gCount = isUser ? (isMobileWidth() ? 18 : 30) : 10;
      for (let g = 0; g < gCount; g++) {
        if (glitters.length > (isMobileWidth() ? 110 : 200)) glitters.shift();
        const ga = Math.random() * Math.PI * 2;
        const gd = randomBetween(10, isUser ? 72 : 42);
        glitters.push({
          x: x + Math.cos(ga) * gd,
          y: y + Math.sin(ga) * gd,
          vx: randomBetween(-10, 10),
          vy: randomBetween(14, 34),
          alpha: isUser ? 0.92 : 0.58,
          decay: randomBetween(0.24, 0.42),
          r: randomBetween(0.9, 1.8),
          phase: Math.random() * Math.PI * 2,
          color: g % 3 === 0 ? "#F4C6D8" : "#FFF3D6",
        });
      }
    }

    const addSpark = (cfg) => {
      pushParticle({
        x: cfg.x ?? x,
        y: cfg.y ?? y,
        vx: cfg.vx,
        vy: cfg.vy,
        alpha: brightness,
        decay: cfg.decay ?? randomBetween(0.42, 0.72),
        gravity: cfg.gravity ?? 62,
        drag: cfg.drag ?? 0.978,
        size: (cfg.size ?? 2) * (isUser ? 1.18 : depth === 0 ? 0.78 : 0.92),
        color: cfg.color,
        twinkle: cfg.twinkle ?? true,
        crackle: cfg.crackle ?? false,
        depth,
        trail: [{ x: cfg.x ?? x, y: cfg.y ?? y }],
        maxTrail: cfg.maxTrail ?? (isUser ? 7 : 4),
      });
    };

    if (type === "chrysanthemum") {
      // TYPE A — Golden Chrysanthemum
      const cols = ["#E8C99B", "#FFE9B8", "#F7EBDD", "#F5CB78"];
      const n = Math.max(24, Math.round(82 * countMult));
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + randomBetween(-0.05, 0.05);
        const sp = randomBetween(85, 190) * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color: cols[i % cols.length],
          crackle: isUser && i % 5 === 0,
          maxTrail: isUser ? 9 : 5,
        });
      }
    } else if (type === "pinkPeony") {
      // TYPE B — Pink Peony (blush outer + rose inner)
      const n = Math.max(24, Math.round(74 * countMult));
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const inner = i % 3 === 0;
        const sp = (inner ? randomBetween(42, 95) : randomBetween(95, 175)) * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color: inner ? "#DE96B7" : i % 4 === 0 ? "#F7EBDD" : "#F4C6D8",
          gravity: 50,
          drag: 0.972,
          size: inner ? 2.4 : 2.1,
          maxTrail: isUser ? 5 : 3,
        });
      }
    } else if (type === "purpleDream") {
      // TYPE C — Purple Dream (purple, magenta & soft pink)
      const cols = ["#C89BFF", "#E07CC2", "#F4C6D8", "#9D7BFF", "#F7EBDD"];
      const n = Math.max(24, Math.round(72 * countMult));
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = randomBetween(55, 180) * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color: cols[i % cols.length],
          gravity: 56,
          size: randomBetween(1.6, 2.7),
        });
      }
    } else if (type === "whiteWillow") {
      // TYPE D — White Willow (long drooping trails)
      const cols = ["#F7EBDD", "#FFF8EC", "#E8C99B"];
      const n = Math.max(22, Math.round(60 * countMult));
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + randomBetween(-0.07, 0.07);
        const sp = randomBetween(58, 155) * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 16,
          color: cols[i % cols.length],
          decay: randomBetween(0.26, 0.42),
          gravity: randomBetween(96, 128),
          drag: 0.986,
          size: 1.9,
          maxTrail: isUser ? 12 : 7,
        });
      }
    } else if (type === "cracklingGold") {
      // TYPE E — Crackling Gold (initial burst + many crackling secondary sparks)
      const cols = ["#FFE4A3", "#E8C99B", "#F7EBDD"];
      const n = Math.max(22, Math.round(68 * countMult));
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + randomBetween(-0.08, 0.08);
        const sp = randomBetween(75, 178) * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color: cols[i % cols.length],
          crackle: i % 2 === 0,
          decay: randomBetween(0.5, 0.78),
          maxTrail: isUser ? 7 : 4,
        });
      }
    } else if (type === "doubleBurst") {
      // TYPE F — Double Burst (two overlapping explosions of different colors & sizes)
      const outerN = Math.max(22, Math.round(64 * countMult));
      const innerN = Math.max(14, Math.round(36 * countMult));
      for (let i = 0; i < outerN; i++) {
        const a = (Math.PI * 2 * i) / outerN;
        const sp = randomBetween(118, 185) * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color: i % 3 === 0 ? "#F7EBDD" : "#E8C99B",
          maxTrail: isUser ? 8 : 4,
        });
      }
      for (let i = 0; i < innerN; i++) {
        const a = (Math.PI * 2 * i) / innerN;
        const sp = randomBetween(52, 88) * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color: i % 2 === 0 ? "#F4C6D8" : "#DE96B7",
          size: 2.3,
        });
      }
    } else if (type === "multiStage") {
      // TYPE G — Multi-Stage Firework (initial burst + delayed secondary sub-bursts)
      const n = Math.max(20, Math.round(54 * countMult));
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n;
        const sp = randomBetween(85, 160) * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color: i % 2 === 0 ? "#E8C99B" : "#F4C6D8",
        });
      }
      const subCount = isUser ? 4 : 2;
      for (let s = 0; s < subCount; s++) {
        const sa = (Math.PI * 2 * s) / subCount + randomBetween(-0.3, 0.3);
        const sd = randomBetween(46, 86) * sizeScale;
        const sx = x + Math.cos(sa) * sd;
        const sy = y + Math.sin(sa) * sd;
        window.setTimeout(() => {
          if (!isVisible) return;
          const subN = isUser ? 22 : 12;
          for (let k = 0; k < subN; k++) {
            const ka = (Math.PI * 2 * k) / subN;
            const ksp = randomBetween(45, 92) * (isUser ? 1.1 : 0.75);
            addSpark({
              x: sx,
              y: sy,
              vx: Math.cos(ka) * ksp,
              vy: Math.sin(ka) * ksp,
              color: s % 2 === 0 ? "#F4C6D8" : "#FFE4A3",
              decay: 0.72,
              size: 1.8,
              maxTrail: 5,
            });
          }
          flashes.push({ x: sx, y: sy, r: 95, color: "#F4C6D8", alpha: 0.16, depth });
          ensureLoop();
        }, 230 + s * 75);
      }
    } else if (type === "comet") {
      // TYPE H — Comet Firework (bright radial comets with long luminous tails)
      const n = Math.max(14, Math.round(28 * countMult));
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + randomBetween(-0.08, 0.08);
        const sp = randomBetween(115, 205) * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color: i % 3 === 0 ? "#F4C6D8" : "#FFF6E2",
          size: 2.8,
          decay: 0.44,
          gravity: 74,
          maxTrail: isUser ? 13 : 8,
          crackle: isUser && i % 3 === 0,
        });
      }
    } else {
      // TYPE I — Ring Firework (crisp concentric multi-ring circular explosion)
      const ring1 = Math.max(20, Math.round(48 * countMult));
      const ring2 = Math.max(14, Math.round(30 * countMult));
      for (let i = 0; i < ring1; i++) {
        const a = (Math.PI * 2 * i) / ring1;
        const sp = 148 * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color: "#E8C99B",
          gravity: 44,
          drag: 0.976,
          size: 2.1,
          maxTrail: 6,
        });
      }
      for (let i = 0; i < ring2; i++) {
        const a = (Math.PI * 2 * i) / ring2;
        const sp = 84 * sizeScale;
        addSpark({
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          color: "#F4C6D8",
          gravity: 42,
          drag: 0.975,
          size: 2.0,
          maxTrail: 5,
        });
      }
    }
  }

  // TYPE J — Surprise Grand Celebration (triggered naturally after 5-7 user fireworks)
  function triggerGrandCelebration() {
    grandWarmthBoost = 1;
    const sequence = [
      { rx: 0.18, ry: 0.28, type: "chrysanthemum", delay: 0 },
      { rx: 0.82, ry: 0.26, type: "pinkPeony", delay: 190 },
      { rx: 0.5, ry: 0.22, type: "ring", delay: 380 },
      { rx: 0.34, ry: 0.34, type: "whiteWillow", delay: 620 },
      { rx: 0.66, ry: 0.32, type: "purpleDream", delay: 840 },
      { rx: 0.5, ry: 0.26, type: "doubleBurst", delay: 1120 },
    ];
    sequence.forEach((item) => {
      window.setTimeout(() => {
        if (!isVisible) return;
        launchFirework(width * item.rx, height * item.ry, {
          isUser: true,
          type: item.type,
        });
      }, item.delay);
    });
  }

  /* ------------------------------------------------------------------------
     6. Realistic Canvas Bengali Paper Lanterns (6 Color Variations, 3 Depth Layers)
        1. Traditional orange, 2. Golden yellow, 3. Warm ivory,
        4. Muted red, 5. Blush pink, 6. Champagne gold
     ------------------------------------------------------------------------ */
  const DECO_PALETTES = [
    { name: "orange", core: "#FFF7DA", mid: "#EE8C38", top: "#B4471D", rib: "rgba(104,36,12,0.34)", edge: "rgba(255,212,150,0.38)" },
    { name: "golden", core: "#FFFCE8", mid: "#F2BF58", top: "#B87A22", rib: "rgba(122,74,14,0.32)", edge: "rgba(255,238,180,0.42)" },
    { name: "ivory", core: "#FFFDF8", mid: "#EAD8BC", top: "#AD9274", rib: "rgba(112,86,60,0.28)", edge: "rgba(255,250,238,0.45)" },
    { name: "red", core: "#FFE2B8", mid: "#C95246", top: "#87262A", rib: "rgba(76,18,22,0.36)", edge: "rgba(255,186,158,0.32)" },
    { name: "blush", core: "#FFF8F4", mid: "#E6A8BF", top: "#A6637D", rib: "rgba(104,48,72,0.3)", edge: "rgba(244,198,216,0.44)" },
    { name: "champagne", core: "#FFFDF2", mid: "#E8C99B", top: "#A98456", rib: "rgba(106,74,38,0.3)", edge: "rgba(247,235,221,0.42)" },
  ];

  function createDecoLantern(depth, opts = {}) {
    // depth: 0 = far, 1 = mid, 2 = foreground (passes in front of distant fireworks!)
    const pal =
      DECO_PALETTES[
      opts.paletteIdx !== undefined
        ? opts.paletteIdx % DECO_PALETTES.length
        : Math.floor(Math.random() * DECO_PALETTES.length)
      ];

    const baseSize =
      depth === 0
        ? randomBetween(8, 13)
        : depth === 1
          ? randomBetween(18, 28)
          : randomBetween(34, 46);

    const speed =
      depth === 0
        ? randomBetween(7, 13)
        : depth === 1
          ? randomBetween(14, 24)
          : randomBetween(22, 33);

    return {
      depth,
      palette: pal,
      x: opts.x ?? randomBetween(width * 0.04, width * 0.96),
      y: opts.y ?? height + baseSize * 1.4,
      baseSize,
      speed,
      driftX: randomBetween(-5, 5),
      swayPhase: Math.random() * Math.PI * 2,
      swayFreq: randomBetween(0.45, 0.85),
      swayAmp: depth === 0 ? 3 : depth === 1 ? 8 : 14,
      flickerPhase: Math.random() * Math.PI * 2,
      igniteProgress: opts.isUserReleased ? 0 : 1, // 0->1 ignition glow -> burner -> paper lift-off
      isUserReleased: Boolean(opts.isUserReleased),
      shapeTilt: randomBetween(-0.04, 0.04),
    };
  }

  function seedDefaultDecoLanterns() {
    if (decoLanterns.length > 0) return;
    const total = getTargetDecoLanternCount();
    const farCount = Math.round(total * 0.45);
    const midCount = Math.round(total * 0.38);
    const fgCount = Math.max(2, total - farCount - midCount);

    for (let i = 0; i < farCount; i++) {
      decoLanterns.push(
        createDecoLantern(0, { y: randomBetween(height * 0.08, height * 0.88) })
      );
    }
    for (let i = 0; i < midCount; i++) {
      decoLanterns.push(
        createDecoLantern(1, { y: randomBetween(height * 0.16, height * 0.88) })
      );
    }
    for (let i = 0; i < fgCount; i++) {
      decoLanterns.push(
        createDecoLantern(2, { y: randomBetween(height * 0.28, height * 0.84) })
      );
    }
  }

  function releaseHorizonLantern(x, y) {
    if (width <= 0 || height <= 0) resizeScene();
    if (decoLanterns.length >= getMaxDecoLanterns()) {
      const idx = decoLanterns.findIndex((l) => !l.isUserReleased);
      if (idx !== -1) decoLanterns.splice(idx, 1);
      else decoLanterns.shift();
    }

    const lx = Math.min(Math.max(x, 30), width - 30);
    const ly = Math.min(height - 26, Math.max(y, getHorizonThresholdY() - 8));
    const paletteIdx = nextDecoColorIdx++;

    ignitions.push({ x: lx, y: ly, r: 30, alpha: 0.95, color: "#FFE4A3" });
    decoLanterns.push(
      createDecoLantern(2, {
        x: lx,
        y: ly,
        paletteIdx,
        isUserReleased: true,
      })
    );
    ensureLoop();
  }

  function drawCanvasLantern(l, timeSec) {
    const heightRatio = Math.min(1, Math.max(0, l.y / height));
    const scale = 0.72 + 0.32 * heightRatio;
    const w = l.baseSize * scale;
    const h = w * 1.28;
    const ignite = l.igniteProgress;
    const warmth = 1 + grandWarmthBoost * 0.22 + (l.isUserReleased ? 0.14 : 0);
    const flicker =
      (0.9 + 0.1 * Math.sin(timeSec * 6.4 + l.flickerPhase)) * warmth;

    const swayVel =
      Math.cos(timeSec * l.swayFreq + l.swayPhase) * l.swayFreq * l.swayAmp;
    const tilt = Math.max(-0.14, Math.min(0.14, swayVel * 0.005 + l.shapeTilt));

    // Decorative lanterns fade out cleanly before overlapping the top header text
    const safeTopY = getHeaderSafeY() + 26;
    let alpha = l.depth === 0 ? 0.62 : l.depth === 1 ? 0.86 : 0.96;
    if (l.y < safeTopY) {
      alpha *= Math.max(0, (l.y - (safeTopY - 90)) / 90);
    }

    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(tilt);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha * (0.25 + 0.75 * ignite)));

    // Soft atmospheric halo
    const haloR = w * (1.75 + (l.isUserReleased ? 0.38 : 0) + grandWarmthBoost * 0.25);
    const halo = ctx.createRadialGradient(0, h * 0.12, w * 0.08, 0, h * 0.12, haloR);
    halo.addColorStop(
      0,
      `rgba(255, 206, 128, ${(0.32 * flicker * ignite).toFixed(3)})`
    );
    halo.addColorStop(0.48, "rgba(232, 162, 86, 0.1)");
    halo.addColorStop(1, "rgba(232, 162, 86, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, h * 0.12, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Far distant lanterns
    if (l.depth === 0) {
      const farGrad = ctx.createRadialGradient(0, 0, 0.5, 0, 0, w * 0.65);
      farGrad.addColorStop(0, l.palette.core);
      farGrad.addColorStop(0.55, l.palette.mid);
      farGrad.addColorStop(1, "rgba(180, 90, 42, 0.18)");
      ctx.fillStyle = farGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.42, h * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Authentic tapered Bengali paper lantern geometry with slight natural irregularity
    const hw = w * 0.5;
    const hh = h * 0.5;
    const rimW = w * 0.27;

    ctx.beginPath();
    ctx.moveTo(-hw * 0.56, -hh);
    ctx.quadraticCurveTo(0, -hh * 1.12, hw * 0.56, -hh);
    ctx.bezierCurveTo(hw * 1.08, -hh * 0.5, hw * 1.02, hh * 0.24, rimW, hh);
    ctx.lineTo(-rimW, hh);
    ctx.bezierCurveTo(-hw * 1.02, hh * 0.24, -hw * 1.08, -hh * 0.5, -hw * 0.56, -hh);
    ctx.closePath();

    const pGrad = ctx.createRadialGradient(
      0,
      hh * 0.52,
      w * 0.05,
      0,
      hh * 0.14,
      h * 0.94
    );
    pGrad.addColorStop(0, l.palette.core);
    pGrad.addColorStop(0.36, l.palette.mid);
    pGrad.addColorStop(0.92, l.palette.top);
    ctx.fillStyle = pGrad;
    ctx.fill();

    ctx.strokeStyle = l.palette.edge;
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Visible vertical paper ribs
    ctx.strokeStyle = l.palette.rib;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.28, -hh * 1.03);
    ctx.quadraticCurveTo(-hw * 0.42, 0, -rimW * 0.52, hh);
    ctx.moveTo(0, -hh * 1.06);
    ctx.lineTo(0, hh);
    ctx.moveTo(hw * 0.28, -hh * 1.03);
    ctx.quadraticCurveTo(hw * 0.42, 0, rimW * 0.52, hh);
    ctx.stroke();

    // Lightweight wire/bamboo rim & cross-frame
    ctx.fillStyle = "rgba(62, 28, 16, 0.76)";
    ctx.beginPath();
    ctx.ellipse(0, hh, rimW, Math.max(1.5, w * 0.06), 0, 0, Math.PI * 2);
    ctx.fill();

    // Small glowing burner flame
    const flameR = w * (0.14 + 0.04 * flicker);
    const fGrad = ctx.createRadialGradient(
      0,
      hh - flameR * 0.25,
      0.5,
      0,
      hh - flameR * 0.25,
      flameR * 2.1
    );
    fGrad.addColorStop(0, "#FFFFFF");
    fGrad.addColorStop(0.45, "#FFE8A3");
    fGrad.addColorStop(1, "rgba(255, 184, 108, 0)");
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.arc(0, hh - flameR * 0.25, flameR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     7. Six Special Interactive Wish-Bearing Fanush (Subtle Extra Golden Glow)
     ------------------------------------------------------------------------ */
  function createWishFanushSVG() {
    const uid = ++svgUid;
    return `
      <svg class="lantern-svg" viewBox="0 0 72 88" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="wg-${uid}" cx="50%" cy="68%" r="60%" fx="50%" fy="76%">
            <stop offset="0%" stop-color="#FFFDF0" />
            <stop offset="36%" stop-color="#F5C05A" />
            <stop offset="88%" stop-color="#C86324" />
            <stop offset="100%" stop-color="#B04B1A" stop-opacity="0.94" />
          </radialGradient>
          <radialGradient id="wb-${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.98" />
            <stop offset="52%" stop-color="#FFE08C" stop-opacity="0.52" />
            <stop offset="100%" stop-color="#F39C3D" stop-opacity="0" />
          </radialGradient>
        </defs>
        <path d="M21 5 C30 2.5, 42 2.5, 51 5 C59 12, 64 25, 62 42 C60 56, 53 68, 48 75 L24 75 C19 68, 12 56, 10 42 C8 25, 13 12, 21 5 Z"
          fill="url(#wg-${uid})" stroke="rgba(255, 236, 178, 0.55)" stroke-width="1" />
        <path d="M27 4.2 C22 24, 21 50, 29 75" stroke="rgba(116,44,16,0.34)" stroke-width="0.95" />
        <path d="M36 3.5 C35.6 25, 36.2 50, 36 75" stroke="rgba(116,44,16,0.3)" stroke-width="0.85" />
        <path d="M45 4.2 C50 24, 51 50, 43 75" stroke="rgba(116,44,16,0.34)" stroke-width="0.95" />
        <path d="M12 31 Q36 35 60 31" stroke="rgba(116,44,16,0.22)" stroke-width="0.6" />
        <path d="M15 54 Q36 58 57 54" stroke="rgba(116,44,16,0.2)" stroke-width="0.6" />
        <ellipse cx="36" cy="75.5" rx="12.5" ry="2.4" fill="rgba(54,24,14,0.75)" stroke="rgba(148,88,48,0.9)" stroke-width="1" />
        <line x1="25" y1="75.5" x2="47" y2="75.5" stroke="rgba(190,132,76,0.75)" stroke-width="0.8" />
        <circle class="lantern-burner-glow" cx="36" cy="71" r="11.5" fill="url(#wb-${uid})" />
        <ellipse cx="36" cy="72.5" rx="3" ry="4.4" fill="#FFFDF6" />
      </svg>
    `;
  }

  function openWishModal(wObj) {
    if (!wishModal || !wObj.wish) return;
    if (activePausedWish && activePausedWish !== wObj) {
      activePausedWish.paused = false;
      activePausedWish.el.classList.remove("is-paused");
    }
    activePausedWish = wObj;
    wObj.paused = true;
    wObj.el.classList.add("is-paused");

    // Soft magical golden-blush light aura & rising stardust at the tapped lantern
    const lx = wObj.laneRatio * width;
    const ly = wObj.y;
    ignitions.push({ x: lx, y: ly, r: 42, alpha: 0.92, color: "#FFE8B8" });
    flashes.push({ x: lx, y: ly, r: 140, color: "#F4C6D8", alpha: 0.22, depth: 1 });
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      glitters.push({
        x: lx + Math.cos(a) * 16,
        y: ly + Math.sin(a) * 16,
        vx: Math.cos(a) * randomBetween(12, 34),
        vy: Math.sin(a) * randomBetween(12, 34) - 16,
        alpha: 0.95,
        decay: 0.55,
        r: randomBetween(1.2, 2.2),
        phase: Math.random() * Math.PI * 2,
        color: i % 2 === 0 ? "#F4C6D8" : "#FFE4A3",
      });
    }

    lastFocusedEl = document.activeElement;
    if (wishModalTitle) wishModalTitle.textContent = wObj.wish.title;
    if (wishModalBody) wishModalBody.textContent = wObj.wish.body;
    wishModal.hidden = false;
    if (wishModalClose) wishModalClose.focus();
  }

  function closeWishModal() {
    if (!wishModal || wishModal.hidden) return;
    wishModal.hidden = true;
    if (activePausedWish) {
      activePausedWish.paused = false;
      activePausedWish.el.classList.remove("is-paused");
      activePausedWish = null;
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  if (wishModalClose) {
    wishModalClose.addEventListener("click", (e) => {
      e.stopPropagation();
      closeWishModal();
    });
  }
  if (wishModal) {
    wishModal.addEventListener("pointerdown", (e) => e.stopPropagation());
    wishModal.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target.hasAttribute("data-close-wish")) closeWishModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && wishModal && !wishModal.hidden) closeWishModal();
  });

  function getHeaderSafeY() {
    if (!celebrationHeader) return Math.min(240, height * 0.32);
    const secRect = celebration.getBoundingClientRect();
    const hdrRect = celebrationHeader.getBoundingClientRect();
    return Math.max(195, hdrRect.bottom - secRect.top + 48);
  }

  function pickFreeWishLane() {
    const lanes = getWishLanes();
    let best = 0;
    let bestDist = -Infinity;
    for (let i = 0; i < lanes.length; i++) {
      let minDist = Infinity;
      for (const l of wishLanterns) {
        if (l.laneIndex === i) minDist = Math.min(minDist, height - l.y);
      }
      if (minDist > bestDist) {
        bestDist = minDist;
        best = i;
      }
    }
    return best;
  }

  function getNextAvailableWish() {
    const activeIds = new Set(wishLanterns.map((l) => l.wish.id));
    for (let off = 0; off < WISHES.length; off++) {
      const idx = (nextWishIndex + off) % WISHES.length;
      if (!activeIds.has(WISHES[idx].id)) {
        nextWishIndex = (idx + 1) % WISHES.length;
        return WISHES[idx];
      }
    }
    return null;
  }

  function spawnWishLantern(initialY = null, forcedLane = null) {
    if (width <= 0 || height <= 0) resizeScene();
    const wish = getNextAvailableWish();
    if (!wish) return;

    const lanes = getWishLanes();
    const laneIndex =
      forcedLane !== null ? forcedLane % lanes.length : pickFreeWishLane();
    const laneRatio = Math.min(
      Math.max(lanes[laneIndex] + randomBetween(-0.025, 0.025), 0.13),
      0.87
    );
    const y = initialY !== null ? initialY : height + 36;
    const size = isMobileWidth() ? randomBetween(48, 56) : randomBetween(54, 64);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lantern lantern-wish";
    btn.dataset.lanternType = "wish";
    btn.setAttribute("aria-label", `Open wish: ${wish.title}`);
    btn.style.setProperty("--size", `${size}px`);
    btn.style.setProperty("--sway-dur", `${randomBetween(4.6, 6.4)}s`);
    btn.innerHTML = createWishFanushSVG();

    const obj = {
      el: btn,
      wish,
      laneIndex,
      laneRatio,
      y,
      speed: randomBetween(18, 26),
      phase: Math.random() * Math.PI * 2,
      swayAmp: randomBetween(6, 13),
      swaySpeed: randomBetween(0.42, 0.68),
      paused: false,
    };

    btn.addEventListener("pointerdown", (e) => e.stopPropagation());
    btn.addEventListener("pointerup", (e) => e.stopPropagation());
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openWishModal(obj);
    });

    fanushLayer.appendChild(btn);
    wishLanterns.push(obj);
    positionWishLantern(obj, 0);
  }

  function positionWishLantern(l, timeSec) {
    const sway = Math.sin(timeSec * l.swaySpeed + l.phase) * l.swayAmp;
    const minEdge = Math.min(48, width * 0.13);
    const rx = Math.min(
      Math.max(l.laneRatio * width + sway, minEdge),
      width - minEdge
    );
    const safeY = getHeaderSafeY();
    let opacity = 0.98;
    if (l.y > height - 48) {
      opacity = Math.max(0.25, 1 - (l.y - (height - 48)) / 85);
    } else if (l.y < safeY + 48) {
      opacity = Math.max(0, (l.y - (safeY - 28)) / 76);
    }
    if (l.paused) opacity = 1;
    l.el.style.transform = `translate3d(${rx}px, ${l.y}px, 0) translate(-50%, -50%)`;
    l.el.style.opacity = opacity.toFixed(3);
  }

  function seedWishLanterns() {
    if (wishLanterns.length > 0) return;
    const count = Math.min(3, getTargetWishLanternCount());
    const minY = Math.max(getHeaderSafeY() + 70, height * 0.44);
    const maxY = Math.max(minY + 110, getHorizonThresholdY() - 36);
    for (let i = 0; i < count; i++) {
      const ratio = count === 1 ? 0.5 : i / (count - 1);
      spawnWishLantern(minY + ratio * (maxY - minY), i);
    }
  }

  /* ------------------------------------------------------------------------
     8. Unified Depth-Sorted Animation Loop (requestAnimationFrame)
     ------------------------------------------------------------------------ */
  function drawFireworkLayer(targetDepth, timestamp) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Sky light bloom flashes at this depth
    for (const f of flashes) {
      if (f.depth !== targetDepth) continue;
      ctx.globalAlpha = f.alpha;
      const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r);
      g.addColorStop(0, f.color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rockets at this depth
    for (const r of rockets) {
      if (r.depth !== targetDepth) continue;
      if (r.trail.length > 1) {
        ctx.globalAlpha = r.isUser ? 0.92 : r.depth === 0 ? 0.45 : 0.68;
        ctx.strokeStyle = r.isUser ? "#FFF0C8" : "#E8C99B";
        ctx.lineWidth = r.isUser ? 2.5 : 1.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let j = 1; j < r.trail.length; j++) {
          ctx.lineTo(r.trail[j].x, r.trail[j].y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = r.isUser ? 1 : 0.72;
      ctx.fillStyle = "#FFFDF6";
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.isUser ? 2.9 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Particles at this depth
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.depth !== targetDepth) continue;
      if (p.trail.length < 2) continue;

      const a = p.twinkle
        ? p.alpha * (0.72 + 0.28 * Math.sin(timestamp * 0.024 + i))
        : p.alpha;
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.trail[0].x, p.trail[0].y);
      for (let j = 1; j < p.trail.length; j++) {
        ctx.lineTo(p.trail[j].x, p.trail[j].y);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  function animate(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    const timeSec = timestamp / 1000;

    ctx.clearRect(0, 0, width, height);

    if (grandWarmthBoost > 0) {
      grandWarmthBoost = Math.max(0, grandWarmthBoost - dt * 0.25);
    }

    // Continuous natural-rhythm ambient fireworks (framed cleanly below top header!)
    const ambientMinY = Math.min(height * 0.42, getHeaderSafeY() + 36);
    const ambientMaxY = Math.max(ambientMinY + 90, height * 0.58);
    if (isVisible && timestamp >= nextAmbientAt) {
      const activeCount = rockets.length + Math.floor(particles.length / 45);
      if (activeCount < (isMobileWidth() ? 4 : 6)) {
        const batch = Math.random() > 0.62 ? 2 : 1;
        for (let b = 0; b < batch; b++) {
          const tx = randomBetween(width * 0.1, width * 0.9);
          const ty = randomBetween(ambientMinY, ambientMaxY);
          launchFirework(tx, ty, {
            isUser: false,
            depth: Math.random() > 0.35 ? 0 : 1,
          });
        }
      }
      ambientQuietPhase = Math.random() > 0.78;
      nextAmbientAt =
        timestamp +
        (ambientQuietPhase
          ? randomBetween(1700, 2500)
          : randomBetween(680, 1280));
    }

    // Update flashes, ignition rings, luminous smoke & falling glitter
    for (let i = flashes.length - 1; i >= 0; i--) {
      flashes[i].alpha -= dt * 0.48;
      if (flashes[i].alpha <= 0.005) flashes.splice(i, 1);
    }
    for (let i = ignitions.length - 1; i >= 0; i--) {
      ignitions[i].r += dt * 42;
      ignitions[i].alpha -= dt * 2.4;
      if (ignitions[i].alpha <= 0.02) ignitions.splice(i, 1);
    }
    for (let i = smokes.length - 1; i >= 0; i--) {
      const sm = smokes[i];
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.r += sm.grow * dt;
      sm.alpha -= dt * 0.055;
      if (sm.alpha <= 0.004) smokes.splice(i, 1);
    }
    for (let i = glitters.length - 1; i >= 0; i--) {
      const gl = glitters[i];
      gl.x += gl.vx * dt;
      gl.y += gl.vy * dt;
      gl.alpha -= gl.decay * dt;
      if (gl.alpha <= 0.02 || gl.y > height) glitters.splice(i, 1);
    }

    // Update rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.elapsed += dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > (r.isUser ? 10 : 6)) r.trail.shift();

      if (r.elapsed >= r.duration || r.y <= r.targetY) {
        spawnBurst(r.targetX, r.targetY, r.type, r.isUser, r.depth);
        rockets.splice(i, 1);
      }
    }

    // Update firework particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const drag = Math.pow(p.drag, dt * 60);
      p.vx *= drag;
      p.vy = p.vy * drag + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha -= p.decay * dt;
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > p.maxTrail) p.trail.shift();

      if (p.alpha <= 0.02 || p.y > height + 30) {
        if (p.crackle && p.alpha <= 0.08 && particles.length < getMaxParticles() - 3) {
          for (let k = 0; k < 3; k++) {
            const a = Math.random() * Math.PI * 2;
            const sp = randomBetween(18, 46);
            pushParticle({
              x: p.x,
              y: p.y,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp,
              alpha: 0.85,
              decay: 1.6,
              gravity: 40,
              drag: 0.95,
              size: 1.3,
              color: "#FFF6DB",
              twinkle: true,
              crackle: false,
              depth: p.depth,
              trail: [{ x: p.x, y: p.y }],
              maxTrail: 3,
            });
          }
        }
        particles.splice(i, 1);
      }
    }

    // Update decorative Canvas Bengali lanterns
    for (let i = decoLanterns.length - 1; i >= 0; i--) {
      const l = decoLanterns[i];
      if (l.igniteProgress < 1) {
        l.igniteProgress = Math.min(1, l.igniteProgress + dt * 1.6);
      }
      const liftFactor = 0.25 + 0.75 * l.igniteProgress;
      l.y -= l.speed * liftFactor * dt;
      l.x +=
        (l.driftX + Math.sin(timeSec * l.swayFreq + l.swayPhase) * l.swayAmp * 0.35) *
        dt;

      if (l.y < -l.baseSize * 2) {
        if (l.isUserReleased) {
          decoLanterns.splice(i, 1);
        } else {
          l.y = height + l.baseSize * 1.5;
          l.x = randomBetween(width * 0.05, width * 0.95);
        }
      }
    }

    // Keep default decorative lantern density abundant
    if (decoLanterns.length < getTargetDecoLanternCount()) {
      const d = Math.random() < 0.45 ? 0 : Math.random() < 0.82 ? 1 : 2;
      decoLanterns.push(createDecoLantern(d));
    }

    // TRUE 3D DEPTH COMPOSITING ORDER:
    // 0. Expanding luminous firework smoke clouds
    for (const sm of smokes) {
      ctx.save();
      ctx.globalAlpha = sm.alpha;
      const sg = ctx.createRadialGradient(sm.x, sm.y, 4, sm.x, sm.y, sm.r);
      sg.addColorStop(0, sm.color);
      sg.addColorStop(0.55, "rgba(180, 170, 210, 0.32)");
      sg.addColorStop(1, "rgba(16, 22, 41, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 1. Distant ambient fireworks (depth 0)
    drawFireworkLayer(0, timestamp);
    // 2. Far decorative lanterns (depth 0)
    for (const l of decoLanterns) if (l.depth === 0) drawCanvasLantern(l, timeSec);
    // 3. Mid decorative lanterns (depth 1)
    for (const l of decoLanterns) if (l.depth === 1) drawCanvasLantern(l, timeSec);
    // 4. Closer & User-controlled spectacular fireworks (depth 1)
    drawFireworkLayer(1, timestamp);
    // 5. Long-lasting falling golden glitter dust
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const gl of glitters) {
      const tw = 0.5 + 0.5 * Math.sin(timeSec * 14 + gl.phase);
      ctx.globalAlpha = Math.max(0, Math.min(1, gl.alpha * tw));
      ctx.fillStyle = gl.color;
      ctx.beginPath();
      ctx.arc(gl.x, gl.y, gl.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // 6. Foreground decorative lanterns (depth 2 — pass in front of distant bursts!)
    for (const l of decoLanterns) if (l.depth === 2) drawCanvasLantern(l, timeSec);

    // 7. Dynamic subtle firework reflection shimmer over the dark waterfront at bottom
    if (flashes.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const waterY = height * 0.88;
      for (const f of flashes) {
        ctx.globalAlpha = f.alpha * 0.36;
        const rg = ctx.createRadialGradient(
          f.x,
          waterY,
          4,
          f.x,
          waterY,
          f.r * 0.62
        );
        rg.addColorStop(0, f.color);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.fillRect(f.x - f.r * 0.65, height * 0.78, f.r * 1.3, height * 0.22);
      }
      ctx.restore();
    }

    // 6. Tactile ignition flashes
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const ig of ignitions) {
      ctx.globalAlpha = ig.alpha;
      const g = ctx.createRadialGradient(ig.x, ig.y, 1, ig.x, ig.y, ig.r);
      g.addColorStop(0, "#FFFFFF");
      g.addColorStop(0.4, ig.color);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ig.x, ig.y, ig.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Update 6 special wish-bearing lanterns
    const exitY = getHeaderSafeY() - 28;
    for (let i = wishLanterns.length - 1; i >= 0; i--) {
      const l = wishLanterns[i];
      if (!l.paused) l.y -= l.speed * dt;
      if (l.y < exitY && !l.paused) {
        l.el.remove();
        wishLanterns.splice(i, 1);
        continue;
      }
      positionWishLantern(l, timeSec);
    }

    const targetWishes = Math.min(WISHES.length, getTargetWishLanternCount());
    if (wishLanterns.length < targetWishes && timestamp - lastWishSpawnAt > 2100) {
      lastWishSpawnAt = timestamp;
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

  function resizeScene() {
    const rect = celebration.getBoundingClientRect();
    const nw = Math.max(1, Math.floor(rect.width));
    const nh = Math.max(1, Math.floor(rect.height));
    const ndpr = Math.min(window.devicePixelRatio || 1, 2);
    if (nw === width && nh === height && ndpr === dpr) return;

    width = nw;
    height = nh;
    dpr = ndpr;

    backdropCanvas.width = Math.floor(width * dpr);
    backdropCanvas.height = Math.floor(height * dpr);
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderNightBackdrop();

    sceneCanvas.width = Math.floor(width * dpr);
    sceneCanvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    seedDefaultDecoLanterns();
    seedWishLanterns();
  }

  /* ------------------------------------------------------------------------
     9. Strict 3-Way Scroll-Safe Pointer Handling (< 10px movement = tap)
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

    if (state.moved) return; // vertical swipe scrolls page naturally!
    if (e.target.closest(".lantern-wish, .wish-modal, button, a")) return;

    const rect = sceneCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (y >= getHorizonThresholdY()) {
      // Priority C: Horizon tap ignites & lifts a new decorative Bengali fanush
      isVisible = true;
      releaseHorizonLantern(x, y);
    } else {
      // Priority B: Sky tap launches a spectacular user-controlled firework
      isVisible = true;
      launchFirework(x, y, { isUser: true });
      userFireworkCount += 1;

      // Occasional surprise Grand Celebration after 5-7 user-triggered fireworks
      if (userFireworkCount >= nextGrandThreshold) {
        nextGrandThreshold = userFireworkCount + Math.floor(randomBetween(5, 8));
        window.setTimeout(triggerGrandCelebration, 420);
      }
    }
  });

  celebration.addEventListener("pointercancel", () => {
    pointerTap = null;
  });

  /* ------------------------------------------------------------------------
     10. Initialization & IntersectionObserver
     ------------------------------------------------------------------------ */
  resizeScene();

  if ("ResizeObserver" in window) {
    new ResizeObserver(resizeScene).observe(celebration);
  }
  window.addEventListener("resize", resizeScene);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible) {
          resizeScene();
          if (prefersReducedMotion) {
            ctx.clearRect(0, 0, width, height);
            decoLanterns.forEach((l) => drawCanvasLantern(l, 0));
          } else {
            ensureLoop();
            // Immediate lush ambient opening when entering view
            if (rockets.length === 0 && particles.length < 40) {
              launchFirework(width * 0.24, height * 0.28, {
                isUser: false,
                depth: 0,
                type: "chrysanthemum",
              });
              launchFirework(width * 0.76, height * 0.24, {
                isUser: false,
                depth: 0,
                type: "pinkPeony",
              });
              window.setTimeout(() => {
                if (isVisible) {
                  launchFirework(width * 0.52, height * 0.32, {
                    isUser: false,
                    depth: 1,
                    type: "whiteWillow",
                  });
                }
              }, 380);
            }
          }
        }
      },
      { threshold: 0.05 }
    ).observe(celebration);
  } else {
    isVisible = true;
    ensureLoop();
  }
})();
