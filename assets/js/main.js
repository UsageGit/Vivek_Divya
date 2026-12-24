/* ============================================================
   PALACE ENVELOPE — INTERACTIVE ENGINE
   ============================================================ */
(function () {
  const cfg = window.WEDDING_CONFIG;
  if (!cfg) return;

  // Deterministic pseudo-random helper
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  /* ----------------------------------------------------------
     1. BIND CONFIG DATA TO DOM
  ---------------------------------------------------------- */
  const first = cfg.displayOrder === "groom-first" ? cfg.groom : cfg.bride;
  const second = cfg.displayOrder === "groom-first" ? cfg.bride : cfg.groom;

  document.title = `${first.firstName} & ${second.firstName} — Wedding Invitation`;

  const bindings = {
    heroKicker: cfg.heroKicker,
    blessingLine: cfg.blessingLine,
    inviteLine: cfg.inviteLine,
    firstName1: first.firstName,
    firstName2: second.firstName,
    relation1: first.relation,
    relation2: second.relation,
    weddingDateLongUpper: cfg.weddingDateLong.toUpperCase(),
    weddingDateShort: cfg.weddingDateShort,
    weddingTime: cfg.weddingTime,
    venueName: cfg.venueName,
    venueNameUpper: cfg.venueName.toUpperCase(),
    farewellLine1: cfg.farewellLine1,
    farewellLine2: cfg.farewellLine2,
    signoffNote: cfg.signoffNote,
    familiesLine: cfg.familiesLine,
    footerCredit: cfg.footerCredit,
  };

  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.dataset.bind;
    if (bindings[key] !== undefined) el.textContent = bindings[key];
  });

  const inviteMap = document.getElementById("invite-map");
  if (inviteMap) inviteMap.href = cfg.venueMapUrl;

  /* ----------------------------------------------------------
     2. AMBIENT MUSIC (MP3 or Gentle Web Audio Harp Fallback)
  ---------------------------------------------------------- */
  const musicBtn = document.getElementById("music-toggle");
  const audioEl = document.getElementById("bg-music");
  if (cfg.musicSrc) audioEl.src = cfg.musicSrc;

  let isPlaying = false;
  let audioCtx = null;
  let harpTimer = null;

  const startGentleHarp = () => {
    if (harpTimer) return;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    // Soft major-pentatonic Raag Bhupali-inspired arpeggio
    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];
    let step = 0;
    harpTimer = setInterval(() => {
      if (!isPlaying || !audioCtx) return;
      const freq = notes[step % notes.length];
      step++;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.032, audioCtx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 2.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 2.25);
    }, 1150);
  };

  const stopGentleHarp = () => {
    if (harpTimer) {
      clearInterval(harpTimer);
      harpTimer = null;
    }
  };

  const setMusicUI = (playing) => {
    isPlaying = playing;
    musicBtn.classList.toggle("is-muted", !playing);
    musicBtn.setAttribute("aria-pressed", String(playing));
  };

  const playMusic = () => {
    if (cfg.musicSrc) {
      audioEl
        .play()
        .then(() => setMusicUI(true))
        .catch(() => setMusicUI(false));
    } else {
      startGentleHarp();
      setMusicUI(true);
    }
  };

  const pauseMusic = () => {
    if (cfg.musicSrc) audioEl.pause();
    stopGentleHarp();
    setMusicUI(false);
  };

  musicBtn.addEventListener("click", () => {
    if (isPlaying) pauseMusic();
    else playMusic();
  });

  /* ----------------------------------------------------------
     3. ENVELOPE OPENING SEQUENCE + GOLD SPARKLE BURST
  ---------------------------------------------------------- */
  const envelope = document.getElementById("envelope");
  const sealBtn = document.getElementById("envelope-seal");
  const skipBtn = document.getElementById("envelope-skip");
  const canvas = document.getElementById("envelope-canvas");
  let opened = false;

  const burstSparkles = () => {
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = (canvas.width = window.innerWidth * dpr);
    const h = (canvas.height = window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    const cx = w * 0.5;
    const cy = h * 0.575;
    const particles = Array.from({ length: 88 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = (2.5 + Math.random() * 8.5) * dpr;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2 * dpr,
        r: (1.8 + Math.random() * 3.8) * dpr,
        life: 1,
        decay: 0.012 + Math.random() * 0.014,
        color: Math.random() > 0.35 ? "#f5d77f" : "#fffdf2",
      };
    });

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      particles.forEach((p) => {
        if (p.life <= 0) return;
        alive++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.975;
        p.vy *= 0.975;
        p.vy += 0.05 * dpr;
        p.life -= p.decay;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.shadowColor = "#e4be5c";
        ctx.shadowBlur = 10 * dpr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      if (alive > 0 && envelope.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const leaveEnvelope = () => {
    if (opened) return;
    opened = true;
    envelope.classList.add("is-leaving");
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-revealed");
    setTimeout(() => envelope.remove(), 1200);
  };

  sealBtn.addEventListener("click", () => {
    if (envelope.classList.contains("is-playing")) return;
    envelope.classList.add("is-playing");
    playMusic();
    burstSparkles();
    setTimeout(leaveEnvelope, 1300);
  });

  skipBtn.addEventListener("click", leaveEnvelope);

  /* ----------------------------------------------------------
     4. HERO PETALS, LANTERNS & SCROLL PARALLAX
  ---------------------------------------------------------- */
  const lanternSVG = (size) => `
    <svg width="${size}" viewBox="0 0 40 54" fill="none">
      <defs>
        <radialGradient id="lg-${size}" cx="50%" cy="46%" r="55%">
          <stop offset="0%" stop-color="#fff8da"/>
          <stop offset="55%" stop-color="#f7c888"/>
          <stop offset="100%" stop-color="#df9368" stop-opacity="0.7"/>
        </radialGradient>
      </defs>
      <path d="M11 10 Q20 2 29 10 L33 34 Q20 42 7 34 Z" fill="url(#lg-${size})" stroke="#c89e47" stroke-width="0.9"/>
      <ellipse cx="20" cy="34" rx="10" ry="3.2" fill="#fff2be" opacity="0.85"/>
    </svg>`;

  const spawnLanterns = (containerId, count) => {
    const host = document.getElementById(containerId);
    if (!host) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      el.className = "lantern-item";
      const size = Math.round(20 + rand() * 32);
      el.style.left = `${(rand() * 92 + 4).toFixed(1)}%`;
      el.style.setProperty("--dur", `${(19 + rand() * 14).toFixed(1)}s`);
      el.style.setProperty("--delay", `-${(rand() * 20).toFixed(1)}s`);
      el.style.setProperty("--sway", `${(rand() * 44 - 22).toFixed(0)}px`);
      el.style.setProperty("--op", (0.45 + rand() * 0.4).toFixed(2));
      el.innerHTML = lanternSVG(size);
      host.appendChild(el);
    }
  };

  spawnLanterns("hero-lanterns", 9);
  spawnLanterns("footer-lanterns", 10);

  const petalHost = document.getElementById("hero-petals");
  const petalColors = ["#f3c1cd", "#f8d8bf", "#eeb3c4", "#fce2e8", "#f6c9d4"];
  if (petalHost) {
    for (let i = 0; i < 22; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.style.left = `${(rand() * 98).toFixed(1)}%`;
      p.style.setProperty("--sz", `${(9 + rand() * 10).toFixed(0)}px`);
      p.style.setProperty("--pc", petalColors[i % petalColors.length]);
      p.style.setProperty("--dur", `${(12 + rand() * 10).toFixed(1)}s`);
      p.style.setProperty("--delay", `-${(rand() * 14).toFixed(1)}s`);
      p.style.setProperty("--sway", `${(rand() * 70 - 35).toFixed(0)}px`);
      petalHost.appendChild(p);
    }
  }

  // Hero scroll parallax
  const heroBg = document.querySelector(".hero__bg");
  const heroContent = document.querySelector(".hero__content");
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;
      if (heroBg) heroBg.style.transform = `translate3d(0, ${y * 0.22}px, 0)`;
      if (heroContent) {
        heroContent.style.transform = `translate3d(0, ${y * 0.14}px, 0)`;
        heroContent.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.72)));
      }
    },
    { passive: true }
  );

  /* ----------------------------------------------------------
     5. BUILD 5 ALTERNATING 3D-SWINGING EVENT CARDS
  ---------------------------------------------------------- */
  const eventsList = document.getElementById("events-list");
  if (eventsList && Array.isArray(cfg.events)) {
    eventsList.innerHTML = cfg.events
      .map(
        (ev, idx) => `
      <div class="event-row event-row--${ev.side || (idx % 2 === 0 ? "left" : "right")}">
        <article class="event event--${ev.side || (idx % 2 === 0 ? "left" : "right")}">
          <span class="event__rod" aria-hidden="true"></span>
          <div class="event__card">
            <div class="event__body">
              <img class="event__emblem" src="${ev.icon}" alt="${ev.name}" />
              <h3 class="event__name">${ev.name}</h3>
              <p class="event__datetime">
                <span class="event__date">${ev.date}</span>
                <span class="event__dot">·</span>
                <span class="event__time">${ev.time}</span>
              </p>
              <p class="event__venue">${ev.venue}</p>
              <p class="event__note">${ev.note}</p>
              <a class="pill-btn" href="${ev.mapUrl}" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>View on Map</span>
              </a>
            </div>
            <div class="event__tassels" aria-hidden="true">
              <span class="tassel" style="--h:18px"></span>
              <span class="tassel" style="--h:28px"></span>
              <span class="tassel" style="--h:38px"></span>
              <span class="tassel" style="--h:28px"></span>
              <span class="tassel" style="--h:18px"></span>
            </div>
          </div>
        </article>
      </div>`
      )
      .join("");
  }

  // IntersectionObserver for Invite card & Event 3D swing
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-in");
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal-group").forEach((el) => revealObserver.observe(el));

  const eventObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-open", entry.isIntersecting);
      });
    },
    { threshold: 0.22 }
  );
  document.querySelectorAll(".event").forEach((el) => eventObserver.observe(el));

  /* ----------------------------------------------------------
     6. GALLERY + FULLSCREEN LIGHTBOX
  ---------------------------------------------------------- */
  const slides = cfg.gallery || [];
  let slideIdx = 0;

  const galImg = document.getElementById("gallery-image");
  const galCap = document.getElementById("gallery-caption");
  const galDots = document.getElementById("gallery-dots");
  const galThumbs = document.getElementById("gallery-thumbs");
  const galStage = document.getElementById("gallery-stage");

  const lb = document.getElementById("gallery-lightbox");
  const lbImg = document.getElementById("lightbox-image");
  const lbCap = document.getElementById("lightbox-caption");

  const renderGalleryNav = () => {
    galDots.innerHTML = slides
      .map(
        (_, i) =>
          `<button type="button" class="gallery__dot ${i === slideIdx ? "is-active" : ""}" aria-label="Show slide ${i + 1}" data-idx="${i}"></button>`
      )
      .join("");

    galThumbs.innerHTML = slides
      .map(
        (s, i) =>
          `<button type="button" class="thumb ${i === slideIdx ? "is-active" : ""}" aria-label="${s.caption}" data-idx="${i}"><img src="${s.src}" alt="${s.caption}" /></button>`
      )
      .join("");
  };

  const setSlide = (idx) => {
    if (!slides.length) return;
    slideIdx = (idx + slides.length) % slides.length;
    const item = slides[slideIdx];
    galImg.classList.add("is-fading");
    galCap.classList.add("is-fading");
    setTimeout(() => {
      galImg.src = item.src;
      galImg.alt = item.caption;
      galCap.textContent = item.caption;
      galImg.classList.remove("is-fading");
      galCap.classList.remove("is-fading");
    }, 180);

    if (!lb.hidden) {
      lbImg.src = item.src;
      lbImg.alt = item.caption;
      lbCap.textContent = item.caption;
    }

    document.querySelectorAll(".gallery__dot").forEach((d, i) => d.classList.toggle("is-active", i === slideIdx));
    document.querySelectorAll(".thumb").forEach((t, i) => t.classList.toggle("is-active", i === slideIdx));
  };

  renderGalleryNav();
  if (slides.length) {
    galImg.src = slides[0].src;
    galCap.textContent = slides[0].caption;
  }

  document.getElementById("gallery-prev").addEventListener("click", () => setSlide(slideIdx - 1));
  document.getElementById("gallery-next").addEventListener("click", () => setSlide(slideIdx + 1));

  [galDots, galThumbs].forEach((container) => {
    container.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-idx]");
      if (btn) setSlide(Number(btn.dataset.idx));
    });
  });

  const openLightbox = () => {
    const item = slides[slideIdx];
    if (!item) return;
    lbImg.src = item.src;
    lbImg.alt = item.caption;
    lbCap.textContent = item.caption;
    lb.hidden = false;
  };
  const closeLightbox = () => {
    lb.hidden = true;
  };

  galStage.addEventListener("click", openLightbox);
  galStage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLightbox();
    }
  });
  document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev").addEventListener("click", () => setSlide(slideIdx - 1));
  document.getElementById("lightbox-next").addEventListener("click", () => setSlide(slideIdx + 1));
  lb.addEventListener("click", (e) => {
    if (e.target === lb) closeLightbox();
  });
  window.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") setSlide(slideIdx - 1);
    if (e.key === "ArrowRight") setSlide(slideIdx + 1);
  });

  /* ----------------------------------------------------------
     7. WISH LANTERN RELEASER
  ---------------------------------------------------------- */
  const wishLayer = document.getElementById("wish-layer");
  const releaseWish = (customText) => {
    const wishes = cfg.wishes || ["Wishing you endless joy!"];
    const text = customText || wishes[Math.floor(Math.random() * wishes.length)];
    const el = document.createElement("div");
    el.className = "wish";
    el.style.left = `${(18 + Math.random() * 64).toFixed(1)}%`;
    el.innerHTML = `${lanternSVG(42)}<span class="wish__caption">${text}</span>`;
    wishLayer.appendChild(el);
    setTimeout(() => el.remove(), 7200);
  };

  document.getElementById("release-wish").addEventListener("click", () => releaseWish());

  /* ----------------------------------------------------------
     8. RSVP FORM (with local persistence + regret lantern flow)
  ---------------------------------------------------------- */
  const rsvpForm = document.getElementById("rsvp-form");
  const guestsField = document.getElementById("rsvp-guests-field");
  const sendLabel = document.getElementById("rsvp-send-label");
  const thanksBox = document.getElementById("rsvp-thanks");
  const regretsBox = document.getElementById("rsvp-regrets");
  const regretNameSpan = document.getElementById("rsvp-regret-name");
  let attending = "yes";
  let lastFirstName = "friend";

  document.querySelectorAll(".choice-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      attending = btn.dataset.attend;
      document.querySelectorAll(".choice-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      guestsField.hidden = attending === "no";
      sendLabel.textContent = attending === "no" ? "Send my regrets" : "Send RSVP";
    });
  });

  rsvpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fullName = document.getElementById("rsvp-name").value.trim();
    const phone = document.getElementById("rsvp-phone").value.trim();
    const guests = attending === "yes" ? Number(document.getElementById("rsvp-guests").value) || 1 : 0;
    const message = document.getElementById("rsvp-message").value.trim();
    lastFirstName = (fullName.split(/\s+/)[0] || "friend");

    const payload = {
      fullName,
      phone,
      attending: attending === "yes" ? "Joyfully Yes" : "Regretfully No",
      guests,
      message,
      timestamp: new Date().toISOString(),
    };

    // Save locally as backup
    try {
      const saved = JSON.parse(localStorage.getItem("palace_rsvps") || "[]");
      saved.push(payload);
      localStorage.setItem("palace_rsvps", JSON.stringify(saved));
    } catch (_) {}

    // Send live to Google Sheet Web App (if configured in config.js)
    if (cfg.rsvpWebhookUrl) {
      fetch(cfg.rsvpWebhookUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      }).catch(() => {});
    }

    rsvpForm.hidden = true;
    if (attending === "yes") {
      document.getElementById("rsvp-thanks-text").textContent =
        `Thank you, ${lastFirstName}. We have reserved ${guests} ${guests === 1 ? "seat" : "seats"} with love.`;
      thanksBox.hidden = false;
    } else {
      regretNameSpan.textContent = lastFirstName;
      regretsBox.hidden = false;
    }
  });

  const resetRsvp = () => {
    thanksBox.hidden = true;
    regretsBox.hidden = true;
    rsvpForm.hidden = false;
  };
  document.getElementById("rsvp-reset-yes").addEventListener("click", resetRsvp);
  document.getElementById("rsvp-reset-no").addEventListener("click", resetRsvp);

  document.getElementById("rsvp-send-lantern").addEventListener("click", () => {
    document.getElementById("farewell").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => releaseWish(`For ${lastFirstName}, who cannot be with us`), 850);
  });

  /* ----------------------------------------------------------
     9. LIVE COUNTDOWN TIMER
  ---------------------------------------------------------- */
  const target = new Date(cfg.countdownISO).getTime();
  const cdEls = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"),
    secs: document.getElementById("cd-secs"),
  };
  const prevVals = {};

  const setNum = (key, val) => {
    const str = String(val).padStart(2, "0");
    if (prevVals[key] === str) return;
    prevVals[key] = str;
    const el = cdEls[key];
    el.textContent = str;
    el.classList.remove("is-tick");
    void el.offsetWidth;
    el.classList.add("is-tick");
  };

  const tickCountdown = () => {
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    setNum("days", days);
    setNum("hours", hours);
    setNum("mins", mins);
    setNum("secs", secs);
  };

  tickCountdown();
  setInterval(tickCountdown, 1000);
})();
