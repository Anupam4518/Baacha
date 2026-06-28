"use strict";

/* =========================================
   STATE
   ========================================= */
let isUnlocked = false;
let isMusicPlaying = false;
let isMuted = false;
let isDark = false;
let noClickCount = 0;
let noMoveEnabled = false;
let fireworksActive = false;
let animFrameId = null;
let trailParticles = [];
const MAX_TRAIL = 12;

/* =========================================
   LOADING SCREEN
   ========================================= */
(function runLoading() {
  const bar  = document.getElementById('loading-bar');
  const pct  = document.getElementById('loading-percent');
  const screen = document.getElementById('loading-screen');
  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 4 + 1;
    if (progress >= 100) { progress = 100; clearInterval(interval); }
    bar.style.width = progress + '%';
    pct.textContent  = Math.floor(progress) + '%';
    if (progress === 100) {
      setTimeout(() => screen.classList.add('hidden'), 600);
    }
  }, 40);
})();

/* =========================================
   LOCK SCREEN
   ========================================= */
const lockInput = document.getElementById('lock-input');
lockInput.addEventListener('keydown', e => { if (e.key === 'Enter') checkPassword(); });

function checkPassword() {
  const val = lockInput.value.trim();
  if (val.toLowerCase() === 'boss') {
    const ls = document.getElementById('lock-screen');
    ls.classList.add('hidden');
    isUnlocked = true;
    setTimeout(() => {
      startParticles();
      startTyping();
      startLetter();
      revealObserver.observe(document.body);
      tryAutoplay();
      showToast('Welcome, Baacha! ❤️ Yo timro lagi sano suprise.');
    }, 850);
  } else {
    const popup = document.getElementById('wrong-popup');
    popup.classList.add('show');
    lockInput.value = '';
    lockInput.focus();
  }
}
function closeWrongPopup() {
  document.getElementById('wrong-popup').classList.remove('show');
  lockInput.focus();
}

/* =========================================
   CUSTOM CURSOR + TRAIL
   ========================================= */
const cursor     = document.getElementById('cursor');
const cursorRing = document.getElementById('cursor-ring');

document.addEventListener('mousemove', e => {
  cursor.style.left     = e.clientX + 'px';
  cursor.style.top      = e.clientY + 'px';
  cursorRing.style.left = e.clientX + 'px';
  cursorRing.style.top  = e.clientY + 'px';
  addTrail(e.clientX, e.clientY);
});
document.addEventListener('mousedown', () => {
  cursor.style.transform = 'translate(-50%,-50%) scale(0.7)';
  cursorRing.style.transform = 'translate(-50%,-50%) scale(0.75)';
});
document.addEventListener('mouseup', () => {
  cursor.style.transform = 'translate(-50%,-50%) scale(1)';
  cursorRing.style.transform = 'translate(-50%,-50%) scale(1)';
});

// Hover on interactive elements
document.querySelectorAll('button, a, input, textarea, [onclick]').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.width = '28px';
    cursor.style.height = '28px';
    cursorRing.style.width = '54px';
    cursorRing.style.height = '54px';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.width = '18px';
    cursor.style.height = '18px';
    cursorRing.style.width = '38px';
    cursorRing.style.height = '38px';
  });
});

function addTrail(x, y) {
  const dot = document.createElement('div');
  dot.classList.add('cursor-trail');
  dot.style.left = x + 'px';
  dot.style.top  = y + 'px';
  document.body.appendChild(dot);
  trailParticles.push(dot);
  setTimeout(() => {
    dot.style.opacity = '0';
    setTimeout(() => { dot.remove(); trailParticles.shift(); }, 500);
  }, 80);
}

/* =========================================
   SCROLL PROGRESS BAR + BACK TO TOP
   ========================================= */
const progressBar = document.getElementById('progress-bar');
const backTop     = document.getElementById('back-top');
window.addEventListener('scroll', () => {
  const total  = document.documentElement.scrollHeight - window.innerHeight;
  const done   = window.scrollY / total * 100;
  progressBar.style.width = done + '%';
  backTop.classList.toggle('visible', window.scrollY > 400);
  handleScrollReveal();
});
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* =========================================
   DARK MODE
   ========================================= */
function toggleDark() {
  isDark = !isDark;
  document.body.classList.toggle('dark', isDark);
  document.getElementById('dark-btn').textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
  localStorage.setItem('baacha-dark', isDark);
}
// Remember preference
if (localStorage.getItem('baacha-dark') === 'true') toggleDark();

