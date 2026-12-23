(function () {
  'use strict';

  var progressBar = document.getElementById('scrollProgress');
  var ticking = false;

  function updateOnScroll() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (docHeight > 0 && progressBar) {
      var percent = Math.min((scrollTop / docHeight) * 100, 100);
      progressBar.style.width = percent + '%';
    }

    ticking = false;
  }

  var nav = document.getElementById('nav');

  function updateNav() {
    var scrollY = window.pageYOffset || document.documentElement.scrollTop;
    if (scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateOnScroll();
        updateNav();
      });
      ticking = true;
    }
  }, { passive: true });

  updateOnScroll();
  updateNav();

  var revealItems = document.querySelectorAll('.reveal');
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -8% 0px'
    });

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add('show');
    });
  }

  var statNums = document.querySelectorAll('.stat-num');
  var hasAnimated = false;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animateNumber(el, target, duration) {
    var startTime = null;

    function step(timestamp) {
      if (startTime === null) {
        startTime = timestamp;
      }
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = easeOutCubic(progress);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }

    window.requestAnimationFrame(step);
  }

  function startCountUp() {
    if (hasAnimated) {
      return;
    }
    hasAnimated = true;
    statNums.forEach(function (el) {
      var target = parseInt(el.getAttribute('data-target'), 10) || 0;
      animateNumber(el, target, 2000);
    });
  }

  var statsSection = document.getElementById('stats');

  if (statsSection) {
    if (prefersReducedMotion) {
      statNums.forEach(function (el) {
        el.textContent = el.getAttribute('data-target') || '0';
      });
    } else if ('IntersectionObserver' in window) {
      var statsObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            startCountUp();
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.3
      });

      statsObserver.observe(statsSection);
    } else {
      startCountUp();
    }
  }

  var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  navLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') {
        return;
      }
      var targetEl = document.querySelector(targetId);
      if (!targetEl) {
        return;
      }
      e.preventDefault();
      var navHeight = nav.offsetHeight;
      var targetTop = targetEl.getBoundingClientRect().top + window.pageYOffset - navHeight + 2;

      window.scrollTo({
        top: targetTop,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  });

  var courseCards = document.querySelectorAll('.course-card');

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion) {
    courseCards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        card.style.backgroundImage =
          'radial-gradient(240px circle at ' + x + 'px ' + y + 'px, rgba(184, 138, 90, 0.08), transparent 65%)';
      });

      card.addEventListener('mouseleave', function () {
        card.style.backgroundImage = 'none';
      });
    });
  }
})();