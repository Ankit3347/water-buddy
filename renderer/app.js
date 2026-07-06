(function () {
  const charWrap = document.getElementById('char-wrap');
  const charSvg = document.getElementById('char-svg');
  const bubble = document.getElementById('bubble');
  const hideBtn = document.getElementById('hide-btn');
  const gearBtn = document.getElementById('gear-btn');
  const settingsPanel = document.getElementById('settings-panel');
  const intervalInput = document.getElementById('intervalInput');
  const snoozeInput = document.getElementById('snoozeInput');
  const applyBtn = document.getElementById('applyBtn');
  const testBtn = document.getElementById('testBtn');
  const toyBall = document.getElementById('toy-ball');
  const zzz = document.getElementById('zzz');
  const bubblesFX = document.getElementById('bubbles');
  const cupGroup = document.getElementById('cup-group');
  const cupLift = document.getElementById('cup-lift-anim');

  let REMINDER_MINUTES = 60;
  let SNOOZE_MINUTES = 10;

  const WIN_W = 260, WIN_H = 330;
  const CHAR_LOCAL_X = 80; // fixed position of Dewy inside its own window
  const CHAR_LOCAL_Y = 190;
  const GROUND_MARGIN = 20;

  let screenWidth = 1920, screenHeight = 1080;
  let winX = Math.round(screenWidth / 2 - WIN_W / 2);
  let winY = screenHeight - WIN_H - GROUND_MARGIN;
  let facing = 1;
  let sequenceActive = false;
  let hiddenByUser = false;
  let reminderWasHiddenBefore = false;

  function moveWindowTo(x, y) {
    winX = x; winY = y;
    window.dewyBridge.moveWindow(x, y);
  }

  // ---------------- Settings panel ----------------
  gearBtn.addEventListener('click', () => settingsPanel.classList.toggle('open'));
  applyBtn.addEventListener('click', () => {
    REMINDER_MINUTES = Math.max(1, parseFloat(intervalInput.value) || 60);
    SNOOZE_MINUTES = Math.max(1, parseFloat(snoozeInput.value) || 10);
    nextReminderAt = Date.now() + REMINDER_MINUTES * 60 * 1000;
    settingsPanel.classList.remove('open');
  });
  testBtn.addEventListener('click', () => {
    settingsPanel.classList.remove('open');
    triggerReminder();
  });

  hideBtn.addEventListener('click', () => {
    hiddenByUser = true;
    window.dewyBridge.requestHide();
  });

  window.dewyBridge.onForceReminder(() => triggerReminder());

  // ---------------- Idle activity library ----------------
  const IDLE_ACTIVITIES = ['stretch', 'spinjump', 'ball', 'bubbles', 'sleepy', 'wiggle'];

  function clearIdleFX() {
    toyBall.classList.remove('playing');
    zzz.classList.remove('show');
    bubblesFX.classList.remove('show');
    charSvg.classList.remove('anim-stretch', 'anim-spinjump', 'anim-wiggle');
  }

  function playIdleActivity(done) {
    clearIdleFX();
    const activity = IDLE_ACTIVITIES[Math.floor(Math.random() * IDLE_ACTIVITIES.length)];
    let duration = 1800;

    switch (activity) {
      case 'stretch': charSvg.classList.add('anim-stretch'); duration = 1700; break;
      case 'spinjump': charSvg.classList.add('anim-spinjump'); duration = 950; break;
      case 'ball': toyBall.classList.add('playing'); duration = 2600; break;
      case 'bubbles': bubblesFX.classList.add('show'); duration = 2400; break;
      case 'sleepy': zzz.classList.add('show'); duration = 2600; break;
      case 'wiggle': charSvg.classList.add('anim-wiggle'); duration = 750; blink(); break;
    }
    setTimeout(() => { clearIdleFX(); done(); }, duration);
  }

  function blink() {
    const lidL = document.getElementById('lid-left');
    const lidR = document.getElementById('lid-right');
    lidL.setAttribute('height', '24'); lidL.setAttribute('y', '110');
    lidR.setAttribute('height', '24'); lidR.setAttribute('y', '110');
    setTimeout(() => { lidL.setAttribute('height', '0'); lidR.setAttribute('height', '0'); }, 150);
  }

  // ---------------- Roaming state machine ----------------
  let roamState = 'idle';

  function scheduleNextRoamStep() {
    if (sequenceActive || hiddenByUser) { setTimeout(scheduleNextRoamStep, 800); return; }

    if (roamState === 'idle') {
      charSvg.classList.add('anim-bob');
      playIdleActivity(() => {
        charSvg.classList.remove('anim-bob');
        roamState = 'walking';
        scheduleNextRoamStep();
      });
    } else {
      walkWindowTo(pickRandomTargetX(), 90, () => {
        roamState = 'idle';
        scheduleNextRoamStep();
      });
    }
  }

  function pickRandomTargetX() {
    return Math.max(10, Math.min(screenWidth - WIN_W - 10, Math.random() * screenWidth));
  }

  function walkWindowTo(targetX, speedPxPerSec, done) {
    facing = targetX >= winX ? 1 : -1;
    charWrap.style.transform = `scaleX(${facing})`;
    const distance = Math.abs(targetX - winX);
    const duration = Math.max(400, (distance / speedPxPerSec) * 1000);

    charSvg.classList.add('anim-hop');
    const startX = winX;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const nx = startX + (targetX - startX) * easeInOutQuad(t);
      moveWindowTo(nx, winY);
      if (t < 1) requestAnimationFrame(step);
      else { charSvg.classList.remove('anim-hop'); done(); }
    }
    requestAnimationFrame(step);
  }

  function easeInOutQuad(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // ---------------- Reminder cycle ----------------
  const THANK_YOU_LINES = [
    "Yay! Hydration achieved. You're glowing already.",
    "That's my favorite kind of teamwork. Thank you!",
    "Water sip, successfully delivered. High five!",
    "Look at you, taking care of yourself. Love that.",
    "Hydrated and unstoppable. Back to work, champion!"
  ];
  const SNOOZE_LINES = [
    "Okie dokie... I'll wander off and check back soon.",
    "No worries! Ducking away for a little while.",
    "Alright, I'll give you a bit more time.",
  ];
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function spawnParticles(emojis, count) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'burst-particle';
      p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const dx = (Math.random() - 0.5) * 100;
      const dy = -60 - Math.random() * 70;
      p.style.setProperty('--dx', dx + 'px');
      p.style.setProperty('--dy', dy + 'px');
      p.style.setProperty('--rot', (Math.random() * 60 - 30) + 'deg');
      p.style.left = (CHAR_LOCAL_X + 40) + 'px';
      p.style.top = (CHAR_LOCAL_Y + 30) + 'px';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }
  }

  function triggerReminder() {
    if (sequenceActive) return;
    sequenceActive = true;
    reminderWasHiddenBefore = hiddenByUser;
    if (hiddenByUser) {
      hiddenByUser = false;
      window.dewyBridge.requestShow();
    }
    clearIdleFX();
    charSvg.classList.remove('anim-hop', 'anim-bob');

    const centerX = screenWidth / 2 - WIN_W / 2;
    walkWindowTo(centerX, 220, () => {
      charSvg.classList.add('pop-arrive');
      setTimeout(() => {
        charSvg.classList.remove('pop-arrive');
        charSvg.classList.add('drink-tilt');
        cupGroup.classList.add('show');
        cupLift.classList.add('cup-lift');

        setTimeout(() => {
          charSvg.classList.remove('drink-tilt');
          cupGroup.classList.remove('show');
          cupLift.classList.remove('cup-lift');
          askQuestion();
        }, 1150);
      }, 500);
    });
  }

  function askQuestion() {
    bubble.innerHTML = `
      <div class="bubble-title">Time for a water break!</div>
      Did you drink water just now?
      <div class="btn-row">
        <button id="btn-yes">Yes, I did!</button>
        <button id="btn-snooze">Snooze</button>
      </div>
    `;
    bubble.classList.add('show');
    document.getElementById('btn-yes').addEventListener('click', onYes);
    document.getElementById('btn-snooze').addEventListener('click', onSnooze);
  }

  function onYes() {
    bubble.classList.remove('show');
    charSvg.classList.add('happy-spin');
    spawnParticles(['💙', '✨', '💧', '⭐'], 6);
    setTimeout(() => {
      charSvg.classList.remove('happy-spin');
      bubble.innerHTML = `<div class="bubble-title">Thank you!</div>${pick(THANK_YOU_LINES)}`;
      bubble.classList.add('show');
      setTimeout(() => { bubble.classList.remove('show'); endSequence(REMINDER_MINUTES); }, 1900);
    }, 500);
  }

  function onSnooze() {
    bubble.classList.remove('show');
    charSvg.classList.add('sad-droop');
    setTimeout(() => {
      charSvg.classList.remove('sad-droop');
      bubble.innerHTML = `<div class="bubble-title">Alright...</div>${pick(SNOOZE_LINES)}`;
      bubble.classList.add('show');
      setTimeout(() => { bubble.classList.remove('show'); endSequence(SNOOZE_MINUTES); }, 1600);
    }, 500);
  }

  function endSequence(minutesUntilNext) {
    sequenceActive = false;
    nextReminderAt = Date.now() + minutesUntilNext * 60 * 1000;
    if (reminderWasHiddenBefore) {
      hiddenByUser = true;
      window.dewyBridge.requestHide();
    } else {
      roamState = 'walking';
      scheduleNextRoamStep();
    }
  }

  // ---------------- Timer loop ----------------
  let nextReminderAt = Date.now() + REMINDER_MINUTES * 60 * 1000;
  setInterval(() => {
    if (Date.now() >= nextReminderAt && !sequenceActive) {
      triggerReminder();
    }
  }, 1000);

  // ---------------- Init ----------------
  window.dewyBridge.getScreenInfo().then((info) => {
    screenWidth = info.screenWidth;
    screenHeight = info.screenHeight;
    winX = Math.round(screenWidth / 2 - WIN_W / 2);
    winY = screenHeight - WIN_H - GROUND_MARGIN;
    scheduleNextRoamStep();
  }).catch(() => {
    scheduleNextRoamStep();
  });
})();
