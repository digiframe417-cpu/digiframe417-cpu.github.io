// Statistiques de visites (GoatCounter, gratuit, sans cookies).
// Mettre ici le code choisi à l'inscription sur goatcounter.com (ex. 'digiframe').
// Laisser vide = statistiques désactivées.
const GOATCOUNTER_CODE = '';
if (GOATCOUNTER_CODE && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  const gc = document.createElement('script');
  gc.async = true;
  gc.src = 'https://gc.zgo.at/count.js';
  gc.dataset.goatcounter = 'https://' + GOATCOUNTER_CODE + '.goatcounter.com/count';
  document.head.appendChild(gc);
}

// Menu mobile
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
if (toggle && menu) {
  const setOpen = (open) => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
}

// Lien actif dans le menu selon la section visible
const navLinks = [...document.querySelectorAll('.menu a[href^="#"]:not(.btn)')];
const targets = navLinks
  .map((a) => [a, document.querySelector(a.getAttribute('href'))])
  .filter(([, el]) => el);
const updateActive = () => {
  const y = window.scrollY + 120;
  let current = targets[0];
  let best = -Infinity;
  targets.forEach((t) => {
    // L'en-tête (#top) est fixe : on le considère toujours en haut de page
    const top = t[1].id === 'top' ? 0 : t[1].getBoundingClientRect().top + window.scrollY;
    if (top <= y && top > best) { best = top; current = t; }
  });
  navLinks.forEach((a) => a.classList.toggle('active', current && a === current[0]));
};
window.addEventListener('scroll', updateActive, { passive: true });
updateActive();

// Apparition douce des blocs au défilement.
// Rien n'est caché si le navigateur est ancien ou si le visiteur a demandé moins d'animations.
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !calm) {
  const groups = ['.services-intro', '.service', '.about-card', '.real-head', '.real-filters', '.real-item',
    '.section-head', '.sector', '.sectors-more', '.method', '.faq', '.contact-info', '.form',
    '.tr-tile', '.tr-card', '.tr-step', '.tr-pack', '.tr-benefit', '.tr-why-box'];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('is-visible');
      io.unobserve(el);
      // Animation finie : on rend à l'élément ses propres effets (survol…) sans délai
      const done = (e) => {
        if (e.target !== el) return; // ignorer les transitions des images à l'intérieur
        el.removeEventListener('transitionend', done);
        el.classList.remove('reveal', 'is-visible');
        el.style.transitionDelay = '';
      };
      el.addEventListener('transitionend', done);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  groups.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      // Ne pas animer ce qui est déjà à l'écran au chargement
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 90 + 'ms'; // léger décalage dans une même rangée
      io.observe(el);
    });
  });
}

// Galerie des réalisations : filtres par catégorie + visionneuse plein écran
const items = [...document.querySelectorAll('.real-item')];
const chips = [...document.querySelectorAll('.real-filters .chip')];
const empty = document.querySelector('.real-empty');
chips.forEach((chip) => chip.addEventListener('click', () => {
  const f = chip.dataset.filter;
  chips.forEach((c) => {
    const on = c === chip;
    c.classList.toggle('is-active', on);
    c.setAttribute('aria-pressed', String(on));
  });
  let shown = 0;
  items.forEach((it) => {
    const ok = f === 'all' || it.dataset.cat === f;
    it.hidden = !ok;
    if (ok) shown++;
  });
  if (empty) empty.hidden = shown > 0;
}));