/* =========================================
   MOBILE MENU
   ========================================= */
function toggleMenu() {
  document.getElementById('mobile-menu').classList.toggle('open');
}

/* =========================================
   SCROLL REVEAL (IntersectionObserver)
   ========================================= */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.reveal').forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), i * 100);
      });
    }
  });
}, { threshold: 0.12 });

function handleScrollReveal() {
  document.querySelectorAll('.reveal').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.88) el.classList.add('visible');
  });
  // Timeline
  document.querySelectorAll('.tl-item').forEach((el, i) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.88) {
      setTimeout(() => el.classList.add('visible'), i * 120);
    }
  });
}

/* =========================================
   FLOATING HEARTS + PARTICLES (Canvas)
   ========================================= */
function startParticles() {
  // Floating HTML hearts
  const emojis = ['❤️','🌸','💕','✨','🌺','💖','🌷','💗'];
  setInterval(() => {
    const heart = document.createElement('div');
    heart.classList.add('float-heart');
    heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.bottom = '-10px';
    const dur = 8 + Math.random() * 10;
    heart.style.animationDuration = dur + 's';
    heart.style.fontSize = (0.8 + Math.random() * 1.2) + 'rem';
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), dur * 1000);
  }, 700);

  // Canvas sakura + particles
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');
  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;
  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });

  // Sakura petals
  const petals = Array.from({ length: 30 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    r: 3 + Math.random() * 5, speed: .5 + Math.random() * 1.2,
    drift: (Math.random() - .5) * .6, angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - .5) * .04,
    alpha: .3 + Math.random() * .5,
    color: `hsl(${320 + Math.random() * 30},70%,${75 + Math.random() * 15}%)`
  }));

  // Glowing particles
  const particles = Array.from({ length: 45 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    r: 1 + Math.random() * 2.5,
    vx: (Math.random() - .5) * .5, vy: -(0.2 + Math.random() * .5),
    alpha: Math.random(), fadeDir: Math.random() > .5 ? 1 : -1,
    color: ['#f7afc7','#c8b4e8','#a8d8f0','#ffcce4'][Math.floor(Math.random()*4)]
  }));

  function drawPetal(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = p.alpha;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 1.6, p.r, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);

    petals.forEach(p => {
      p.x += p.drift;
      p.y += p.speed;
      p.angle += p.spin;
      if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
      drawPetal(ctx, p);
    });

    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      p.alpha += p.fadeDir * 0.008;
      if (p.alpha > .9 || p.alpha < 0.05) p.fadeDir *= -1;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.fill();
      ctx.restore();
    });

    // Fireworks if active
    if (fireworksActive) drawFireworks(ctx);

    requestAnimationFrame(loop);
  }
  loop();
}
/* =========================================
   PHOTO GALLERY (NO LOOP VERSION)
   ========================================= */

(function buildGallery() {
  const grid = document.getElementById('gallery-grid');

  const labels = [
    'A Precious Moment Ai',
    'Anime Universe',
    'Katilana teri aakhe',
    'Our Story',
    'Heart Feels',
    'Perfect Day'
  ];

  // 1st image
  const item1 = document.createElement('div');
  item1.classList.add('gallery-item');
  item1.innerHTML = `
    <img src="g.jpeg" alt="Photo 1" loading="lazy">
    <div class="gallery-overlay">📷 ${labels[0]}</div>
  `;
  item1.addEventListener('click', () => openLightbox("g.jpeg"));
  grid.appendChild(item1);

  // 2nd image
  const item2 = document.createElement('div');
  item2.classList.add('gallery-item');
  item2.innerHTML = `
    <img src="s.jpeg" alt="Photo 2" loading="lazy">
    <div class="gallery-overlay">📷 ${labels[1]}</div>
  `;
  item2.addEventListener('click', () => openLightbox("s.jpeg"));
  grid.appendChild(item2);

  // 3rd image
  const item3 = document.createElement('div');
  item3.classList.add('gallery-item');
  item3.innerHTML = `
    <img src="00.jpeg" alt="Photo 3" loading="lazy">
    <div class="gallery-overlay">📷 ${labels[2]}</div>
  `;
  item3.addEventListener('click', () => openLightbox("00.jpeg"));
  grid.appendChild(item3);

  // 4th image
  const item4 = document.createElement('div');
  item4.classList.add('gallery-item');
  item4.innerHTML = `
    <img src="6.jpeg" alt="Photo 4" loading="lazy">
    <div class="gallery-overlay">📷 ${labels[3]}</div>
  `;
  item4.addEventListener('click', () => openLightbox("6.jpeg"));
  grid.appendChild(item4);

  // 5th image
  const item5 = document.createElement('div');
  item5.classList.add('gallery-item');
  item5.innerHTML = `
    <img src="66.jpeg" alt="Photo 5" loading="lazy">
    <div class="gallery-overlay">📷 ${labels[4]}</div>
  `;
  item5.addEventListener('click', () => openLightbox("66.jpeg"));
  grid.appendChild(item5);

  // 6th image
  const item6 = document.createElement('div');
  item6.classList.add('gallery-item');
  item6.innerHTML = `
    <img src="60.jpeg" alt="Photo 6" loading="lazy">
    <div class="gallery-overlay">📷 ${labels[5]}</div>
  `;
  item6.addEventListener('click', () => openLightbox("60.jpeg"));
  grid.appendChild(item6);

})();




