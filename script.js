(() => {
  'use strict';

  // ═══════ MOBILE MENU ═══════
  const toggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });

  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      toggle.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });

  // ═══════ NAVBAR SCROLL ═══════
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ═══════ SCROLL REVEAL WITH STAGGER ═══════
  const animEls = document.querySelectorAll('.anim-up,.anim-left,.anim-right,.anim-scale');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.d || '0', 10) * 120;
        setTimeout(() => el.classList.add('visible'), delay);
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  animEls.forEach(el => revealObserver.observe(el));

  // ═══════ HERO FLOATING PARTICLES ═══════
  const particleContainer = document.getElementById('heroParticles');
  if (particleContainer) {
    const count = window.innerWidth < 768 ? 15 : 30;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      const size = Math.random() * 6 + 2;
      const x = Math.random() * 100;
      const dur = Math.random() * 8 + 6;
      const delay = Math.random() * 6;
      const opacity = Math.random() * 0.2 + 0.05;

      Object.assign(p.style, {
        position: 'absolute',
        width: size + 'px',
        height: size + 'px',
        borderRadius: '50%',
        background: `rgba(218, 165, 32, ${opacity})`,
        left: x + '%',
        bottom: '-10px',
        animation: `floatUp ${dur}s ${delay}s linear infinite`
      });
      particleContainer.appendChild(p);
    }

    // Inject the keyframe if not present
    if (!document.getElementById('particleKeyframe')) {
      const style = document.createElement('style');
      style.id = 'particleKeyframe';
      style.textContent = `
        @keyframes floatUp {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(-100vh) translateX(${Math.random() > 0.5 ? '' : '-'}30px); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  // ═══════ SMOOTH ANCHOR SCROLL ═══════
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const y = target.getBoundingClientRect().top + scrollY - 70;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });

  // ═══════ TILT ON FEATURE CARDS ═══════
  document.querySelectorAll('.feature-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -6;
      const rotateY = ((x - cx) / cx) * 6;
      card.style.transform = `translateY(-10px) perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ═══════ PARALLAX ON HERO IMAGE ═══════
  const heroImg = document.querySelector('.hero-image');
  if (heroImg) {
    window.addEventListener('scroll', () => {
      const speed = 0.15;
      const offset = scrollY * speed;
      if (scrollY < window.innerHeight) {
        heroImg.style.transform = `translateY(${offset}px)`;
      }
    }, { passive: true });
  }

})();
