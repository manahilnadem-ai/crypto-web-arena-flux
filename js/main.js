/* ============================================
   ARENAFLUX - MAIN JAVASCRIPT
   ============================================ */

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initializeAmbientBackground();     // ✅ New background
  setupNavigation();
  setupScrollAnimations();
  setupCountdown();
  setupForms();
  setupAccordions();
});

/* ============================================
   AMBIENT BACKGROUND (CANVAS GLOW)
   Matches reference style: calm, slow, premium
   ============================================ */

function initializeAmbientBackground() {
  const canvas = document.getElementById('ambient');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Soft moving highlight position
    const x = canvas.width * (0.5 + Math.sin(t * 0.0003) * 0.12);
    const y = canvas.height * (0.45 + Math.cos(t * 0.00035) * 0.12);

    const g = ctx.createRadialGradient(
      x, y, 180,
      canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height)
    );

    g.addColorStop(0, 'rgba(120, 80, 255, 0.07)');
    g.addColorStop(0.45, 'rgba(0, 200, 255, 0.04)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    t += 16;
    requestAnimationFrame(draw);
  }

  draw();
}

/* ============================================
   NAVIGATION
   ============================================ */

function setupNavigation() {
  const navLinks = document.querySelectorAll('nav a');
  const currentPath = window.location.pathname;

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (
      (currentPath === '/' && href === 'index.html') ||
      (currentPath === '/index.html' && href === 'index.html') ||
      currentPath.includes(href.replace('.html', ''))
    ) {
      link.classList.add('active');
    }
  });

  // Smooth scroll for anchor links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/* ============================================
   SCROLL ANIMATIONS
   ============================================ */

function setupScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.scroll-animate').forEach(element => {
    observer.observe(element);
  });
}

/* ============================================
   COUNTDOWN TIMER
   ============================================ */

function setupCountdown() {
  const countdownElement = document.getElementById('countdown');
  if (!countdownElement) return;

  // Set launch date to 30 days from now
  const launchDate = new Date();
  launchDate.setDate(launchDate.getDate() + 30);

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = launchDate.getTime() - now;

    if (distance < 0) {
      countdownElement.innerHTML =
        '<div style="text-align: center; font-size: 1.5rem; color: var(--color-cyan-bright);">LIVE NOW!</div>';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    const html = `
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; text-align: center;">
        <div class="countdown-item">
          <div class="countdown-number">${String(days).padStart(2, '0')}</div>
          <div class="countdown-label">Days</div>
        </div>
        <div class="countdown-item">
          <div class="countdown-number">${String(hours).padStart(2, '0')}</div>
          <div class="countdown-label">Hours</div>
        </div>
        <div class="countdown-item">
          <div class="countdown-number">${String(minutes).padStart(2, '0')}</div>
          <div class="countdown-label">Mins</div>
        </div>
        <div class="countdown-item">
          <div class="countdown-number">${String(seconds).padStart(2, '0')}</div>
          <div class="countdown-label">Secs</div>
        </div>
      </div>
    `;

    countdownElement.innerHTML = html;
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

/* ============================================
   FORMS
   ============================================ */

function setupForms() {
  const waitlistForms = document.querySelectorAll('form[data-type="waitlist"]');
  waitlistForms.forEach(form => form.addEventListener('submit', handleWaitlistSubmit));

  const contactForms = document.querySelectorAll('form[data-type="contact"]');
  contactForms.forEach(form => form.addEventListener('submit', handleContactSubmit));
}

function handleWaitlistSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const email = form.querySelector('input[type="email"]').value;
  const button = form.querySelector('button');
  const originalText = button.textContent;

  if (!email) {
    showFormMessage(form, 'Please enter a valid email address.', 'error');
    return;
  }

  const waitlistEmails = JSON.parse(localStorage.getItem('afxWaitlist') || '[]');
  if (!waitlistEmails.includes(email)) {
    waitlistEmails.push(email);
    localStorage.setItem('afxWaitlist', JSON.stringify(waitlistEmails));
  }

  button.textContent = '✓ Joined Waitlist!';
  button.style.background = 'rgba(6, 182, 212, 0.3)';
  form.querySelector('input[type="email"]').value = '';

  setTimeout(() => {
    button.textContent = originalText;
    button.style.background = '';
  }, 3000);

  showFormMessage(form, 'Successfully joined the waitlist! Check your email for updates.', 'success');
}

function handleContactSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const name = form.querySelector('input[name="name"]').value;
  const email = form.querySelector('input[name="email"]').value;
  const message = form.querySelector('textarea[name="message"]').value;
  const button = form.querySelector('button');
  const originalText = button.textContent;

  if (!name || !email || !message) {
    showFormMessage(form, 'Please fill in all fields.', 'error');
    return;
  }

  const messages = JSON.parse(localStorage.getItem('afxMessages') || '[]');
  messages.push({ name, email, message, timestamp: new Date().toISOString() });
  localStorage.setItem('afxMessages', JSON.stringify(messages));

  button.textContent = '✓ Message Sent!';
  button.style.background = 'rgba(6, 182, 212, 0.3)';
  form.reset();

  setTimeout(() => {
    button.textContent = originalText;
    button.style.background = '';
  }, 3000);

  showFormMessage(form, 'Your message has been received. We will get back to you soon!', 'success');
}

