const state = {
  smileScore: 0,
  noAttempts: 0,
  logoTaps: 0,
  heartTaps: 0,
  isMusicOn: true,
  hasSeenCat: false,
  nextQuoteIndex: 0,
};

const quotes = [
  'Every smile looks prettier.',
  'Coffee + You = Better Day.',
  'I promise I\'m trying.',
  'Life feels lighter when you smile.',
  'Good conversations deserve another chance.',
];

const noMessages = [
  '😂 Wrong Button',
  '🥺 Please...',
  '☕ Coffee Treat Included',
  '❤️ Smile Please',
  '😌 Think Again',
  '🤭 Nice Try',
  '😆 Developer Disabled This Button',
  '🥹 Don\'t Do This',
  '💕 Give Me One Chance',
  '😏 Still Trying?',
];

const secretBubbles = [
  '😂 You almost clicked NO',
  '❤️ Developer is watching...',
  '☕ Coffee solves everything.',
  '✨ Tiny magic in the air.',
  '😺 Meow says hi.',
];

const selectors = {
  preloader: document.getElementById('preloader'),
  preloadFill: document.getElementById('preload-fill'),
  continueBtn: document.getElementById('continue-btn'),
  yesBtn: document.getElementById('yes-btn'),
  noBtn: document.getElementById('no-btn'),
  hugBtn: document.getElementById('hug-btn'),
  coffeeBtn: document.getElementById('coffee-btn'),
  stillAngryBtn: document.getElementById('still-angry-btn'),
  coffeeContinueBtn: document.getElementById('coffee-continue-btn'),
  hugContinueBtn: document.getElementById('hug-continue-btn'),
  acceptBtn: document.getElementById('accept-btn'),
  maybeBtn: document.getElementById('maybe-btn'),
  moonToggle: document.getElementById('moon-toggle'),
  musicToggle: document.getElementById('music-toggle'),
  quoteText: document.getElementById('quote-text'),
  smileFill: document.getElementById('smile-fill'),
  meterText: document.getElementById('meter-text'),
  messageModal: document.getElementById('message-modal'),
  modalText: document.getElementById('modal-text'),
  modalCloseBtn: document.getElementById('modal-close-btn'),
  popupBubble: document.getElementById('popup-bubble'),
  logo: document.getElementById('logo'),
  memoryCards: document.getElementById('memory-cards'),
  memoryDetail: document.getElementById('memory-detail'),
  coffeeStatus: document.getElementById('coffee-status'),
};

let audioContext = null;
let musicGain = null;
let musicOscillators = [];
let motionThreshold = 17;
let lastShake = 0;

function init() {
  runPreloader();
  bindEvents();
  scheduleQuoteRotation();
  scheduleRandomPopup();
  updateMeter();
  createFloatingHearts();
  createBackgroundSparkles();
  initAudio();
  initShakeDetection();
}

function runPreloader() {
  let progress = 0;
  const step = () => {
    progress += Math.random() * 14 + 8;
    selectors.preloadFill.style.width = `${Math.min(progress, 100)}%`;
    if (progress < 100) {
      requestAnimationFrame(step);
    } else {
      setTimeout(() => {
        selectors.preloader.classList.remove('active');
        showScreen('screen-1');
      }, 900);
    }
  };
  requestAnimationFrame(step);
}

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach((screen) => {
    screen.classList.toggle('active', screen.id === screenId);
  });
}

