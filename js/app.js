/* ==========================================================
   Our Monthsary: app logic (content lives in config.js)
   Sections: setup, building the page, media playback,
             scroll behaviour, start screen, finale, init
   ========================================================== */
(function () {
  'use strict';

  /* ---------- Setup ---------- */

  const dom = {
    story:      document.getElementById('story'),
    ambient:    document.getElementById('ambientBackground'),
    audio:      document.getElementById('bgAudio'),
    funnelBar:  document.getElementById('funnelBar'),
    overlay:    document.getElementById('startOverlay'),
    counterNow: document.getElementById('counterCurrent'),
    counterAll: document.getElementById('counterTotal')
  };

  const state = {
    started: false,     // true after the first tap (sound is allowed)
    active: -1,         // index of the memory on screen
    currentSong: ''     // song file currently loaded
  };

  const FUNNEL_MAX = 94;       // bar width (%) at the top of the page
  const FUNNEL_SHRINK = 68;    // how many % it narrows by the bottom
  const PHOTO_TIME = 10000;    // how long a photo stays, in milliseconds

  let nextTimer;               // countdown for photos

  const memories = sortMemories(CONFIG.media, CONFIG.order);
  const total = memories.length;

  function sortMemories(list, order) {
    const byDate = (a, b) => new Date(a.date) - new Date(b.date);
    const sorted = [...list].sort(byDate);
    return order === 'oldest-first' ? sorted : sorted.reverse();
  }

  /* ---------- Building the page ---------- */

  function createEl(tag, props = {}, children = []) {
    const el = Object.assign(document.createElement(tag), props);
    children.forEach(child => el.append(child));
    return el;
  }

  function createMedia(memory) {
    if (memory.type === 'video') {
      return createEl('video', {
        src: memory.src, preload: 'metadata', loop: false, playsInline: true
      });
    }
    return createEl('img', { src: memory.src, alt: memory.title, loading: 'lazy' });
  }

  function createMemorySection(memory, index) {
    const section = createEl('section', { className: 'mem' }, [
      createEl('header', { className: 'header' }, [
        createEl('h1', { className: 'grad', textContent: memory.title }),
        createEl('p',  { className: 'date', textContent: memory.date })
      ]),
      createEl('div', { className: 'media-wrapper' }, [createMedia(memory)])
    ]);
    section.dataset.i = index;
    return section;
  }

  function createFinaleSection() {
    const { title, yesButton, noButton, yesReply } = CONFIG.finale;
    const yes = createEl('button', { id: 'yesBtn', textContent: yesButton });
    const no  = createEl('button', { id: 'noBtn',  textContent: noButton });
    const reply = createEl('p', { id: 'reply', hidden: true, textContent: yesReply });

    const section = createEl('section', { className: 'mem end' }, [
      createEl('h1', { className: 'grad', textContent: title }),
      createEl('div', { className: 'btns' }, [yes, no]),
      reply
    ]);
    section.dataset.i = total;   // the finale sits after the last memory
    return section;
  }

  function renderPage() {
    memories.forEach((m, i) => dom.story.append(createMemorySection(m, i)));
    dom.story.append(createFinaleSection());
    dom.counterAll.textContent = total;
  }

  /* ---------- Media playback ---------- */

  function setAmbient(memory) {
    dom.ambient.classList.add('swap');
    setTimeout(() => {
      const glow = memory.type === 'video'
        ? createEl('video', { src: memory.src, autoplay: true, muted: true, loop: true, playsInline: true })
        : createEl('img',   { src: memory.src, alt: '' });
      dom.ambient.replaceChildren(glow);
      dom.ambient.classList.remove('swap');
    }, 300);
  }

  function pauseAllVideos() {
    dom.story.querySelectorAll('video').forEach(v => v.pause());
  }

  function playVideoFor(index, memory) {
    const video = dom.story.querySelector(`[data-i="${index}"] video`);
    if (!video || !state.started) return;
    video.muted = Boolean(memory.song);   // song memories: mute the video
    video.play().catch(() => {});
  }

  function stopSong() {
    dom.audio.pause();
    state.currentSong = '';
  }

  function playSongFor(memory) {
    if (!memory.song) { stopSong(); return; }

    if (state.currentSong === memory.song) {
      if (state.started) dom.audio.play().catch(() => {});
      return;
    }
    state.currentSong = memory.song;
    dom.audio.src = memory.song;
    dom.audio.onloadedmetadata = () => {
      dom.audio.currentTime = memory.startTime || 0;
      if (state.started) dom.audio.play().catch(() => {});
    };
  }

  /* ---------- Scroll behaviour ---------- */

  function goToNext(fromIndex) {
    if (!state.started || state.active !== fromIndex) return;
    const next = dom.story.querySelector(`[data-i="${fromIndex + 1}"]`);
    if (next) next.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // Videos move on when they end, photos after PHOTO_TIME
  function scheduleNext(index) {
    const video = dom.story.querySelector(`[data-i="${index}"] video`);
    if (video) video.onended = () => goToNext(index);
    else nextTimer = setTimeout(() => goToNext(index), PHOTO_TIME);
  }

  function setActive(index) {
    if (index === state.active) return;
    state.active = index;
    clearTimeout(nextTimer);

    dom.story.querySelectorAll('.mem').forEach(el => {
      el.classList.toggle('active', Number(el.dataset.i) === index);
    });
    pauseAllVideos();

    if (index >= total) { stopSong(); return; }   // finale: silence

    const memory = memories[index];
    dom.counterNow.textContent = index + 1;
    setAmbient(memory);
    playVideoFor(index, memory);
    playSongFor(memory);
    scheduleNext(index);
  }

  function watchMemories() {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) setActive(Number(e.target.dataset.i));
      });
    }, { threshold: 0.6 });

    dom.story.querySelectorAll('.mem').forEach(el => observer.observe(el));
  }

  function updateFunnel() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    dom.funnelBar.style.width = (FUNNEL_MAX - progress * FUNNEL_SHRINK) + '%';
  }

  // Opening screen: the memories drop into a pile, oldest first
  function buildPile() {
    const spots = [[-60,-20,-12], [55,-30,9], [-40,30,7], [50,25,-8], [-15,-35,-4], [25,35,13], [0,0,-3]];
    const byDate = [...CONFIG.media].sort((a, b) => new Date(a.date) - new Date(b.date));
    const pile = createEl('div', { className: 'pile', ariaHidden: 'true' });

    byDate.forEach((m, i) => {
      const media = m.type === 'video'
        ? createEl('video', { src: m.src + '#t=0.5', muted: true, preload: 'metadata', playsInline: true })
        : createEl('img', { src: m.src, alt: '' });
      const card = createEl('div', { className: 'card' }, [media]);
      const [x, y, r] = spots[i % spots.length];
      card.style.setProperty('--x', x + 'px');
      card.style.setProperty('--y', y + 'px');
      card.style.setProperty('--r', r + 'deg');
      card.style.animationDelay = i * 0.3 + 's';
      pile.append(card);
    });
    dom.overlay.prepend(pile);
  }

  /* ---------- Start screen ---------- */

  function open() {
    state.started = true;
    document.body.classList.add('open');
    dom.overlay.style.opacity = '0';

    window.scrollTo({ top: 0, behavior: 'instant' });
    state.active = -1;
    setActive(0);
    updateFunnel();

    setTimeout(() => {
      dom.overlay.style.display = 'none';
      dom.overlay.querySelector('.pile')?.remove();
    }, 800);
  }

  // Tapping a video resumes it if the browser blocked autoplay
  function bindVideoTapResume() {
    dom.story.addEventListener('click', e => {
      const video = e.target.closest('video');
      if (video && video.paused) video.play().catch(() => {});
    });
  }

  /* ---------- Finale ---------- */

  function bindFinale() {
    const yes = document.getElementById('yesBtn');
    const no  = document.getElementById('noBtn');
    const reply = document.getElementById('reply');

    yes.addEventListener('click', () => { reply.hidden = false; });

    function dodge(e) {
      e.preventDefault();
      no.style.position = 'fixed';
      no.style.left = Math.random() * (innerWidth - 90) + 'px';
      no.style.top  = (innerHeight * 0.3 + Math.random() * innerHeight * 0.5) + 'px';
    }
    ['mouseenter', 'click'].forEach(type => no.addEventListener(type, dodge));
    no.addEventListener('touchstart', dodge, { passive: false });
  }

  /* ---------- Init ---------- */

  function init() {
    renderPage();
    buildPile();
    watchMemories();
    bindVideoTapResume();
    bindFinale();

    addEventListener('scroll', updateFunnel, { passive: true });
    updateFunnel();

    dom.overlay.addEventListener('click', open);
  }

  init();
})();