function openLightbox(src) {
  const lb = document.getElementById('lightbox');
  document.getElementById('lightbox-img').src = src;
  lb.classList.add('active');
}
function closeLightbox() {
  document.getElementById('lightbox').classList.remove('active');
}
document.getElementById('lightbox').addEventListener('click', e => {
  if (e.target === document.getElementById('lightbox')) closeLightbox();
});

/* =========================================
   HERO TYPING ANIMATION
   ========================================= */
function startTyping() {
  const lines = [
    "Every line of this website was written especially for you.",
    "",
    "Maybe it is only code…",
    "But every line carries a smile,",
    "a memory,",
    "and a little piece of my heart."
  ];
  const el = document.getElementById('typing-text');
  let lineIndex = 0, charIndex = 0, output = '';

  function type() {
    if (lineIndex >= lines.length) return;
    const line = lines[lineIndex];
    if (charIndex < line.length) {
      output += line[charIndex];
      el.textContent = output;
      charIndex++;
      setTimeout(type, 45);
    } else {
      output += '\n';
      el.textContent = output;
      lineIndex++;
      charIndex = 0;
      setTimeout(type, line.length === 0 ? 100 : 420);
    }
  }
  type();
}

/* =========================================
   LOVE LETTER TYPING
   ========================================= */
function startLetter() {
  const letterContent = `प्रिय Baacha,

तिमीलाई थाहा छ? तिमीले मलाई धेरै बिगारिसक्यौ जस्तो लाग्छ 😌
अब त अरु कसैसँग normal कुरा गर्दा पनि तिम्रो याद आउँछ।

1 April 2026 मा TikTok मा भेट्दा म सोचेको थिएँ “सामान्य साथी होला”…
तर हेर्दा हेर्दै तिमी त मेरो मनभित्र VIP entry लिएर बसिसकेछौ।

तिमी कहिलेकाहीँ अलि attitude देखाउँछौ नि…
तर अचम्म के छ भने, त्यही attitude पनि मलाई cute लाग्छ 😏

हामी बीच झगडा हुँदा पनि म serious हुन खोज्छु…
तर 5 मिनेटमै तिम्रो यादले मेरो गुस्सा reset गरिदिन्छ।

साँचो कुरा के हो भने Baacha…
तिमीले मलाई ignore गर्‍यौ भने म normal हुन सक्दिनँ,
तर तिमीले attention दियौ भने म अझै बिग्रिन सक्छु 😌❤️

अब त तिमी मेरो habit जस्तो भइसकेकी छौ…
छोड्न खोजे पनि सजिलो छैन है।

तर ध्यान देऊ है…
धेरै important कुरा छ —
तिमी मेरो लागि special छौ… अनि यो कुरा तिमीलाई थाहा हुनै पर्छ 😏

— तिमीलाई हल्का tease गर्ने मान्छे 💌`;

  const el  = document.getElementById('letter-text');
  const sig = document.getElementById('letter-sig');
  let i = 0;

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && i === 0) {
      obs.disconnect();
      (function type() {
        if (i < letterContent.length) {
          el.textContent += letterContent[i];
          i++;
          setTimeout(type, i % 5 === 0 ? 55 : 28);
        } else {
          sig.textContent = '❤️';
        }
      })();
    }
  }, { threshold: 0.3 });
  obs.observe(document.getElementById('letter'));
}

