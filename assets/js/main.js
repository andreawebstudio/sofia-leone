/* Dott.ssa Sofia Leone — interazioni essenziali */
(() => {
  'use strict';

  /* ------------------------------------------------------------
     CONFIGURAZIONE FORM
     endpoint:   URL del backend (es. servizio form conforme GDPR). Vuoto = non configurato.
     publicMode: true nella versione pubblica. Se true e l'endpoint è vuoto,
                 il form viene sostituito da un invito a scrivere su Instagram.
     ------------------------------------------------------------ */
  const FORM_CONFIG = {
    endpoint: '',
    publicMode: false,
    minFillMs: 3000
  };
  const IG_URL = 'https://www.instagram.com/sofia.leone.psicologa/';

  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('main-nav');
  const mqMobile = window.matchMedia('(max-width: 1023px)');

  /* ---------- Header: ombra durante lo scroll ---------- */
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menu mobile accessibile ---------- */
  const focusables = () => [toggle, ...nav.querySelectorAll('a')];

  function openMenu() {
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Chiudi il menu');
    document.body.classList.add('menu-open');
    nav.querySelector('a').focus({ preventScroll: true });
  }
  function closeMenu(returnFocus = false) {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Apri il menu');
    document.body.classList.remove('menu-open');
    if (returnFocus) toggle.focus();
  }
  function syncNavA11y() {
    // Su mobile il pannello chiuso non deve essere raggiungibile da tastiera
    if (mqMobile.matches) {
      nav.toggleAttribute('inert', !nav.classList.contains('is-open'));
    } else {
      nav.removeAttribute('inert');
      closeMenu();
    }
  }

  toggle.addEventListener('click', () => {
    nav.classList.contains('is-open') ? closeMenu() : openMenu();
    syncNavA11y();
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a') && mqMobile.matches) { closeMenu(); syncNavA11y(); }
  });
  document.addEventListener('keydown', (e) => {
    if (!nav.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeMenu(true); syncNavA11y(); }
    if (e.key === 'Tab') {
      const items = focusables();
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  mqMobile.addEventListener('change', syncNavA11y);
  syncNavA11y();

  /* ---------- Voce di menu attiva ---------- */
  const navLinks = [...nav.querySelectorAll('ul a')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.removeAttribute('aria-current'));
        const link = navLinks.find((a) => a.getAttribute('href') === '#' + entry.target.id);
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('[data-accordion] .faq__btn').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    panel.setAttribute('data-open', 'false');
    panel.setAttribute('inert', '');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.setAttribute('data-open', String(!open));
      panel.toggleAttribute('inert', open);
    });
  });

  /* ---------- Come funziona: percorso che si illumina con lo scroll ---------- */
  const stepsEl = document.querySelector('[data-steps]');
  if (stepsEl) {
    const track = stepsEl.querySelector('.steps__track');
    const steps = [...stepsEl.querySelectorAll('.step')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let ticking = false;

    const update = () => {
      ticking = false;
      if (reduced.matches) {
        stepsEl.style.setProperty('--p', 1);
        steps.forEach((s) => s.classList.add('is-active'));
        return;
      }
      const vh = window.innerHeight;
      const trackVisible = track && track.offsetParent !== null;
      if (trackVisible) {
        const r = track.getBoundingClientRect();
        const vertical = r.height > r.width;
        const length = vertical ? r.height : r.width;
        // la linea avanza mentre la sezione attraversa la parte centrale dello schermo
        const sec = stepsEl.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.85 - sec.top) / (sec.height * 0.8)));
        track.style.setProperty('--p', p.toFixed(4));
        track.style.setProperty('--glow', p > 0.01 && p < 0.995 ? 1 : 0);
        steps.forEach((s) => {
          const d = s.querySelector('.step__dot').getBoundingClientRect();
          const pos = vertical ? (d.top + d.height / 2 - r.top) : (d.left + d.width / 2 - r.left);
          s.classList.toggle('is-active', p > 0 && pos <= p * length + 2);
        });
      } else {
        // griglia 2×2 (tablet): ogni passaggio si accende quando entra nello schermo
        steps.forEach((s) => {
          const t = s.getBoundingClientRect().top;
          if (t < vh * 0.8) s.classList.add('is-active');
        });
      }
    };
    const onScrollSteps = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScrollSteps, { passive: true });
    window.addEventListener('resize', onScrollSteps);
    update();
  }

  /* ---------- Anno nel footer ---------- */
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Form contatti ---------- */
  const form = document.getElementById('contact-form');
  const card = document.getElementById('form-card');
  if (!form) return;

  // Versione pubblica senza backend: il form viene sostituito da un invito su Instagram
  if (FORM_CONFIG.publicMode && !FORM_CONFIG.endpoint) {
    card.innerHTML =
      '<div class="form-fallback">' +
      '<h3>Scrivimi su Instagram</h3>' +
      '<p>Per ricevere informazioni o richiedere una consulenza, puoi contattarmi direttamente tramite il mio profilo Instagram professionale.</p>' +
      '<a class="btn" href="' + IG_URL + '" target="_blank" rel="noopener">Contattami su Instagram<span class="sr-only"> (si apre in una nuova scheda)</span></a>' +
      '</div>';
    return;
  }
  // Con backend configurato, il banner dimostrativo viene rimosso
  if (FORM_CONFIG.endpoint) {
    const banner = document.getElementById('demo-banner');
    if (banner) banner.remove();
    form.removeAttribute('aria-describedby');
  }

  const startedAt = Date.now();
  const status = document.getElementById('form-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const rules = {
    name: (v) => v.trim().length < 2 ? 'Inserisci il tuo nome e cognome.' : '',
    email: (v) => !v.trim() ? 'Inserisci il tuo indirizzo email.' : (!emailRe.test(v.trim()) ? 'Inserisci un indirizzo email valido (es. nome@dominio.it).' : ''),
    subject: (v) => !v ? 'Seleziona l\'oggetto della richiesta.' : '',
    message: (v) => v.trim().length < 10 ? 'Scrivi un breve messaggio (almeno 10 caratteri).' : '',
    privacy: (_, el) => !el.checked ? 'È necessario confermare la presa visione dell\'informativa privacy.' : ''
  };

  function validateField(el) {
    const rule = rules[el.name];
    if (!rule) return true;
    const msg = rule(el.value, el);
    const err = document.getElementById('e-' + el.name);
    if (err) err.textContent = msg;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  Object.keys(rules).forEach((name) => {
    const el = form.elements[name];
    const evt = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'blur';
    el.addEventListener(evt, () => validateField(el));
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') validateField(el); });
  });

  function showStatus(html) {
    status.innerHTML = html;
    status.hidden = false;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.hidden = true;

    let firstInvalid = null;
    Object.keys(rules).forEach((name) => {
      const el = form.elements[name];
      if (!validateField(el) && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) { firstInvalid.focus(); return; }

    // Antispam: honeypot compilato o invio troppo rapido → richiesta ignorata
    if (form.elements.website.value || Date.now() - startedAt < FORM_CONFIG.minFillMs) {
      showStatus('Non è stato possibile elaborare la richiesta. Attendi qualche secondo e riprova, oppure scrivimi su <a href="' + IG_URL + '" target="_blank" rel="noopener">Instagram</a>.');
      return;
    }

    // Modalità dimostrativa: nessun invio, nessun messaggio di successo
    if (!FORM_CONFIG.endpoint) {
      showStatus('<strong>Modalità dimostrativa:</strong> la richiesta <strong>non è stata inviata</strong> e nessun dato è stato conservato. Per contattare la Dott.ssa Leone puoi scrivere su <a href="' + IG_URL + '" target="_blank" rel="noopener">Instagram (@sofia.leone.psicologa)</a>.');
      return;
    }

    // Invio reale (solo con backend configurato)
    submitBtn.disabled = true;
    submitBtn.textContent = 'Invio in corso…';
    try {
      const data = new FormData(form);
      data.delete('website');
      const res = await fetch(FORM_CONFIG.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      form.reset();
      Object.keys(rules).forEach((n) => form.elements[n].removeAttribute('aria-invalid'));
      showStatus('Grazie, la tua richiesta è stata inviata. Riceverai una risposta il prima possibile.');
    } catch (err) {
      showStatus('Non è stato possibile inviare la richiesta. Riprova più tardi oppure scrivimi su <a href="' + IG_URL + '" target="_blank" rel="noopener">Instagram</a>.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Invia la richiesta';
    }
  });
})();
