/* ==========================================================================
   VOLLEYBALL – THE ART, HISTORY AND SPIRIT OF THE GAME
   Walchand College of Engineering, Sangli | IKS Academic Project
   Multi-Page Router, Web Audio Serve Sound, & Interactive Components
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     1. WEB AUDIO API SOUND ENGINE (Synthesized Serve, Click & Quiz Chimes)
     ------------------------------------------------------------------------ */
  let soundEnabled = true;
  let audioCtx = null;
  const soundToggleBtn = document.getElementById("sound-toggle-btn");

  function getAudioContext() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Synthesizes a realistic volleyball serve: soft toss + sharp leather impact + whistle chime
  function playServeSound() {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Soft upward toss whoosh (at 0.15s)
    const tossOsc = ctx.createOscillator();
    const tossGain = ctx.createGain();
    tossOsc.type = "sine";
    tossOsc.frequency.setValueAtTime(140, now + 0.15);
    tossOsc.frequency.exponentialRampToValueAtTime(260, now + 0.35);
    tossGain.gain.setValueAtTime(0.001, now + 0.15);
    tossGain.gain.linearRampToValueAtTime(0.08, now + 0.22);
    tossGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    tossOsc.connect(tossGain).connect(ctx.destination);
    tossOsc.start(now + 0.15);
    tossOsc.stop(now + 0.4);

    // 2. Crisp leather serve strike (thwack at 0.95s)
    const bufferSize = ctx.sampleRate * 0.18;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.035));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(420, now + 0.95);
    filter.Q.setValueAtTime(1.4, now + 0.95);

    const hitGain = ctx.createGain();
    hitGain.gain.setValueAtTime(0.65, now + 0.95);
    hitGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    noise.connect(filter).connect(hitGain).connect(ctx.destination);
    noise.start(now + 0.95);

    // Low drum thump for the ball body
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = "triangle";
    thumpOsc.frequency.setValueAtTime(165, now + 0.95);
    thumpOsc.frequency.exponentialRampToValueAtTime(52, now + 1.15);
    thumpGain.gain.setValueAtTime(0.5, now + 0.95);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 1.18);
    thumpOsc.connect(thumpGain).connect(ctx.destination);
    thumpOsc.start(now + 0.95);
    thumpOsc.stop(now + 1.2);
  }

  function playUiTick(freq = 540) {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      soundToggleBtn.classList.toggle("muted", !soundEnabled);
      soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
      soundToggleBtn.innerHTML = soundEnabled ? "&#128266; Sound On" : "&#128263; Muted";
      if (soundEnabled) playUiTick(620);
    });
  }

  /* ------------------------------------------------------------------------
     2. INTRODUCTION ANIMATION – VOLLEYBALL SERVE
     ------------------------------------------------------------------------ */
  const introOverlay = document.getElementById("intro-overlay");
  const skipIntroBtn = document.getElementById("skip-intro-btn");
  const introSoundBtn = document.getElementById("intro-sound-btn");
  const replayIntroBtn = document.getElementById("replay-intro-btn");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let introTimer = null;

  function hideIntro() {
    if (!introOverlay) return;
    introOverlay.classList.add("is-hidden");
    try {
      sessionStorage.setItem("wce_volleyball_serve_seen", "true");
    } catch (e) {}
    if (introTimer) clearTimeout(introTimer);
  }

  function startIntro(force = false, withSound = false) {
    if (!introOverlay) return;
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem("wce_volleyball_serve_seen") === "true";
    } catch (e) {
      alreadySeen = false;
    }

    if ((alreadySeen && !force) || prefersReducedMotion) {
      introOverlay.classList.add("is-hidden");
      return;
    }

    // Reset CSS animation cleanly on replay
    const ballWrap = introOverlay.querySelector(".intro-ball-wrap");
    const typo = introOverlay.querySelector(".intro-typography");
    const ring = introOverlay.querySelector(".intro-impact-ring");
    [ballWrap, typo, ring].forEach((el) => {
      if (!el) return;
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = "";
    });

    introOverlay.classList.remove("is-hidden");
    if (withSound) playServeSound();
    if (introTimer) clearTimeout(introTimer);
    introTimer = setTimeout(hideIntro, 3300);
  }

  if (skipIntroBtn) skipIntroBtn.addEventListener("click", hideIntro);
  if (introSoundBtn) {
    introSoundBtn.addEventListener("click", () => {
      soundEnabled = true;
      if (soundToggleBtn) {
        soundToggleBtn.classList.remove("muted");
        soundToggleBtn.innerHTML = "&#128266; Sound On";
      }
      startIntro(true, true);
    });
  }
  if (replayIntroBtn) {
    replayIntroBtn.addEventListener("click", () => {
      startIntro(true, true);
    });
  }
  startIntro(false, false);

  /* ------------------------------------------------------------------------
     3. MULTI-PAGE ROUTER (Separate Page Views Instead of Long Scrolling)
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const pageViews = document.querySelectorAll(".page-view");
  const validRoutes = Array.from(pageViews).map((sec) => sec.id);

  function navigateTo(route, updateHash = true) {
    const targetRoute = validRoutes.includes(route) ? route : "home";

    pageViews.forEach((sec) => {
      sec.classList.toggle("active", sec.id === targetRoute);
    });

    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.toggle("active", link.dataset.route === targetRoute);
    });

    if (navMenu) {
      navMenu.classList.remove("open");
      if (navToggle) navToggle.setAttribute("aria-expanded", "false");
    }

    if (updateHash) {
      const nextHash = `#/${targetRoute}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    // Recalculate carousels when their page becomes visible
    if (targetRoute === "players") updatePlayerCarousel();
    if (targetRoute === "skills") updateSkillCarousel();
    if (targetRoute === "championships") updateTourneyCarousel();
  }

  document.querySelectorAll("[data-route]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      playUiTick(520);
      navigateTo(el.dataset.route);
    });
  });

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  const backToTopBtn = document.getElementById("back-to-top-btn");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  window.addEventListener("hashchange", () => {
    const hashRoute = window.location.hash.replace(/^#\/?/, "");
    if (validRoutes.includes(hashRoute)) navigateTo(hashRoute, false);
  });

  const initialRoute = window.location.hash.replace(/^#\/?/, "");
  if (validRoutes.includes(initialRoute)) {
    navigateTo(initialRoute, false);
  }

  /* ------------------------------------------------------------------------
     4. INTERACTIVE HISTORY TIMELINE
     ------------------------------------------------------------------------ */
  const milestones = [
    {
      year: "1895",
      tag: "Origin • Holyoke, Massachusetts",
      title: "William G. Morgan Invents Mintonette",
      desc: "In February 1895, YMCA physical education director William G. Morgan created a new indoor game called 'Mintonette' in Holyoke, Massachusetts, blending elements of basketball, baseball, tennis, and handball for older members seeking a less physically jarring sport.",
      img: "assets/images/history-1920s.jpg",
      alt: "Archival 1920s indoor volleyball match in a wooden gymnasium"
    },
    {
      year: "1896",
      tag: "Adoption of the Name",
      title: "First Exhibition & Renamed 'Volleyball'",
      desc: "During a conference at the YMCA Training School in Springfield, Massachusetts, observer Alfred Halstead noticed the volleying nature of the ball over the net and suggested renaming Mintonette to 'Volley Ball'.",
      img: "assets/images/history-1920s.jpg",
      alt: "Early YMCA volleyball demonstration"
    },
    {
      year: "1947",
      tag: "Global Governance",
      title: "Formation of the FIVB in Paris",
      desc: "Fourteen national federations met in Paris, France, in April 1947 to establish the Fédération Internationale de Volleyball (FIVB), unifying international rules and organizing global championships.",
      img: "assets/images/hero-volleyball.jpg",
      alt: "Classic leather volleyball symbolizing FIVB's founding era"
    },
    {
      year: "1949",
      tag: "Global Competition",
      title: "First Men's World Championship",
      desc: "The inaugural FIVB Men's Volleyball World Championship was held in Prague, Czechoslovakia, in 1949, establishing the premier world title for men's national teams.",
      img: "assets/images/indoor-championship.jpg",
      alt: "Men's championship indoor volleyball action"
    },
    {
      year: "1952",
      tag: "Women's Milestone",
      title: "First Women's World Championship",
      desc: "Held in Moscow, Soviet Union, in 1952, the inaugural FIVB Women's Volleyball World Championship marked the global expansion of elite women's indoor volleyball.",
      img: "assets/images/indoor-championship.jpg",
      alt: "International indoor volleyball net battle"
    },
    {
      year: "1964",
      tag: "Olympic Debut",
      title: "Volleyball Enters the Tokyo Olympics",
      desc: "Both men's and women's indoor volleyball made their official Olympic Games debut at Tokyo 1964, where Japan's women's team famously captured the gold medal.",
      img: "assets/images/indoor-championship.jpg",
      alt: "Olympic-level indoor volleyball spike"
    },
    {
      year: "1996",
      tag: "Sand Meets the Olympics",
      title: "Beach Volleyball Olympic Debut in Atlanta",
      desc: "Two-on-two Beach Volleyball debuted as an official medal sport at the 1996 Summer Olympics in Atlanta, showcasing athletic endurance on sand.",
      img: "assets/images/beach-volleyball.jpg",
      alt: "Two-on-two beach volleyball dig on golden sand"
    },
    {
      year: "2025–28",
      tag: "Modern Era",
      title: "FIVB 2025–2028 Rules & Global Leagues",
      desc: "Today, volleyball features rally-point scoring, specialized Liberos, video challenge systems, and thriving professional leagues such as the Volleyball Nations League (VNL) and India's Prime Volleyball League (PVL).",
      img: "assets/images/hero-volleyball.jpg",
      alt: "Modern editorial volleyball"
    }
  ];

  let activeMilestone = 0;
  const yearsContainer = document.getElementById("timeline-years");
  const timelineImg = document.getElementById("timeline-img");
  const timelineYearBadge = document.getElementById("timeline-year-badge");
  const timelineTag = document.getElementById("timeline-tag");
  const timelineHeading = document.getElementById("timeline-heading");
  const timelineDesc = document.getElementById("timeline-desc");
  const timelinePrev = document.getElementById("timeline-prev");
  const timelineNext = document.getElementById("timeline-next");

  function renderTimeline(index) {
    activeMilestone = (index + milestones.length) % milestones.length;
    const item = milestones[activeMilestone];
    timelineImg.src = item.img;
    timelineImg.alt = item.alt;
    timelineYearBadge.textContent = item.year;
    timelineTag.textContent = item.tag;
    timelineHeading.textContent = item.title;
    timelineDesc.textContent = item.desc;

    document.querySelectorAll(".timeline-year-btn").forEach((btn, idx) => {
      btn.classList.toggle("active", idx === activeMilestone);
      btn.setAttribute("aria-selected", String(idx === activeMilestone));
    });
  }

  if (yearsContainer) {
    milestones.forEach((m, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "timeline-year-btn";
      btn.textContent = m.year;
      btn.setAttribute("role", "tab");
      btn.addEventListener("click", () => {
        playUiTick(480);
        renderTimeline(idx);
      });
      yearsContainer.appendChild(btn);
    });
    renderTimeline(0);
  }

  if (timelinePrev) timelinePrev.addEventListener("click", () => { playUiTick(460); renderTimeline(activeMilestone - 1); });
  if (timelineNext) timelineNext.addEventListener("click", () => { playUiTick(520); renderTimeline(activeMilestone + 1); });

  /* ------------------------------------------------------------------------
     5. INTERACTIVE VOLLEYBALL COURT POSITIONS (1–6)
     ------------------------------------------------------------------------ */
  const courtPositions = {
    1: {
      zone: "Back Row • Zone 1",
      title: "Position 1 — Right Back (Server)",
      role: "Server / Back-Right Defender",
      rule: "Must take off behind 3m attack line to hit above net",
      desc: "The starting server for each rotation. Responsible for deep-court serve reception, defending cross-court spikes down the right sideline, and transitioning into back-row attacks (D-ball) when played by an opposite hitter."
    },
    2: {
      zone: "Front Row • Zone 2",
      title: "Position 2 — Right Front (Opposite / Setter)",
      role: "Right-Side Attacker & Blocker",
      rule: "Can jump and attack or block freely inside the front zone",
      desc: "Positioned at the right side of the net. Often occupied by the Opposite Hitter (primary right-side scorer and blocker against the opponent's Outside Hitter) or the Setter in a 5-1 rotation."
    },
    3: {
      zone: "Front Row • Zone 3",
      title: "Position 3 — Middle Front (Middle Blocker)",
      role: "Quick Attacker & Central Blocker",
      rule: "Coordinates double blocks to both left and right pins",
      desc: "Anchored at the center of the net. Executes fast 'quick' attacks (1-tempo sets) to freeze opposing blockers and sprints laterally to form two-person blocks at either antenna."
    },
    4: {
      zone: "Front Row • Zone 4",
      title: "Position 4 — Left Front (Outside Hitter)",
      role: "Primary Pin Attacker & Pass-Hitter",
      rule: "Handles high out-of-system sets and blocks opponent's right side",
      desc: "The most versatile attacking slot on the court. Outside Hitters receive serves, attack high-arcing sets from the left pin, and block opposing right-side hitters."
    },
    5: {
      zone: "Back Row • Zone 5",
      title: "Position 5 — Left Back (Libero / Defender)",
      role: "Deep Cross-Court Defender & Passer",
      rule: "Cannot block or complete an attack above net height in front zone",
      desc: "Frequently occupied by the Libero or a defensive specialist. Guards the sharp cross-court angle from opposing right-side attackers and anchors serve reception."
    },
    6: {
      zone: "Back Row • Zone 6",
      title: "Position 6 — Middle Back",
      role: "Deep Center Defender & Pipe Attacker",
      rule: "Must take off behind 3m line for 'pipe' back-row attacks",
      desc: "Covers the deep center of the court, chases tipped balls behind the block, and launches high-flying 'pipe' attacks from behind the 3-meter attack line."
    }
  };

  function selectCourtPosition(posId) {
    const data = courtPositions[posId];
    if (!data) return;
    playUiTick(580);

    document.getElementById("pos-zone").textContent = data.zone;
    document.getElementById("pos-title").textContent = data.title;
    document.getElementById("pos-desc").textContent = data.desc;
    document.getElementById("pos-role").textContent = data.role;
    document.getElementById("pos-rule").textContent = data.rule;

    document.querySelectorAll(".court-pos, .pos-pill").forEach((el) => {
      el.classList.toggle("active", el.dataset.pos === String(posId));
    });
  }

  document.querySelectorAll(".court-pos, .pos-pill").forEach((el) => {
    el.addEventListener("click", () => selectCourtPosition(el.dataset.pos));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectCourtPosition(el.dataset.pos);
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. PLAYER PROFILES CAROUSEL (With Real Photographs + Monogram Fallback)
     ------------------------------------------------------------------------ */
  const players = [
    {
      name: "Karch Kiraly",
      initials: "KK",
      photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Karch_Kiraly_2014.jpg?width=400",
      region: "international",
      country: "United States",
      position: "Outside Hitter / Beach",
      bio: "The only player in history to win Olympic gold medals in both indoor volleyball (1984, 1988) and beach volleyball (1996).",
      achievements: ["3x Olympic Gold Medalist (1984, 1988, 1996)", "FIVB Greatest Player of the 20th Century", "USA Women's Head Coach (Tokyo 2020 Gold)"],
      highlights: ["Led USA Men to 1986 World Championship Gold", "148 career pro beach titles"]
    },
    {
      name: "Giba (Gilberto Godoy Filho)",
      initials: "GB",
      photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Giba.JPG?width=400",
      region: "international",
      country: "Brazil",
      position: "Outside Hitter",
      bio: "Iconic Brazilian captain whose explosive vertical jump and emotional leadership defined Brazil's golden generation of the 2000s.",
      achievements: ["Olympic Gold (2004 Athens) & 2x Silver (2008, 2012)", "3x FIVB World Champion (2002, 2006, 2010)", "2004 Olympic MVP"],
      highlights: ["8x FIVB World League Champion", "Inducted into International Volleyball Hall of Fame"]
    },
    {
      name: "Wilfredo León",
      initials: "WL",
      photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Wilfredo_Leon_Venero_(Legavolley_2019).jpg?width=400",
      region: "international",
      country: "Cuba / Poland",
      position: "Outside Hitter",
      bio: "Renowned for one of the fastest jump serves and highest spike reaches in modern men's volleyball.",
      achievements: ["Olympic Silver Medalist (Paris 2024 with Poland)", "2023 European Championship MVP", "Multiple CEV Champions League titles"],
      highlights: ["Debuted for Cuba's senior national team at age 14", "Serve speeds exceeding 135 km/h"]
    },
    {
      name: "Earvin N'Gapeth",
      initials: "EN",
      photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Earvin_N%27Gapeth.JPG?width=400",
      region: "international",
      country: "France",
      position: "Outside Hitter",
      bio: "Creative French superstar celebrated for improvisational back-to-the-net shots and clutch Olympic performances.",
      achievements: ["2x Olympic Gold Medalist (Tokyo 2020, Paris 2024)", "2x Olympic MVP (2020, 2024)", "2x VNL Champion (2022, 2024)"],
      highlights: ["2015 European Champion", "Master of deceptive roll shots and pipe attacks"]
    },
    {
      name: "Yuji Nishida",
      initials: "YN",
      photo: "",
      region: "international",
      country: "Japan",
      position: "Opposite Hitter",
      bio: "Left-handed Japanese powerhouse famous for his extraordinary 3.50m spike reach and fearless top-spin jump serves.",
      achievements: ["2024 VNL Silver Medalist", "2023 Asian Men's Championship Gold", "Multiple V.League Best Scorer awards"],
      highlights: ["Became Japan's youngest national starter at age 18", "Scored 6 consecutive service aces vs. Canada in 2019 World Cup"]
    },
    {
      name: "Zhu Ting",
      initials: "ZT",
      photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Zhu_Ting_2018_03.jpg?width=400",
      region: "international",
      country: "China",
      position: "Outside Hitter",
      bio: "Dominant Chinese captain and one of the most decorated attackers in women's volleyball history.",
      achievements: ["Olympic Gold Medalist & MVP (Rio 2016)", "2x FIVB World Cup Winner & MVP (2015, 2019)", "CEV Champions League MVP"],
      highlights: ["Led China to 2016 Olympic triumph", "Renowned for high-point blocking and back-row power"]
    },
    {
      name: "Paola Egonu",
      initials: "PE",
      photo: "",
      region: "international",
      country: "Italy",
      position: "Opposite Hitter",
      bio: "Italian scoring phenomenon who powered Italy to its historic first Olympic volleyball gold medal at Paris 2024.",
      achievements: ["Olympic Gold Medalist & MVP (Paris 2024)", "2x VNL Champion (2022, 2024)", "3x CEV Champions League Winner"],
      highlights: ["Scored 45 points in a single 2018 World Championship semifinal", "Flagbearer at Tokyo 2020 Opening Ceremony"]
    },
    {
      name: "Gabriela Guimarães (Gabi)",
      initials: "GG",
      photo: "",
      region: "international",
      country: "Brazil",
      position: "Outside Hitter",
      bio: "Captain of Brazil's women's national team, admired worldwide for elite all-around passing, defense, and leadership.",
      achievements: ["Olympic Silver (Tokyo 2020) & Bronze (Paris 2024)", "Multiple VNL Silver Medals", "CEV Champions League MVP"],
      highlights: ["Named Best Outside Hitter at Paris 2024", "Key leader for VakıfBank and Imoco Volley"]
    },
    {
      name: "Jimmy George",
      initials: "JG",
      photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Jimmy_george.jpg?width=400",
      region: "indian",
      country: "India (Kerala)",
      position: "Attacker / Spiker",
      bio: "Widely revered as India's greatest volleyball player, Jimmy George was the first Indian to play professional volleyball in Europe (Italy).",
      achievements: ["Arjuna Award (1976) — youngest volleyball recipient at age 21", "1986 Seoul Asian Games Bronze Medalist", "Ranked among world's top 10 attackers in mid-1980s"],
      highlights: ["Played professionally for Pallavolo Treviso & Gabeca in Italy", "PalaGeorge indoor arena in Montichiari, Italy is named in his honour"]
    },
    {
      name: "A. Palanisamy",
      initials: "AP",
      photo: "",
      region: "indian",
      country: "India (Tamil Nadu)",
      position: "Attacker / All-Rounder",
      bio: "Nicknamed the 'Black Panther of India' for his ferocious spikes, Palanisamy was the first volleyball player to receive the Arjuna Award in 1961.",
      achievements: ["First Volleyball Arjuna Awardee (1961)", "Named Asia's No. 1 Player at 1962 Jakarta Asian Games", "1962 Asian Games Silver Medalist"],
      highlights: ["Ranked India's No. 1 player in 1959", "Dedicated post-retirement coach in Tamil Nadu"]
    },
    {
      name: "Tom Joseph",
      initials: "TJ",
      photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Volleyball_player_Tom_Joseph.jpg?width=400",
      region: "indian",
      country: "India (Kerala)",
      position: "Attacker / Captain",
      bio: "Long-serving Indian national captain for over two decades and a key architect of modern Indian volleyball both as player and coach.",
      achievements: ["Arjuna Award (2014)", "Captained India to Gold at 2000 Rashid Memorial International", "Represented India in 2 Asian Games & 4 Asian Championships"],
      highlights: ["Jimmy George Award (2009) & G.V. Raja Award (2013)", "Head Coach in India's Prime Volleyball League"]
    },
    {
      name: "Ramavtar Singh Jakhar",
      initials: "RJ",
      photo: "",
      region: "indian",
      country: "India (Rajasthan)",
      position: "National Player & Administrator",
      bio: "Former Indian international volleyball player who later served as Secretary General of the Volleyball Federation of India and AVC Executive Vice-President.",
      achievements: ["Represented India in international competitions", "Secretary General, Volleyball Federation of India", "Executive Vice-President, Asian Volleyball Confederation"],
      highlights: ["Helped spearhead national championships and professional league growth in India"]
    },
    {
      name: "G. E. Sridharan",
      initials: "GS",
      photo: "",
      region: "indian",
      country: "India (Tamil Nadu)",
      position: "Attacker & National Coach",
      bio: "One of India's rare dual national honorees—winning the Arjuna Award as a player and the Dronacharya Award as a coach.",
      achievements: ["Arjuna Award (1982)", "Dronacharya Award (2009)", "1986 Asian Games Bronze Medalist"],
      highlights: ["Inducted into the Prime Volleyball League Hall of Fame", "Coached Indian national and club teams for decades"]
    }
  ];

  let filteredPlayers = [...players];
  let playerIndex = 0;

  const playerTrack = document.getElementById("player-track");
  const playerDots = document.getElementById("player-dots");
  const playerViewport = document.getElementById("player-viewport");
  const playerModal = document.getElementById("player-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  function renderAvatarContent(container, player) {
    container.innerHTML = "";
    if (player.photo) {
      const img = document.createElement("img");
      img.src = player.photo;
      img.alt = `${player.name} portrait`;
      img.loading = "lazy";
      img.onerror = () => {
        container.textContent = player.initials;
      };
      container.appendChild(img);
    } else {
      container.textContent = player.initials;
    }
  }

  function getVisibleCardsCount() {
    if (window.innerWidth <= 600) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function openPlayerModal(player) {
    playUiTick(600);
    renderAvatarContent(document.getElementById("modal-avatar"), player);
    document.getElementById("modal-country").textContent = player.country;
    document.getElementById("modal-player-name").textContent = player.name;
    document.getElementById("modal-position").textContent = player.position;
    document.getElementById("modal-bio").textContent = player.bio;

    document.getElementById("modal-achievements").innerHTML = player.achievements.map((a) => `<li>${a}</li>`).join("");
    document.getElementById("modal-highlights").innerHTML = player.highlights.map((h) => `<li>${h}</li>`).join("");

    playerModal.hidden = false;
    modalCloseBtn.focus();
  }

  function closePlayerModal() {
    playerModal.hidden = true;
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closePlayerModal);
  if (playerModal) {
    playerModal.addEventListener("click", (e) => {
      if (e.target === playerModal) closePlayerModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !playerModal.hidden) closePlayerModal();
  });

  function updatePlayerCarousel() {
    const visible = getVisibleCardsCount();
    const maxIdx = Math.max(0, filteredPlayers.length - visible);
    playerIndex = Math.min(Math.max(playerIndex, 0), maxIdx);

    const cardWidth = playerTrack.children[0]?.getBoundingClientRect().width || 0;
    if (cardWidth > 0) {
      playerTrack.style.transform = `translateX(-${playerIndex * (cardWidth + 19.2)}px)`;
    }

    document.querySelectorAll("#player-dots .carousel-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === playerIndex);
    });
  }

  function renderPlayers() {
    playerTrack.innerHTML = "";
    filteredPlayers.forEach((p) => {
      const card = document.createElement("article");
      card.className = "player-card";
      card.tabIndex = 0;

      const head = document.createElement("div");
      head.className = "player-card-head";
      const avatar = document.createElement("div");
      avatar.className = "player-avatar";
      renderAvatarContent(avatar, p);

      const meta = document.createElement("div");
      meta.innerHTML = `
        <span class="player-country">${p.country}</span>
        <h3>${p.name}</h3>
        <span class="player-pos">${p.position}</span>
      `;
      head.appendChild(avatar);
      head.appendChild(meta);

      const bio = document.createElement("p");
      bio.className = "player-bio-short";
      bio.textContent = p.bio;

      const cta = document.createElement("span");
      cta.className = "player-cta";
      cta.innerHTML = "View Full Profile &rarr;";

      card.appendChild(head);
      card.appendChild(bio);
      card.appendChild(cta);

      card.addEventListener("click", () => openPlayerModal(p));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openPlayerModal(p);
        }
      });
      playerTrack.appendChild(card);
    });

    const visible = getVisibleCardsCount();
    const dotCount = Math.max(1, filteredPlayers.length - visible + 1);
    playerDots.innerHTML = "";
    for (let i = 0; i < dotCount; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.ariaLabel = `Go to player slide ${i + 1}`;
      dot.addEventListener("click", () => {
        playerIndex = i;
        updatePlayerCarousel();
      });
      playerDots.appendChild(dot);
    }
    playerIndex = 0;
    updatePlayerCarousel();
  }

  document.querySelectorAll("[data-player-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      playUiTick(500);
      document.querySelectorAll("[data-player-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.playerFilter;
      filteredPlayers = filter === "all" ? [...players] : players.filter((p) => p.region === filter);
      renderPlayers();
    });
  });

  document.getElementById("player-prev").addEventListener("click", () => { playerIndex -= 1; updatePlayerCarousel(); });
  document.getElementById("player-next").addEventListener("click", () => { playerIndex += 1; updatePlayerCarousel(); });

  function attachSwipe(viewport, onPrev, onNext) {
    let startX = 0;
    viewport.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    viewport.addEventListener("touchend", (e) => {
      const diff = e.changedTouches[0].clientX - startX;
      if (diff > 45) onPrev();
      if (diff < -45) onNext();
    }, { passive: true });
  }
  attachSwipe(playerViewport, () => { playerIndex -= 1; updatePlayerCarousel(); }, () => { playerIndex += 1; updatePlayerCarousel(); });
  renderPlayers();

  /* ------------------------------------------------------------------------
     7. VOLLEYBALL SKILLS & TECHNIQUES CAROUSEL (8 Skills)
     ------------------------------------------------------------------------ */
  const skills = [
    {
      num: "01",
      name: "Serving",
      meaning: "The opening stroke that puts the ball into play from behind the end line.",
      how: "Toss the ball smoothly, step forward into balance, and strike with an open heel of the hand (underhand, float, or top-spin jump serve).",
      when: "At the start of every rally by the player in Position 1.",
      mistake: "Stepping on or over the end line before contact (foot fault), or inconsistent ball toss."
    },
    {
      num: "02",
      name: "Underhand Passing (Bump)",
      meaning: "Using a flat, joined forearm platform to absorb and direct fast serves or spikes.",
      how: "Lock elbows, press thumbs parallel, bend knees low, and angle the forearm platform toward the setter without swinging the arms wildly.",
      when: "Primary method for serve reception and defending hard-driven attacks.",
      mistake: "Swinging arms above shoulder height or bending elbows on contact."
    },
    {
      num: "03",
      name: "Overhand Passing",
      meaning: "Receiving or redirecting a high, slower ball above the forehead using finger pads.",
      how: "Form a triangle window with thumbs and index fingers above the forehead and cushion-push the ball cleanly.",
      when: "Handling high free balls or controlled serves without double contact.",
      mistake: "Allowing the ball to rest in the palms (catch/lift) or uneven finger contact."
    },
    {
      num: "04",
      name: "Setting",
      meaning: "The precision second contact that places the ball in an ideal arc for a spiker.",
      how: "Sprint under the ball, square shoulders to the target, and extend wrists and fingers symmetrically in one fluid motion.",
      when: "Almost always the second team contact to orchestrate the offense.",
      mistake: "Setting while drifting sideways or inconsistent tempo/height."
    },
    {
      num: "05",
      name: "Spiking (Attacking)",
      meaning: "An explosive aerial strike sending the ball sharply downward into the opponent's court.",
      how: "Use a 3- or 4-step approach, swing arms back, jump vertically, and snap the wrist over the top of the ball at peak reach.",
      when: "Typically the third team contact to score a point.",
      mistake: "Broad-jumping into the net or contacting the ball behind the hitting shoulder."
    },
    {
      num: "06",
      name: "Blocking",
      meaning: "Intercepting an opponent's attack right at or above the plane of the net.",
      how: "Track the setter, shuffle or cross-step along the net, jump vertically, and press firm hands over the net into the opponent's space.",
      when: "Front-row players defend against opposing spikers.",
      mistake: "Touching the top tape of the net or leaving gaps between double-blockers' hands."
    },
    {
      num: "07",
      name: "Digging",
      meaning: "An emergency defensive save preventing a spiked ball from hitting the floor.",
      how: "Stay low on the balls of the feet, read the hitter's shoulder angle, and absorb power with a compact forearm platform or controlled dive.",
      when: "Back-row defense against sharp spikes or tips.",
      mistake: "Standing upright on heels or stabbing at the ball instead of cushioning it."
    },
    {
      num: "08",
      name: "Defensive Positioning",
      meaning: "Tactical team alignment on the court before and during an opponent's attack.",
      how: "Read the opponent's pass quality, align behind the block (perimeter or rotational defense), and keep eyes locked on the hitter.",
      when: "Every time the ball crosses to the opponent's side of the net.",
      mistake: "Ball-watching instead of shifting early into assigned defensive lanes."
    }
  ];

  let skillIndex = 0;
  const skillTrack = document.getElementById("skill-track");
  const skillDots = document.getElementById("skill-dots");
  const skillViewport = document.getElementById("skill-viewport");

  function updateSkillCarousel() {
    const visible = getVisibleCardsCount();
    const maxIdx = Math.max(0, skills.length - visible);
    skillIndex = Math.min(Math.max(skillIndex, 0), maxIdx);
    const cardWidth = skillTrack.children[0]?.getBoundingClientRect().width || 0;
    if (cardWidth > 0) {
      skillTrack.style.transform = `translateX(-${skillIndex * (cardWidth + 19.2)}px)`;
    }

    document.querySelectorAll("#skill-dots .carousel-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === skillIndex);
    });
  }

  function renderSkills() {
    skillTrack.innerHTML = skills
      .map(
        (s) => `
      <article class="skill-card">
        <span class="skill-num">${s.num}</span>
        <h3>${s.name}</h3>
        <p class="skill-detail"><strong>Meaning:</strong> ${s.meaning}</p>
        <p class="skill-detail"><strong>How to Perform:</strong> ${s.how}</p>
        <p class="skill-detail"><strong>When Used:</strong> ${s.when}</p>
        <p class="skill-detail"><strong>Common Mistake:</strong> ${s.mistake}</p>
      </article>`
      )
      .join("");

    const visible = getVisibleCardsCount();
    const dotCount = Math.max(1, skills.length - visible + 1);
    skillDots.innerHTML = "";
    for (let i = 0; i < dotCount; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.ariaLabel = `Go to skill slide ${i + 1}`;
      dot.addEventListener("click", () => { skillIndex = i; updateSkillCarousel(); });
      skillDots.appendChild(dot);
    }
    updateSkillCarousel();
  }

  document.getElementById("skill-prev").addEventListener("click", () => { skillIndex -= 1; updateSkillCarousel(); });
  document.getElementById("skill-next").addEventListener("click", () => { skillIndex += 1; updateSkillCarousel(); });
  attachSwipe(skillViewport, () => { skillIndex -= 1; updateSkillCarousel(); }, () => { skillIndex += 1; updateSkillCarousel(); });
  renderSkills();

  /* ------------------------------------------------------------------------
     8. RULES AND REGULATIONS ACCORDION (FIVB 2025–2028)
     ------------------------------------------------------------------------ */
  const rules = [
    { title: "1. How a Match Starts", text: "Before the match, the 1st Referee conducts a coin toss with both team captains. The winner chooses either to serve/receive first or which side of the court to occupy." },
    { title: "2. Rally Scoring System", text: "Every rally awards 1 point regardless of which team served. Winning a rally on the opponent's serve also earns the right to serve and triggers a clockwise rotation." },
    { title: "3. Set & Match Winning Conditions", text: "Standard indoor matches are best-of-five sets. Sets 1–4 are played to 25 points (win by at least 2). If tied 2–2, the deciding 5th set is played to 15 points (win by 2)." },
    { title: "4. Serving Rules", text: "The server must strike the ball within 8 seconds of the referee's whistle from inside the 9m service zone without touching the end line at contact (or takeoff on a jump serve). The ball may touch the net on a serve and still be good." },
    { title: "5. Three-Contact Rule", text: "A team is entitled to a maximum of 3 hits to return the ball over the net. A block contact does NOT count as one of the team's 3 hits." },
    { title: "6. Rotation & Positional Faults", text: "At the moment the server hits the ball, all players (except the server) must be in their correct rotational order (front-row ahead of corresponding back-row, and left/middle/right aligned). After the serve, players may switch freely." },
    { title: "7. Net Violations", text: "Touching the net between the antennae during an action of playing the ball is a fault. Incidental contact away from the play or hair brushing the net is permitted under FIVB rules." },
    { title: "8. Ball In & Ball Out", text: "The ball is 'IN' if any part of it touches the floor within the court, including the 5 cm boundary lines. It is 'OUT' if it lands completely outside the lines, touches the antennae, or hits an overhead obstruction." },
    { title: "9. Double Contact & Four Hits", text: "A player may not hit the ball twice consecutively (Double Contact), except on a team's first contact (e.g., serve receive or dig) if executed in a single attempt. Exceeding 3 team hits is a 'Four Hits' fault." },
    { title: "10. Attack & Block Restrictions", text: "Front-row players may attack at any height from anywhere. Back-row players may only complete an attack hit from behind the 3m attack line if the ball is completely above the top of the net. Blocking a serve is strictly forbidden." },
    { title: "11. Libero Restrictions", text: "The Libero wears a contrasting jersey and is restricted to the back row. They may never complete an attack hit from anywhere if the ball is entirely above the top of the net, nor may they set overhand from inside the front zone for a teammate to attack above net height." }
  ];

  const rulesAccordion = document.getElementById("rules-accordion");
  if (rulesAccordion) {
    rules.forEach((r, idx) => {
      const item = document.createElement("div");
      item.className = idx === 0 ? "rule-item open" : "rule-item";
      item.innerHTML = `
        <button type="button" class="rule-trigger" aria-expanded="${idx === 0}">
          <span>${r.title}</span>
          <span class="rule-icon" aria-hidden="true">+</span>
        </button>
        <div class="rule-panel"><p>${r.text}</p></div>
      `;
      const trigger = item.querySelector(".rule-trigger");
      trigger.addEventListener("click", () => {
        playUiTick(510);
        const isOpen = item.classList.toggle("open");
        trigger.setAttribute("aria-expanded", String(isOpen));
      });
      rulesAccordion.appendChild(item);
    });
  }

  /* ------------------------------------------------------------------------
     9. CHAMPIONSHIPS & TOURNAMENTS
     ------------------------------------------------------------------------ */
  const tournaments = [
    {
      name: "Prime Volleyball League (PVL) – Season 5",
      status: "Live",
      country: "India (Ahmedabad)",
      dates: "30 Nov – 23 Dec 2026",
      category: "Men's Pro League",
      teams: "10 Franchises (FIVB-recognised)",
      result: "In Progress at Veer Savarkar Sports Complex • Defending Champs: Bengaluru Torpedoes"
    },
    {
      name: "2027 FIVB Women's Volleyball World Cup",
      status: "Upcoming",
      country: "USA & Canada",
      dates: "20 Aug – 5 Sep 2027",
      category: "Women's",
      teams: "32 National Teams",
      result: "Finals in Anaheim; pools in Omaha, Orlando, Montreal & Québec City"
    },
    {
      name: "2027 FIVB Men's Volleyball World Cup",
      status: "Upcoming",
      country: "Poland",
      dates: "9 – 26 Sep 2027",
      category: "Men's",
      teams: "32 National Teams",
      result: "Hosted across Gdańsk/Sopot, Łódź, Olsztyn, Katowice & Kraków"
    },
    {
      name: "2027 Volleyball Nations League (VNL)",
      status: "Upcoming",
      country: "Multi-Host Global",
      dates: "2 Jun – Jul 2027",
      category: "Men's & Women's",
      teams: "18 Men's & 18 Women's Teams",
      result: "Women serve off 2 June 2027; Men begin 9 June 2027"
    },
    {
      name: "Los Angeles 2028 Olympic Games",
      status: "Upcoming",
      country: "United States (Los Angeles)",
      dates: "Summer 2028",
      category: "Men's & Women's (Indoor & Beach)",
      teams: "12 Indoor Teams per gender",
      result: "Olympic Qualification pathway underway via 2026–2027 championships"
    },
    {
      name: "2026 Asian Games – Volleyball",
      status: "Completed",
      country: "Japan (Okazaki & Komaki, Aichi)",
      dates: "16 Sep – 3 Oct 2026",
      category: "Men's & Women's",
      teams: "16 Men's / 14 Women's",
      result: "Men's Gold: Iran (Silver: Japan, Bronze: Pakistan) • Women's Gold: China"
    },
    {
      name: "2026 FIVB Men's Volleyball Nations League",
      status: "Completed",
      country: "China (Ningbo Finals)",
      dates: "10 Jun – 2 Aug 2026",
      category: "Men's",
      teams: "18 National Teams",
      result: "Champions: Poland (3rd title, 3–2 vs USA) • 3rd: Slovenia • MVP: Tomasz Fornal"
    },
    {
      name: "2026 FIVB Women's Volleyball Nations League",
      status: "Completed",
      country: "China (Macau Finals)",
      dates: "3 Jun – 26 Jul 2026",
      category: "Women's",
      teams: "18 National Teams",
      result: "Champions: Türkiye (2nd title, 3–1 vs Brazil) • 3rd: Italy • MVP: Melissa Vargas"
    },
    {
      name: "2026 Asian Women's Volleyball Championship",
      status: "Completed",
      country: "China (Tianjin)",
      dates: "21 – 30 Aug 2026",
      category: "Women's",
      teams: "12 AVC Teams",
      result: "Champions: Thailand (4th title) • Runners-up: China • 3rd: Japan"
    },
    {
      name: "2026 Asian Men's Volleyball Championship",
      status: "Completed",
      country: "Japan (Fukuoka)",
      dates: "Sep 2026",
      category: "Men's",
      teams: "AVC National Teams (incl. India)",
      result: "Champions: Japan • Runners-up: Iran • 3rd: South Korea"
    }
  ];

  let filteredTourneys = [...tournaments];
  let tourneyIndex = 0;
  const tourneyTrack = document.getElementById("tourney-track");
  const tourneyViewport = document.getElementById("tourney-viewport");

  function updateTourneyCarousel() {
    const visible = getVisibleCardsCount();
    const maxIdx = Math.max(0, filteredTourneys.length - visible);
    tourneyIndex = Math.min(Math.max(tourneyIndex, 0), maxIdx);
    const cardWidth = tourneyTrack.children[0]?.getBoundingClientRect().width || 0;
    if (cardWidth > 0) {
      tourneyTrack.style.transform = `translateX(-${tourneyIndex * (cardWidth + 19.2)}px)`;
    }
  }

  function renderTourneys() {
    tourneyTrack.innerHTML = filteredTourneys
      .map(
        (t) => `
      <article class="tourney-card">
        <div>
          <span class="status-badge status-${t.status.toLowerCase()}">${t.status}</span>
          <h3>${t.name}</h3>
          <ul class="tourney-meta">
            <li><strong>Venue:</strong> ${t.country}</li>
            <li><strong>Dates:</strong> ${t.dates}</li>
            <li><strong>Category:</strong> ${t.category}</li>
            <li><strong>Teams:</strong> ${t.teams}</li>
          </ul>
        </div>
        <div class="tourney-result">${t.result}</div>
      </article>`
      )
      .join("");
    tourneyIndex = 0;
    updateTourneyCarousel();
  }

  document.querySelectorAll("[data-tourney-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      playUiTick(500);
      document.querySelectorAll("[data-tourney-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const status = btn.dataset.tourneyFilter;
      filteredTourneys = status === "all" ? [...tournaments] : tournaments.filter((t) => t.status === status);
      renderTourneys();
    });
  });

  document.getElementById("tourney-prev").addEventListener("click", () => { tourneyIndex -= 1; updateTourneyCarousel(); });
  document.getElementById("tourney-next").addEventListener("click", () => { tourneyIndex += 1; updateTourneyCarousel(); });
  attachSwipe(tourneyViewport, () => { tourneyIndex -= 1; updateTourneyCarousel(); }, () => { tourneyIndex += 1; updateTourneyCarousel(); });
  renderTourneys();

  window.addEventListener("resize", () => {
    updatePlayerCarousel();
    updateSkillCarousel();
    updateTourneyCarousel();
  });

  /* ------------------------------------------------------------------------
     10. INTERACTIVE VOLLEYBALL QUIZ (12 Questions)
     ------------------------------------------------------------------------ */
  const quizQuestions = [
    {
      category: "History",
      question: "Who invented volleyball in 1895 under the original name 'Mintonette'?",
      options: ["James Naismith", "William G. Morgan", "Alfred Halstead", "Pierre de Coubertin"],
      answer: 1,
      explanation: "William G. Morgan invented Mintonette in February 1895 in Holyoke, Massachusetts."
    },
    {
      category: "Court Dimensions",
      question: "What are the official FIVB dimensions of a standard indoor volleyball court?",
      options: ["16 m × 8 m", "20 m × 10 m", "18 m × 9 m", "24 m × 15 m"],
      answer: 2,
      explanation: "An official indoor playing court is 18 meters long by 9 meters wide (two 9m × 9m halves)."
    },
    {
      category: "Equipment",
      question: "What is the official height of the net for Men's indoor volleyball?",
      options: ["2.24 meters", "2.35 meters", "2.43 meters", "2.50 meters"],
      answer: 2,
      explanation: "Under FIVB rules, the net height is 2.43 m for men and 2.24 m for women."
    },
    {
      category: "Rules",
      question: "How many contacts is a team allowed before returning the ball (excluding a block)?",
      options: ["2 contacts", "3 contacts", "4 contacts", "Unlimited"],
      answer: 1,
      explanation: "A team is permitted a maximum of 3 hits; a block touch does not count as one of the three."
    },
    {
      category: "Positions",
      question: "In which direction do players rotate when their team wins the right to serve?",
      options: ["Counter-clockwise", "Clockwise", "Only front row rotates", "Randomly"],
      answer: 1,
      explanation: "Players always rotate one position clockwise (e.g., Zone 2 moves to Zone 1 to serve)."
    },
    {
      category: "Indian Volleyball",
      question: "Which legendary Indian player became the first to play professional volleyball in Italy and won the Arjuna Award at age 21?",
      options: ["Tom Joseph", "Jimmy George", "A. Palanisamy", "G. E. Sridharan"],
      answer: 1,
      explanation: "Jimmy George (1955–1987) won the Arjuna Award in 1976 and starred professionally in Italy."
    },
    {
      category: "Indian Volleyball",
      question: "In which year was the Volleyball Federation of India (VFI) founded?",
      options: ["1947", "1951", "1958", "1964"],
      answer: 1,
      explanation: "The VFI was established in 1951 and is headquartered in Chennai, Tamil Nadu."
    },
    {
      category: "Famous Players",
      question: "Who is the only athlete to win Olympic gold medals in BOTH indoor and beach volleyball?",
      options: ["Giba", "Karch Kiraly", "Earvin N'Gapeth", "Wilfredo León"],
      answer: 1,
      explanation: "Karch Kiraly won indoor gold in 1984 & 1988, and beach volleyball gold in 1996."
    },
    {
      category: "Championships",
      question: "Which team won the 2026 FIVB Men's Volleyball Nations League (VNL) in Ningbo, China?",
      options: ["United States", "France", "Poland", "Japan"],
      answer: 2,
      explanation: "Poland defeated the United States 3–2 in August 2026 to claim their third VNL title."
    },
    {
      category: "Rules",
      question: "How many points are required to win the deciding 5th set of an indoor match?",
      options: ["15 points (win by 2)", "21 points (win by 2)", "25 points (win by 2)", "11 points (win by 2)"],
      answer: 0,
      explanation: "The fifth deciding set is played to 15 points with a minimum 2-point advantage."
    },
    {
      category: "IKS Connection",
      question: "Which traditional Indian sport from Maharashtra builds core balance and grip control comparable to mid-air volleyball spiking?",
      options: ["Mallakhamb", "Chess", "Archery", "Polo"],
      answer: 0,
      explanation: "Mallakhamb develops extraordinary core stability, balance, and spatial body control."
    },
    {
      category: "IKS Connection",
      question: "Where did modern volleyball originate, as accurately framed in our IKS study?",
      options: ["Ancient India", "United States (1895)", "Greece (1900)", "Japan (1964)"],
      answer: 1,
      explanation: "Modern volleyball originated in the USA in 1895; our IKS study explores shared values like discipline and teamwork with Indian traditions."
    }
  ];

  let currentQ = 0;
  let score = 0;
  const playArea = document.getElementById("quiz-play-area");
  const resultArea = document.getElementById("quiz-result-area");
  const qProgressText = document.getElementById("quiz-progress-text");
  const qScoreEl = document.getElementById("quiz-score");
  const qProgressFill = document.getElementById("quiz-progress-fill");
  const qCategoryEl = document.getElementById("quiz-category");
  const qQuestionEl = document.getElementById("quiz-question");
  const qOptionsEl = document.getElementById("quiz-options");
  const qFeedbackEl = document.getElementById("quiz-feedback");
  const qFeedbackText = document.getElementById("quiz-feedback-text");
  const qNextBtn = document.getElementById("quiz-next-btn");
  const qRestartBtn = document.getElementById("quiz-restart-btn");

  function renderQuizQuestion() {
    const q = quizQuestions[currentQ];
    qProgressText.textContent = `Question ${currentQ + 1} of ${quizQuestions.length}`;
    qScoreEl.textContent = String(score);
    qProgressFill.style.width = `${((currentQ + 1) / quizQuestions.length) * 100}%`;
    qCategoryEl.textContent = q.category;
    qQuestionEl.textContent = q.question;
    qFeedbackEl.hidden = true;
    qOptionsEl.innerHTML = "";

    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option-btn";
      btn.textContent = opt;
      btn.addEventListener("click", () => handleQuizAnswer(idx, btn));
      qOptionsEl.appendChild(btn);
    });
  }

  function handleQuizAnswer(selectedIdx, selectedBtn) {
    const q = quizQuestions[currentQ];
    const buttons = qOptionsEl.querySelectorAll(".quiz-option-btn");
    buttons.forEach((b, idx) => {
      b.disabled = true;
      if (idx === q.answer) b.classList.add("correct");
    });

    if (selectedIdx === q.answer) {
      score += 1;
      playUiTick(760);
      qScoreEl.textContent = String(score);
      qFeedbackText.textContent = `Correct! ${q.explanation}`;
    } else {
      playUiTick(240);
      selectedBtn.classList.add("wrong");
      qFeedbackText.textContent = `Not quite. ${q.explanation}`;
    }

    qNextBtn.textContent = currentQ === quizQuestions.length - 1 ? "See Final Results →" : "Next Question →";
    qFeedbackEl.hidden = false;
  }

  qNextBtn.addEventListener("click", () => {
    currentQ += 1;
    if (currentQ < quizQuestions.length) {
      renderQuizQuestion();
    } else {
      playArea.hidden = true;
      resultArea.hidden = false;
      document.getElementById("quiz-final-score").textContent = `${score} / ${quizQuestions.length}`;
      const msg =
        score >= 10
          ? "Outstanding mastery! You're ready to present this project with confidence."
          : score >= 7
          ? "Solid knowledge of volleyball history, rules, and Indian traditions!"
          : "Great start! Explore the Court, Rules, and IKS sections and try again.";
      document.getElementById("quiz-result-message").textContent = msg;
    }
  });

  qRestartBtn.addEventListener("click", () => {
    currentQ = 0;
    score = 0;
    resultArea.hidden = true;
    playArea.hidden = false;
    renderQuizQuestion();
  });

  renderQuizQuestion();
});