function bindEvents() {
  selectors.continueBtn.addEventListener('click', () => {
    incrementSmile();
    playSound('click');
    showScreen('screen-2');
  });

  selectors.yesBtn.addEventListener('click', () => {
    incrementSmile();
    playSound('success');
    burstConfetti();
    heartExplosion();
    showScreen('screen-success');
    ensureMusic();
  });

  selectors.noBtn.addEventListener('mouseover', handleNoAttempt);
  selectors.noBtn.addEventListener('touchstart', handleNoAttempt);
  selectors.noBtn.addEventListener('click', (event) => event.preventDefault());

  selectors.hugBtn.addEventListener('click', () => {
    incrementSmile();
    playSound('pop');
    showScreen('screen-hug');
  });

  selectors.coffeeBtn.addEventListener('click', () => {
    incrementSmile();
    playSound('pop');
    showScreen('screen-coffee');
    selectors.coffeeStatus.textContent = 'Loading...';
    setTimeout(() => {
      selectors.coffeeStatus.textContent = 'Mood Improved ✔';
      playSound('success');
    }, 1800);
  });

  selectors.coffeeContinueBtn.addEventListener('click', () => {
    incrementSmile();
    showScreen('screen-memory');
  });

  selectors.hugContinueBtn.addEventListener('click', () => {
    incrementSmile();
    showScreen('screen-memory');
  });

  selectors.stillAngryBtn.addEventListener('click', () => {
    showMessage('Error 404 — Anger Not Found 😂❤️', true);
    setTimeout(() => {
      showScreen('screen-final');
    }, 2200);
  });

  selectors.acceptBtn.addEventListener('click', () => {
    playSound('success');
    heartRain();
    setTimeout(() => {
      showScreen('screen-letter');
    }, 1200);
  });

  selectors.maybeBtn.addEventListener('mouseover', moveMaybeButton);
  selectors.maybeBtn.addEventListener('touchstart', moveMaybeButton);
  selectors.maybeBtn.addEventListener('click', (event) => event.preventDefault());

  selectors.moonToggle.addEventListener('click', () => {
    document.body.classList.toggle('night-mode');
    const night = document.body.classList.contains('night-mode');
    selectors.moonToggle.textContent = night ? '🌙 ON' : '🌙';
    showPopup(night ? 'Moon mode activated... 🌙❤️' : 'Daylight magic restored.');
    incrementSmile();
  });

  selectors.musicToggle.addEventListener('click', () => {
    state.isMusicOn = !state.isMusicOn;
    selectors.musicToggle.textContent = state.isMusicOn ? '🎵 ON' : '🎵 OFF';
    selectors.musicToggle.classList.toggle('active', state.isMusicOn);
    toggleMusic(state.isMusicOn);
  });

  selectors.logo.addEventListener('click', () => {
    state.logoTaps += 1;
    if (state.logoTaps >= 5 && !state.hasSeenCat) {
      state.hasSeenCat = true;
      showPopup('😺 Cute cat appears! Meow...', 2600);
      createFloatingCat();
    }
  });

  selectors.memoryCards.addEventListener('click', (event) => {
    const card = event.target.closest('.memory-card');
    if (!card) return;
    const note = card.dataset.note;
    selectors.memoryDetail.textContent = note;
    selectors.memoryDetail.classList.remove('hidden');
    playSound('click');
    createPolaroidPulse(card);
    incrementSmile();
  });

  selectors.modalCloseBtn.addEventListener('click', () => {
    selectors.messageModal.classList.add('hidden');
  });

  document.body.addEventListener('click', (event) => {
    if (event.target.matches('.main-button') || event.target.closest('.main-button')) {
      playSound('hover');
    }
  });
}

function handleNoAttempt(event) {
  state.noAttempts += 1;
  const message = noMessages[state.noAttempts % noMessages.length];
  showPopup(message);
  moveButtonRandomly(event.currentTarget);
  if (state.noAttempts === 10) {
    showMessage('You\'re really stubborn 😂 But I like challenges ❤️', true);
  }
}

function moveButtonRandomly(button) {
  const parent = button.closest('.screen-card');
  const bounds = parent.getBoundingClientRect();
  const btnBounds = button.getBoundingClientRect();
  const maxX = bounds.width - btnBounds.width - 20;
  const maxY = bounds.height - btnBounds.height - 20;
  const randomX = Math.round(Math.random() * maxX);
  const randomY = Math.round(Math.random() * maxY);
  button.style.position = 'absolute';
  button.style.top = `${randomY}px`;
  button.style.left = `${randomX}px`;
}

function moveMaybeButton(event) {
  const button = event.currentTarget;
  const parent = button.closest('.screen-card');
  const bounds = parent.getBoundingClientRect();
  const btnBounds = button.getBoundingClientRect();
  const maxX = bounds.width - btnBounds.width - 20;
  const maxY = bounds.height - btnBounds.height - 20;
  const randomX = Math.round(Math.random() * maxX);
  const randomY = Math.round(Math.random() * maxY);
  button.style.position = 'absolute';
  button.style.top = `${randomY}px`;
  button.style.left = `${randomX}px`;
  showPopup('Nice try... not this time!', 1800);
}