const lb = document.getElementById('lightbox');
if (lb && typeof lb.showModal === 'function') {
  const lbImg = lb.querySelector('.lb-img');
  const lbCap = lb.querySelector('.lb-caption');
  const prev = lb.querySelector('.lb-prev');
  const next = lb.querySelector('.lb-next');
  let list = [];
  let pos = 0;
  const show = (i) => {
    pos = (i + list.length) % list.length;
    const it = list[pos];
    const img = it.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = it.querySelector('figcaption').textContent + ' — ' + img.alt;
    prev.hidden = next.hidden = list.length < 2;
  };
  items.forEach((it) => it.querySelector('.real-open').addEventListener('click', () => {
    list = items.filter((x) => !x.hidden); // on parcourt seulement la catégorie affichée
    show(list.indexOf(it));
    lb.showModal();
  }));
  prev.addEventListener('click', () => show(pos - 1));
  next.addEventListener('click', () => show(pos + 1));
  lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); }); // clic sur le fond = fermer
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(pos - 1);
    if (e.key === 'ArrowRight') show(pos + 1);
  });
  // Glisser du doigt sur téléphone
  let x0 = null;
  lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(pos + (dx < 0 ? 1 : -1));
    x0 = null;
  });
} else {
  // Navigateur trop ancien : le clic ouvre simplement l'image
  items.forEach((it) => it.querySelector('.real-open').addEventListener('click', () => {
    window.open(it.querySelector('img').src, '_blank', 'noopener');
  }));
}

// Année du pied de page
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Formulaire de contact : envoi direct par e-mail (EmailJS) ou message WhatsApp
const WHATSAPP = '2250501098607';
const EMAIL = 'contact@digiframeci.com';

// Identifiants EmailJS (tableau de bord emailjs.com). La clé publique est faite
// pour être visible dans le site : ce n'est pas un mot de passe.
const EMAILJS = {
  publicKey: '9RQ8m_ZYJrnPhaq2g',   // Account > General > Public Key
  serviceId: 'service_ayxse49',     // Email Services > Gmail
  templateId: 'template_mp0fsyw',   // Email Templates > « Contact Us » → contact@digiframeci.com
  autoReplyTemplateId: 'template_tybsugd', // « Auto-Reply » → accusé de réception au visiteur ({{email}})
};
const emailjsReady = () =>
  window.emailjs && EMAILJS.publicKey && EMAILJS.serviceId && EMAILJS.templateId;

const form = document.getElementById('contact-form');
const result = document.getElementById('form-result');

const showResult = (msg, type) => {
  result.textContent = msg;
  result.classList.toggle('error', type === 'error');
  result.classList.toggle('success', type === 'success');
};

