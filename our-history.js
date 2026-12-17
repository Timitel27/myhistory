/* ============================================================
   «НАША ИСТОРИЯ» — логика
   Разделы: замок, счётчик, небо и частицы, чаты, фото и
   лайтбокс, видео-плеер, аудио-плеер, карта, письмо,
   пасхалки (леопардик, сердечко), лапки.
   ============================================================ */

'use strict';

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {

  /* =====================================================
     ДАННЫЕ ДЛЯ ЗАПОЛНЕНИЯ (поменяешь на свои)
     ===================================================== */

  /* Дата начала отношений: 17 июня 2026, 23:44 */
  const START_DATE = new Date(2026, 5, 17, 23, 44, 0);

  /* Ответы на вопросы замка. Проверка — «содержит подстроку»,
     регистр не важен. Можно перечислить варианты через | */
  const LOCK_ANSWERS = [
    /17.*(06|6\.[06]|июн)|июн.*17|17\.0?6/i,   // «17 июня», «17.06.2026» и т.п.
    /леопард/i,                                  // «Леопардик», «леопардесса»
    /план/i 
  ];
  const LOCK_HINTS = [
    'Подсказка: летний вечер, парк, почти полночь…',
    'Подсказка: это зверь в пятнах 🐆',
    'Подсказка: у меня на тебя есть особые…'
  ];

  /* Чат 27 мая (можно дополнить её репликой с from: 'she') */
  const SCRIPT_MAY = [
    { from: 'he', text: 'Я тебя люблю',                time: '23:25' },
    { from: 'she', text: 'Пипец)',                time: '1:29' },
    { from: 'he', text: 'Сам в шоке',      time: '7:01' },
    { from: 'he', text: 'Извини, ерунду написал',      time: '7:02' },
    { from: 'she', text: 'Поняла',                 time: '8:48' },
    { from: 'he', text: 'Хотя знаешь, от слов не отказываюсь😅',      time: '8:50' },/* Добавь её ответ: { from: 'she', text: '…', time: '23:27' } */
  ];

  /* Чат 13 июня — ВПИШИ СВОИ СООБЩЕНИЯ ЗДЕСЬ.
     from: 'he' — слева, 'she' — справа */
  const SCRIPT_JUNE = [
    { from: 'he',  text: 'Я вот знаешь чё подумал',  time: '11:19' },
    { from: 'he', text: 'Помнишь, после ссоры, когда мы чуть не разошлись...',             time: '11:19' },
    { from: 'he',  text: 'Ты спросила: "Ты так просто и уйдешь?" И после этого всё наладилось' ,  time: '11:19' },
    { from: 'she', text: 'Ну', time: '11:19' },
    { from: 'he',  text: 'Дак вот, как на счёт сегодня погулять?)' ,  time: '11:20' },
    { from: 'she', text: 'Не знаю', time: '11:21' },
    { from: 'he', text: 'Ну вот, давай тогда, до вечера подумай. Я тебе часов в 7-8 позвоню)', time: '11:21' },
    { from: '', text: '', time: '' },
    { from: 'she', text: 'Ну окей', time: '11:22' }
  ];
  /* Записки леопардика — впиши свои тексты.
     === LEOPARD HUNT v1: по одной записке на каждого из 5 леопардиков === */
  const LEOPARD_NOTES = [
    'Записка 1 — А ведь когда-то, мы даже не думали, что будем вместе',
    'Записка 2 — Это наши первые пол года, впереди ещё много-много всего!',
    'Записка 3 — Ты у меня самая лучшая!',
    'Записка 4 — Я тебя люблю',
    'Записка 5 — Спасибо тебе, что ты у меня есть'
  ];

  /* Карточки карты мест */
  const PLACES = {
    school:   { title: 'Школа',      text: '"Вместе" — с 1 класса. Но вместе - только пол года' },
    waltz:  { title: 'Последний звонок',    text: 'Момент, который казался точкой невозврата' },
    stadium:    { title: 'Стадион "Спартак"', text: 'Наверное, ты мне не нравишься». Я аж побледнел — но сказал, что мне без разницы.' },
    park:     { title: 'Парк Белинского',       text: '17 июня 2026, 23:44. Долгий разговор — и мы стали нами.' },
    road:     { title: 'Дорога домой', text: '2 июля 2026. Наш первый поцелуй, который запомнился надолго' }
  };

  /* Частицы по фазам неба */
  const PARTICLES_BY_PHASE = {
    dawn:     ['petal', 6],  winter: ['snow', 14], spring: ['petal', 12],
    waltz:    ['snow', 10],  midnight: ['star', 12], day: ['petal', 8],
    gray:     [null, 0],     clearing: ['petal', 8], sunset: ['firefly', 12],
    road:     ['spark', 14], starry: ['star', 16],   mapday: ['petal', 5],
    love:     ['heart', 8]
  };

  /* =====================================================
     ЗАМОК
     ===================================================== */
  const lock = document.getElementById('lock');
  const steps = lock.querySelectorAll('.lock__step');
  const bgAudio = document.getElementById('bgAudio');
  let currentStep = 0;

  function showStep(n) {
    steps.forEach(s => s.classList.toggle('is-active', +s.dataset.step === n));
    currentStep = n;
    const input = document.getElementById('lockInput' + n);
    if (input) input.focus();
  }

  function tryStep(n) {
    const input = document.getElementById('lockInput' + n);
    const errEl = lock.querySelectorAll('.lock__error')[n];
    const hintEl = lock.querySelectorAll('.lock__hint')[n];
    const value = input.value.trim();

    if (LOCK_ANSWERS[n].test(value)) {
      if (n < steps.length - 1) {
        showStep(n + 1);
      } else {
        unlock();
      }
    } else {
      input.classList.remove('shake');
      void input.offsetWidth; /* перезапуск анимации */
      input.classList.add('shake');
      errEl.textContent = 'Не то. Подумай ещё 🙂';
      hintEl.hidden = false;
    }
  }

  function unlock() {
    lock.classList.add('is-open');
    document.body.classList.remove('is-locked');
    /* Музыка стартует после последнего клика пользователя —
       браузер это разрешает */
    bgAudio.play().then(() => {
      audioPlayBtn.textContent = '⏸';
    }).catch(() => {
      /* если браузер всё же запретил — плеер останется под ручной запуск */
    });
  }

  lock.querySelectorAll('.lock__btn').forEach(btn => {
    btn.addEventListener('click', () => tryStep(+btn.dataset.check));
  });
  lock.querySelectorAll('.lock__input').forEach(input => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') tryStep(+input.id.slice(-1));
    });
  });
  showStep(0);

  /* =====================================================
     СЧЁТЧИК (17 июня 2026, 23:44)
     ===================================================== */
  function tickTimer() {
    const diff = Date.now() - START_DATE.getTime();
    if (diff < 0) return;
    const totalMinutes = Math.floor(diff / 60000);
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;
    [['tDays', days], ['tHours', hours], ['tMinutes', minutes],
     ['bDays', days], ['bHours', hours], ['bMinutes', minutes]]
      .forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el && el.textContent !== String(val)) el.textContent = val;
      });
    const dayNum = document.getElementById('dayNumber');
    if (dayNum) dayNum.textContent = days + 1;
  }
  tickTimer();
  setInterval(tickTimer, 5000);

  /* =====================================================
     НЕБО И ЧАСТИЦЫ
     ===================================================== */
  const sky = document.getElementById('sky');
  const particlesBox = document.getElementById('particles');
  const chapters = document.querySelectorAll('[data-sky]');
  const isMobile = window.matchMedia('(max-width: 720px)').matches;

  /* === WOW v1: постоянные лепестки — летят всегда, цвет плавно
     меняется по фазе неба. Слой под контентом глав (z-index 1),
     поэтому текст и фото не перекрывает. === */
  const wowPetalsBox = document.createElement('div');
  wowPetalsBox.className = 'wow-petals';
  wowPetalsBox.setAttribute('aria-hidden', 'true');
  wowPetalsBox.dataset.phase = 'dawn';
  document.body.appendChild(wowPetalsBox);
  (function makeWowPetals() {
    const n = isMobile ? 10 : 16;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span');
      p.className = 'wow-petal';
      p.style.left = (Math.random() * 100) + '%';
      const dur = 11 + Math.random() * 9;
      p.style.animationDuration = dur + 's';
      /* отрицательная задержка — лепестки уже в воздухе при загрузке */
      p.style.animationDelay = (-Math.random() * dur) + 's';
      const size = 10 + Math.random() * 10;
      p.style.width = size + 'px';
      p.style.height = (size * 1.3) + 'px';
      frag.appendChild(p);
    }
    wowPetalsBox.appendChild(frag);
  })();

  function spawnParticles(phase) {
    if (!particlesBox) return;
    particlesBox.innerHTML = '';
    particlesBox.dataset.phase = phase; /* === WOW v1: хук цвета лепестков по фазе === */
    if (wowPetalsBox) wowPetalsBox.dataset.phase = phase; /* === WOW v1: плавная смена цвета постоянных лепестков === */
    const [type, base] = PARTICLES_BY_PHASE[phase] || [null, 0];
    if (!type) return;
    const count = isMobile ? Math.ceil(base * 0.6) : base;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'pt pt--' + type;
      p.style.left = (Math.random() * 100) + '%';
      const dur = type === 'star' ? (2 + Math.random() * 3) : (9 + Math.random() * 9);
      p.style.animationDuration = dur + 's';
      p.style.animationDelay = (Math.random() * 10) + 's';
      if (type === 'heart' || type === 'petal' || type === 'snow') {
        const size = type === 'heart' ? (14 + Math.random() * 14) : (7 + Math.random() * 9);
        p.style.fontSize = size + 'px';
      }
      fragment.appendChild(p);
    }
    particlesBox.appendChild(fragment);
  }

  const skyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const phase = entry.target.dataset.sky;
        sky.dataset.phase = phase;
        spawnParticles(phase);
      }
    });
  }, { threshold: 0.5 });
  chapters.forEach(ch => skyObserver.observe(ch));
  spawnParticles('dawn');

  /* =====================================================
     ПОЯВЛЕНИЕ БЛОКОВ
     ===================================================== */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });
  document.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));

  /* =====================================================
     ЧАТЫ
     ===================================================== */
  function makeBubble(msg) {
    const b = document.createElement('div');
    b.className = 'bubble bubble--' + msg.from;
    const span = document.createElement('span');
    span.textContent = msg.text;
    const time = document.createElement('span');
    time.className = 'bubble__time';
    time.textContent = msg.time;
    b.append(span, time);
    return b;
  }

  function playChat(box, script, tokenBox) {
    const token = ++tokenBox.v;
    box.innerHTML = '';
    script.forEach((msg, i) => {
      setTimeout(() => {
        if (token !== tokenBox.v) return;
        const showTyping = i > 0 && script[i - 1].from !== msg.from;
        const typingTime = Math.min(2200, 400 + msg.text.length * 26);

        const run = () => {
          box.appendChild(makeBubble(msg));
          box.scrollTop = box.scrollHeight;
        };
        if (showTyping) {
          const t = document.createElement('div');
          t.className = 'typing';
          t.innerHTML = '<span></span><span></span><span></span>';
          box.appendChild(t);
          box.scrollTop = box.scrollHeight;
          setTimeout(() => {
            if (token !== tokenBox.v) return;
            t.remove();
            run();
          }, typingTime);
        } else {
          run();
        }
      }, i * 1200);
    });
  }

  const chatMay = document.getElementById('chatMay');
  if (chatMay) {
    const tokenBox = { v: 0 };
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { playChat(chatMay, SCRIPT_MAY, tokenBox); obs.unobserve(chatMay); }
      });
    }, { threshold: 0.35 });
    obs.observe(chatMay);
  }

  const chatJune = document.getElementById('chatJune');
  const replayBtn = document.getElementById('chatReplay');
  if (chatJune) {
    const tokenBox = { v: 0 };
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { playChat(chatJune, SCRIPT_JUNE, tokenBox); obs.unobserve(chatJune); }
      });
    }, { threshold: 0.35 });
    obs.observe(chatJune);
    if (replayBtn) replayBtn.addEventListener('click', () => playChat(chatJune, SCRIPT_JUNE, tokenBox));
  }

  /* =====================================================
     ФОТО: ЗАГРУЗКА + ЛАЙТБОКС
     ===================================================== */
  /* Если файл data-photo существует — подставляем его как фон;
     если нет — остаётся RGB-заглушка */
  document.querySelectorAll('.photo__img[data-photo]').forEach(el => {
    if (el.tagName !== 'DIV') return; /* <img> уже показывает файл сам */
    const src = el.dataset.photo;
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url('${src}')`;
      el.style.animation = 'none';
    };
    img.src = src; /* при ошибке ничего не делаем — градиент жив */
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');

  document.querySelectorAll('.photo').forEach(photo => {
    photo.addEventListener('click', () => {
      const imgEl = photo.querySelector('img.photo__img');
      const divEl = photo.querySelector('.photo__img');
      const capEl = photo.querySelector('.photo__caption');
      lightboxImg.style.backgroundImage = imgEl
        ? `url('${imgEl.getAttribute('src')}')`
        : getComputedStyle(divEl).backgroundImage;
      lightboxCaption.textContent = capEl ? capEl.textContent : '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  /* =====================================================
     ВИДЕО-ПЛЕЕР (вальс)
     ===================================================== */
  const video = document.getElementById('waltzVideo');
  const videoPlay = document.getElementById('videoPlay');
  const videoBigPlay = document.getElementById('videoBigPlay');
  const videoMute = document.getElementById('videoMute');
  const videoSeek = document.getElementById('videoSeek');
  const videoTime = document.getElementById('videoTime');

  function fmt(sec) {
    if (!isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ':' + String(s).padStart(2, '0');
  }

  if (video) {
    const toggleVideo = () => {
      if (video.paused) { video.play(); videoBigPlay.hidden = true; }
      else { video.pause(); videoBigPlay.hidden = false; }
    };
    videoPlay.addEventListener('click', toggleVideo);
    videoBigPlay.addEventListener('click', toggleVideo);
    video.addEventListener('click', toggleVideo);

    video.addEventListener('play',  () => videoPlay.textContent = '⏸');
    video.addEventListener('pause', () => videoPlay.textContent = '▶');

    videoMute.addEventListener('click', () => {
      video.muted = !video.muted;
      videoMute.textContent = video.muted ? '🔇' : '🔊';
    });

    video.addEventListener('loadedmetadata', () => {
      videoTime.textContent = '0:00 / ' + fmt(video.duration);
    });
    video.addEventListener('timeupdate', () => {
      if (video.duration) {
        videoSeek.value = (video.currentTime / video.duration) * 100;
        videoTime.textContent = fmt(video.currentTime) + ' / ' + fmt(video.duration);
      }
    });
    /* Перемотка пальцем/мышью */
    let seeking = false;
    videoSeek.addEventListener('input', () => {
      seeking = true;
      if (video.duration) {
        video.currentTime = (videoSeek.value / 100) * video.duration;
      }
    });
    videoSeek.addEventListener('change', () => { seeking = false; });
  }

  /* =====================================================
     АУДИО-ПЛЕЕР (внизу экрана)
     ===================================================== */
  const audioPlayBtn = document.getElementById('audioPlay');
  const audioRestart = document.getElementById('audioRestart');
  const audioSeek = document.getElementById('audioSeek');
  const audioTime = document.getElementById('audioTime');
  let audioSeeking = false;

  audioPlayBtn.addEventListener('click', () => {
    if (bgAudio.paused) { bgAudio.play(); audioPlayBtn.textContent = '⏸'; }
    else { bgAudio.pause(); audioPlayBtn.textContent = '▶'; }
  });
  audioRestart.addEventListener('click', () => {
    bgAudio.currentTime = 0;
    bgAudio.play();
    audioPlayBtn.textContent = '⏸';
  });
  bgAudio.addEventListener('loadedmetadata', () => {
    audioTime.textContent = '0:00 / ' + fmt(bgAudio.duration);
  });
  bgAudio.addEventListener('timeupdate', () => {
    if (bgAudio.duration) {
      audioSeek.value = (bgAudio.currentTime / bgAudio.duration) * 100;
      audioTime.textContent = fmt(bgAudio.currentTime) + ' / ' + fmt(bgAudio.duration);
    }
  });
  audioSeek.addEventListener('input', () => {
    if (bgAudio.duration) bgAudio.currentTime = (audioSeek.value / 100) * bgAudio.duration;
  });

  /* Кружок в главе 22:44 крутится, пока играет музыка */
  const nowPlaying = document.querySelector('.now-playing');
  bgAudio.addEventListener('play',  () => nowPlaying && nowPlaying.classList.add('is-playing'));
  bgAudio.addEventListener('pause', () => nowPlaying && nowPlaying.classList.remove('is-playing'));

  /* =====================================================
     КАРТА МЕСТ
     ===================================================== */
  const map = document.querySelector('.map');
  const mapCard = document.getElementById('mapCard');
  const mapCardTitle = document.getElementById('mapCardTitle');
  const mapCardText = document.getElementById('mapCardText');

  if (map) {
    const route = document.getElementById('routePath');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { map.classList.add('is-drawn'); obs.unobserve(map); }
      });
    }, { threshold: 0.3 });
    obs.observe(map);

    map.querySelectorAll('.map__point').forEach(point => {
      point.addEventListener('click', () => {
        const place = PLACES[point.dataset.place];
        if (!place) return;
        mapCardTitle.textContent = place.title;
        mapCardText.textContent = place.text;
        mapCard.hidden = false;
      });
    });
  }

  /* =====================================================
     ПИСЬМО: РУКОПИСНОЕ ПОЯВЛЕНИЕ
     ===================================================== */
  const letter = document.getElementById('letter');
  if (letter) {
    const p = letter.querySelector('.letter__text');
    /* Разбиваем на слова+буквы: пробелы сохраняем */
    const words = p.textContent.split(' ');
    p.innerHTML = '';
    let idx = 0;
    words.forEach((word, wi) => {
      const w = document.createElement('span');
      w.className = 'w'; w.style.whiteSpace = 'nowrap';
      [...word].forEach(ch => {
        const s = document.createElement('span');
        s.textContent = ch;
        s.style.animationDelay = (idx * 0.055) + 's';
        w.appendChild(s);
        idx++;
      });
      p.appendChild(w);
      if (wi < words.length - 1) {
        const sp = document.createElement('span');
        sp.innerHTML = '&nbsp;';
        p.appendChild(sp);
      }
    });
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          letter.classList.add('is-writing');
          obs.unobserve(letter);
        }
      });
    }, { threshold: 0.4 });
    obs.observe(letter);
  }

  /* Росчерк */
  const sign = document.getElementById('sign');
  if (sign) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { sign.classList.add('is-drawn'); obs.unobserve(sign); }
      });
    }, { threshold: 0.5 });
    obs.observe(sign);
  }

  /* =====================================================
     ПАСХАЛКА 1: СЕРДЕЧКО → САЛЮТ
     ===================================================== */
  const heartBtn = document.getElementById('heartBtn');
  const loveOverlay = document.getElementById('loveOverlay');
  let loveTimer = null;

  heartBtn.addEventListener('click', () => {
    /* Салют из сердечек от кнопки */
    for (let i = 0; i < 18; i++) {
      const h = document.createElement('span');
      h.className = 'fly-heart';
      h.textContent = ['♥', '💖', '💕'][i % 3];
      h.style.left = (60 + Math.random() * 26) + 'vw';
      h.style.bottom = '60px';
      h.style.fontSize = (14 + Math.random() * 22) + 'px';
      h.style.animationDelay = (Math.random() * 0.8) + 's';
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 3400);
    }
    /* Полупрозрачная надпись поверх всего */
    loveOverlay.classList.add('is-open');
    clearTimeout(loveTimer);
    loveTimer = setTimeout(() => loveOverlay.classList.remove('is-open'), 2600);
  });

  /* =====================================================
     ПАСХАЛКА 2: ЛЕОПАРДИК И ЗАПИСКИ
     ===================================================== */
  const leopardBtn = document.getElementById('leopardBtn');
  const leopardNotes = document.getElementById('leopardNotes');
  const leopardList = document.getElementById('leopardList');

  LEOPARD_NOTES.forEach(text => {
    const li = document.createElement('li');
    li.textContent = text;
    leopardList.appendChild(li);
  });
  leopardBtn.addEventListener('click', () => {
    leopardNotes.classList.toggle('is-open');
  });
  document.getElementById('leopardClose').addEventListener('click', () => {
    leopardNotes.classList.remove('is-open');
  });

  /* =====================================================
     ПЛАВНЫЕ ПЕРЕХОДЫ ПО ЯКОРЯМ
     ===================================================== */
  document.querySelectorAll('[data-goto]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

});

/* =====================================================
   === LEOPARD HUNT v1 ===
   Спрятанные леопардики по странице.
   ===================================================== */

/* =====================================================
   === WOW-АНИМАЦИИ v1 ===
   Отдельный слушатель: существующая логика выше не тронута.
   Только transform/opacity, пассивные слушатели, rAF-троттлинг.
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* === STABILIZE v1 === на тач-устройствах/узких экранах параллакс
     заголовков отключён: заголовки не смещаются при скролле и при
     появлении/скрытии адресной строки браузера */
  const noParallax = window.matchMedia('(hover: none), (max-width: 720px)').matches;

  /* --- 1. Линия прогресса просмотра + 2. параллакс заголовков --- */
  const wowProgress = document.getElementById('wowProgress');
  const wowTitles = document.querySelectorAll('.chapter__title, .final__title');
  /* Параллакс включаем только после завершения reveal-перехода,
     иначе инлайн transform конфликтует с transition появления */
  const wowReady = new WeakSet();
  wowTitles.forEach(el => {
    el.addEventListener('transitionend', (e) => {
      if (e.propertyName !== 'transform') return;
      wowReady.add(el);
      el.classList.add('wow-parallax');
    });
  });

  let wowTicking = false;
  function wowFrame() {
    wowTicking = false;
    if (wowProgress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      wowProgress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    if (reduceMotion || noParallax) return;
    const mid = window.innerHeight / 2;
    wowTitles.forEach(el => {
      if (!wowReady.has(el)) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < -60 || r.top > window.innerHeight + 60) return;
      const off = (r.top + r.height / 2 - mid) / mid; /* -1..1 */
      const y = Math.max(-16, Math.min(16, -off * 14));
      el.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
    });
  }
  window.addEventListener('scroll', () => {
    if (!wowTicking) { wowTicking = true; requestAnimationFrame(wowFrame); }
  }, { passive: true });
  wowFrame();

  if (reduceMotion) return; /* дальше — только движковые эффекты */

  /* --- 3. Распускание букв в заголовках глав --- */
  const unfoldObs = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-unfolded');
      unfoldObs.unobserve(en.target);
    });
  }, { threshold: 0.4 });
  wowTitles.forEach(h => {
    const text = h.textContent;
    h.textContent = '';
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch;
      s.style.animationDelay = (0.3 + i * 0.035) + 's';
      h.appendChild(s);
    });
    h.classList.add('title-unfold');
    unfoldObs.observe(h);
  });

  /* --- 4. Тач-след: искра за курсором (десктоп) / сердечко на тап (моб) --- */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer) {
    let lastSpark = 0;
    document.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - lastSpark < 60) return;
      lastSpark = now;
      const s = document.createElement('span');
      s.className = 'wow-spark';
      s.style.left = e.clientX + 'px';
      s.style.top = e.clientY + 'px';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 550);
    }, { passive: true });
  }
  else {
    document.addEventListener('click', (e) => {
      if (document.body.classList.contains('is-locked')) return;
      const t = document.createElement('span');
      t.className = 'wow-tap';
      t.textContent = '♥';
      t.style.left = e.clientX + 'px';
      t.style.top = e.clientY + 'px';
      document.body.appendChild(t);
      setTimeout(() => t.remove(), 700);
    }, { passive: true });
  }
});

// === PHOTO TILT v1 ===
function initPhotoTilt() {
  // Работает только там, где есть мышь — на телефоне наклона не будет,
  // зато ничего не конфликтует со скроллом и тапами
  const isTouch = window.matchMedia('(hover: none)').matches;
  if (isTouch) return;

  const photos = document.querySelectorAll('.photo');
  const MAX_DEG = 8;          // максимальный угол наклона
  const LIFT = 10;            // подъём карточки в px

  photos.forEach(photo => {
    let raf = null;

    const reset = () => {
      photo.style.transition = 'transform .5s cubic-bezier(.2,.9,.3,1.2), box-shadow .5s';
      photo.style.transform = '';
      photo.style.zIndex = '';
    };

    photo.addEventListener('mouseenter', () => {
      photo.style.transition = 'transform .1s ease-out, box-shadow .3s';
      photo.style.zIndex = '10'; // карточка всплывает над соседями
    });

    photo.addEventListener('mousemove', (e) => {
      const rect = photo.getBoundingClientRect();
      // Позиция курсора внутри карточки: -0.5 … 0.5
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;

      if (raf) cancelAnimationFrame(raf); // защита от дёргания: один кадр — одно обновление
      raf = requestAnimationFrame(() => {
        const rotY = (x * MAX_DEG * 2).toFixed(2); // поворот влево-вправо
        const rotX = (-y * MAX_DEG * 2).toFixed(2); // наклон вверх-вниз
        photo.style.transform =
          `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-${LIFT}px) scale(1.03)`;
      });
    });

    photo.addEventListener('mouseleave', reset);
  });
}

document.addEventListener('DOMContentLoaded', initPhotoTilt);

// === HALFYEAR v1 ===
// Оформление «Полгода». Отдельный слушатель: существующая логика не тронута.
document.addEventListener('DOMContentLoaded', () => {
  // 183-й день отсчитывается от 17.06.2026 23:44 — тот же момент в 17.12.2026
  const HALFYEAR_AT = new Date(2026, 11, 17, 23, 44).getTime();

  // Бейдж и строка под счётчиком: класс только добавляется, поэтому fade-in
  // происходит один раз и не мигает
  const markHalfYear = () => {
    if (Date.now() >= HALFYEAR_AT) document.body.classList.add('is-halfyear');
  };
  markHalfYear();

  const section = document.getElementById('halfyear');
  if (!section) return;

  // Искры главы: механизм .pt--spark, но локальный и золотой
  const sparkBox = document.getElementById('hySparks');
  if (sparkBox) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('span');
      s.className = 'pt pt--spark';
      s.style.left = (Math.random() * 100) + '%';
      s.style.animationDuration = (14 + Math.random() * 10) + 's';
      s.style.animationDelay = (-Math.random() * 20) + 's';
      frag.appendChild(s);
    }
    sparkBox.appendChild(frag);
  }

  // Анимация искр идёт только пока глава в зоне видимости
  new IntersectionObserver((entries) => {
    entries.forEach(en => section.classList.toggle('is-live', en.isIntersecting));
  }, { threshold: 0.15 }).observe(section);

  // Салют: один раз за сессию при первом входе в главу
  const store = {
    get() { try { return sessionStorage.getItem('halfyearCelebrated'); } catch (e) { return null; } },
    set() { try { sessionStorage.setItem('halfyearCelebrated', '1'); } catch (e) { /* приватный режим */ } }
  };
  if (store.get()) return;
  new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      obs.disconnect();
      store.set();
      for (let i = 0; i < 14; i++) {
        const h = document.createElement('span');
        h.className = 'fly-heart fly-heart--gold';
        h.textContent = i % 2 ? '✦' : '♥';
        h.style.left = (10 + Math.random() * 80) + 'vw';
        h.style.bottom = (18 + Math.random() * 45) + 'vh';
        h.style.fontSize = (12 + Math.random() * 16) + 'px';
        h.style.animationDuration = '1.5s';
        h.style.animationDelay = (Math.random() * 0.3) + 's';
        document.body.appendChild(h);
        setTimeout(() => h.remove(), 1900);
      }
    });
  }, { threshold: 0.3 }).observe(section);
});

// === HALFYEAR v2 ===
// Временный праздничный режим до 17 декабря. Весь временный декор
// включается классом body.festive и выключается тем же классом.
document.addEventListener('DOMContentLoaded', () => {
  const HALFYEAR = new Date(2026, 11, 17); // месяц 11 = декабрь, счёт с нуля!
  const isHalfyearNow = new Date() >= HALFYEAR;
  const festiveMode = !isHalfyearNow; // чтобы выключить праздничный режим вручную — поставь здесь false
  const halfyearAt = HALFYEAR.getTime();

  const badge = document.querySelector('.timer__badge');
  const sparkBox = document.getElementById('hySparks');
  let wasFestive = false;
  let fadeTimer = null;

  // Дополнительные искры (9–14): CSS прячет их без body.festive
  if (sparkBox && festiveMode) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 6; i++) {
      const s = document.createElement('span');
      s.className = 'pt pt--spark';
      s.style.left = (Math.random() * 100) + '%';
      s.style.animationDuration = (14 + Math.random() * 10) + 's';
      s.style.animationDelay = (-Math.random() * 20) + 's';
      frag.appendChild(s);
    }
    sparkBox.appendChild(frag);
  }

  function setBadge(text, fade) {
    if (!badge || badge.dataset.text === text) return;
    badge.dataset.text = text;
    if (!fade) {
      clearTimeout(fadeTimer);
      badge.classList.remove('is-fading');
      badge.textContent = text;
      return;
    }
    badge.classList.add('is-fading');
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => {
      badge.textContent = text;
      badge.classList.remove('is-fading');
    }, 1000);
  }

  function updateHalfyearMode() {
    const now = Date.now();
    const festiveNow = festiveMode && now < halfyearAt;
    document.body.classList.toggle('festive', festiveNow);
    document.body.classList.toggle('is-halfyear', now >= halfyearAt);

    if (festiveNow) {
      const rem = halfyearAt - now;
      const h = Math.floor(rem / 3600000);
      const m = Math.floor((rem % 3600000) / 60000);
      setBadge('до полугода осталось ' + h + 'ч ' + m + 'мин', false);
    } else if (now >= halfyearAt) {
      // после 17 декабря (или если режим выключен вручную и дата наступила)
      setBadge('…и это только полгода 💛', wasFestive);
    }
    wasFestive = festiveNow;

    // точный переход в полночь, если вкладка открыта
    const msToMidnight = halfyearAt - now;
    if (festiveMode && msToMidnight > 0) {
      setTimeout(updateHalfyearMode, msToMidnight + 50);
    }
  }

  updateHalfyearMode();
  setInterval(updateHalfyearMode, 60000); // живой отсчёт раз в минуту
});

// === SKY FADE v1 ===
// CSS transition не умеет плавно менять linear-gradient (и число
// цветовых остановок у фаз разное), поэтому смену фазы неба делаем
// кроссфейдом: поверх нового фона кладём слой со старым фоном и
// плавно гасим его opacity за 1.6s. Существующая логика фаз не тронута.
document.addEventListener('DOMContentLoaded', () => {
  const skyEl = document.getElementById('sky');
  if (!skyEl) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let prevBg = getComputedStyle(skyEl).backgroundImage;

  new MutationObserver(() => {
    const nextBg = getComputedStyle(skyEl).backgroundImage;
    if (nextBg === prevBg) return;
    if (!reduceMotion) {
      const fade = document.createElement('div');
      fade.className = 'sky-fade';
      fade.setAttribute('aria-hidden', 'true');
      fade.style.backgroundImage = prevBg;
      skyEl.insertAdjacentElement('afterend', fade);
      /* форсируем старт перехода на следующем кадре */
      requestAnimationFrame(() => {
        requestAnimationFrame(() => { fade.style.opacity = '0'; });
      });
      setTimeout(() => fade.remove(), 1700);
    }
    prevBg = nextBg;
  }).observe(skyEl, { attributes: true, attributeFilter: ['data-phase'] });
});

// === THISDAY v1 ===
// Блок «В этот день» (постоянный, в потоке страницы) + анимации главы «Парк».
// Одна проверка даты при загрузке, без setInterval.
document.addEventListener('DOMContentLoaded', () => {
  /* 17 июня 2026, 23:44 — месяц 5 = июнь, счёт с нуля! */
  const STORY_START = new Date(2026, 5, 17, 23, 44);

  const section = document.getElementById('thisday');
  if (section) {
    if (Date.now() >= STORY_START.getTime()) {
      section.classList.add('is-shown'); /* display: flex, но ещё прозрачный */
      /* Через 1,5 с — плавное появление (fade + подъём, 1 с в CSS) */
      setTimeout(() => section.classList.add('is-ready'), 1500);
    }
    /* Иначе секция так и остаётся display:none из CSS — без «прыжка» вёрстки */

    /* Кнопка «Продолжить в парке →»: скроллит data-goto (существующий код),
       здесь только мягкая однократная вспышка заголовка главы */
    const link = section.querySelector('[data-thisday-link]');
    const parkTitle = document.querySelector('#park .chapter__title');
    if (link && parkTitle) {
      link.addEventListener('click', () => {
        parkTitle.classList.remove('is-thisday-flash');
        void parkTitle.offsetWidth; /* перезапуск анимации */
        parkTitle.classList.add('is-thisday-flash');
        setTimeout(() => parkTitle.classList.remove('is-thisday-flash'), 1500);
      });
    }
  }

  /* --- Глава «Парк» --- */
  const park = document.getElementById('park');
  if (!park) return;

  /* Каскад абзацев: задержка по порядку; само появление — существующий data-reveal */
  park.querySelectorAll('.chapter__text, .chapter__big, .park__day, .chapter__whisper')
    .forEach((el, i) => { el.style.transitionDelay = (i * 0.15) + 's'; });

  /* 7 лепестков: падают по синусоиде, старт/стоп — через .is-live */
  const petalsBox = document.createElement('div');
  petalsBox.className = 'park-petals';
  petalsBox.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 7; i++) {
    const p = document.createElement('span');
    p.className = 'park-petal';
    p.style.left = (8 + Math.random() * 84) + '%';
    const dur = 14 + Math.random() * 8;
    p.style.animationDuration = dur + 's';
    /* отрицательная задержка — лепестки уже в воздухе при старте */
    p.style.animationDelay = (-Math.random() * dur) + 's';
    petalsBox.appendChild(p);
  }
  park.appendChild(petalsBox);

  /* Анимации только пока глава в зоне видимости */
  new IntersectionObserver((entries) => {
    entries.forEach(en => park.classList.toggle('is-live', en.isIntersecting));
  }, { threshold: 0.15 }).observe(park);

  /* Салюты: 5 секунд при каждом появлении главы на экране */
  const fwCanvas = park.querySelector('.park-fireworks');
  const fwCtx = fwCanvas.getContext('2d');
  let fwParticles = [], fwTimer = null, fwRaf = null, fwStopTimer = null;

  function fwBurst() {
    const x = fwCanvas.width * (0.15 + Math.random() * 0.7);
    const y = fwCanvas.height * (0.15 + Math.random() * 0.4);
    const hue = Math.floor(Math.random() * 360);
    for (let i = 0; i < 40; i++) {
      const a = (Math.PI * 2 * i) / 40;
      const s = 1.5 + Math.random() * 3;
      fwParticles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, hue });
    }
  }

  function fwFrame() {
    fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
    fwParticles = fwParticles.filter(p => p.life > 0);
    fwParticles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.life -= 0.015;
      fwCtx.globalAlpha = Math.max(p.life, 0);
      fwCtx.fillStyle = 'hsl(' + p.hue + ' 100% 65%)';
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      fwCtx.fill();
    });
    fwCtx.globalAlpha = 1;
    fwRaf = requestAnimationFrame(fwFrame);
  }

  new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        fwCanvas.width = park.clientWidth;
        fwCanvas.height = park.clientHeight;
        park.classList.add('is-fireworks');
        clearInterval(fwTimer);
        fwTimer = setInterval(fwBurst, 350);
        fwBurst();
        if (!fwRaf) fwRaf = requestAnimationFrame(fwFrame);
        clearTimeout(fwStopTimer);
        fwStopTimer = setTimeout(() => {
          clearInterval(fwTimer);
          park.classList.remove('is-fireworks');
          /* дорисовать остывшие искры и остановить цикл */
          setTimeout(() => { cancelAnimationFrame(fwRaf); fwRaf = null; fwParticles = []; }, 2000);
        }, 5000);
      }
    });
  }, { threshold: 0.3 }).observe(park);
});
