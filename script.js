(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = [...document.querySelectorAll('a[href^="#"]')];
  const spyLinks = [...document.querySelectorAll('.nav-link, .mobile-nav-link')];
  const filterButtons = [...document.querySelectorAll('.menu-filter-button')];
  const menuCards = [...document.querySelectorAll('.menu-item-card')];
  const addButtons = [...document.querySelectorAll('.menu-add-button')];
  const cartCounters = [...document.querySelectorAll('.cart-counter')];
  const contactForm = document.querySelector('.contact-demo-form');
  const yearNode = document.getElementById('current-year');

  let cartCount = 0;

  const setMobileMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;

    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  };

  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    setMobileMenu(open);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMobileMenu(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) setMobileMenu(false);
  });

  const scrollToTarget = (target) => {
    const headerOffset = header?.offsetHeight ?? 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset - 12;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top,
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      setMobileMenu(false);
      scrollToTarget(target);
      history.replaceState(null, '', href);
    });
  });

  const setActiveNavigation = (sectionId) => {
    spyLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  };

  const observedSections = [...document.querySelectorAll('main section[id]')];

  if ('IntersectionObserver' in window && observedSections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visibleEntries = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visibleEntries[0]) setActiveNavigation(visibleEntries[0].target.id);
    }, {
      rootMargin: '-28% 0px -58% 0px',
      threshold: [0.05, 0.2, 0.45, 0.7]
    });

    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  const handleHeaderShadow = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  window.addEventListener('scroll', handleHeaderShadow, { passive: true });
  handleHeaderShadow();

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter || 'all';

      filterButtons.forEach((candidate) => {
        const active = candidate === button;
        candidate.classList.toggle('is-active', active);
        candidate.setAttribute('aria-pressed', String(active));
      });

      menuCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.hidden = !matches;
        card.classList.remove('is-filtering-in');

        if (matches) {
          requestAnimationFrame(() => card.classList.add('is-filtering-in'));
        }
      });
    });
  });

  const updateCartCount = () => {
    cartCounters.forEach((counter) => {
      counter.textContent = String(cartCount);
      counter.setAttribute('aria-label', `${cartCount} item${cartCount === 1 ? '' : 's'} selected`);
    });
  };

  addButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (button.classList.contains('is-added')) return;

      cartCount += 1;
      updateCartCount();
      button.classList.add('is-added');
      button.innerHTML = '<span aria-hidden="true">✓</span> Added';
      button.setAttribute('aria-label', `${button.dataset.item || 'Menu item'} added to sample order`);

      window.setTimeout(() => {
        button.classList.remove('is-added');
        button.innerHTML = '<span aria-hidden="true">＋</span> Add';
        button.setAttribute('aria-label', `Add ${button.dataset.item || 'menu item'} to sample order`);
      }, 1800);
    });
  });

  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    const status = contactForm.querySelector('.form-status-message');
    if (!status) return;

    if (!contactForm.checkValidity()) {
      status.textContent = 'Please complete the required fields before sending.';
      status.classList.remove('is-success');
      contactForm.reportValidity();
      return;
    }

    status.textContent = 'Demo only: the form layout is ready, but no message has been sent.';
    status.classList.add('is-success');
  });

  if (yearNode) yearNode.textContent = String(new Date().getFullYear());
})();
