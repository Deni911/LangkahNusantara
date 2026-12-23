(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('#menu-mobile');

  let lenis = null;

  const setMenu = (open) => {
    if (!menuButton || !mobileMenu) return;
    menuButton.setAttribute('aria-expanded', String(open));
    mobileMenu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (open) lenis?.stop();
    else lenis?.start();
  };

  menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const current = window.scrollY;
    header?.classList.toggle('is-scrolled', current > 24);
    const isMobile = window.matchMedia('(max-width: 900px)').matches;
    const menuIsOpen = menuButton?.getAttribute('aria-expanded') === 'true';
    header?.classList.toggle('is-hidden', !menuIsOpen && current > lastScroll && current > (isMobile ? 80 : 500));
    lastScroll = current;
  }, { passive: true });

  document.querySelectorAll('.faq-item button').forEach((button) => {
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      const answer = button.nextElementSibling;
      button.setAttribute('aria-expanded', String(open));
      answer.classList.toggle('is-open', open);
      answer.setAttribute('aria-hidden', String(!open));
      if (window.gsap) {
        if (open) {
          gsap.fromTo(answer,
            { height: 0, opacity: 0 },
            {
              height: answer.scrollHeight,
              opacity: 1,
              duration: .48,
              ease: 'power3.out',
              onComplete: () => gsap.set(answer, { height: 'auto' })
            }
          );
        } else {
          gsap.killTweensOf(answer);
          answer.style.removeProperty('height');
          answer.style.removeProperty('opacity');
        }
      }
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      const fromMobileMenu = anchor.closest('#menu-mobile');
      if (fromMobileMenu) setMenu(false);
      requestAnimationFrame(() => {
        if (lenis) lenis.scrollTo(target, { duration: 1.2, offset: -78 });
        else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });
  });

  document.querySelectorAll('[data-ticker]').forEach((ticker) => {
    const track = ticker.querySelector('.ticker__track');
    if (!track) return;
    const original = [...track.children];
    original.forEach((item) => track.append(item.cloneNode(true)));
    let offset = 0;
    const step = () => {
      offset -= .55;
      if (Math.abs(offset) >= track.scrollWidth / 2) offset = 0;
      track.style.transform = `translate3d(${offset}px,0,0)`;
      if (!reduceMotion) requestAnimationFrame(step);
    };
    if (!reduceMotion) requestAnimationFrame(step);
  });

  if (reduceMotion || !window.gsap || !window.ScrollTrigger) {
    document.querySelectorAll('.reveal').forEach((element) => {
      element.style.opacity = 1;
      element.style.transform = 'none';
    });
    document.querySelectorAll('.hero h1 span').forEach((element) => {
      element.style.opacity = 1;
      element.style.transform = 'none';
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: .9
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  gsap.to('.hero h1 span', {
    opacity: 1,
    y: 0,
    duration: 1,
    stagger: .12,
    ease: 'power3.out',
    delay: .15
  });

  const heroTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: '+=100%',
      pin: true,
      scrub: 1
    }
  });

  heroTimeline.fromTo('.hero__circle',
    { clipPath: 'circle(16% at 50% 51%)' },
    { clipPath: 'circle(150% at 50% 51%)', ease: 'none' },
    0
  );
  heroTimeline.fromTo('.hero__circle img',
    { scale: 1.22 },
    { scale: 1, ease: 'none' },
    0
  );
  heroTimeline.fromTo('.hero__content',
    { opacity: 1, yPercent: 0 },
    { opacity: 0, yPercent: -12, ease: 'power1.in' },
    0
  );
  heroTimeline.fromTo('.hero__circle-ring',
    { opacity: 1, scale: 1 },
    { opacity: 0, scale: 1.8, ease: 'power1.in' },
    0
  );

  document.querySelectorAll('.program-card').forEach((card, index) => {
    card.style.setProperty('--card-index', index);
  });

  gsap.fromTo('.schedule__line-fill',
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: '.schedule__list',
        start: 'top 75%',
        end: 'bottom 45%',
        scrub: true
      }
    }
  );

  gsap.utils.toArray('[data-timeline-item]').forEach((item) => {
    gsap.fromTo(item,
      { opacity: .35, x: 28 },
      {
        opacity: 1,
        x: 0,
        duration: .8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 82%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  document.querySelectorAll('main > section[data-bg]').forEach((section) => {
    gsap.fromTo(section,
      { backgroundColor: section.dataset.bgFrom },
      {
        backgroundColor: section.dataset.bg,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'top 35%',
          scrub: true
        }
      }
    );
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      gsap.to(entry.target, {
        opacity: 1,
        y: 0,
        duration: .9,
        ease: 'power3.out'
      });
      observer.unobserve(entry.target);
    });
  }, { threshold: .14, rootMargin: '0px 0px -8%' });

  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

  const popObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      gsap.fromTo(entry.target,
        { opacity: 0, scale: .92 },
        { opacity: 1, scale: 1, duration: .75, ease: 'back.out(1.35)' }
      );
      observer.unobserve(entry.target);
    });
  }, { threshold: .22 });

  document.querySelectorAll('[data-pop]').forEach((element) => {
    gsap.set(element, { opacity: 0, scale: .92, transformOrigin: '50% 50%' });
    popObserver.observe(element);
  });

  if (window.SplitText) {
    gsap.registerPlugin(SplitText);
    document.querySelectorAll('[data-split-lines]').forEach((element) => {
      const split = SplitText.create(element, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true
      });
      gsap.from(split.lines, {
        yPercent: 115,
        opacity: 0,
        duration: .95,
        stagger: .09,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: element,
          start: 'top 82%',
          toggleActions: 'play none none none'
        }
      });
    });
  }

  gsap.utils.toArray('[data-parallax] img').forEach((image) => {
    gsap.fromTo(image, { yPercent: -7 }, {
      yPercent: 7,
      ease: 'none',
      scrollTrigger: {
        trigger: image.parentElement,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });

  gsap.to('.closing > img', {
    scale: 1.08,
    ease: 'none',
    scrollTrigger: {
      trigger: '.closing',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });

})();