function showFormMessage(form, message, type) {
  const existingMessage = form.querySelector('.form-message');
  if (existingMessage) existingMessage.remove();

  const messageEl = document.createElement('div');
  messageEl.className = `form-message form-message-${type}`;
  messageEl.textContent = message;
  messageEl.style.cssText = `
    margin-top: 1rem;
    padding: 0.75rem 1rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    ${type === 'success'
      ? 'background: rgba(6, 182, 212, 0.2); border: 1px solid rgba(6, 182, 212, 0.5); color: #06b6d4;'
      : 'background: rgba(236, 72, 153, 0.2); border: 1px solid rgba(236, 72, 153, 0.5); color: #ec4899;'}
    animation: slideInUp 0.3s ease-out;
  `;

  form.appendChild(messageEl);

  setTimeout(() => {
    messageEl.style.animation = 'slideInDown 0.3s ease-out reverse';
    setTimeout(() => messageEl.remove(), 300);
  }, 5000);
}

/* ============================================
   ACCORDION / COLLAPSIBLE
   ============================================ */

function setupAccordions() {
  const accordionHeaders = document.querySelectorAll('.accordion-header');

  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;

      document.querySelectorAll('.accordion-item.active').forEach(active => {
        if (active !== item) active.classList.remove('active');
      });

      item.classList.toggle('active');
    });
  });
}

/* ============================================
   UTILITY FUNCTIONS
   ============================================ */

function smoothScroll(target) {
  if (typeof target === 'string') {
    target = document.querySelector(target);
  }
  if (target) target.scrollIntoView({ behavior: 'smooth' });
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function throttle(func, limit) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}
// =========================
// Responsive Nav Toggle
// =========================
(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".mobile-nav");
  const overlay = document.querySelector(".nav-overlay");

  if (!toggle || !nav) return;

  function openNav() {
    document.body.classList.add("nav-open");
    toggle.setAttribute("aria-expanded", "true");
    // Prevent body scroll when menu is open
    document.body.style.overflow = "hidden";
  }

  function closeNav() {
    document.body.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
    // Restore body scroll
    document.body.style.overflow = "";
  }

  toggle.addEventListener("click", () => {
    const isOpen = document.body.classList.contains("nav-open");
    isOpen ? closeNav() : openNav();
  });

  if (overlay) {
    overlay.addEventListener("click", closeNav);
  }

  // Close when clicking a nav link (mobile)
  nav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      // Small delay to allow navigation to happen
      setTimeout(closeNav, 100);
    });
  });

  // Close on escape
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
      closeNav();
    }
  });

  // Close on window resize if menu is open (optional, for UX)
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 768 && document.body.classList.contains("nav-open")) {
        closeNav();
      }
    }, 250);
  });
})();