/* =========================================
   MUSIC PLAYER
   ========================================= */
const audio = document.getElementById('bg-audio');
audio.volume = 0.5;

function tryAutoplay() {
  audio.play().then(() => {
    isMusicPlaying = true;
    updateMusicBtn();
  }).catch(() => {});
}

function toggleMusic() {
  if (isMusicPlaying) {
    audio.pause();
    isMusicPlaying = false;
  } else {
    audio.play();
    isMusicPlaying = true;
  }
  updateMusicBtn();
}
function updateMusicBtn() {
  const btn  = document.getElementById('play-btn');
  const navB = document.getElementById('music-btn');
  if (btn) btn.textContent = isMusicPlaying ? '⏸ Pause' : '▶ Play';
  if (navB) navB.textContent = isMusicPlaying ? '🎵 Pause' : '🎵 Music';
}
function toggleMute() {
  isMuted = !isMuted;
  audio.muted = isMuted;
  document.getElementById('mute-btn').textContent = isMuted ? '🔇 Unmute' : '🔊 Mute';
}
function setVolume(v) {
  audio.volume = v;
  isMuted = false;
  audio.muted = false;
  document.getElementById('mute-btn').textContent = '🔊 Mute';
}

/* =========================================
   RIPPLE EFFECT
   ========================================= */
