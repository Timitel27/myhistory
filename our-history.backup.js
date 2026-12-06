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
    /* /17.*(06|6\.[06]|июн)|июн.*17|17\.0?6/i,   // «17 июня», «17.06.2026» и т.п.
    /леопард/i,                                  // «Леопардик», «леопардесса»
    /план/i */ 
             
    /17/i,   // «17 июня», «17.06.2026» и т.п.
    /л/i,                                  // «Леопардик», «леопардесса»
    /п/i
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
  /* Записки леопардика — впиши свои тексты */
  const LEOPARD_NOTES = [
    'Записка 1 — впиши здесь тёплое воспоминание',
    'Записка 2 — впиши смешной случай',
    'Записка 3 — впиши что-то только про вас двоих'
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

  function spawnParticles(phase) {
    if (!particlesBox) return;
    particlesBox.innerHTML = '';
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