function updateMeter() {
  state.smileScore = Math.min(100, state.smileScore);
  selectors.smileFill.style.width = `${state.smileScore}%`;
  selectors.meterText.textContent = `${state.smileScore}% smiles collected`;
  if (state.smileScore >= 100) {
    burstConfetti();
    showPopup('100% smiles unlocked! ✨');
  }
}

function incrementSmile(amount = 10) {
  state.smileScore += amount;
  updateMeter();
}

function showPopup(message, duration = 1800) {
  selectors.popupBubble.textContent = message;
  selectors.popupBubble.classList.add('show');
  clearTimeout(selectors.popupBubble._timer);
  selectors.popupBubble._timer = setTimeout(() => {
    selectors.popupBubble.classList.remove('show');
  }, duration);
}

function showMessage(message, modal = false) {
  if (modal) {
    selectors.modalText.textContent = message;
    selectors.messageModal.classList.remove('hidden');
  } else {
    showPopup(message);
  }
}

function scheduleQuoteRotation() {
  setInterval(() => {
    state.nextQuoteIndex = (state.nextQuoteIndex + 1) % quotes.length;
    selectors.quoteText.textContent = quotes[state.nextQuoteIndex];
  }, 10000);
}

function scheduleRandomPopup() {
  setInterval(() => {
    const message = secretBubbles[Math.floor(Math.random() * secretBubbles.length)];
    showPopup(message, 2200);
  }, 13500);
}

function initAudio() {
  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    musicGain = audioContext.createGain();
    musicGain.gain.value = 0.12;
    musicGain.connect(audioContext.destination);
    if (state.isMusicOn) {
      startBackgroundMusic();
    }
  } catch (error) {
    console.warn('Audio not supported:', error);
  }
}

function ensureMusic() {
  if (state.isMusicOn && !musicOscillators.length) {
    startBackgroundMusic();
  }
}

function toggleMusic(on) {
  if (on) {
    startBackgroundMusic();
  } else {
    stopBackgroundMusic();
  }
}

function startBackgroundMusic() {
  if (!audioContext || musicOscillators.length) return;
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  const notes = [261.63, 329.63, 392.0, 523.25];
  notes.forEach((frequency, index) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(audioContext.currentTime + index * 0.3);
    osc.stop(audioContext.currentTime + 5);
    musicOscillators.push(osc);
  });
  setTimeout(() => { musicOscillators = []; }, 5200);
}

function stopBackgroundMusic() {
  if (!audioContext) return;
  audioContext.suspend();
  musicOscillators = [];
}

function playSound(type) {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const mapping = {
    click: { freq: 550, duration: 0.08 },
    hover: { freq: 720, duration: 0.05 },
    pop: { freq: 370, duration: 0.16 },
    success: { freq: 420, duration: 0.22 },
  };
  const sound = mapping[type] || mapping.click;
  osc.type = 'triangle';
  osc.frequency.value = sound.freq;
  gain.gain.value = 0.12;
  osc.connect(gain);
  gain.connect(audioContext.destination);
  osc.start(now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + sound.duration);
  osc.stop(now + sound.duration + 0.02);
}

function burstConfetti() {
  for (let i = 0; i < 18; i += 1) {
    const dot = document.createElement('div');
    dot.className = 'confetti-dot';
    const size = Math.random() * 10 + 8;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${50 + (Math.random() - 0.5) * 40}%`;
    dot.style.background = `hsl(${300 + Math.random() * 60}, 100%, 75%)`;
    dot.style.opacity = 0.95;
    dot.style.position = 'fixed';
    dot.style.top = '50%';
    dot.style.borderRadius = '50%';
    dot.style.zIndex = '28';
    document.body.appendChild(dot);
    const duration = 1200 + Math.random() * 400;
    dot.animate([
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
      { transform: `translate(${(Math.random() - 0.5) * 400}px, ${Math.random() * -320 - 160}px) scale(0.5)`, opacity: 0 },
    ], {
      duration,
      easing: 'cubic-bezier(0.25, 0.6, 0.2, 1)',
    });
    setTimeout(() => dot.remove(), duration);
  }
}

function heartExplosion() {
  for (let i = 0; i < 14; i += 1) {
    const heart = document.createElement('div');
    heart.className = 'heart-particle';
    heart.textContent = '💖';
    heart.style.position = 'fixed';
    heart.style.top = '50%';
    heart.style.left = '50%';
    heart.style.fontSize = `${12 + Math.random() * 14}px`;
    heart.style.opacity = '0.8';
    heart.style.zIndex = '28';
    document.body.appendChild(heart);
    const dx = (Math.random() - 0.5) * 500;
    const dy = -180 - Math.random() * 260;
    const rotate = Math.random() * 360;
    heart.animate([
      { transform: 'translate(-50%, -50%) scale(0.8) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(1.2) rotate(${rotate}deg)`, opacity: 0 },
    ], {
      duration: 1200,
      easing: 'ease-out',
    });
    setTimeout(() => heart.remove(), 1200);
  }
}

