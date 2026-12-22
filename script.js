/* ==========================================================================
   Aruna Ramanathan Iyer — Interactive Portfolio Script
   Features:
   - Floating holographic data particle field (canvas)
   - Subtle 3D perspective tilt on the holographic terminal
   - Animated boot sequence & interactive CLI (help, whoami, open, etc.)
   - Scroll-zoom letter portal: scrolling enlarges the letter out of the
     envelope to fill the viewport while fading out the hero chrome
   - Continuous scroll-linked fading on every informative section
   - Floating nav bar visibility & active section tracking
   - Interactive "Wait A Second" focus session preview timer
   - Copy greeting helper
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ------------------------------------------------------------------------
     1. Holographic Floating Data Particles (Canvas)
     ------------------------------------------------------------------------ */
  const heroLeft = document.getElementById('heroLeft');
  const canvas = document.getElementById('particleCanvas');

  if (canvas && heroLeft && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const pointer = { x: -999, y: -999 };
    const glyphPool = ['0', '1', 'AI', 'ML', '::', '//', '0x'];

    const resizeCanvas = () => {
      const rect = heroLeft.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(54, Math.max(26, Math.floor((width * height) / 14000)));
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -0.12 - Math.random() * 0.34,
        r: 1.2 + Math.random() * 2,
        alpha: 0.2 + Math.random() * 0.45,
        isCyan: i % 4 === 0,
        glyph: i % 7 === 0 ? glyphPool[i % glyphPool.length] : null,
      }));
    };

    heroLeft.addEventListener('mousemove', (e) => {
      const rect = heroLeft.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });

    heroLeft.addEventListener('mouseleave', () => {
      pointer.x = -999;
      pointer.y = -999;
    });

    const drawParticles = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -20) {
          p.y = height + 16;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 16;
        if (p.x > width + 20) p.x = -16;

        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 1) {
          p.x += (dx / dist) * 0.6;
          p.y += (dy / dist) * 0.6;
        }

        const color = p.isCyan
          ? `rgba(130, 228, 232, ${p.alpha})`
          : `rgba(196, 164, 218, ${p.alpha})`;

        if (p.glyph) {
          ctx.font = '500 10px "JetBrains Mono", monospace';
          ctx.fillStyle = color;
          ctx.fillText(p.glyph, p.x, p.y);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 86) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(127, 93, 153, ${(1 - d / 86) * 0.14})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(drawParticles);
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    requestAnimationFrame(drawParticles);
  }

  /* ------------------------------------------------------------------------
     2. Subtle 3D Tilt on the Holographic Terminal
     ------------------------------------------------------------------------ */
  const holoStage = document.getElementById('holoStage');
  const holoTerminal = document.getElementById('holoTerminal');

  if (holoStage && holoTerminal && !prefersReducedMotion) {
    const applyTilt = (e) => {
      if (window.innerWidth <= 1024) return;
      const rect = holoStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const ry = 4 + nx * 6;
      const rx = 2 - ny * 5;
      holoTerminal.style.transform = `rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
    };

    const resetTilt = () => {
      if (window.innerWidth <= 1024) {
        holoTerminal.style.transform = 'none';
      } else {
        holoTerminal.style.transform = 'rotateY(4deg) rotateX(2deg)';
      }
    };

    heroLeft.addEventListener('mousemove', applyTilt);
    heroLeft.addEventListener('mouseleave', resetTilt);
    window.addEventListener('resize', resetTilt);
  }

  /* ------------------------------------------------------------------------
     3. Interactive Holographic CLI Terminal
     ------------------------------------------------------------------------ */
  const termBody = document.getElementById('termBody');
  const termOutput = document.getElementById('termOutput');
  const termForm = document.getElementById('termForm');
  const termInput = document.getElementById('termInput');
  const replayBootBtn = document.getElementById('replayBootBtn');
  const chips = document.querySelectorAll('.term-chips .chip');

  const history = [];
  let historyIndex = -1;
  let bootTimers = [];

  const scrollTermToBottom = () => {
    termBody.scrollTop = termBody.scrollHeight;
  };

  const appendLine = (text, cls = '') => {
    const div = document.createElement('div');
    div.className = `term-line ${cls}`.trim();
    div.textContent = text;
    termOutput.appendChild(div);
    scrollTermToBottom();
  };

  const appendCommandEcho = (cmd) => {
    const div = document.createElement('div');
    div.className = 'term-line is-cmd';
    const prompt = document.createElement('span');
    prompt.className = 'prompt-tag';
    prompt.textContent = 'aruna@nst:~$';
    div.appendChild(prompt);
    div.appendChild(document.createTextNode(cmd));
    termOutput.appendChild(div);
    scrollTermToBottom();
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const commands = {
    help: () => [
      { text: 'Available commands:', cls: 'is-accent' },
      { text: '  whoami        — identity & institute' },
      { text: '  achievements  — hackathon & robotics wins' },
      { text: '  projects      — featured builds & upcoming placeholders' },
      { text: '  skills        — core stack & currently exploring' },
      { text: '  clubs         — campus tech communities' },
      { text: '  journey       — education timeline' },
      { text: '  open <sec>    — jump to about | achievements | projects | skills | journey | contact', cls: 'is-ok' },
      { text: '  clear         — clear terminal screen', cls: 'is-muted' },
    ],
    whoami: () => [
      { text: 'Aruna Ramanathan Iyer', cls: 'is-accent' },
      { text: '1st Year CSE (AI & ML) · Newton School of Technology' },
      { text: 'Member: VajraX - Robotics Club & DevForge Club', cls: 'is-ok' },
    ],
    achievements: () => [
      { text: '[3RD PLACE] InnovateX Hackathon — Team Danava', cls: 'is-ok' },
      { text: '  → Built "Wait A Second" (study focus & distraction blocker)' },
      { text: '[2ND PLACE] College-level Robosoccer — Team Baymax', cls: 'is-ok' },
      { text: '  → Built the competition robot from components' },
    ],
    projects: () => [
      { text: '1. Wait A Second      [Productivity / Hackathon]', cls: 'is-accent' },
      { text: '   Helps students stay distraction-free during set study durations.' },
      { text: '2. Robosoccer Bot     [Robotics / Team Baymax]', cls: 'is-accent' },
      { text: '   Component-built robot — 2nd place in college competition.' },
      { text: '3. Digital Detective  [Featured / Real Work]', cls: 'is-accent' },
      { text: '   Diwali independent learning assignment across 9 missions.' },
      { text: '4. LLM Explorer       [Coming Soon]', cls: 'is-muted' },
      { text: '   Placeholder slot for my LLM Explorer build.' },
      { text: '5. Mini-Google        [Coming Soon]', cls: 'is-muted' },
      { text: '   PageRank visualizer modeling linked pages & search ranking.' },
      { text: 'Tip: run "open projects" to explore all five projects.', cls: 'is-muted' },
    ],
    skills: () => [
      { text: 'Foundations: Python, GitHub, HTML, CSS basics', cls: 'is-ok' },
      { text: 'Exploring:   JavaScript, CAD modelling, Circuit designing,', cls: 'is-accent' },
      { text: '             AI agents, VS Code, Antigravity', cls: 'is-accent' },
    ],
    clubs: () => [
      { text: '• VajraX - Robotics Club (Member)', cls: 'is-ok' },
      { text: '• DevForge Club (Member) — dedicated to open source', cls: 'is-ok' },
    ],
    journey: () => [
      { text: 'Now       → Newton School of Technology (CSE · AI & ML)', cls: 'is-ok' },
      { text: '11th–12th → Base College' },
      { text: 'Till 10th → V S Pillay and N K Thakkar High School' },
    ],
    contact: () => {
      scrollToSection('contact');
      return [
        { text: 'GitHub:   https://github.com/aruna-iyer', cls: 'is-ok' },
        { text: 'LinkedIn: https://www.linkedin.com/in/aruna-iyer/', cls: 'is-ok' },
        { text: 'Email:    aruna.iyer.27@gmail.com', cls: 'is-ok' },
        { text: 'Opening postscript card... (#contact)', cls: 'is-muted' },
      ];
    },
  };

  const validSections = ['about', 'achievements', 'projects', 'skills', 'journey', 'contact'];

  const runCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    history.push(trimmed);
    historyIndex = history.length;
    appendCommandEcho(trimmed);

    const parts = trimmed.toLowerCase().split(/\s+/);
    const cmd = parts[0];
    const arg = parts[1];

    if (cmd === 'clear') {
      termOutput.innerHTML = '';
      appendLine('Terminal cleared. Type "help" to list commands.', 'is-muted');
      return;
    }

    if (cmd === 'open' || cmd === 'cd' || cmd === 'goto') {
      if (arg && validSections.includes(arg)) {
        appendLine(`Navigating to #${arg}...`, 'is-ok');
        scrollToSection(arg);
      } else {
        appendLine(`Usage: ${cmd} <${validSections.join(' | ')}>`, 'is-accent');
      }
      return;
    }

    if (commands[cmd]) {
      commands[cmd]().forEach((l) => appendLine(l.text, l.cls || ''));
      return;
    }

    if (validSections.includes(cmd)) {
      appendLine(`Jumping to #${cmd}...`, 'is-ok');
      scrollToSection(cmd);
      return;
    }

    appendLine(`command not found: ${cmd}. Try "help".`, 'is-accent');
  };

  const bootLines = [
    { text: '[BOOT] Initializing ARUNA.OS holographic shell...', cls: 'is-muted' },
    { text: '[OK]   Identity: Aruna Ramanathan Iyer (CSE · AI & ML)', cls: 'is-ok' },
    { text: '[OK]   Campus:   Newton School of Technology · Year 1', cls: 'is-ok' },
    { text: '[LOAD] Clubs:    VajraX - Robotics Club & DevForge Club', cls: '' },
    { text: '[LOAD] Awards:   InnovateX 3rd · Robosoccer 2nd', cls: 'is-accent' },
    { text: '[RDY]  Type "help" or click a chip below to explore.', cls: 'is-muted' },
  ];

  const runBootSequence = () => {
    bootTimers.forEach((id) => clearTimeout(id));
    bootTimers = [];
    termOutput.innerHTML = '';

    if (prefersReducedMotion) {
      bootLines.forEach((line) => appendLine(line.text, line.cls));
      return;
    }

    bootLines.forEach((line, idx) => {
      const id = setTimeout(() => {
        appendLine(line.text, line.cls);
      }, 210 * idx + 120);
      bootTimers.push(id);
    });
  };

  termForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runCommand(termInput.value);
    termInput.value = '';
  });

  termInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      if (historyIndex > 0) {
        historyIndex -= 1;
        termInput.value = history[historyIndex];
      }
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      if (historyIndex < history.length - 1) {
        historyIndex += 1;
        termInput.value = history[historyIndex];
      } else {
        historyIndex = history.length;
        termInput.value = '';
      }
      e.preventDefault();
    } else if (e.key === 'Tab') {
      const partial = termInput.value.trim().toLowerCase();
      if (partial) {
        const allNames = [...Object.keys(commands), 'clear', 'open'];
        const match = allNames.find((name) => name.startsWith(partial));
        if (match) {
          termInput.value = match;
          e.preventDefault();
        }
      }
    }
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      runCommand(chip.dataset.cmd);
      termInput.focus({ preventScroll: true });
    });
  });

  replayBootBtn.addEventListener('click', runBootSequence);
  runBootSequence();

  /* ------------------------------------------------------------------------
     4. Envelope Open/Close Tuck & Open Button
     ------------------------------------------------------------------------ */
  const envelopeWrapper = document.getElementById('envelopeWrapper');
  const envelopeFlap = document.getElementById('envelopeFlap');
  const closeCardBtn = document.getElementById('closeCardBtn');
  const reopenHint = document.getElementById('reopenHint');
  const scrollOpenBtn = document.getElementById('scrollOpenBtn');
  const navCard = document.getElementById('navCard');

  const setEnvelopeOpen = (isOpen) => {
    envelopeWrapper.classList.toggle('is-open', isOpen);
  };

  closeCardBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setEnvelopeOpen(false);
  });

  envelopeFlap.addEventListener('click', () => {
    if (!envelopeWrapper.classList.contains('is-open')) setEnvelopeOpen(true);
  });

  envelopeFlap.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setEnvelopeOpen(!envelopeWrapper.classList.contains('is-open'));
    }
  });

  envelopeWrapper.addEventListener('click', () => {
    if (!envelopeWrapper.classList.contains('is-open')) setEnvelopeOpen(true);
  });

  reopenHint.addEventListener('click', () => setEnvelopeOpen(true));

  if (scrollOpenBtn) {
    scrollOpenBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      scrollToSection('about');
    });
  }

  /* ------------------------------------------------------------------------
     5. Scroll-Zoom Letter Portal + Continuous Section Fading
     ------------------------------------------------------------------------ */
  const heroScrollStage = document.getElementById('heroScrollStage');
  const hero = document.getElementById('hero');
  const heroRight = document.getElementById('heroRight');
  const splitDivider = document.querySelector('.split-divider');
  const envBack = document.querySelector('.envelope-back');
  const envFront = document.querySelector('.envelope-front');
  const envFlapEl = document.getElementById('envelopeFlap');
  const envShadow = document.querySelector('.envelope-shadow');
  const envCaption = document.querySelector('.envelope-caption');
  const rightTopbar = document.querySelector('.right-topbar');
  const scrollCue = document.getElementById('scrollCue');

  const letterPortal = document.getElementById('letterPortal');
  const letterPortalSheet = document.getElementById('letterPortalSheet');
  const portalCardEcho = document.getElementById('portalCardEcho');
  const portalWelcome = document.getElementById('portalWelcome');

  const floatingNav = document.getElementById('floatingNav');
  const navLinks = Array.from(document.querySelectorAll('.floating-links a[data-nav]'));
  const sections = validSections
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const revealEls = Array.from(document.querySelectorAll('.reveal'));

  // Cache resting rect of the letter card relative to the hero viewport
  let baseRect = null;

  const measureBaseCardRect = () => {
    if (!hero || !navCard || window.innerWidth <= 1024) {
      baseRect = null;
      return;
    }
    const heroRect = hero.getBoundingClientRect();
    const cardRect = navCard.getBoundingClientRect();
    if (cardRect.width === 0 || cardRect.height === 0) return;
    baseRect = {
      left: cardRect.left - heroRect.left,
      top: cardRect.top - heroRect.top,
      width: cardRect.width,
      height: cardRect.height,
      heroW: heroRect.width,
      heroH: heroRect.height,
    };
    letterPortalSheet.style.left = `${baseRect.left}px`;
    letterPortalSheet.style.top = `${baseRect.top}px`;
    letterPortalSheet.style.width = `${baseRect.width}px`;
    letterPortalSheet.style.height = `${baseRect.height}px`;
  };

  // Blend hex #fefcff (254, 252, 255) -> #F5F0FA (245, 240, 250)
  const blendPaperColor = (t) => {
    const r = Math.round(255 + (247 - 255) * t);
    const g = Math.round(253 + (238 - 253) * t);
    const b = Math.round(251 + (229 - 251) * t);
    return `rgb(${r}, ${g}, ${b})`;
  };

  let ticking = false;

  const updateScrollEffects = () => {
    ticking = false;
    const vh = window.innerHeight || 900;
    const isDesktop = window.innerWidth > 1024;

    /* A. Hero Scroll-Zoom Letter Portal (desktop) */
    if (heroScrollStage && isDesktop && !prefersReducedMotion && baseRect) {
      const stageRect = heroScrollStage.getBoundingClientRect();
      const totalRunway = Math.max(1, heroScrollStage.offsetHeight - vh);
      const p = clamp(-stageRect.top / totalRunway, 0, 1);

      if (p <= 0.004) {
        // Resting hero state
        letterPortal.style.opacity = '0';
        navCard.style.opacity = '';
        navCard.style.pointerEvents = '';
        heroLeft.style.opacity = '1';
        heroLeft.style.transform = '';
        if (heroRight) heroRight.style.opacity = '1';
        if (splitDivider) splitDivider.style.opacity = '1';
        [envBack, envFront, envFlapEl, envShadow, envCaption, rightTopbar, scrollCue].forEach(
          (el) => {
            if (!el) return;
            el.style.opacity = '1';
            el.style.transform = '';
          }
        );
      } else {
        // Force letter visible inside portal once scrolling starts
        setEnvelopeOpen(true);
        navCard.style.opacity = '0';
        navCard.style.pointerEvents = 'none';
        letterPortal.style.opacity = '1';

        // 1) Fade & drift left terminal and right envelope chrome away
        const fadeP = easeOutCubic(clamp(p / 0.48, 0, 1));
        const leftOpacity = 1 - fadeP;
        heroLeft.style.opacity = leftOpacity.toFixed(3);
        heroLeft.style.transform = `translate3d(${(-fadeP * 44).toFixed(1)}px, 0, 0) scale(${(1 - fadeP * 0.05).toFixed(4)})`;

        if (heroRight) {
          const rightBgFade = 1 - easeOutCubic(clamp((p - 0.16) / 0.34, 0, 1));
          heroRight.style.opacity = rightBgFade.toFixed(3);
        }

        if (splitDivider) splitDivider.style.opacity = leftOpacity.toFixed(3);

        const envFadeP = easeOutCubic(clamp(p / 0.44, 0, 1));
        const envOpacity = 1 - envFadeP;
        [envBack, envFront, envFlapEl, envShadow, envCaption, rightTopbar, scrollCue].forEach(
          (el) => {
            if (!el) return;
            el.style.opacity = envOpacity.toFixed(3);
            el.style.transform = `translate3d(0, ${(envFadeP * 32).toFixed(1)}px, 0) scale(${(1 - envFadeP * 0.06).toFixed(4)})`;
          }
        );

        // 2) Enlarge the white letter card smoothly from envelope -> full viewport
        const zoomP = easeInOutCubic(clamp(p / 0.72, 0, 1));
        const cardCx = baseRect.left + baseRect.width / 2;
        const cardCy = baseRect.top + baseRect.height / 2;
        const targetCx = baseRect.heroW / 2;
        const targetCy = baseRect.heroH / 2;

        const tx = (targetCx - cardCx) * zoomP;
        const ty = (targetCy - cardCy) * zoomP;

        const maxScale =
          Math.max(baseRect.heroW / baseRect.width, baseRect.heroH / baseRect.height) * 1.12;
        const scale = 1 + (maxScale - 1) * zoomP;
        const radius = Math.max(0, 20 * (1 - zoomP * 1.25));

        letterPortalSheet.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        letterPortalSheet.style.borderRadius = `${radius.toFixed(1)}px`;
        letterPortalSheet.style.backgroundColor = blendPaperColor(zoomP);
        letterPortalSheet.style.borderColor = `rgba(76, 35, 101, ${(0.08 * Math.max(0, 1 - zoomP * 1.4)).toFixed(3)})`;
        letterPortalSheet.style.boxShadow =
          zoomP > 0.7
            ? 'none'
            : `0 24px 60px rgba(76, 35, 101, ${(0.2 * (1 - zoomP)).toFixed(3)})`;

        // 3) Keep small card prompt crisp as it grows, then gently fade before full-screen
        const echoFade = 1 - easeOutCubic(clamp((p - 0.24) / 0.26, 0, 1));
        portalCardEcho.style.opacity = echoFade.toFixed(3);
        portalCardEcho.style.transform = `scale(${(1 - (1 - echoFade) * 0.05).toFixed(3)})`;

        // 4) Reveal editorial greeting across expanded cream letter, then dissolve into #about
        const welcomeIn = easeOutCubic(clamp((p - 0.42) / 0.2, 0, 1));
        const welcomeOut = 1 - easeOutCubic(clamp((p - 0.78) / 0.2, 0, 1));
        const welcomeOpacity = Math.min(welcomeIn, welcomeOut);
        const welcomeLift = (1 - welcomeIn) * 26 - (1 - welcomeOut) * 18;
        portalWelcome.style.opacity = welcomeOpacity.toFixed(3);
        portalWelcome.style.transform = `translate3d(0, ${welcomeLift.toFixed(1)}px, 0) scale(${(0.96 + welcomeIn * 0.04).toFixed(3)})`;
      }

      // Show floating nav once user scrolls past the letter zoom into #about
      floatingNav.classList.toggle('is-visible', p > 0.88);
    } else {
      // Mobile / reduced motion fallback
      letterPortal.style.opacity = '0';
      if (hero) {
        const heroRect = hero.getBoundingClientRect();
        floatingNav.classList.toggle('is-visible', heroRect.bottom < vh * 0.25);
      }
    }

    /* B. Continuous Scroll-Linked Fade on All Informative Elements */
    if (prefersReducedMotion) {
      revealEls.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    } else {
      revealEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        // Smooth fade-in as element enters from bottom (vh -> 0.72*vh)
        const enter = easeOutCubic(clamp((vh - r.top) / (vh * 0.3), 0, 1));
        // Gentle fade-out only as element leaves off the top edge (0.14*vh -> -0.18*vh)
        const leave = easeOutCubic(clamp((r.bottom + vh * 0.08) / (vh * 0.28), 0, 1));
        const alpha = Math.min(enter, leave);
        const shiftY = (1 - enter) * 32 - (1 - leave) * 18;
        const scale = 0.975 + 0.025 * enter;

        el.style.opacity = alpha.toFixed(3);
        el.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      });
    }

    /* C. Active Nav Highlight */
    let activeId = '';
    const mid = vh * 0.42;
    sections.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid * 0.4) {
        activeId = sec.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === activeId);
    });
  };

  const requestScrollUpdate = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  };

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', () => {
    // Re-measure resting rect cleanly by briefly checking unzoomed position
    if (window.scrollY <= 4) {
      measureBaseCardRect();
    } else {
      const prevOpacity = letterPortal.style.opacity;
      letterPortal.style.opacity = '0';
      measureBaseCardRect();
      letterPortal.style.opacity = prevOpacity;
    }
    requestScrollUpdate();
  });

  // Initial measurement after fonts/layout settle
  requestAnimationFrame(() => {
    measureBaseCardRect();
    updateScrollEffects();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (window.scrollY <= 4) measureBaseCardRect();
      updateScrollEffects();
    });
  }

  /* ------------------------------------------------------------------------
     6. Interactive "Wait A Second" Focus Session Preview Timer
     ------------------------------------------------------------------------ */
  const focusDemo = document.querySelector('.focus-demo');
  const focusClock = document.getElementById('focusClock');
  const shieldState = document.getElementById('shieldState');
  const focusProgressBar = document.getElementById('focusProgressBar');
  const focusToggleBtn = document.getElementById('focusToggleBtn');
  const focusResetBtn = document.getElementById('focusResetBtn');
  const durButtons = Array.from(document.querySelectorAll('.dur-btn'));

  let totalSeconds = 25 * 60;
  let remainingSeconds = totalSeconds;
  let timerId = null;

  const formatTime = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const renderTimer = () => {
    focusClock.textContent = formatTime(remainingSeconds);
    const pct = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;
    focusProgressBar.style.width = `${pct}%`;
  };

  const stopTimer = () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    focusDemo.classList.remove('is-running');
    shieldState.classList.remove('is-active');
    shieldState.textContent = remainingSeconds === 0 ? 'Session Done' : 'Standby';
    focusToggleBtn.textContent = remainingSeconds === 0 ? 'Start Again' : 'Start Focus Session';
  };

  durButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopTimer();
      durButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      totalSeconds = Number(btn.dataset.mins) * 60;
      remainingSeconds = totalSeconds;
      renderTimer();
    });
  });

  focusToggleBtn.addEventListener('click', () => {
    if (timerId !== null) {
      stopTimer();
      shieldState.textContent = 'Paused';
      focusToggleBtn.textContent = 'Resume Session';
      return;
    }
    if (remainingSeconds === 0) {
      remainingSeconds = totalSeconds;
    }
    focusDemo.classList.add('is-running');
    shieldState.classList.add('is-active');
    shieldState.textContent = 'Shield Active';
    focusToggleBtn.textContent = 'Pause Session';

    timerId = setInterval(() => {
      if (remainingSeconds > 0) {
        remainingSeconds -= 1;
        renderTimer();
      } else {
        stopTimer();
      }
    }, 1000);
  });

  focusResetBtn.addEventListener('click', () => {
    stopTimer();
    remainingSeconds = totalSeconds;
    renderTimer();
  });

  renderTimer();

  /* ------------------------------------------------------------------------
     7. Contact Greeting Copy Button
     ------------------------------------------------------------------------ */
  const copyIntroBtn = document.getElementById('copyIntroBtn');
  const copyIntroLabel = document.getElementById('copyIntroLabel');
  const copyFeedback = document.getElementById('copyFeedback');

  if (copyIntroBtn) {
    const message =
      "Hi Aruna! I checked out your portfolio and would love to connect about projects, hackathons, or robotics.";

    copyIntroBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(message);
        copyIntroLabel.textContent = 'Copied!';
        copyFeedback.textContent = 'Greeting copied to clipboard — ready to send.';
      } catch {
        copyFeedback.textContent = `Copy this note: "${message}"`;
      }
      setTimeout(() => {
        copyIntroLabel.textContent = 'Copy Greeting';
      }, 2200);
    });
  }
  /* ------------------------------------------------------------------------
     8. Scroll-Activated Interactive Snowfall (Cursor-Reactive)
     ------------------------------------------------------------------------ */
  const snowCanvas = document.getElementById('snowCanvas');

  if (snowCanvas && !prefersReducedMotion) {
    const sCtx = snowCanvas.getContext('2d');
    let sw = 0;
    let sh = 0;
    let flakes = [];
    let snowRafId = null;
    let snowAlpha = 0;
    let snowTargetAlpha = 0;

    const mouse = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const makeFlake = (randomY = true) => {
      const depth = 0.35 + Math.random() * 0.85; // parallax / size depth
      return {
        x: Math.random() * sw,
        y: randomY ? Math.random() * sh : -16 - Math.random() * 40,
        r: (1.6 + Math.random() * 3.4) * depth,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (0.45 + Math.random() * 0.95) * depth,
        swayAmp: 0.25 + Math.random() * 0.55,
        swayFreq: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.014,
        isCrystal: Math.random() < 0.22 && depth > 0.72,
        alpha: 0.42 + Math.random() * 0.48,
        pushX: 0,
        pushY: 0,
        tick: Math.random() * 500,
      };
    };

    const resizeSnow = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sw = window.innerWidth;
      sh = window.innerHeight;
      snowCanvas.width = Math.max(1, Math.floor(sw * dpr));
      snowCanvas.height = Math.max(1, Math.floor(sh * dpr));
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(105, Math.max(48, Math.floor((sw * sh) / 14500)));
      flakes = Array.from({ length: targetCount }, () => makeFlake(true));
    };

    const drawCrystal = (x, y, r, rot, a) => {
      sCtx.save();
      sCtx.translate(x, y);
      sCtx.rotate(rot);
      sCtx.lineWidth = Math.max(0.8, r * 0.22);
      sCtx.lineCap = 'round';
      // Soft amethyst outline for contrast on light lavender sections
      sCtx.strokeStyle = `rgba(127, 93, 153, ${(a * 0.45).toFixed(3)})`;
      for (let i = 0; i < 3; i += 1) {
        sCtx.rotate(Math.PI / 3);
        sCtx.beginPath();
        sCtx.moveTo(-r * 1.15, 0);
        sCtx.lineTo(r * 1.15, 0);
        sCtx.stroke();
      }
      // Crisp bright snow core
      sCtx.strokeStyle = `rgba(255, 252, 255, ${(a * 0.92).toFixed(3)})`;
      sCtx.lineWidth = Math.max(0.55, r * 0.14);
      for (let i = 0; i < 3; i += 1) {
        sCtx.rotate(Math.PI / 3);
        sCtx.beginPath();
        sCtx.moveTo(-r, 0);
        sCtx.lineTo(r, 0);
        sCtx.stroke();
      }
      sCtx.restore();
    };

    const renderSnow = () => {
      // Smoothly ease global snowfall opacity toward scroll target
      snowAlpha += (snowTargetAlpha - snowAlpha) * 0.08;
      snowCanvas.style.opacity = snowAlpha.toFixed(3);

      // Decay cursor velocity gently
      mouse.vx *= 0.88;
      mouse.vy *= 0.88;

      if (snowAlpha < 0.01 && snowTargetAlpha === 0) {
        sCtx.clearRect(0, 0, sw, sh);
        snowRafId = null;
        return;
      }

      sCtx.clearRect(0, 0, sw, sh);

      const radius = 145;

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.tick += 1;

        // Cursor breeze & radial swirl repulsion
        if (mouse.active) {
          const dx = f.x - mouse.x;
          const dy = f.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius && dist > 1) {
            const force = Math.pow(1 - dist / radius, 2);
            const nx = dx / dist;
            const ny = dy / dist;
            f.pushX += (nx * 1.35 + mouse.vx * 0.12) * force;
            f.pushY += (ny * 1.05 + mouse.vy * 0.1) * force;
            f.rotSpeed += force * 0.002 * (dx >= 0 ? 1 : -1);
          }
        }

        // Damp push velocity & cap spin
        f.pushX *= 0.94;
        f.pushY *= 0.94;
        f.rotSpeed = clamp(f.rotSpeed * 0.985, -0.05, 0.05);

        const sway = Math.sin(f.tick * f.swayFreq + f.phase) * f.swayAmp;
        f.x += f.vx + sway + f.pushX;
        f.y += f.vy + f.pushY;
        f.rot += f.rotSpeed;

        // Wrap around edges gracefully
        if (f.y > sh + 20) {
          f.y = -18;
          f.x = Math.random() * sw;
          f.pushX = 0;
          f.pushY = 0;
        }
        if (f.x > sw + 20) f.x = -18;
        if (f.x < -20) f.x = sw + 18;

        if (f.isCrystal) {
          drawCrystal(f.x, f.y, f.r * 1.25, f.rot, f.alpha);
        } else {
          // Soft outer lavender halo so snow reads as fluffy on both light & dark sections
          const halo = sCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2);
          halo.addColorStop(0, `rgba(255, 253, 255, ${(f.alpha * 0.96).toFixed(3)})`);
          halo.addColorStop(0.5, `rgba(218, 198, 238, ${(f.alpha * 0.5).toFixed(3)})`);
          halo.addColorStop(0.82, `rgba(158, 126, 181, ${(f.alpha * 0.12).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(158, 126, 181, 0)');
          sCtx.fillStyle = halo;
          sCtx.beginPath();
          sCtx.arc(f.x, f.y, f.r * 2, 0, Math.PI * 2);
          sCtx.fill();
        }
      }

      snowRafId = requestAnimationFrame(renderSnow);
    };

    const syncSnowToScroll = () => {
      const sy = window.scrollY || 0;
      // Starts fading in softly right after scrolling begins (20px -> 240px)
      snowTargetAlpha = clamp((sy - 20) / 220, 0, 1);
      if (snowTargetAlpha > 0 && snowRafId === null) {
        snowRafId = requestAnimationFrame(renderSnow);
      }
    };

    window.addEventListener(
      'mousemove',
      (e) => {
        if (mouse.active) {
          mouse.vx = clamp(e.clientX - mouse.x, -26, 26);
          mouse.vy = clamp(e.clientY - mouse.y, -26, 26);
        }
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
      },
      { passive: true }
    );

    window.addEventListener('mouseleave', () => {
      mouse.active = false;
    });

    window.addEventListener('scroll', syncSnowToScroll, { passive: true });
    window.addEventListener('resize', resizeSnow);

    resizeSnow();
    syncSnowToScroll();
  }
})();
