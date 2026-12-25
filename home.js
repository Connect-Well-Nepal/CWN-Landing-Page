(() => {
  'use strict';

  const STORAGE = {
    theme: 'cwn-theme.v1',
    lang: 'cwn-lang.v1',
    bookmarks: 'cwn-guide-bookmarks.v1',
  };

  const readStorage = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  };

  const writeStorage = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage unavailable (private browsing); keep working in memory.
    }
  };

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================
  // 1. THEME TOGGLE (Light / Dark)
  // =========================================================
  const themeBtn = document.getElementById('theme-toggle');
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (!themeBtn) return;
    const isDark = theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    themeBtn.title = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    const sun = themeBtn.querySelector('.icon-sun');
    const moon = themeBtn.querySelector('.icon-moon');
    if (sun) sun.style.display = isDark ? 'block' : 'none';
    if (moon) moon.style.display = isDark ? 'none' : 'block';
  };

  const savedTheme = readStorage(STORAGE.theme, '');
  const initialTheme =
    savedTheme === 'dark' || savedTheme === 'light'
      ? savedTheme
      : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
  applyTheme(initialTheme);

  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    writeStorage(STORAGE.theme, next);
  });

  // =========================================================
  // 2. LANGUAGE SWITCH (EN / नेपाली)
  // =========================================================
  const TRANSLATIONS = {
    en: {
      'nav.how': 'How care works',
      'nav.who': 'Who it’s for',
      'nav.resources': 'Resources',
      'nav.partners': 'Partnerships',
      'nav.account': 'Account access',
      'nav.connect': 'Connect with us',
      'urgent.label': 'Urgent help in Nepal?',
      'urgent.ambulance': 'Ambulance: 102',
      'urgent.helpline': 'Mental health helpline: 1166',
      'urgent.all': 'All emergency numbers',
      'hero.eyebrow': 'Mental health and everyday care in Nepal',
      'hero.title': 'A simpler way to start getting care',
      'hero.lede':
        'Connect Well Nepal is building a way for students and families to get mental-health support and everyday care. Choose an online chat with a clinician or request an in-person visit at a participating clinic. No online visit is required first.',
      'hero.cta1': 'Explore health resources',
      'hero.cta2': 'Partner with us',
      'hero.open': 'Open now:',
      'hero.openText':
        'Free guides, breathing & grounding tools, Sathi navigation preview, and partnership inquiries. Public accounts and appointments aren’t open yet.',
      'aud.title': 'Find your starting point',
      'aud.s1.t': 'Students and families',
      'aud.s1.d': 'Use free self-care tools, read guides, and see what’s planned.',
      'aud.s2.t': 'Schools and colleges',
      'aud.s2.d': 'Plan a student support partnership with a local care team.',
      'aud.s3.t': 'Clinicians and hospitals',
      'aud.s3.d': 'Get in touch about offering online and in-person care.',
      'num.eyebrow': 'Why Connect Well Nepal',
      'num.title': 'Why earlier access matters',
      'num.desc':
        'In Nepal, young people with symptoms are far more likely to talk to a friend than to a professional. The figures below come from Nepal’s 2024–25 national household survey.',
      'path.eyebrow': 'The care pathway',
      'path.title': 'Choose online chat or an in-person visit',
      'path.desc': 'Here’s what we’re building. Public booking isn’t open yet.',
      'lib.eyebrow': 'Wellbeing and self-care',
      'lib.title': 'Health and wellbeing resources',
      'lib.desc': 'Try these free tools and practical guides today. No account is needed.',
      'sathi.eyebrow': 'Interactive preview · Navigation guide',
      'sathi.title': 'ConnectWell Sathi',
      'sathi.desc':
        'Ask where to find free guides, breathing tools, partnership details, or emergency help. This preview uses simple local rules — it won’t diagnose conditions, recommend treatment, or replace a clinician.',
      'faq.eyebrow': 'Good to know',
      'faq.title': 'Common questions',
      'faq.desc': 'What you can use today and how to get involved.',
      'con.eyebrow': 'Get in touch',
      'con.title': 'Connect with us',
      'con.desc':
        'Tell us whether you’re exploring access, joining as a clinician, or representing a school, college, hospital, or clinic.',
      'em.eyebrow': 'Urgent help',
      'em.title': 'Emergency numbers in Nepal',
      'em.desc': 'For urgent help, call the appropriate service. Don’t wait for a reply from Connect Well Nepal.',
      'form.title': 'Send an inquiry',
      'form.submit': 'Prepare inquiry email',
    },
    ne: {
      'nav.how': 'सेवा कसरी चल्छ',
      'nav.who': 'कसका लागि',
      'nav.resources': 'स्रोतहरू',
      'nav.partners': 'साझेदारी',
      'nav.account': 'खाता पहुँच',
      'nav.connect': 'हामीसँग जोडिनुहोस्',
      'urgent.label': 'नेपालमा तुरुन्त सहयोग चाहियो?',
      'urgent.ambulance': 'एम्बुलेन्स: १०२',
      'urgent.helpline': 'मानसिक स्वास्थ्य हेल्पलाइन: ११६६',
      'urgent.all': 'सबै आपतकालीन नम्बरहरू',
      'hero.eyebrow': 'नेपालमा मानसिक स्वास्थ्य र दैनिक स्वास्थ्य सेवा',
      'hero.title': 'स्वास्थ्य सेवा सुरु गर्ने सजिलो बाटो',
      'hero.lede':
        'कनेक्ट वेल नेपाल विद्यार्थी र परिवारका लागि मानसिक स्वास्थ्य तथा दैनिक सेवाको सरल माध्यम बनाउँदैछ। चिकित्सकसँग अनलाइन च्याट रोज्नुहोस् वा सहभागी क्लिनिकमा प्रत्यक्ष भेटको अनुरोध गर्नुहोस्। पहिले अनलाइन परामर्श अनिवार्य छैन।',
      'hero.cta1': 'स्वास्थ्य स्रोतहरू हेर्नुहोस्',
      'hero.cta2': 'हामीसँग साझेदारी गर्नुहोस्',
      'hero.open': 'अहिले उपलब्ध:',
      'hero.openText':
        'निःशुल्क मार्गदर्शिका, श्वासप्रश्वास र ग्राउन्डिङ अभ्यास, साथी नेभिगेसन प्रिव्यू र साझेदारी अनुरोधहरू। सार्वजनिक खाता र अपोइन्टमेन्ट अझै खुलेको छैन।',
      'aud.title': 'आफ्नो सुरुवाती बाटो छान्नुहोस्',
      'aud.s1.t': 'विद्यार्थी र परिवार',
      'aud.s1.d': 'निःशुल्क स्व-हेरचाह उपकरण र मार्गदर्शिकाहरू प्रयोग गर्नुहोस्।',
      'aud.s2.t': 'विद्यालय र कलेज',
      'aud.s2.d': 'स्थानीय स्वास्थ्य टोलीसँग विद्यार्थी सहयोग साझेदारी योजना बनाउनुहोस्।',
      'aud.s3.t': 'चिकित्सक र अस्पताल',
      'aud.s3.d': 'अनलाइन र प्रत्यक्ष सेवा प्रदान गर्न हामीसँग सम्पर्क गर्नुहोस्।',
      'num.eyebrow': 'किन कनेक्ट वेल नेपाल',
      'num.title': 'छिटो पहुँच किन महत्वपूर्ण छ',
      'num.desc':
        'नेपालमा लक्षण देखिएका युवाहरू विशेषज्ञभन्दा साथीसँग कुरा गर्न धेरै रुचाउँछन्। तलका तथ्याङ्कहरू नेपालको २०२४–२५ राष्ट्रिय सर्वेक्षणबाट लिइएका हुन्।',
      'path.eyebrow': 'सेवा प्रक्रिया',
      'path.title': 'अनलाइन च्याट वा प्रत्यक्ष भेट छान्नुहोस्',
      'path.desc': 'हामी के बनाउँदैछौं भन्ने जानकारी। सार्वजनिक बुकिङ अझै खुलेको छैन।',
      'lib.eyebrow': 'मानसिक शान्ति र स्व-हेरचाह',
      'lib.title': 'स्वास्थ्य र कल्याण स्रोतहरू',
      'lib.desc': 'कुनै खाता बिना नै आज यी निःशुल्क उपकरण र मार्गदर्शिका प्रयोग गर्नुहोस्।',
      'sathi.eyebrow': 'इन्टर्याक्टिभ प्रिव्यू · नेभिगेसन गाइड',
      'sathi.title': 'कनेक्टवेल साथी',
      'sathi.desc':
        'निःशुल्क मार्गदर्शिका, श्वासप्रश्वास अभ्यास, साझेदारी वा आपतकालीन नम्बरहरू कहाँ भेटिन्छ भनेर सोध्नुहोस्। यो गाइडले रोग पहिचान गर्दैन र चिकित्सकको विकल्प होइन।',
      'faq.eyebrow': 'जान्नुपर्ने कुरा',
      'faq.title': 'सामान्य प्रश्नहरू',
      'faq.desc': 'आज के प्रयोग गर्न सकिन्छ र कसरी जोडिने।',
      'con.eyebrow': 'सम्पर्कमा रहनुहोस्',
      'con.title': 'हामीसँग जोडिनुहोस्',
      'con.desc':
        'खाता पहुँच, चिकित्सक सहभागिता, वा विद्यालय/कलेज/अस्पताल साझेदारीका लागि लेख्नुहोस्।',
      'em.eyebrow': 'तुरुन्त सहयोग',
      'em.title': 'नेपालका आपतकालीन नम्बरहरू',
      'em.desc': 'आपतकालीन अवस्थाका लागि सिधै सम्बन्धित सेवामा फोन गर्नुहोस्।',
      'form.title': 'जानकारी अनुरोध पठाउनुहोस्',
      'form.submit': 'इमेल मस्यौदा तयार गर्नुहोस्',
    },
  };

  const langBtn = document.getElementById('lang-toggle');
  const applyLang = (lang) => {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
    document.documentElement.lang = lang === 'ne' ? 'ne' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    if (langBtn) {
      langBtn.textContent = lang === 'ne' ? 'EN' : 'नेपाली';
      langBtn.setAttribute('aria-label', lang === 'ne' ? 'Switch language to English' : 'भाषा नेपालीमा बदल्नुहोस्');
    }
  };

  const savedLang = readStorage(STORAGE.lang, 'en');
  let currentLang = savedLang === 'ne' ? 'ne' : 'en';
  applyLang(currentLang);

  langBtn?.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'ne' : 'en';
    applyLang(currentLang);
    writeStorage(STORAGE.lang, currentLang);
  });

  // =========================================================
  // 3. HEADER, SCROLL PROGRESS, SCROLL SPY & MOBILE MENU
  // =========================================================
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress');
  const navLinks = [...document.querySelectorAll('.site-header .primary-nav a[href^="#"]')];

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 8);
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    const sectionIds = [...new Set(navLinks.map((a) => a.getAttribute('href')?.slice(1)).filter(Boolean))];
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((a) => {
            a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0.01 }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) spyObserver.observe(el);
    });

    const revealEls = document.querySelectorAll('.reveal');
    if (prefersReducedMotion()) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  // Mobile menu accessibility
  const menu = document.querySelector('.mobile-menu');
  const summary = menu?.querySelector('summary');
  if (menu && summary) {
    const syncExpanded = () => summary.setAttribute('aria-expanded', String(menu.open));
    syncExpanded();
    menu.addEventListener('toggle', syncExpanded);
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        menu.open = false;
        syncExpanded();
        summary.focus({ preventScroll: true });
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        syncExpanded();
        summary.focus();
      }
    });
  }

  // =========================================================
  // 4. CUSTOM WALKTHROUGH VIDEO CONTROLS
  // =========================================================
  const film = document.getElementById('care-pathway-video');
  const playBtn = document.getElementById('video-play-btn');
  const muteBtn = document.getElementById('video-mute-btn');
  const restartBtn = document.getElementById('video-restart-btn');
  const videoTrack = document.getElementById('video-track');
  const videoFill = document.getElementById('video-fill');
  const videoTime = document.getElementById('video-time');

  const formatSec = (s) => {
    const sec = Math.max(0, Math.floor(Number.isFinite(s) ? s : 0));
    return `0:${String(sec).padStart(2, '0')}`;
  };

  if (film) {
    const syncVideoUI = () => {
      if (playBtn) {
        const paused = film.paused || film.ended;
        playBtn.setAttribute('aria-label', paused ? 'Play walkthrough video' : 'Pause walkthrough video');
        playBtn.querySelector('.label').textContent = paused ? 'Play' : 'Pause';
      }
      if (muteBtn) {
        muteBtn.setAttribute('aria-label', film.muted ? 'Unmute video' : 'Mute video');
        muteBtn.setAttribute('aria-pressed', String(film.muted));
        muteBtn.textContent = film.muted ? 'Muted' : 'Sound';
      }
      if (videoFill && film.duration) {
        videoFill.style.width = `${(film.currentTime / film.duration) * 100}%`;
      }
      if (videoTime) {
        videoTime.textContent = `${formatSec(film.currentTime)} / ${formatSec(film.duration || 18)}`;
      }
    };

    film.addEventListener('play', syncVideoUI);
    film.addEventListener('pause', syncVideoUI);
    film.addEventListener('ended', syncVideoUI);
    film.addEventListener('timeupdate', syncVideoUI);
    film.addEventListener('loadedmetadata', syncVideoUI);
    film.addEventListener('volumechange', syncVideoUI);

    playBtn?.addEventListener('click', () => {
      if (film.paused || film.ended) {
        if (film.ended) film.currentTime = 0;
        film.play().catch(() => {});
      } else {
        film.pause();
      }
    });

    muteBtn?.addEventListener('click', () => {
      film.muted = !film.muted;
      syncVideoUI();
    });

    restartBtn?.addEventListener('click', () => {
      film.currentTime = 0;
      film.play().catch(() => {});
    });

    videoTrack?.addEventListener('click', (event) => {
      if (!film.duration) return;
      const rect = videoTrack.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      film.currentTime = ratio * film.duration;
      syncVideoUI();
    });

    syncVideoUI();
    if (!prefersReducedMotion()) {
      film.play().catch(() => {
        syncVideoUI();
      });
    }
  }

  // =========================================================
  // 5. GUIDED BREATHING TIMER (Box 4-4-4-4 & Calming 4-7-8)
  // =========================================================
  const PATTERNS = {
    box: {
      name: 'Box Breathing',
      phases: [
        { label: 'Breathe in', hint: 'Slowly inhale through your nose.', secs: 4, scale: 1.48 },
        { label: 'Hold gently', hint: 'Rest with full lungs without straining.', secs: 4, scale: 1.48 },
        { label: 'Breathe out', hint: 'Exhale steadily through your mouth.', secs: 4, scale: 1.0 },
        { label: 'Pause', hint: 'Relax your shoulders before the next breath.', secs: 4, scale: 1.0 },
      ],
    },
    calm: {
      name: '4-7-8 Calming',
      phases: [
        { label: 'Breathe in', hint: 'Quietly inhale through your nose.', secs: 4, scale: 1.48 },
        { label: 'Hold', hint: 'Keep your jaw and shoulders soft.', secs: 7, scale: 1.48 },
        { label: 'Breathe out', hint: 'Slow, long exhale through your mouth.', secs: 8, scale: 1.0 },
      ],
    },
  };

  const orb = document.getElementById('breath-orb');
  const phaseTitle = document.getElementById('breath-phase');
  const phaseHint = document.getElementById('breath-hint');
  const cycleCountEl = document.getElementById('breath-cycles');
  const breathStartBtn = document.getElementById('breath-start');
  const breathResetBtn = document.getElementById('breath-reset');
  const modeBtns = [...document.querySelectorAll('[data-breath-mode]')];

  let breathMode = 'box';
  let breathRunning = false;
  let breathTimer = null;
  let phaseIndex = 0;
  let secondsLeft = PATTERNS.box.phases[0].secs;
  let cycles = 0;

  const renderBreath = () => {
    const p = PATTERNS[breathMode].phases[phaseIndex];
    if (orb) {
      orb.textContent = breathRunning ? String(secondsLeft) : String(p.secs);
      if (!prefersReducedMotion()) {
        orb.style.transform = breathRunning ? `scale(${p.scale})` : 'scale(1)';
      }
    }
    if (phaseTitle) phaseTitle.textContent = breathRunning ? p.label : 'Ready when you are';
    if (phaseHint) phaseHint.textContent = breathRunning ? p.hint : `Using ${PATTERNS[breathMode].name}. Press start to begin.`;
    if (cycleCountEl) cycleCountEl.textContent = String(cycles);
    if (breathStartBtn) breathStartBtn.textContent = breathRunning ? 'Pause' : 'Start breathing';
  };

  const stopBreath = () => {
    breathRunning = false;
    clearInterval(breathTimer);
    breathTimer = null;
    renderBreath();
  };

  const tickBreath = () => {
    secondsLeft -= 1;
    if (secondsLeft <= 0) {
      const phases = PATTERNS[breathMode].phases;
      phaseIndex = (phaseIndex + 1) % phases.length;
      if (phaseIndex === 0) cycles += 1;
      secondsLeft = phases[phaseIndex].secs;
    }
    renderBreath();
  };

  breathStartBtn?.addEventListener('click', () => {
    if (breathRunning) {
      stopBreath();
    } else {
      breathRunning = true;
      renderBreath();
      breathTimer = setInterval(tickBreath, 1000);
    }
  });

  breathResetBtn?.addEventListener('click', () => {
    stopBreath();
    phaseIndex = 0;
    cycles = 0;
    secondsLeft = PATTERNS[breathMode].phases[0].secs;
    renderBreath();
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-breath-mode');
      if (!PATTERNS[next]) return;
      breathMode = next;
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      stopBreath();
      phaseIndex = 0;
      cycles = 0;
      secondsLeft = PATTERNS[breathMode].phases[0].secs;
      renderBreath();
    });
  });
  renderBreath();

  // =========================================================
  // 6. INTERACTIVE 5-4-3-2-1 GROUNDING EXERCISE
  // =========================================================
  const GROUNDING_STEPS = [
    { num: 5, title: 'Things you can see', prompt: 'Look slowly around the room and notice five details.', items: ['A color or pattern nearby', 'Light or shadow on a wall', 'An everyday object you use', 'Something outside or far away', 'A small detail you missed before'] },
    { num: 4, title: 'Things you can feel', prompt: 'Notice four physical sensations right now.', items: ['Your feet resting on the floor', 'The texture of your clothes', 'The temperature of the air', 'Your hands or shoulders resting'] },
    { num: 3, title: 'Things you can hear', prompt: 'Listen quietly for three layers of sound.', items: ['A distant sound outside', 'A steady sound in the room', 'Your own breathing'] },
    { num: 2, title: 'Things you can smell', prompt: 'Notice two subtle scents around you.', items: ['Air, food, or tea nearby', 'Fresh soap, paper, or clothes'] },
    { num: 1, title: 'Thing you can taste or appreciate', prompt: 'Pause for one steady anchor before continuing.', items: ['Take one sip of water or one slow breath'] },
  ];

  const groundingBox = document.getElementById('grounding-box');
  const groundingProgress = document.getElementById('grounding-progress');
  const groundingPrev = document.getElementById('grounding-prev');
  const groundingNext = document.getElementById('grounding-next');
  const groundingReset = document.getElementById('grounding-reset');
  let gStep = 0;
  let gChecked = {};

  const renderGrounding = () => {
    if (!groundingBox || !groundingProgress) return;
    groundingProgress.innerHTML = GROUNDING_STEPS.map((_, i) => {
      const cls = i < gStep ? 'is-done' : i === gStep ? 'is-active' : '';
      return `<span class="grounding-dot ${cls}" aria-hidden="true"></span>`;
    }).join('');

    if (gStep >= GROUNDING_STEPS.length) {
      groundingBox.innerHTML = `
        <div class="grounding-step-head">
          <span class="grounding-num" style="background:var(--teal-bg);color:var(--teal)">✓</span>
          <strong>Check-in complete</strong>
        </div>
        <p class="tool-desc">Notice how your body feels right now. If distress stays heavy or unsafe, talk with someone you trust or call the 24/7 helpline at <strong>1166</strong>.</p>
      `;
      if (groundingPrev) groundingPrev.disabled = false;
      if (groundingNext) {
        groundingNext.textContent = 'Start again';
      }
      return;
    }

    const step = GROUNDING_STEPS[gStep];
    const itemsHtml = step.items
      .map((label, idx) => {
        const key = `${gStep}-${idx}`;
        const checked = gChecked[key] ? 'checked' : '';
        return `<li><label><input type="checkbox" data-gkey="${key}" ${checked}><span>${label}</span></label></li>`;
      })
      .join('');

    groundingBox.innerHTML = `
      <div class="grounding-step-head">
        <span class="grounding-num">${step.num}</span>
        <strong>${step.title}</strong>
      </div>
      <p class="tool-desc">${step.prompt}</p>
      <ul class="grounding-list">${itemsHtml}</ul>
    `;

    groundingBox.querySelectorAll('input[data-gkey]').forEach((input) => {
      input.addEventListener('change', () => {
        gChecked[input.getAttribute('data-gkey')] = input.checked;
      });
    });

    if (groundingPrev) groundingPrev.disabled = gStep === 0;
    if (groundingNext) {
      groundingNext.textContent = gStep === GROUNDING_STEPS.length - 1 ? 'Finish check-in' : 'Next sense';
    }
  };

  groundingPrev?.addEventListener('click', () => {
    if (gStep > 0) {
      gStep -= 1;
      renderGrounding();
    }
  });

  groundingNext?.addEventListener('click', () => {
    if (gStep >= GROUNDING_STEPS.length) {
      gStep = 0;
      gChecked = {};
    } else {
      gStep += 1;
    }
    renderGrounding();
  });

  groundingReset?.addEventListener('click', () => {
    gStep = 0;
    gChecked = {};
    renderGrounding();
  });
  renderGrounding();

  // =========================================================
  // 7. SEARCHABLE & BOOKMARKABLE HEALTH GUIDES LIBRARY
  // =========================================================
  const GUIDES = [
    {
      id: 'exam-stress',
      category: 'Mental Wellness',
      readTime: '4 min read',
      title: 'Managing exam pressure and daily stress',
      summary: 'Simple habits to steady your body and break overwhelming workloads into smaller steps.',
      sections: [
        { h: 'Notice early stress signals', p: 'Tension headaches, racing thoughts, irritability, and trouble sleeping often appear before burnout. Catching them early lets you pause before pressure builds.' },
        { h: 'Practical ways to reset', list: ['Use 25-minute focus blocks followed by a 5-minute walk or stretch away from screens.', 'Try two rounds of Box Breathing (4-4-4-4) before opening study notes or entering an exam hall.', 'Write down the next single action instead of carrying the entire week in your head.', 'Protect basic routines: water, regular meals, and consistent wake times.'] },
        { h: 'When to reach out', p: 'If worry or exhaustion disrupts your sleep, eating, or studies for more than two weeks, talk with a trusted friend, family member, counselor, or clinician. In Nepal, you can also call 1166 for confidential support.' },
      ],
    },
    {
      id: 'talk-someone',
      category: 'Mental Wellness',
      readTime: '3 min read',
      title: 'How to start a conversation when you’re struggling',
      summary: 'Short sentence starters for reaching out to a friend, parent, teacher, or counselor.',
      sections: [
        { h: 'You do not need the perfect words', p: 'Many young people carry heavy feelings alone because they worry about burdening someone else. A simple, honest opener is enough to begin.' },
        { h: 'Openers you can borrow', list: ['"I haven’t been feeling like myself lately. Do you have ten minutes to listen?"', '"I’m feeling overwhelmed with school/family things and don’t want to handle it alone."', '"Could you help me look up a clinic or counselor to talk to?"'] },
        { h: 'If you are worried about a friend', p: 'Listen without jumping straight to advice. Acknowledge how hard it feels, ask how you can support them today, and encourage speaking with a professional or trusted adult.' },
      ],
    },
    {
      id: 'sleep-habits',
      category: 'Everyday Care',
      readTime: '4 min read',
      title: 'Building steadier sleep habits',
      summary: 'Realistic wind-down routines that help restore energy, focus, and mood.',
      sections: [
        { h: 'Why sleep matters for mental health', p: 'Short or irregular sleep makes stress feel sharper and lowers concentration. Small consistency changes often help more than trying to catch up on weekends.' },
        { h: 'Four steps to try this week', list: ['Pick a steady wake-up window within 30 minutes each day.', 'Keep bright phone scrolling out of reach for the last 20–30 minutes before bed.', 'Cut back on tea, coffee, or energy drinks in the late afternoon.', 'If you lie awake worrying for more than 20 minutes, sit up briefly and try slow breathing before lying back down.'] },
      ],
    },
    {
      id: 'heart-health',
      category: 'Heart Health',
      readTime: '5 min read',
      title: 'Understanding everyday blood pressure',
      summary: 'What the numbers mean, common risk factors, and practical prevention habits for families.',
      sections: [
        { h: 'The silent risk factor', p: 'High blood pressure (hypertension) rarely causes noticeable symptoms. Routine checks at a clinic or pharmacy help families catch changes early.' },
        { h: 'Everyday habits that support your heart', list: ['Ease back on excess salt, instant noodles, and heavily processed snacks.', 'Aim for regular movement such as brisk walking for 30 minutes most days.', 'Balance meals with vegetables, lentils, whole grains, and fresh fruit.', 'Avoid tobacco and limit alcohol; manage ongoing stress with regular rest.'] },
        { h: 'Know your readings', p: 'Normal adult blood pressure is generally below 120/80 mmHg. Always confirm readings and treatment options directly with a qualified clinician.' },
      ],
    },
    {
      id: 'nutrition-hydration',
      category: 'Nutrition',
      readTime: '4 min read',
      title: 'Balanced meals and daily hydration on a student budget',
      summary: 'Simple combinations using local staples like dal, bhat, tarkari, greens, and seasonal fruit.',
      sections: [
        { h: 'Start with what is already on the plate', p: 'Balanced eating does not require expensive supplements. Pairing whole grains, protein-rich lentils or eggs, colorful vegetables, and water gives steady energy through long classes.' },
        { h: 'Practical tips', list: ['Drink clean water consistently rather than waiting until you feel dizzy or fatigued.', 'Keep simple snacks handy—roasted chickpeas, nuts, bananas, or yogurt.', 'Try filling half your plate with seasonal vegetables and leafy greens when available.', 'Watch hidden sugars in packaged drinks and sodas.'] },
      ],
    },
    {
      id: 'digital-wellbeing',
      category: 'Everyday Care',
      readTime: '3 min read',
      title: 'Healthy phone habits and protecting your focus',
      summary: 'Ways to reduce comparison fatigue, late-night scrolling, and constant notification stress.',
      sections: [
        { h: 'Notice how feeds leave you feeling', p: 'Constant notifications fragment attention and can amplify anxiety or comparison. Adjusting your device environment works better than relying on willpower alone.' },
        { h: 'Quick resets you can set today', list: ['Turn off non-essential app notifications during study hours.', 'Unfollow or mute accounts that consistently trigger stress or self-doubt.', 'Charge your phone across the room overnight instead of on your pillow.', 'Schedule one offline block each day with friends, family, or outdoor movement.'] },
      ],
    },
  ];

  let bookmarkedIds = new Set();
  try {
    const parsed = JSON.parse(readStorage(STORAGE.bookmarks, '[]'));
    if (Array.isArray(parsed)) bookmarkedIds = new Set(parsed);
  } catch {
    bookmarkedIds = new Set();
  }

  const saveBookmarks = () => writeStorage(STORAGE.bookmarks, JSON.stringify([...bookmarkedIds]));

  const guidesGrid = document.getElementById('guides-grid');
  const guideSearch = document.getElementById('guide-search');
  const guideClear = document.getElementById('guide-search-clear');
  const categoryChips = [...document.querySelectorAll('[data-guide-filter]')];
  const dialog = document.getElementById('guide-dialog');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogMeta = document.getElementById('dialog-meta');
  const dialogBody = document.getElementById('dialog-body');
  const dialogBookmark = document.getElementById('dialog-bookmark');
  const dialogCopy = document.getElementById('dialog-copy');
  const dialogClose = document.getElementById('dialog-close');

  let activeFilter = 'All';
  let activeGuideId = null;
  let lastTrigger = null;

  const updateSavedChipLabel = () => {
    const savedChip = document.querySelector('[data-guide-filter="Saved"]');
    if (savedChip) savedChip.textContent = `Saved (${bookmarkedIds.size})`;
  };

  const openGuide = (id, triggerEl) => {
    const guide = GUIDES.find((g) => g.id === id);
    if (!guide || !dialog) return;
    activeGuideId = id;
    lastTrigger = triggerEl || null;
    if (dialogTitle) dialogTitle.textContent = guide.title;
    if (dialogMeta) dialogMeta.textContent = `${guide.category} · ${guide.readTime}`;
    if (dialogBody) {
      dialogBody.innerHTML =
        guide.sections
          .map((sec) => {
            const p = sec.p ? `<p>${sec.p}</p>` : '';
            const ul = sec.list ? `<ul>${sec.list.map((li) => `<li>${li}</li>`).join('')}</ul>` : '';
            return `<h4>${sec.h}</h4>${p}${ul}`;
          })
          .join('') +
        `<div class="dialog-disclaimer"><strong>Educational note:</strong> This guide shares general wellbeing information. It is not medical advice, diagnosis, or treatment. For urgent support in Nepal, call <strong>102</strong> (Ambulance) or <strong>1166</strong> (Mental health helpline).</div>`;
    }
    const syncDlgBookmark = () => {
      const saved = bookmarkedIds.has(id);
      if (dialogBookmark) {
        dialogBookmark.setAttribute('aria-pressed', String(saved));
        dialogBookmark.textContent = saved ? 'Saved in browser' : 'Save guide';
      }
    };
    syncDlgBookmark();
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  };

  const closeGuide = () => {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  };

  dialogClose?.addEventListener('click', closeGuide);
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) closeGuide();
  });

  dialogBookmark?.addEventListener('click', () => {
    if (!activeGuideId) return;
    if (bookmarkedIds.has(activeGuideId)) bookmarkedIds.delete(activeGuideId);
    else bookmarkedIds.add(activeGuideId);
    saveBookmarks();
    const saved = bookmarkedIds.has(activeGuideId);
    dialogBookmark.setAttribute('aria-pressed', String(saved));
    dialogBookmark.textContent = saved ? 'Saved in browser' : 'Save guide';
    renderGuides();
  });

  dialogCopy?.addEventListener('click', async () => {
    const guide = GUIDES.find((g) => g.id === activeGuideId);
    if (!guide) return;
    const text = [
      guide.title,
      `${guide.category} · ${guide.readTime}`,
      '',
      ...guide.sections.map((s) => `${s.h}\n${s.p || ''}${s.list ? s.list.map((i) => `- ${i}`).join('\n') : ''}`),
      '',
      'Source: Connect Well Nepal (https://www.connectwellnepal.org)',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      dialogCopy.textContent = 'Copied!';
    } catch {
      dialogCopy.textContent = 'Copy unavailable';
    }
    setTimeout(() => {
      dialogCopy.textContent = 'Copy text';
    }, 1800);
  });

  const renderGuides = () => {
    if (!guidesGrid) return;
    updateSavedChipLabel();
    const q = (guideSearch?.value || '').trim().toLowerCase();
    if (guideClear) guideClear.hidden = q.length === 0;

    const filtered = GUIDES.filter((g) => {
      const matchCat =
        activeFilter === 'All' ||
        (activeFilter === 'Saved' && bookmarkedIds.has(g.id)) ||
        g.category === activeFilter;
      const hay = `${g.title} ${g.summary} ${g.category} ${g.sections.map((s) => `${s.h} ${s.p || ''} ${(s.list || []).join(' ')}`).join(' ')}`.toLowerCase();
      return matchCat && (!q || hay.includes(q));
    });

    if (!filtered.length) {
      guidesGrid.innerHTML = `<div class="empty-state">${
        activeFilter === 'Saved'
          ? 'No saved guides yet. Click the bookmark button on any guide to keep it handy in this browser.'
          : 'No guides matched your search. Try another keyword or clear filters.'
      }</div>`;
      return;
    }

    guidesGrid.innerHTML = filtered
      .map((g) => {
        const saved = bookmarkedIds.has(g.id);
        return `
          <article class="guide-card">
            <div class="guide-meta">
              <span class="guide-cat">${g.category}</span>
              <span>${g.readTime}</span>
            </div>
            <h4>${g.title}</h4>
            <p>${g.summary}</p>
            <div class="guide-foot">
              <button type="button" class="guide-read-btn" data-open-guide="${g.id}">
                Read guide
                <svg class="cwn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>
              </button>
              <button type="button" class="bookmark-btn" data-bookmark="${g.id}" aria-pressed="${saved}" aria-label="${saved ? 'Remove bookmark' : 'Save guide'}: ${g.title}">
                <svg class="cwn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4Z" ${saved ? 'fill="currentColor"' : ''}/></svg>
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    guidesGrid.querySelectorAll('[data-open-guide]').forEach((btn) => {
      btn.addEventListener('click', () => openGuide(btn.getAttribute('data-open-guide'), btn));
    });

    guidesGrid.querySelectorAll('[data-bookmark]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-bookmark');
        if (bookmarkedIds.has(id)) bookmarkedIds.delete(id);
        else bookmarkedIds.add(id);
        saveBookmarks();
        renderGuides();
      });
    });
  };

  guideSearch?.addEventListener('input', renderGuides);
  guideClear?.addEventListener('click', () => {
    if (guideSearch) guideSearch.value = '';
    guideSearch?.focus();
    renderGuides();
  });

  categoryChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeFilter = chip.getAttribute('data-guide-filter') || 'All';
      categoryChips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      renderGuides();
    });
  });

  renderGuides();

  // =========================================================
  // 8. CONNECTWELL SATHI INTERACTIVE NAVIGATION PREVIEW
  // =========================================================
  const sathiLog = document.getElementById('sathi-log');
  const sathiForm = document.getElementById('sathi-form');
  const sathiInput = document.getElementById('sathi-input');
  const sathiChips = [...document.querySelectorAll('[data-sathi-q]')];

  const getSathiReply = (text) => {
    const q = text.toLowerCase();
    if (/suicide|kill myself|self.?harm|hurt myself|crisis|emergency|ambulance|urgent|chest pain|can't breathe/.test(q)) {
      return 'If you or someone else needs urgent help right now, please call <strong>1166</strong> (Suicide prevention helpline, Mental Hospital Lagankhel), <strong>102</strong> (Ambulance), <strong>100</strong> (Police), or <strong>101</strong> (Fire). Don’t wait for an online reply. <a href="#emergency">See all emergency numbers</a>.';
    }
    if (/breath|calm|anxi|stress|panic|ground|relax|exam/.test(q)) {
      return 'You can try the guided <a href="#library">Breathing Timer or 5-4-3-2-1 Grounding tool</a> right now with no account needed. We also have a short guide on managing exam pressure and daily stress.';
    }
    if (/school|college|partner|hospital|clinic|university|k-12|k12/.test(q)) {
      return 'Schools, colleges, hospitals, and clinics can reach out about planning a local student care partnership in <a href="#partnerships">Partnerships</a> or send organization details via the <a href="#connect">Connect with us form</a>.';
    }
    if (/book|appointment|account|sign ?up|login|doctor|visit|chat/.test(q)) {
      return 'Public accounts and booking aren’t open yet—access is currently by invitation. When open, you’ll be able to request an online chat or an in-person clinic visit directly. <a href="#account-availability">Check account status</a> or <a href="#connect">request access</a>.';
    }
    if (/sleep|food|nutrition|heart|blood|guide|article|resource|read/.test(q)) {
      return 'Browse all 6 practical guides (Mental Wellness, Sleep, Heart Health, Nutrition, Digital Wellbeing) in the <a href="#health-guides">Health Guides section</a>. You can search, filter, and save guides directly in your browser.';
    }
    if (/contact|email|hello|hi|help/.test(q)) {
      return 'Happy to help you navigate! You can email us at <a href="mailto:connectwellnepal@gmail.com">connectwellnepal@gmail.com</a> or use the <a href="#connect">inquiry form</a>. Please don’t include health or student records.';
    }
    return 'I’m a simple navigation preview (not a clinician). Try asking about <strong>breathing exercises</strong>, <strong>health guides</strong>, <strong>school partnerships</strong>, <strong>booking status</strong>, or <strong>emergency numbers</strong>.';
  };

  const appendSathi = (html, role) => {
    if (!sathiLog) return;
    const div = document.createElement('div');
    div.className = `sathi-msg ${role}`;
    if (role === 'user') div.textContent = html;
    else div.innerHTML = html;
    sathiLog.appendChild(div);
    sathiLog.scrollTop = sathiLog.scrollHeight;
  };

  const handleSathiQuery = (q) => {
    const clean = q.trim();
    if (!clean) return;
    appendSathi(clean, 'user');
    appendSathi(getSathiReply(clean), 'bot');
    if (sathiInput) sathiInput.value = '';
  };

  sathiForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    handleSathiQuery(sathiInput?.value || '');
  });

  sathiChips.forEach((chip) => {
    chip.addEventListener('click', () => handleSathiQuery(chip.getAttribute('data-sathi-q') || ''));
  });

  // =========================================================
  // 9. FULLY FUNCTIONAL "CONNECT WITH US" INQUIRY FORM
  // =========================================================
  const connectForm = document.getElementById('connect-form');
  const feedback = document.getElementById('connect-feedback');
  const preview = document.getElementById('inquiry-preview');
  const previewText = document.getElementById('inquiry-preview-text');
  const copyInquiryBtn = document.getElementById('copy-inquiry-btn');
  const mailtoInquiryLink = document.getElementById('mailto-inquiry-link');
  const submitBtn = document.getElementById('connect-submit');
  const endpoint = (document.querySelector('meta[name="cwn-contact-endpoint"]')?.content || '').trim();

  const setFeedback = (state, message) => {
    if (!feedback) return;
    feedback.hidden = !message;
    feedback.dataset.state = state;
    feedback.textContent = message;
  };

  const buildInquiryText = (data) =>
    [
      `Name: ${data.first} ${data.last}`,
      `Email: ${data.email}`,
      `Role: ${data.role}`,
      data.organization ? `Organization: ${data.organization}` : null,
      data.message ? `\nMessage:\n${data.message}` : null,
      '\n(Sent via Connect Well Nepal website inquiry form — please do not include medical or student records.)',
    ]
      .filter(Boolean)
      .join('\n');

  let lastSummary = '';

  connectForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(connectForm);
    const payload = {
      first: String(formData.get('first') || '').trim(),
      last: String(formData.get('last') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      role: String(formData.get('role') || '').trim(),
      organization: String(formData.get('organization') || '').trim(),
      message: String(formData.get('message') || '').trim(),
    };

    if (!payload.first || !payload.last || !payload.email || !payload.role) {
      setFeedback('error', 'Please fill in your name, email address, and what best describes you.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setFeedback('error', 'Please enter a valid email address.');
      return;
    }

    const subject = `Connect Well Nepal inquiry: ${payload.role}`;
    const bodyText = buildInquiryText(payload);
    lastSummary = bodyText;

    // If an online endpoint is configured via <meta name="cwn-contact-endpoint">, POST to it.
    if (endpoint) {
      try {
        if (submitBtn) submitBtn.disabled = true;
        setFeedback('success', 'Sending your inquiry…');
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Request failed');
        setFeedback('success', 'Thank you! Your inquiry has been received. We will reply to your email soon.');
        connectForm.reset();
        if (preview) preview.hidden = true;
      } catch {
        const mailto = `mailto:connectwellnepal@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
        if (mailtoInquiryLink) mailtoInquiryLink.href = mailto;
        if (previewText) previewText.textContent = bodyText;
        if (preview) preview.hidden = false;
        setFeedback('error', 'We couldn’t reach the submission service. You can still send or copy your draft below.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
      return;
    }

    // No server endpoint configured on static GitHub Pages — prepare a real email draft & copy option.
    const mailto = `mailto:connectwellnepal@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    if (mailtoInquiryLink) mailtoInquiryLink.href = mailto;
    if (previewText) previewText.textContent = bodyText;
    if (preview) preview.hidden = false;
    setFeedback(
      'success',
      'Your inquiry draft is ready below. Click “Open in email app” to send it to connectwellnepal@gmail.com, or copy the text.'
    );
  });

  copyInquiryBtn?.addEventListener('click', async () => {
    if (!lastSummary) return;
    try {
      await navigator.clipboard.writeText(lastSummary);
      copyInquiryBtn.textContent = 'Copied!';
    } catch {
      copyInquiryBtn.textContent = 'Select & copy above';
    }
    setTimeout(() => {
      copyInquiryBtn.textContent = 'Copy inquiry';
    }, 2000);
  });
})();
