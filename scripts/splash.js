(function () {
  var SESSION_KEY = 'sel-asia-entered';
  var FLIP_THRESHOLD = 160;
  var FLIP_SENSITIVITY = 0.35;

  var splashGate = document.getElementById('splash-gate');
  if (!splashGate) return;

  var businessCard = document.getElementById('business-card');
  var enterBtn = document.getElementById('enter-site-btn');
  var scrollHint = document.querySelector('.splash-scroll-hint');
  var cardBack = document.querySelector('.card-back');
  var body = document.body;

  var flipAngle = 0;
  var touchStartY = 0;
  var isFlipping = false;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function dismissSplash() {
    body.classList.remove('splash-active');
    body.classList.add('splash-complete');
    splashGate.setAttribute('aria-hidden', 'true');

    var hero = document.getElementById('hero-heading');
    if (hero) {
      hero.setAttribute('tabindex', '-1');
      hero.focus();
    }

    sessionStorage.setItem(SESSION_KEY, '1');
  }

  function skipSplash() {
    splashGate.remove();
    body.classList.remove('splash-active', 'splash-reduced-motion');
    sessionStorage.setItem(SESSION_KEY, '1');
  }

  function updateFlip(angle) {
    flipAngle = Math.max(0, Math.min(180, angle));
    businessCard.style.setProperty('--flip-angle', flipAngle);

    var isReady = flipAngle >= FLIP_THRESHOLD;
    enterBtn.disabled = !isReady;

    if (flipAngle >= 90) {
      businessCard.classList.add('show-back');
      businessCard.classList.remove('show-front');
    } else {
      businessCard.classList.add('show-front');
      businessCard.classList.remove('show-back');
    }

    if (isReady) {
      cardBack.classList.add('is-ready');
      scrollHint.classList.add('is-hidden');
    } else {
      cardBack.classList.remove('is-ready');
      scrollHint.classList.remove('is-hidden');
    }
  }

  function onWheel(e) {
    if (!body.classList.contains('splash-active')) return;
    e.preventDefault();

    isFlipping = true;
    businessCard.classList.remove('is-idle');
    updateFlip(flipAngle + e.deltaY * FLIP_SENSITIVITY);

    clearTimeout(businessCard._idleTimer);
    businessCard._idleTimer = setTimeout(function () {
      isFlipping = false;
      businessCard.classList.add('is-idle');
    }, 150);
  }

  function onTouchStart(e) {
    if (!body.classList.contains('splash-active')) return;
    touchStartY = e.touches[0].clientY;
  }

  function onTouchMove(e) {
    if (!body.classList.contains('splash-active')) return;
    e.preventDefault();

    var deltaY = touchStartY - e.touches[0].clientY;
    touchStartY = e.touches[0].clientY;

    isFlipping = true;
    businessCard.classList.remove('is-idle');
    updateFlip(flipAngle + deltaY * FLIP_SENSITIVITY * 2);
  }

  function onMouseMove(e) {
    if (!body.classList.contains('splash-active') || isFlipping || reducedMotion) return;
    if (flipAngle > 10) return;

    var rect = businessCard.getBoundingClientRect();
    var centerX = rect.left + rect.width / 2;
    var centerY = rect.top + rect.height / 2;
    var tiltY = ((e.clientX - centerX) / rect.width) * 12;
    var tiltX = ((centerY - e.clientY) / rect.height) * 8;

    businessCard.style.setProperty('--tilt-x', tiltX + 'deg');
    businessCard.style.setProperty('--tilt-y', tiltY + 'deg');
  }

  function onMouseLeave() {
    businessCard.style.setProperty('--tilt-x', '0deg');
    businessCard.style.setProperty('--tilt-y', '0deg');
  }

  function initReducedMotion() {
    body.classList.add('splash-reduced-motion');
    updateFlip(180);
    businessCard.classList.add('show-back');
    businessCard.classList.remove('show-front');
    enterBtn.disabled = false;
    cardBack.classList.add('is-ready');
    scrollHint.classList.add('is-hidden');
  }

  function init() {
    if (sessionStorage.getItem(SESSION_KEY)) {
      skipSplash();
      return;
    }

    if (reducedMotion) {
      initReducedMotion();
    }

    businessCard.classList.add('is-idle');
    businessCard.classList.add('show-front');

    splashGate.addEventListener('wheel', onWheel, { passive: false });
    splashGate.addEventListener('touchstart', onTouchStart, { passive: true });
    splashGate.addEventListener('touchmove', onTouchMove, { passive: false });
    splashGate.addEventListener('mousemove', onMouseMove);
    splashGate.addEventListener('mouseleave', onMouseLeave);

    enterBtn.addEventListener('click', dismissSplash);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
