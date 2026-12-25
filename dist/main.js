/* Cygnus site behaviour: mobile menu, GSAP reveals, contact form -> n8n. */
(function () {
  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  var mainNav = document.getElementById('main-nav');
  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mainNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { mainNav.classList.remove('open'); });
    });
  }
  document.getElementById('year').textContent = new Date().getFullYear();

  // GSAP scroll reveals — page works fine without GSAP; this is progressive.
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach(function (el) {
      gsap.from(el, {
        y: 26, opacity: 0, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
    gsap.from('.hero-inner', { y: 20, opacity: 0, duration: 0.8, ease: 'power2.out' });
  }

  // Contact form
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var submitBtn = form.querySelector('button[type="submit"]');

  function showStatus(msg, ok) {
    status.textContent = msg;
    status.className = 'form-status ' + (ok ? 'ok' : 'err');
    status.setAttribute('role', ok ? 'status' : 'alert');
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    // Honeypot: bots fill it, humans never see it.
    if (form.querySelector('[name="website"]').value) return;

    var cfg = window.CYGNUS_CONFIG || {};
    var webhookUrl = (cfg.webhookUrl || '').trim();
    if (!webhookUrl) {
      showStatus('This form is not connected yet. Set webhookUrl in assets/js/config.js to your n8n production webhook URL, then try again.', false);
      return;
    }

    var data = new FormData(form);
    var payload = {
      name: (data.get('name') || '').toString().trim(),
      company: (data.get('company') || '').toString().trim(),
      email: (data.get('email') || '').toString().trim(),
      task: (data.get('task') || '').toString().trim(),
      hours: data.get('hours') || '',
      steps: (data.get('steps') || '').toString().trim(),
      tools: (data.get('tools') || '').toString().trim(),
      correct_result: (data.get('correct_result') || '').toString().trim(),
      what_breaks: (data.get('what_breaks') || '').toString().trim(),
      source: 'cygnussoftwaresolutions.com — Cygnus Free Audit form (6 questions)',
      submitted_at: new Date().toISOString()
    };
    if (!payload.name || !payload.email || !payload.task) {
      showStatus('Please fill in your name, email, and the one task you would automate first.', false);
      return;
    }
    if (!payload.hours) {
      showStatus('Please choose roughly how many hours a week the task takes (question 2).', false);
      return;
    }

    var original = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    try {
      var res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Webhook returned ' + res.status);
      showStatus(cfg.successMessage || 'Thanks — your audit request is in.', true);
      form.reset();
    } catch (err) {
      showStatus('Sorry, that did not send. Please try again in a moment.', false);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = original;
    }
  });
})();