function heartRain() {
  for (let i = 0; i < 22; i += 1) {
    const rain = document.createElement('div');
    rain.className = 'heart-particle';
    rain.textContent = '❤️';
    rain.style.position = 'fixed';
    rain.style.top = '-20px';
    rain.style.left = `${Math.random() * 100}%`;
    rain.style.fontSize = `${16 + Math.random() * 18}px`;
    rain.style.opacity = '0.9';
    rain.style.zIndex = '28';
    document.body.appendChild(rain);
    const duration = 2400 + Math.random() * 1000;
    rain.animate([
      { transform: 'translateY(0)', opacity: 0.9 },
      { transform: `translateY(${window.innerHeight + 80}px)`, opacity: 0 },
    ], {
      duration,
      easing: 'cubic-bezier(0.3, 0.1, 0.2, 1)',
    });
    setTimeout(() => rain.remove(), duration);
  }
}

function createFloatingHearts() {
  const container = document.createElement('div');
  container.className = 'heart-clouds';
  document.body.appendChild(container);
  for (let i = 0; i < 8; i += 1) {
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.textContent = '💕';
    heart.style.left = `${Math.random() * 95}%`;
    heart.style.top = `${Math.random() * 90}%`;
    heart.style.animationDelay = `${Math.random() * 5}s`;
    heart.style.animationDuration = `${6 + Math.random() * 5}s`;
    container.appendChild(heart);
  }
}

function createBackgroundSparkles() {
  const container = document.createElement('div');
  container.className = 'sparkle-clouds';
  document.body.appendChild(container);
  for (let i = 0; i < 12; i += 1) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle-dot';
    sparkle.style.left = `${Math.random() * 100}%`;
    sparkle.style.top = `${Math.random() * 100}%`;
    sparkle.style.animationDelay = `${Math.random() * 8}s`;
    sparkle.style.animationDuration = `${3 + Math.random() * 5}s`;
    container.appendChild(sparkle);
  }
}

function createFloatingCat() {
  const cat = document.createElement('div');
  cat.className = 'secret-cat';
  cat.textContent = '😺';
  document.body.appendChild(cat);
  cat.animate([
    { transform: 'translate(-50%, -50%) scale(0)', opacity: 0 },
    { transform: 'translate(-50%, -50%) scale(1.2)', opacity: 1 },
    { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
  ], { duration: 900, easing: 'ease-out' });
  setTimeout(() => cat.remove(), 4200);
}

function createPolaroidPulse(card) {
  card.animate([
    { transform: 'scale(1)', boxShadow: '0 12px 26px rgba(0,0,0,0.12)' },
    { transform: 'scale(1.04)', boxShadow: '0 24px 48px rgba(0,0,0,0.18)' },
    { transform: 'scale(1)', boxShadow: '0 12px 26px rgba(0,0,0,0.12)' },
  ], { duration: 700, easing: 'ease-out' });
}

function initShakeDetection() {
  if (!window.DeviceMotionEvent) return;
  window.addEventListener('devicemotion', (event) => {
    const { x, y, z } = event.accelerationIncludingGravity || {};
    if (!x || !y || !z) return;
    const magnitude = Math.sqrt(x * x + y * y + z * z);
    if (magnitude > motionThreshold && Date.now() - lastShake > 1200) {
      lastShake = Date.now();
      heartRain();
      showPopup('Heart Rain activated! 🌧️❤️', 2200);
      incrementSmile();
    }
  });
}

window.addEventListener('DOMContentLoaded', init);
