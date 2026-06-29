(() => {
  const carousels = document.querySelectorAll('.cmtk-carousel');
  carousels.forEach(initCarousel);

  function initCarousel(root) {
    const track = root.querySelector('.cmtk-carousel-track');
    const slides = Array.from(root.querySelectorAll('.cmtk-slide'));
    const prevBtn = root.querySelector('.cmtk-carousel-prev');
    const nextBtn = root.querySelector('.cmtk-carousel-next');
    const dotsWrap = root.querySelector('.cmtk-carousel-dots');
    const total = slides.length;
    if (!total) return;

    let index = 0;
    let autoplayId = null;
    const interval = parseInt(root.dataset.autoplay || '0', 10);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Build dots
    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cmtk-carousel-dot';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', `Ir a la imagen ${i + 1}`);
      b.addEventListener('click', () => goTo(i, true));
      dotsWrap.appendChild(b);
      return b;
    });

    function goTo(i, userTriggered) {
      index = (i + total) % total;
      track.style.transform = `translateX(${-index * 100}%)`;
      dots.forEach((d, di) => d.setAttribute('aria-selected', di === index ? 'true' : 'false'));
      slides.forEach((s, si) => s.setAttribute('aria-hidden', si === index ? 'false' : 'true'));
      if (userTriggered) restartAutoplay();
    }

    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    prevBtn.addEventListener('click', () => { prev(); restartAutoplay(); });
    nextBtn.addEventListener('click', () => { next(); restartAutoplay(); });

    // Keyboard
    root.tabIndex = 0;
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); prev(); restartAutoplay(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); restartAutoplay(); }
    });

    // Touch swipe
    let touchStartX = 0;
    let touchDeltaX = 0;
    root.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchDeltaX = 0;
      stopAutoplay();
    }, { passive: true });
    root.addEventListener('touchmove', (e) => {
      touchDeltaX = e.touches[0].clientX - touchStartX;
    }, { passive: true });
    root.addEventListener('touchend', () => {
      if (Math.abs(touchDeltaX) > 40) {
        if (touchDeltaX < 0) next(); else prev();
      }
      startAutoplay();
    });

    // Autoplay
    function startAutoplay() {
      if (!interval || prefersReduced) return;
      stopAutoplay();
      autoplayId = setInterval(next, interval);
    }
    function stopAutoplay() {
      if (autoplayId) { clearInterval(autoplayId); autoplayId = null; }
    }
    function restartAutoplay() { stopAutoplay(); startAutoplay(); }

    root.addEventListener('mouseenter', stopAutoplay);
    root.addEventListener('mouseleave', startAutoplay);
    root.addEventListener('focusin', stopAutoplay);
    root.addEventListener('focusout', (e) => {
      if (!root.contains(e.relatedTarget)) startAutoplay();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoplay(); else startAutoplay();
    });

    goTo(0, false);
    startAutoplay();
  }
})();