if (form) {
  if (window.emailjs && EMAILJS.publicKey) {
    window.emailjs.init({ publicKey: EMAILJS.publicKey, limitRate: { throttle: 10000 } });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const via = e.submitter ? e.submitter.dataset.via : 'whatsapp';
    const d = new FormData(form);

    // Robot détecté (champ piège rempli) : on fait semblant que tout va bien
    if (d.get('website')) { showResult('Merci, votre message a bien été envoyé.', 'success'); form.reset(); return; }

    // Vérification des champs obligatoires
    let firstInvalid = null;
    form.querySelectorAll('[required]').forEach((field) => {
      const ok = field.value.trim() !== '';
      field.classList.toggle('invalid', !ok);
      if (!ok && !firstInvalid) firstInvalid = field;
    });
    // Pour l'e-mail, il faut un moyen de répondre : e-mail ou téléphone
    const emailField = form.elements.email;
    const phoneField = form.elements.phone;
    if (via === 'email' && !firstInvalid) {
      const email = emailField.value.trim();
      if (email && !emailField.checkValidity()) {
        emailField.classList.add('invalid');
        showResult('Cette adresse e-mail ne semble pas valide.', 'error');
        emailField.focus();
        return;
      }
      if (!email && !phoneField.value.trim()) {
        emailField.classList.add('invalid');
        showResult('Indiquez votre e-mail ou votre téléphone pour que nous puissions vous répondre.', 'error');
        emailField.focus();
        return;
      }
    }
    if (firstInvalid) {
      showResult('Merci de remplir les champs marqués d\'un astérisque (*).', 'error');
      firstInvalid.focus();
      return;
    }

    const text =
      'Bonjour DIGIFRAME,\n\n' +
      'Nom : ' + d.get('name') + '\n' +
      (d.get('email') ? 'E-mail : ' + d.get('email') + '\n' : '') +
      (d.get('phone') ? 'Téléphone : ' + d.get('phone') + '\n' : '') +
      'Service : ' + d.get('service') + '\n\n' +
      d.get('message');

    if (via !== 'email') {
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      showResult('WhatsApp s\'ouvre avec votre message prêt à envoyer.');
      return;
    }

    // Sans EmailJS configuré (ou si le service ne charge pas) : on ouvre la messagerie du visiteur
    if (!emailjsReady()) {
      const subject = 'Demande de projet – ' + d.get('service');
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      showResult('Votre messagerie va s\'ouvrir avec votre message prêt à envoyer.');
      return;
    }

    const btn = e.submitter;
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = 'Envoi en cours…';
    showResult('Envoi de votre message…');
    try {
      // Les noms correspondent au modèle EmailJS « Contact Us » ({{name}}, {{time}}, {{message}}, {{title}}…)
      await window.emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, {
        name: d.get('name'),
        from_name: d.get('name'),
        email: d.get('email') || '',
        reply_to: d.get('email') || EMAIL,
        phone: d.get('phone') || 'non renseigné',
        service: d.get('service'),
        title: 'Demande de projet – ' + d.get('service'),
        time: new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Abidjan' }),
        message:
          'Service : ' + d.get('service') + '\n' +
          'E-mail : ' + (d.get('email') || 'non renseigné') + '\n' +
          'Téléphone : ' + (d.get('phone') || 'non renseigné') + '\n\n' +
          d.get('message'),
      });
      // Accusé de réception automatique au visiteur (s'il a donné son e-mail).
      // Un échec ici ne doit pas empêcher de confirmer l'envoi principal.
      let autoReplied = false;
      if (d.get('email') && EMAILJS.autoReplyTemplateId) {
        try {
          await window.emailjs.send(EMAILJS.serviceId, EMAILJS.autoReplyTemplateId, {
            name: d.get('name'),
            email: d.get('email'),
            service: d.get('service'),
            title: 'Demande de projet – ' + d.get('service'),
          });
          autoReplied = true;
        } catch (err) {
          console.warn('EmailJS auto-reply', err);
        }
      }
      showResult('✓ Merci ' + d.get('name') + ' ! Votre message a bien été envoyé.' +
        (autoReplied ? ' Un e-mail de confirmation vous a été envoyé.' : ' Nous vous répondons très vite.'), 'success');
      form.reset();
    } catch (err) {
      console.error('EmailJS', err);
      showResult('L\'envoi a échoué. Réessayez, ou écrivez-nous sur WhatsApp au 05 01 09 86 07.', 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = label;
    }
  });

  // Boutons « Demander un devis » des secteurs : le message est prérempli avec l'activité du visiteur.
  // On n'écrase jamais un message que le visiteur a déjà commencé à écrire.
  let lastPrefill = '';
  document.querySelectorAll('[data-sector]').forEach((link) => link.addEventListener('click', () => {
    const msg = form.elements.message;
    if (msg.value.trim() && msg.value !== lastPrefill) return;
    lastPrefill = 'Bonjour DIGIFRAME, je gère ' + link.dataset.sector +
      '. Je souhaite en savoir plus sur vos solutions pour mon activité.\n\nMon besoin : ';
    msg.value = lastPrefill;
    msg.classList.remove('invalid');
    showResult('Message prérempli pour votre activité : complétez-le, puis envoyez par WhatsApp ou par e-mail.');
    // Après le défilement vers le formulaire, on place le curseur sur « Votre nom »
    setTimeout(() => form.elements.name.focus({ preventScroll: true }), 700);
  }));

  form.querySelectorAll('input, select, textarea').forEach((field) => {
    field.addEventListener('input', () => field.classList.remove('invalid'));
  });
}
