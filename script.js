document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('page-header');
  let lastScrollY = window.scrollY || document.documentElement.scrollTop;
  let isStuck = false;

  const updateHeader = () => {
    const currentY = window.scrollY || document.documentElement.scrollTop;
    const scrollingDown = currentY > lastScrollY;
    lastScrollY = currentY;
    const threshold = window.innerHeight;

    if (currentY > threshold && scrollingDown) {
      if (!isStuck) {
        header.classList.add('is-stuck');
        isStuck = true;
      }
    } else if (!scrollingDown) {
      if (isStuck) {
        header.classList.remove('is-stuck');
        isStuck = false;
      }
    }
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateHeader();
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  updateHeader();

  const navToggle = document.querySelector('.nav-toggle');
  const navList = document.getElementById('primary-navigation');

  if (navToggle && navList) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navList.setAttribute('data-open', String(!expanded));
    });

    navList.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (!link) return;
      navToggle.setAttribute('aria-expanded', 'false');
      navList.setAttribute('data-open', 'false');
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) {
        navToggle.setAttribute('aria-expanded', 'false');
        navList.setAttribute('data-open', 'false');
      }
    });
  }

  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return;

  const track = carousel.querySelector('.carousel-track');
  const items = Array.from(track.children);
  const prevButton = carousel.querySelector('[data-prev]');
  const nextButton = carousel.querySelector('[data-next]');
  const dotsContainer = carousel.querySelector('[data-dots]');

  let currentIndex = 0;
  const getPerView = () => {
    const width = window.innerWidth;
    if (width <= 640) return 1;
    if (width <= 1080) return 2;
    return 3;
  };

  const perView = { value: getPerView() };

  const buildDots = () => {
    dotsContainer.innerHTML = '';
    const count = Math.ceil(items.length / perView.value);
    for (let index = 0; index < count; index += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `dot${index === currentIndex ? ' is-active' : ''}`;
      dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
      dot.addEventListener('click', () => {
        currentIndex = index;
        renderCarousel();
      });
      dotsContainer.appendChild(dot);
    }
  };

  const renderCarousel = () => {
    const itemWidth = items[0]?.getBoundingClientRect().width || 0;
    const gap = 18;
    const offset = currentIndex * perView.value * (itemWidth + gap);
    track.style.transform = `translateX(${-offset}px)`;
    const dots = Array.from(dotsContainer.children);
    dots.forEach((dot, index) => dot.classList.toggle('is-active', index === currentIndex));
  };

  const clampIndex = () => {
    const maxIndex = Math.max(0, Math.ceil(items.length / perView.value) - 1);
    if (currentIndex > maxIndex) currentIndex = maxIndex;
    if (currentIndex < 0) currentIndex = 0;
  };

  const showPrev = () => {
    currentIndex -= 1;
    clampIndex();
    renderCarousel();
  };

  const showNext = () => {
    currentIndex += 1;
    clampIndex();
    renderCarousel();
  };

  prevButton?.addEventListener('click', showPrev);
  nextButton?.addEventListener('click', showNext);

  window.addEventListener('resize', () => {
    const nextPerView = getPerView();
    if (nextPerView !== perView.value) {
      perView.value = nextPerView;
      clampIndex();
      buildDots();
    }
    renderCarousel();
  });

  const triggers = Array.from(carousel.querySelectorAll('.zoom-trigger'));
  triggers.forEach((trigger) => {
    const image = trigger.querySelector('.zoom-img');
    const preview = trigger.querySelector('.zoom-preview-img');
    if (!image || !preview) return;

    const zoomSrc = image.dataset.zoomSrc || image.src;
    preview.src = zoomSrc;

    const updatePreview = (event) => {
      const rect = image.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      preview.style.transformOrigin = `${Math.min(100, Math.max(0, x))}% ${Math.min(100, Math.max(0, y))}%`;
    };

    trigger.addEventListener('mousemove', updatePreview);
    trigger.addEventListener('focus', () => {
      preview.style.transformOrigin = '50% 50%';
    });
  });

  buildDots();
  renderCarousel();
});
