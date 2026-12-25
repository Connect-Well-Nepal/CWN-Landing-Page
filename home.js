(() => {
  'use strict';

  const STORAGE = {
    theme: 'cwn-theme.v1',
    lang: 'cwn-lang.v1',
    bookmarks: 'cwn-guide-bookmarks.v1',
    moods: 'cwn-mood-log.v1',
    partnerCheck: 'cwn-partner-check.v1',
  };

  const API_BASE = (document.querySelector('meta[name="cwn-api-base"]')?.content || '').trim().replace(/\/+$/, '');
  const I18N = window.CWN_I18N || { en: {}, ne: {} };
  const GUIDES = window.CWN_GUIDES || [];

  const readJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };
  const readStr = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : raw;
    } catch {
      return fallback;
    }
  };
  const writeStr = (key, value) => {
    try { localStorage.setItem(key, value); } catch {}
  };

  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentLang = readStr(STORAGE.lang, 'en') === 'ne' ? 'ne' : 'en';
  const t = (key, fallback = '') => (I18N[currentLang] && I18N[currentLang][key]) || (I18N.en && I18N.en[key]) || fallback || key;

  // Hooks re-run whenever the user switches EN <-> नेपाली
  const onLangChangeHooks = [];

  // -------------------------------------------------------
  // THEME TOGGLE
  // -------------------------------------------------------
  const themeBtn = document.getElementById('theme-toggle');
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (!themeBtn) return;
    const isDark = theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    const sun = themeBtn.querySelector('.icon-sun');
    const moon = themeBtn.querySelector('.icon-moon');
    if (sun) sun.style.display = isDark ? 'block' : 'none';
    if (moon) moon.style.display = isDark ? 'none' : 'block';
  };
  const savedTheme = readStr(STORAGE.theme, '');
  applyTheme(
    savedTheme === 'dark' || savedTheme === 'light'
      ? savedTheme
      : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
  );
  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    writeStr(STORAGE.theme, next);
  });

  // -------------------------------------------------------
  // LANGUAGE TOGGLE (100% EN / नेपाली)
  // -------------------------------------------------------
  const langBtn = document.getElementById('lang-toggle');
  const applyLang = (lang) => {
    currentLang = lang === 'ne' ? 'ne' : 'en';
    document.documentElement.lang = currentLang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      const val = t(k);
      if (val) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const k = el.getAttribute('data-i18n-ph');
      const val = t(k);
      if (val) el.setAttribute('placeholder', val);
    });
    if (langBtn) {
      langBtn.textContent = currentLang === 'ne' ? 'EN' : 'नेपाली';
      langBtn.setAttribute('aria-label', currentLang === 'ne' ? 'Switch language to English' : 'भाषा नेपालीमा बदल्नुहोस्');
    }
    onLangChangeHooks.forEach((fn) => fn());
  };
  langBtn?.addEventListener('click', () => {
    const next = currentLang === 'en' ? 'ne' : 'en';
    writeStr(STORAGE.lang, next);
    applyLang(next);
  });

  // -------------------------------------------------------
  // HEADER, SCROLL PROGRESS, REVEAL & MOBILE MENU
  // -------------------------------------------------------
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress');
  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 8);
    if (progressBar) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.transform = `scaleX(${h > 0 ? Math.min(1, Math.max(0, y / h)) : 0})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window && !prefersReduced()) {
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            o.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal').forEach((el) => obs.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  const menu = document.querySelector('.mobile-menu');
  const summary = menu?.querySelector('summary');
  if (menu && summary) {
    const sync = () => summary.setAttribute('aria-expanded', String(menu.open));
    sync();
    menu.addEventListener('toggle', sync);
    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        menu.open = false;
        sync();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.open) {
        menu.open = false;
        sync();
        summary.focus();
      }
    });
  }

  // -------------------------------------------------------
  // VIDEO CONTROLS (Home page)
  // -------------------------------------------------------
  const film = document.getElementById('care-pathway-video');
  if (film) {
    const playBtn = document.getElementById('video-play-btn');
    const muteBtn = document.getElementById('video-mute-btn');
    const restartBtn = document.getElementById('video-restart-btn');
    const track = document.getElementById('video-track');
    const fill = document.getElementById('video-fill');
    const timeEl = document.getElementById('video-time');
    const fmt = (s) => `0:${String(Math.max(0, Math.floor(Number.isFinite(s) ? s : 0))).padStart(2, '0')}`;
    const sync = () => {
      if (playBtn) playBtn.textContent = film.paused || film.ended ? (currentLang === 'ne' ? 'चलाउनुहोस्' : 'Play') : (currentLang === 'ne' ? 'रोक्नुहोस्' : 'Pause');
      if (restartBtn) restartBtn.textContent = currentLang === 'ne' ? 'पुनः हेर्नुहोस्' : 'Replay';
      if (muteBtn) {
        muteBtn.setAttribute('aria-pressed', String(film.muted));
        muteBtn.textContent = film.muted ? (currentLang === 'ne' ? 'म्युट' : 'Muted') : (currentLang === 'ne' ? 'आवाज' : 'Sound');
      }
      if (fill && film.duration) fill.style.width = `${(film.currentTime / film.duration) * 100}%`;
      if (timeEl) timeEl.textContent = `${fmt(film.currentTime)} / ${fmt(film.duration || 18)}`;
    };
    ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'volumechange'].forEach((ev) => film.addEventListener(ev, sync));
    playBtn?.addEventListener('click', () => (film.paused || film.ended ? film.play().catch(() => {}) : film.pause()));
    muteBtn?.addEventListener('click', () => { film.muted = !film.muted; sync(); });
    restartBtn?.addEventListener('click', () => { film.currentTime = 0; film.play().catch(() => {}); });
    track?.addEventListener('click', (e) => {
      if (!film.duration) return;
      const r = track.getBoundingClientRect();
      film.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * film.duration;
      sync();
    });
    onLangChangeHooks.push(sync);
    sync();
    if (!prefersReduced()) film.play().catch(sync);
  }

  // -------------------------------------------------------
  // VISIT MODE EXPLORER (care.html)
  // -------------------------------------------------------
  const modeExplorer = document.getElementById('visit-mode-detail');
  if (modeExplorer) {
    const DETAILS = {
      chat: {
        en: { title: 'Online text chat', desc: 'Private written conversation with your verified clinician during your confirmed 30-minute Nepal-time window. Ideal on low bandwidth or when speaking out loud feels hard.', points: ['Works well on 3G/slow connections', 'Private thread scoped to your confirmed visit', 'Can lead to an in-person follow-up if needed'] },
        ne: { title: 'अनलाइन टेक्स्ट च्याट', desc: 'नेपाल समयअनुसार ३० मिनेटको निश्चित अवधिमा प्रमाणित चिकित्सकसँग निजी लिखित संवाद। कम इन्टरनेट गति वा बोल्न असहज हुँदा उपयुक्त।', points: ['कम गतिको इन्टरनेटमा पनि सहज', 'भेटसँग जोडिएको निजी सन्देश कोठा', 'आवश्यक परे प्रत्यक्ष भेटका लागि सल्लाह'] },
      },
      voice: {
        en: { title: 'Secure audio call', desc: 'Voice-only consultation powered by Agora with short-lived server-issued tokens. No camera required, giving extra privacy in shared rooms.', points: ['Lower data use than video', 'Mute & speaker controls built in', 'Opens 10 minutes before scheduled start'] },
        ne: { title: 'सुरक्षित अडियो कल', desc: 'सर्भरद्वारा जारी अस्थायी टोकनसहितको अडियो परामर्श। क्यामेरा आवश्यक पर्दैन, साझा कोठामा पनि गोपनीयता रहन्छ।', points: ['भिडियोभन्दा कम डेटा खपत', 'म्युट र स्पिकर नियन्त्रण', 'समयभन्दा १० मिनेटअघि खुल्छ'] },
      },
      video: {
        en: { title: 'HD video consultation', desc: 'Face-to-face virtual consultation with camera/mic preview before joining, live mute/video/camera-switch controls, and automatic token renewal.', points: ['Encrypted Agora RTC room per visit', 'No third party can join the visit', 'Automatic session end after 30 minutes'] },
        ne: { title: 'HD भिडियो परामर्श', desc: 'सामेल हुनुअघि क्यामेरा र माइक परीक्षणसहित प्रत्यक्ष देखेर गरिने अनलाइन परामर्श।', points: ['प्रत्येक भेटका लागि छुट्टै सुरक्षित कोठा', 'तेस्रो व्यक्ति सामेल हुन सक्दैन', '३० मिनेटपछि स्वतः समाप्त हुन्छ'] },
      },
      inperson: {
        en: { title: 'Direct in-person visit', desc: 'Request an appointment directly at a participating hospital or clinic. No online consultation or referral is required first through Connect Well Nepal.', points: ['Choose participating nearby clinics', 'Keep appointment details in Nepal time', 'Combine easily with online follow-ups'] },
        ne: { title: 'प्रत्यक्ष क्लिनिक भेट', desc: 'सहभागी अस्पताल वा क्लिनिकमा सिधै समय अनुरोध गर्नुहोस्। पहिले अनलाइन परामर्श वा रेफरल अनिवार्य छैन।', points: ['नजिकैका सहभागी क्लिनिक छान्नुहोस्', 'नेपाल समयअनुसार स्पष्ट तालिका', 'आवश्यक परे अनलाइन फलो-अपसँग जोड्न मिल्ने'] },
      },
    };
    let activeMode = 'chat';
    const buttons = [...document.querySelectorAll('[data-visit-mode]')];
    const renderMode = () => {
      const d = DETAILS[activeMode][currentLang];
      modeExplorer.innerHTML = `
        <h3>${d.title}</h3>
        <p class="tool-desc">${d.desc}</p>
        <ul class="education-uses">${d.points.map((p) => `<li>${p}</li>`).join('')}</ul>
      `;
    };
    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        activeMode = b.getAttribute('data-visit-mode');
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        renderMode();
      });
    });
    onLangChangeHooks.push(renderMode);
    renderMode();
  }

  // -------------------------------------------------------
  // GUIDED BREATHING TIMER (resources.html)
  // -------------------------------------------------------
  const orb = document.getElementById('breath-orb');
  if (orb) {
    const PATTERNS = {
      box: {
        en: [['Breathe in', 'Slowly inhale through your nose.', 4, 1.44], ['Hold gently', 'Rest without straining.', 4, 1.44], ['Breathe out', 'Steady exhale through your mouth.', 4, 1], ['Pause', 'Relax your shoulders.', 4, 1]],
        ne: [['श्वास लिनुहोस्', 'नाकबाट बिस्तारै श्वास भित्र तान्नुहोस्।', 4, 1.44], ['बिस्तारै रोक्नुहोस्', 'बल नगरी सहज रूपमा रोक्नुहोस्।', 4, 1.44], ['श्वास छोड्नुहोस्', 'मुखबाट बिस्तारै श्वास बाहिर फाल्नुहोस्।', 4, 1], ['विश्राम', 'काँधलाई हल्का छाड्नुहोस्।', 4, 1]],
      },
      calm: {
        en: [['Breathe in', 'Quietly inhale through your nose.', 4, 1.44], ['Hold', 'Soften your jaw and shoulders.', 7, 1.44], ['Breathe out', 'Long, slow exhale.', 8, 1]],
        ne: [['श्वास लिनुहोस्', 'नाकबाट शान्त रूपमा श्वास लिनुहोस्।', 4, 1.44], ['रोक्नुहोस्', 'बङ्गारा र काँधलाई खुकुलो राख्नुहोस्।', 7, 1.44], ['श्वास छोड्नुहोस्', 'लामो र बिस्तारै श्वास छोड्नुहोस्।', 8, 1]],
      },
      energy: {
        en: [['Breathe in', 'Fill your chest calmly.', 4, 1.44], ['Hold', 'Lift your posture.', 2, 1.44], ['Breathe out', 'Release with steady focus.', 4, 1]],
        ne: [['श्वास लिनुहोस्', 'छाती भरेर शान्त श्वास लिनुहोस्।', 4, 1.44], ['रोक्नुहोस्', 'ढाड सिधा राख्नुहोस्।', 2, 1.44], ['श्वास छोड्नुहोस्', 'स्थिर ध्यानसहित श्वास छोड्नुहोस्।', 4, 1]],
      },
    };
    const wrap = orb.closest('.breath-orb-wrap');
    const phaseEl = document.getElementById('breath-phase');
    const hintEl = document.getElementById('breath-hint');
    const cyclesEl = document.getElementById('breath-cycles');
    const startBtn = document.getElementById('breath-start');
    const resetBtn = document.getElementById('breath-reset');
    const modeBtns = [...document.querySelectorAll('[data-breath-mode]')];

    let mode = 'box', running = false, idx = 0, left = 4, cycles = 0, timer = null;
    const render = () => {
      const p = PATTERNS[mode][currentLang][idx];
      orb.textContent = String(running ? left : p[2]);
      if (!prefersReduced()) orb.style.transform = running ? `scale(${p[3]})` : 'scale(1)';
      wrap?.classList.toggle('is-running', running);
      if (phaseEl) phaseEl.textContent = running ? p[0] : t('res.breath.ready');
      if (hintEl) hintEl.textContent = running ? p[1] : (currentLang === 'ne' ? 'सुरु बटन थिचेर अभ्यास थाल्नुहोस्।' : 'Press start to follow the pacing circle.');
      if (cyclesEl) cyclesEl.textContent = String(cycles);
      if (startBtn) startBtn.textContent = running ? t('res.breath.pause') : t('res.breath.start');
    };
    const stop = () => { running = false; clearInterval(timer); timer = null; render(); };
    startBtn?.addEventListener('click', () => {
      if (running) return stop();
      running = true;
      render();
      timer = setInterval(() => {
        left -= 1;
        if (left <= 0) {
          const list = PATTERNS[mode][currentLang];
          idx = (idx + 1) % list.length;
          if (idx === 0) cycles += 1;
          left = list[idx][2];
        }
        render();
      }, 1000);
    });
    resetBtn?.addEventListener('click', () => {
      stop();
      idx = 0; cycles = 0; left = PATTERNS[mode][currentLang][0][2];
      render();
    });
    modeBtns.forEach((b) => {
      b.addEventListener('click', () => {
        mode = b.getAttribute('data-breath-mode');
        modeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        stop();
        idx = 0; cycles = 0; left = PATTERNS[mode][currentLang][0][2];
        render();
      });
    });
    onLangChangeHooks.push(render);
    render();
  }

  // -------------------------------------------------------
  // 5-4-3-2-1 GROUNDING CHECK-IN (resources.html)
  // -------------------------------------------------------
  const groundingBox = document.getElementById('grounding-box');
  if (groundingBox) {
    const STEPS = {
      en: [
        { num: '5', title: 'Things you can see', prompt: 'Notice five quiet details around you.', items: ['A color or pattern nearby', 'Light or shadow on a wall', 'An everyday object', 'Something outside or far away', 'A tiny detail you missed before'] },
        { num: '4', title: 'Things you can feel', prompt: 'Notice four physical sensations right now.', items: ['Feet resting on the floor', 'Texture of your clothes', 'Temperature of the air', 'Hands or shoulders resting'] },
        { num: '3', title: 'Things you can hear', prompt: 'Listen for three layers of sound.', items: ['A distant sound outside', 'A steady sound nearby', 'Your own breathing'] },
        { num: '2', title: 'Things you can smell', prompt: 'Notice two subtle scents.', items: ['Air, food, or tea nearby', 'Soap, paper, or clothes'] },
        { num: '1', title: 'Anchor to carry forward', prompt: 'Take one slow sip of water or gentle breath.', items: ['One steady breath'] },
      ],
      ne: [
        { num: '५', title: 'देख्न सकिने पाँच कुरा', prompt: 'वरिपरिका पाँच सामान्य विवरण ध्यान दिएर हेर्नुहोस्।', items: ['नजिकैको कुनै रङ वा आकार', 'भित्तामा परेको उज्यालो वा छायाँ', 'दैनिक प्रयोगको वस्तु', 'बाहिर वा टाढाको दृश्य', 'अघि ध्यान नदिएको सानो विवरण'] },
        { num: '४', title: 'महसुस गर्न सकिने चार कुरा', prompt: 'अहिले शरीरले अनुभव गरिरहेका चार स्पर्श।', items: ['भुइँमा टेकिएका खुट्टा', 'लुगाको बनावट', 'हावाको चिसो वा तातोपन', 'आराम गरिरहेका हात वा काँध'] },
        { num: '३', title: 'सुन्न सकिने तीन आवाज', prompt: 'तीन तहका आवाज शान्त भएर सुन्नुहोस्।', items: ['बाहिरबाट आएको टाढाको आवाज', 'कोठाभित्रको निरन्तर आवाज', 'आफ्नै श्वासको आवाज'] },
        { num: '२', title: 'सुँघ्न सकिने दुई गन्ध', prompt: 'वरिपरिका दुई हल्का गन्ध याद गर्नुहोस्।', items: ['चिया, खाना वा ताजा हावा', 'साबुन, कागज वा लुगाको गन्ध'] },
        { num: '१', title: 'एउटा शान्त आधार', prompt: 'एक घुट्को पानी पिउनुहोस् वा एक गहिरो श्वास लिनुहोस्।', items: ['एक स्थिर श्वास'] },
      ],
    };
    const prog = document.getElementById('grounding-progress');
    const prev = document.getElementById('grounding-prev');
    const next = document.getElementById('grounding-next');
    const reset = document.getElementById('grounding-reset');
    let step = 0, checked = {};
    const render = () => {
      const list = STEPS[currentLang];
      prog.innerHTML = list.map((_, i) => `<span class="grounding-dot ${i < step ? 'is-done' : i === step ? 'is-active' : ''}"></span>`).join('');
      if (step >= list.length) {
        groundingBox.innerHTML = currentLang === 'ne'
          ? `<div class="grounding-step-head"><span class="grounding-num" style="background:var(--teal-bg);color:var(--teal)">✓</span><strong>अभ्यास पूरा भयो</strong></div><p class="tool-desc">अहिले शरीर र मन कस्तो छ याद गर्नुहोस्। गाह्रो अवस्था रहिरहे ११६६ मा फोन गर्न सकिन्छ।</p>`
          : `<div class="grounding-step-head"><span class="grounding-num" style="background:var(--teal-bg);color:var(--teal)">✓</span><strong>Check-in complete</strong></div><p class="tool-desc">Notice how your body feels right now. If distress stays heavy, call <strong>1166</strong> or talk with someone you trust.</p>`;
        if (prev) prev.disabled = false;
        if (next) next.textContent = t('res.ground.again');
        return;
      }
      const s = list[step];
      groundingBox.innerHTML = `
        <div class="grounding-step-head"><span class="grounding-num">${s.num}</span><strong>${s.title}</strong></div>
        <p class="tool-desc">${s.prompt}</p>
        <ul class="grounding-list">${s.items.map((txt, i) => `<li><label><input type="checkbox" data-gk="${step}-${i}" ${checked[`${step}-${i}`] ? 'checked' : ''}><span>${txt}</span></label></li>`).join('')}</ul>
      `;
      groundingBox.querySelectorAll('input').forEach((inp) => inp.addEventListener('change', () => { checked[inp.dataset.gk] = inp.checked; }));
      if (prev) prev.disabled = step === 0;
      if (next) next.textContent = step === list.length - 1 ? t('res.ground.finish') : t('res.ground.next');
    };
    prev?.addEventListener('click', () => { if (step > 0) { step -= 1; render(); } });
    next?.addEventListener('click', () => { if (step >= 5) { step = 0; checked = {}; } else step += 1; render(); });
    reset?.addEventListener('click', () => { step = 0; checked = {}; render(); });
    onLangChangeHooks.push(render);
    render();
  }

  // -------------------------------------------------------
  // PRIVATE MOOD CHECK-IN (resources.html)
  // -------------------------------------------------------
  const moodHistoryEl = document.getElementById('mood-history');
  if (moodHistoryEl) {
    const MOODS = [
      { key: 'calm', emoji: '😌', en: 'Calm', ne: 'शान्त' },
      { key: 'good', emoji: '🙂', en: 'Steady', ne: 'ठीक' },
      { key: 'tired', emoji: '😮‍💨', en: 'Tired', ne: 'थकित' },
      { key: 'stressed', emoji: '😣', en: 'Stressed', ne: 'तनाव' },
      { key: 'low', emoji: '😔', en: 'Low', ne: 'उदास' },
    ];
    const row = document.getElementById('mood-row');
    const note = document.getElementById('mood-note');
    const saveBtn = document.getElementById('mood-save');
    const clearBtn = document.getElementById('mood-clear');
    let selected = 'calm';
    let entries = readJSON(STORAGE.moods, []);

    const renderMoods = () => {
      if (row) {
        row.innerHTML = MOODS.map((m) => `<button type="button" class="mood-btn" data-mood="${m.key}" aria-pressed="${selected === m.key}"><span class="mood-emoji">${m.emoji}</span><span>${m[currentLang]}</span></button>`).join('');
        row.querySelectorAll('[data-mood]').forEach((b) => b.addEventListener('click', () => { selected = b.dataset.mood; renderMoods(); }));
      }
      if (!entries.length) {
        moodHistoryEl.innerHTML = `<p class="tool-desc">${t('res.mood.empty')}</p>`;
        return;
      }
      moodHistoryEl.innerHTML = entries.slice(0, 6).map((item) => {
        const m = MOODS.find((x) => x.key === item.mood) || MOODS[0];
        return `<div class="mood-item"><span>${m.emoji} <strong>${m[currentLang]}</strong>${item.note ? ` — ${item.note.replace(/[<>]/g, '')}` : ''}</span><small>${item.date}</small></div>`;
      }).join('');
    };
    saveBtn?.addEventListener('click', () => {
      const dateStr = new Date().toLocaleDateString(currentLang === 'ne' ? 'ne-NP' : 'en-US', { month: 'short', day: 'numeric' });
      entries.unshift({ mood: selected, note: (note?.value || '').trim().slice(0, 120), date: dateStr });
      entries = entries.slice(0, 20);
      writeStr(STORAGE.moods, JSON.stringify(entries));
      if (note) note.value = '';
      renderMoods();
    });
    clearBtn?.addEventListener('click', () => {
      entries = [];
      writeStr(STORAGE.moods, '[]');
      renderMoods();
    });
    onLangChangeHooks.push(renderMoods);
    renderMoods();
  }

  // -------------------------------------------------------
  // FOCUS & STUDY RESET TIMER (resources.html)
  // -------------------------------------------------------
  const pomoDisplay = document.getElementById('pomo-display');
  if (pomoDisplay) {
    const pomoLabel = document.getElementById('pomo-label');
    const pomoStart = document.getElementById('pomo-start');
    const pomoReset = document.getElementById('pomo-reset');
    const pomoBtns = [...document.querySelectorAll('[data-pomo-mode]')];
    let mode = 'focus', secs = 25 * 60, running = false, timer = null;
    const render = () => {
      const m = Math.floor(secs / 60), s = secs % 60;
      pomoDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      if (pomoLabel) pomoLabel.textContent = mode === 'focus' ? t('res.study.focus') : t('res.study.break');
      if (pomoStart) pomoStart.textContent = running ? t('res.study.pause') : t('res.study.start');
    };
    const stop = () => { running = false; clearInterval(timer); timer = null; render(); };
    pomoStart?.addEventListener('click', () => {
      if (running) return stop();
      running = true;
      render();
      timer = setInterval(() => {
        secs -= 1;
        if (secs <= 0) {
          mode = mode === 'focus' ? 'break' : 'focus';
          secs = (mode === 'focus' ? 25 : 5) * 60;
          stop();
          return;
        }
        render();
      }, 1000);
    });
    pomoReset?.addEventListener('click', () => { stop(); secs = (mode === 'focus' ? 25 : 5) * 60; render(); });
    pomoBtns.forEach((b) => b.addEventListener('click', () => {
      mode = b.dataset.pomoMode;
      pomoBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      stop();
      secs = (mode === 'focus' ? 25 : 5) * 60;
      render();
    }));
    onLangChangeHooks.push(render);
    render();
  }

  // -------------------------------------------------------
  // PARTNERSHIP CHECKLIST (partnerships.html)
  // -------------------------------------------------------
  const partnerChecklist = document.getElementById('partner-checklist');
  if (partnerChecklist) {
    const saved = new Set(readJSON(STORAGE.partnerCheck, []));
    const countEl = document.getElementById('partner-check-count');
    const boxes = [...partnerChecklist.querySelectorAll('input[type="checkbox"]')];
    const update = () => {
      const done = boxes.filter((b) => b.checked).length;
      if (countEl) countEl.textContent = currentLang === 'ne' ? `${done} / ${boxes.length} तयार` : `${done} of ${boxes.length} ready`;
    };
    boxes.forEach((b) => {
      b.checked = saved.has(b.value);
      b.addEventListener('change', () => {
        const list = boxes.filter((x) => x.checked).map((x) => x.value);
        writeStr(STORAGE.partnerCheck, JSON.stringify(list));
        update();
      });
    });
    onLangChangeHooks.push(update);
    update();
  }

  // -------------------------------------------------------
  // BILINGUAL HEALTH GUIDES LIBRARY + MODAL (resources.html)
  // -------------------------------------------------------
  const guidesGrid = document.getElementById('guides-grid');
  if (guidesGrid) {
    const search = document.getElementById('guide-search');
    const clear = document.getElementById('guide-search-clear');
    const chips = [...document.querySelectorAll('[data-guide-filter]')];
    const dialog = document.getElementById('guide-dialog');
    const dTitle = document.getElementById('dialog-title');
    const dMeta = document.getElementById('dialog-meta');
    const dBody = document.getElementById('dialog-body');
    const dSave = document.getElementById('dialog-bookmark');
    const dCopy = document.getElementById('dialog-copy');
    const dClose = document.getElementById('dialog-close');

    let filter = 'All', activeId = null, lastBtn = null;
    const bookmarks = new Set(readJSON(STORAGE.bookmarks, []));
    const catLabel = (cat) => ({
      'Mental Wellness': t('res.filter.mental'),
      'Everyday Care': t('res.filter.everyday'),
      'Heart Health': t('res.filter.heart'),
      Nutrition: t('res.filter.nutrition'),
    }[cat] || cat);

    const openGuide = (id, btn) => {
      const g = GUIDES.find((x) => x.id === id);
      if (!g || !dialog) return;
      activeId = id; lastBtn = btn;
      dTitle.textContent = g.title[currentLang];
      dMeta.textContent = `${catLabel(g.categoryKey)} · ${g.readTime[currentLang]}`;
      dBody.innerHTML = g.sections[currentLang].map((s) => `<h4>${s.h}</h4>${s.p ? `<p>${s.p}</p>` : ''}${s.list ? `<ul>${s.list.map((li) => `<li>${li}</li>`).join('')}</ul>` : ''}`).join('')
        + `<div class="dialog-disclaimer">${currentLang === 'ne' ? 'शैक्षिक जानकारी मात्र। आपतकालीन सहयोगका लागि १०२ वा ११६६ मा फोन गर्नुहोस्।' : 'Educational wellbeing information only — not a diagnosis. For urgent help in Nepal, call <strong>102</strong> or <strong>1166</strong>.'}</div>`;
      const syncSave = () => {
        const isSaved = bookmarks.has(id);
        dSave.setAttribute('aria-pressed', String(isSaved));
        dSave.textContent = isSaved ? t('res.saved') : t('res.save');
      };
      syncSave();
      if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    };
    const closeGuide = () => {
      if (!dialog) return;
      if (dialog.close) dialog.close(); else dialog.removeAttribute('open');
      lastBtn?.focus();
    };
    dClose?.addEventListener('click', closeGuide);
    dialog?.addEventListener('click', (e) => { if (e.target === dialog) closeGuide(); });
    dSave?.addEventListener('click', () => {
      if (!activeId) return;
      if (bookmarks.has(activeId)) bookmarks.delete(activeId); else bookmarks.add(activeId);
      writeStr(STORAGE.bookmarks, JSON.stringify([...bookmarks]));
      dSave.setAttribute('aria-pressed', String(bookmarks.has(activeId)));
      dSave.textContent = bookmarks.has(activeId) ? t('res.saved') : t('res.save');
      render();
    });
    dCopy?.addEventListener('click', async () => {
      const g = GUIDES.find((x) => x.id === activeId);
      if (!g) return;
      const txt = [g.title[currentLang], '', ...g.sections[currentLang].map((s) => `${s.h}\n${s.p || ''}${s.list ? s.list.map((i) => `- ${i}`).join('\n') : ''}`)].join('\n');
      try { await navigator.clipboard.writeText(txt); dCopy.textContent = t('res.copied'); } catch {}
      setTimeout(() => { dCopy.textContent = t('res.copy'); }, 1800);
    });

    const render = () => {
      const savedChip = document.querySelector('[data-guide-filter="Saved"]');
      if (savedChip) savedChip.textContent = `${currentLang === 'ne' ? 'सेभ गरिएका' : 'Saved'} (${bookmarks.size})`;
      const q = (search?.value || '').trim().toLowerCase();
      if (clear) clear.hidden = !q;
      const list = GUIDES.filter((g) => {
        const okCat = filter === 'All' || (filter === 'Saved' && bookmarks.has(g.id)) || g.categoryKey === filter;
        const hay = `${g.title.en} ${g.title.ne} ${g.summary.en} ${g.summary.ne} ${g.categoryKey}`.toLowerCase();
        return okCat && (!q || hay.includes(q));
      });
      if (!list.length) {
        guidesGrid.innerHTML = `<div class="empty-state">${currentLang === 'ne' ? 'कुनै मार्गदर्शिका भेटिएन।' : 'No matching guides found. Try clearing your filter.'}</div>`;
        return;
      }
      guidesGrid.innerHTML = list.map((g) => {
        const saved = bookmarks.has(g.id);
        return `
          <article class="guide-card">
            <div class="guide-meta"><span class="guide-cat">${catLabel(g.categoryKey)}</span><span>${g.readTime[currentLang]}</span></div>
            <h4>${g.title[currentLang]}</h4>
            <p>${g.summary[currentLang]}</p>
            <div class="guide-foot">
              <button type="button" class="guide-read-btn" data-open-guide="${g.id}">${t('res.read')} <svg class="cwn-icon" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button>
              <button type="button" class="bookmark-btn" data-bm="${g.id}" aria-pressed="${saved}" aria-label="${t('res.save')}"><svg class="cwn-icon" viewBox="0 0 24 24"><path d="M6 4h12v17l-6-4-6 4Z" ${saved ? 'fill="currentColor"' : ''}/></svg></button>
            </div>
          </article>`;
      }).join('');
      guidesGrid.querySelectorAll('[data-open-guide]').forEach((b) => b.addEventListener('click', () => openGuide(b.dataset.openGuide, b)));
      guidesGrid.querySelectorAll('[data-bm]').forEach((b) => b.addEventListener('click', () => {
        if (bookmarks.has(b.dataset.bm)) bookmarks.delete(b.dataset.bm); else bookmarks.add(b.dataset.bm);
        writeStr(STORAGE.bookmarks, JSON.stringify([...bookmarks]));
        render();
      }));
    };
    search?.addEventListener('input', render);
    clear?.addEventListener('click', () => { search.value = ''; search.focus(); render(); });
    chips.forEach((c) => c.addEventListener('click', () => {
      filter = c.dataset.guideFilter;
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      render();
    }));
    onLangChangeHooks.push(render);
    render();
  }

  // -------------------------------------------------------
  // CONNECTWELL SATHI LIVE AI + SAFETY FALLBACK (sathi.html)
  // -------------------------------------------------------
  const sathiLog = document.getElementById('sathi-log');
  if (sathiLog) {
    const form = document.getElementById('sathi-form');
    const input = document.getElementById('sathi-input');
    const resetBtn = document.getElementById('sathi-reset');
    const badge = document.getElementById('sathi-mode-badge');
    const chips = [...document.querySelectorAll('[data-sathi-q]')];
    let history = [];

    const append = (text, role, urgent = false) => {
      const div = document.createElement('div');
      div.className = `sathi-msg ${role}${urgent ? ' urgent' : ''}`;
      div.textContent = text;
      sathiLog.appendChild(div);
      sathiLog.scrollTop = sathiLog.scrollHeight;
      return div;
    };

    const setWelcome = () => {
      sathiLog.innerHTML = '';
      history = [];
      append(
        currentLang === 'ne'
          ? 'नमस्ते! म कनेक्टवेल साथी हुँ। मलाई तनाव व्यवस्थापन अभ्यास, विद्यालय साझेदारी, सेवा प्रक्रिया वा आपतकालीन नम्बरहरू (१०२/११६६) बारे सोध्नुहोस्।'
          : 'Namaste! I’m ConnectWell Sathi. Ask me anything about stress-relief tools, school partnerships, care options, or Nepal emergency numbers (102/1166).',
        'bot'
      );
      if (badge) badge.textContent = API_BASE ? (currentLang === 'ne' ? 'लाइभ AI जडित' : 'Live AI connected') : (currentLang === 'ne' ? 'स्थानीय प्रिव्यू' : 'Preview mode');
    };

    const localFallback = (msg) => {
      const q = msg.toLowerCase();
      const ne = currentLang === 'ne' || /[\u0900-\u097F]/.test(msg);
      if (/suicide|self.?harm|hurt myself|kill myself|emergency|ambulance|आत्महत्या|आपतकालीन|एम्बुलेन्स/.test(q)) {
        return {
          urgent: true,
          reply: ne
            ? 'यदि तुरुन्त सहयोग चाहिएको छ भने कृपया अनलाइन जवाफ नकुर्नुहोस्:\n• ११६६ (मानसिक स्वास्थ्य तथा आत्महत्या रोकथाम हेल्पलाइन)\n• १०२ (एम्बुलेन्स)\n• १०० (नेपाल प्रहरी)\n• १०१ (दमकल)'
            : 'For urgent help in Nepal, do not wait for an online reply. Call immediately:\n• 1166 — Suicide prevention helpline (Lagankhel)\n• 102 — Ambulance\n• 100 — Police\n• 101 — Fire brigade',
        };
      }
      if (/stress|exam|breath|calm|ground|sleep|तनाव|श्वास|परीक्षा|निद्रा/.test(q)) {
        return {
          urgent: false,
          reply: ne
            ? 'तपाईं "स्रोत र अभ्यास" पृष्ठमा गएर श्वासप्रश्वास टाइमर (Box र 4-7-8), ५-४-३-२-१ ग्राउन्डिङ, निजी मुड लग र २५/५ अध्ययन टाइमर अहिले नै प्रयोग गर्न सक्नुहुन्छ।'
            : 'Open our Resources page (resources.html) for the guided breathing timer (Box & 4-7-8), 5-4-3-2-1 grounding check-in, private mood log, 25/5 focus timer, and 6 bilingual health guides.',
        };
      }
      if (/school|college|partner|hospital|clinic|विद्यालय|कलेज|साझेदारी/.test(q)) {
        return {
          urgent: false,
          reply: ne
            ? 'विद्यालय, कलेज र अस्पताल साझेदारीका लागि partnerships.html मा तयारी सूची हेर्नुहोस् र contact.html बाट संस्थाको विवरण पठाउनुहोस्।'
            : 'Visit partnerships.html for our K–12, college, and clinic readiness checklist, then share organization details on contact.html (no student or medical records).',
        };
      }
      return {
        urgent: false,
        reply: ne
          ? 'म नेपाली र अङ्ग्रेजीमा सहयोग गर्न सक्छु। लाइभ AI सर्भर जडान भएपछि सबै प्रकारका खुला प्रश्नहरूको उत्तर अझ विस्तृत रूपमा दिन सकिनेछ। अहिले अभ्यास उपकरण, साझेदारी, सेवा प्रक्रिया वा आपतकालीन नम्बरबारे सोध्नुहोस्।'
          : 'Once the Cloud Run backend (cwn-api) is connected, I can answer open-ended questions with live AI. Right now ask about breathing tools, health guides, partnerships, care flow, or Nepal emergency numbers.',
      };
    };

    const ask = async (raw) => {
      const msg = raw.trim();
      if (!msg) return;
      append(msg, 'user');
      if (input) input.value = '';
      const pending = append(currentLang === 'ne' ? 'जवाफ तयार हुँदैछ…' : 'Thinking…', 'bot');

      try {
        if (API_BASE) {
          const res = await fetch(`${API_BASE}/api/sathi`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: msg, history: history.slice(-6), lang: currentLang }),
          });
          if (!res.ok) throw new Error('API error');
          const data = await res.json();
          pending.textContent = data.reply;
          if (data.urgent) pending.classList.add('urgent');
          if (badge) badge.textContent = data.mode === 'ai' ? (currentLang === 'ne' ? 'लाइभ AI' : 'Live AI') : (data.mode === 'safety' ? (currentLang === 'ne' ? 'आपतकालीन सहायता' : 'Safety alert') : (currentLang === 'ne' ? 'मार्गदर्शक मोड' : 'Guide mode'));
          history.push({ role: 'user', text: msg }, { role: 'model', text: data.reply });
          return;
        }
      } catch {}

      const fb = localFallback(msg);
      pending.textContent = fb.reply;
      if (fb.urgent) pending.classList.add('urgent');
      history.push({ role: 'user', text: msg }, { role: 'model', text: fb.reply });
    };

    form?.addEventListener('submit', (e) => { e.preventDefault(); ask(input?.value || ''); });
    chips.forEach((c) => c.addEventListener('click', () => ask(c.textContent || '')));
    resetBtn?.addEventListener('click', setWelcome);
    onLangChangeHooks.push(setWelcome);
    setWelcome();
  }

  // -------------------------------------------------------
  // CONTACT FORM (contact.html) -> Cloud Run Firestore API + fallback
  // -------------------------------------------------------
  const connectForm = document.getElementById('connect-form');
  if (connectForm) {
    const roleSelect = document.getElementById('connect-role');
    const roleParam = new URLSearchParams(location.search).get('role');
    if (roleSelect && roleParam) {
      const map = {
        school: 'School or college representative',
        hospital: 'Hospital or clinic representative',
        clinician: 'Clinician or care provider',
        student: 'Student or patient',
      };
      if (map[roleParam]) roleSelect.value = map[roleParam];
    }

    const fb = document.getElementById('connect-feedback');
    const preview = document.getElementById('inquiry-preview');
    const previewText = document.getElementById('inquiry-preview-text');
    const mailtoLink = document.getElementById('mailto-inquiry-link');
    const copyBtn = document.getElementById('copy-inquiry-btn');
    const submitBtn = document.getElementById('connect-submit');
    let lastBody = '';

    const showFeedback = (state, text) => {
      if (!fb) return;
      fb.hidden = !text;
      fb.dataset.state = state;
      fb.textContent = text;
    };

    connectForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(connectForm);
      const payload = {
        first: String(fd.get('first') || '').trim(),
        last: String(fd.get('last') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        role: String(fd.get('role') || '').trim(),
        organization: String(fd.get('organization') || '').trim(),
        message: String(fd.get('message') || '').trim(),
        lang: currentLang,
      };
      if (!payload.first || !payload.last || !payload.email || !payload.role) {
        return showFeedback('error', currentLang === 'ne' ? 'कृपया नाम, इमेल र परिचय अनिवार्य भर्नुहोस्।' : 'Please enter your first name, last name, email, and role.');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        return showFeedback('error', currentLang === 'ne' ? 'कृपया मान्य इमेल ठेगाना लेख्नुहोस्।' : 'Please enter a valid email address.');
      }

      const subject = `Connect Well Nepal inquiry: ${payload.role}`;
      const bodyText = [
        `Name: ${payload.first} ${payload.last}`,
        `Email: ${payload.email}`,
        `Role: ${payload.role}`,
        payload.organization ? `Organization: ${payload.organization}` : null,
        payload.message ? `\nMessage:\n${payload.message}` : null,
      ].filter(Boolean).join('\n');
      lastBody = bodyText;

      if (API_BASE) {
        try {
          if (submitBtn) submitBtn.disabled = true;
          showFeedback('success', currentLang === 'ne' ? 'पठाइँदैछ…' : 'Sending your inquiry…');
          const res = await fetch(`${API_BASE}/api/inquiries`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!res.ok) throw new Error('Failed');
          const out = await res.json();
          connectForm.reset();
          if (preview) preview.hidden = true;
          showFeedback(
            'success',
            currentLang === 'ne'
              ? `धन्यवाद! तपाईंको सन्देश सुरक्षित रूपमा प्राप्त भयो (सन्दर्भ: ${out.id}).`
              : `Thank you! Your inquiry has been saved (ref: ${out.id}). We will follow up by email.`
          );
          return;
        } catch {
          showFeedback('error', currentLang === 'ne' ? 'सर्भरमा पठाउन सकिएन। तलबाट इमेल वा कपी प्रयोग गर्नुहोस्।' : 'Could not reach the server right now. You can still send or copy your draft below.');
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      } else {
        showFeedback(
          'success',
          currentLang === 'ne'
            ? 'तपाईंको सन्देश तयार छ। तल “इमेल एपमा खोल्नुहोस्” वा “पाठ कपी गर्नुहोस्” प्रयोग गर्नुहोस्।'
            : 'Your inquiry draft is ready below. Click “Open in email app” or copy the text to send to connectwellnepal@gmail.com.'
        );
      }

      if (mailtoLink) mailtoLink.href = `mailto:connectwellnepal@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      if (previewText) previewText.textContent = bodyText;
      if (preview) preview.hidden = false;
    });

    copyBtn?.addEventListener('click', async () => {
      if (!lastBody) return;
      try { await navigator.clipboard.writeText(lastBody); copyBtn.textContent = t('res.copied'); } catch {}
      setTimeout(() => { copyBtn.textContent = t('con.copy'); }, 1800);
    });
  }

  // Initial translation pass
  applyLang(currentLang);
})();