function addRipple(e, btn) {
  const rect   = btn.getBoundingClientRect();
  const size   = Math.max(rect.width, rect.height) * 2;
  const x      = e.clientX - rect.left - size / 2;
  const y      = e.clientY - rect.top  - size / 2;
  const ripple = document.createElement('span');
  ripple.classList.add('ripple');
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;`;
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 620);
}
// Auto-bind ripple to all ripple-btns on click
document.addEventListener('click', e => {
  const btn = e.target.closest('.ripple-btn');
  if (btn) addRipple(e, btn);
});

/* =========================================
   YES / NO BUTTONS
   ========================================= */
function handleYes(e, btn) {
  // Celebration!
  fireworksActive = true;
  launchHeartRain();
  document.getElementById('celebration-overlay').classList.add('active');

  // Volume up
  audio.volume = Math.min(1, audio.volume + 0.3);
  document.getElementById('volume-slider').value = audio.volume;

  // Show popup
  setTimeout(() => showPopup(
    '❤️',
    'I knew your heart would choose this.',
    'Thank you for being my Baacha.\nYou made me the happiest person today. ❤️'
  ), 600);

  // Show forever text
  setTimeout(() => {
    document.getElementById('yes-result').classList.add('show');
    showToast('Forever my Baacha! ❤️🎉');
  }, 2000);

  // Disable both buttons
  document.getElementById('surprise-btns').querySelectorAll('button').forEach(b => b.disabled = true);

  // Stop fireworks after a bit
  setTimeout(() => { fireworksActive = false; }, 8000);
}

let noWarned = false;
function handleNo(btn) {
  noClickCount++;
  if (noClickCount === 1 && !noWarned) {
    noWarned = true;
    showPopup(
      '🥺',
      'Think Again…',
      'Sometimes the heart knows the answer before the mind.\nPlease don\'t rush your answer. ❤️'
    );
    return;
  }
  // Make button jump away
  noMoveEnabled = true;
  moveNoBtn(btn);
}

function moveNoBtn(btn) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const bw = btn.offsetWidth  || 120;
  const bh = btn.offsetHeight || 50;
  const x  = Math.random() * (vw - bw - 20) + 10;
  const y  = Math.random() * (vh - bh - 20) + 10;
  btn.style.position = 'fixed';
  btn.style.left     = x + 'px';
  btn.style.top      = y + 'px';
  btn.style.zIndex   = '50000';
  btn.style.transition = 'left .25s, top .25s';
  showToast('🥺 Oops, this button doesn\'t want to be clicked!');
}

// NO button runs away from cursor
document.addEventListener('mousemove', e => {
  const btn = document.getElementById('no-btn');
  if (!noMoveEnabled || !btn) return;
  const rect = btn.getBoundingClientRect();
  const cx   = rect.left + rect.width / 2;
  const cy   = rect.top  + rect.height / 2;
  const dx   = e.clientX - cx;
  const dy   = e.clientY - cy;
  const dist = Math.sqrt(dx*dx + dy*dy);
  if (dist < 130) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let nx = cx - dx * 2;
    let ny = cy - dy * 2;
    nx = Math.max(10, Math.min(vw - btn.offsetWidth  - 10, nx));
    ny = Math.max(10, Math.min(vh - btn.offsetHeight - 10, ny));
    btn.style.left = nx + 'px';
    btn.style.top  = ny + 'px';
  }
});

/* =========================================
   POPUP
   ========================================= */
function showPopup(icon, title, msg) {
  document.getElementById('popup-icon').textContent  = icon;
  document.getElementById('popup-title').textContent = title;
  document.getElementById('popup-msg').textContent   = msg;
  document.getElementById('popup').classList.add('show');
}
function closePopup() {
  document.getElementById('popup').classList.remove('show');
}

/* =========================================
   TOAST
   ========================================= */
function showToast(msg, dur = 3500) {
  const container = document.getElementById('toast-container');
  const toast     = document.createElement('div');
  toast.classList.add('toast');
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 360);
  }, dur);
}

/* =========================================
   FIREWORKS (Canvas)
   ========================================= */
const fwCanvas = document.getElementById('fireworks-canvas');
const fwCtx    = fwCanvas.getContext('2d');
fwCanvas.width  = window.innerWidth;
fwCanvas.height = window.innerHeight;
window.addEventListener('resize', () => {
  fwCanvas.width  = window.innerWidth;
  fwCanvas.height = window.innerHeight;
});

const fireworkParticles = [];

function launchFirework() {
  const x = 100 + Math.random() * (window.innerWidth - 200);
  const y = 80  + Math.random() * (window.innerHeight * 0.5);
  const colors = ['#f7afc7','#c8b4e8','#a8d8f0','#ffcce4','#ffe4f0','#e0c8ff'];
  const count  = 60 + Math.floor(Math.random() * 40);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const speed = 2 + Math.random() * 5;
    fireworkParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1, life: 1,
      decay: 0.015 + Math.random() * 0.015,
      r: 2 + Math.random() * 2.5,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
}

function drawFireworks(ctx) {
  // Draw on fwCanvas, not bgCanvas
  fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
  fireworkParticles.forEach((p, i) => {
    p.x  += p.vx; p.y += p.vy;
    p.vy += 0.06; // gravity
    p.life  -= p.decay;
    p.alpha  = p.life;
    fwCtx.save();
    fwCtx.globalAlpha = Math.max(0, p.alpha);
    fwCtx.beginPath();
    fwCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    fwCtx.fillStyle = p.color;
    fwCtx.shadowBlur = 8; fwCtx.shadowColor = p.color;
    fwCtx.fill();
    fwCtx.restore();
  });
  // Remove dead
  for (let i = fireworkParticles.length - 1; i >= 0; i--) {
    if (fireworkParticles[i].life <= 0) fireworkParticles.splice(i, 1);
  }
  if (fireworksActive) {
    if (Math.random() < 0.06) launchFirework();
  } else {
    fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
  }
}

// Drive fireworks from its own RAF since bgCanvas already has one
(function fwLoop() {
  if (fireworksActive || fireworkParticles.length > 0) drawFireworks(fwCtx);
  requestAnimationFrame(fwLoop);
})();

/* =========================================
   HEART RAIN
   ========================================= */
function launchHeartRain() {
  const hearts = ['❤️','💕','🌸','💖','✨','💗','🌺','💝'];
  let launched = 0;
  const iv = setInterval(() => {
    for (let i = 0; i < 3; i++) {
      const h = document.createElement('div');
      h.classList.add('float-heart');
      h.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      h.style.left = Math.random() * 100 + 'vw';
      h.style.bottom = '-10px';
      const dur = 4 + Math.random() * 5;
      h.style.animationDuration = dur + 's';
      h.style.fontSize = (1 + Math.random() * 2) + 'rem';
      h.style.animationTimingFunction = 'linear';
      document.body.appendChild(h);
      setTimeout(() => h.remove(), dur * 1000);
    }
    launched++;
    if (launched > 40) clearInterval(iv);
  }, 100);
}

/* =========================================
   INIT AFTER DOM READY
   ========================================= */
window.addEventListener('DOMContentLoaded', () => {
  // Initial scroll reveal pass (for elements in view)
  setTimeout(handleScrollReveal, 200);
});

// Keyboard accessibility: enter on lock-input handled above.
// Escape closes lightbox + popup
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeLightbox();
    closePopup();
    closeWrongPopup();
  }
});
