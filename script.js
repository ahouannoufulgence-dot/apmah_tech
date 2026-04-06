/* ===================================================
   APMAH TECH – script.js
   Fonctionnalités :
   - Navbar scroll
   - Menu mobile
   - Compteur animé (stats)
   - Années d'expérience auto (+1 chaque année)
   - Année footer auto
   - Scroll reveal
   - Filtre projets
   - Upload photos depuis le site
   - Particules hero
   - Formulaires (devis + contact)
   - Back to top
=================================================== */

/* ==================================================
   1. ANNÉE AUTOMATIQUE — footer + expérience
================================================== */
(function () {
  // Année dans le footer
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Calcul expérience automatique
  // Année de fondation : 2022 → 3 ans en 2025, 4 ans en 2026, etc.
  const ANNEE_FONDATION = 2022;
  const anneeActuelle = new Date().getFullYear();
  const experience = anneeActuelle - ANNEE_FONDATION;
  const expEl = document.getElementById('exp-counter');
  if (expEl) {
    expEl.textContent = experience;
    // Mettre à jour aussi le data-target si présent
    expEl.setAttribute('data-target', experience);
  }
})();

/* ==================================================
   2. NAVBAR — scroll + hamburger mobile
================================================== */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

// Fermer le menu en cliquant sur un lien
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ==================================================
   3. BACK TO TOP
================================================== */
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 400) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
});

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ==================================================
   4. COMPTEURS ANIMÉS (stats bar)
================================================== */
function animateCounter(el, target, duration = 1600) {
  let start = 0;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    // Easing out
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const numEls = entry.target.querySelectorAll('.stat-num[data-target]');
      numEls.forEach(el => {
        const target = parseInt(el.getAttribute('data-target'));
        if (!isNaN(target)) animateCounter(el, target);
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const statsBar = document.querySelector('.stats-bar');
if (statsBar) statsObserver.observe(statsBar);

/* ==================================================
   5. SCROLL REVEAL
================================================== */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Délai décalé pour les grilles
      const delay = entry.target.closest('.services-grid, .projects-grid')
        ? Array.from(entry.target.parentElement.children).indexOf(entry.target) * 80
        : 0;
      setTimeout(() => {
        entry.target.classList.add('revealed');
      }, delay);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ==================================================
   6. FILTRE PROJETS
================================================== */
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('#projects-grid .project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.getAttribute('data-filter');

    projectCards.forEach(card => {
      const cat = card.getAttribute('data-cat');
      if (filter === 'all' || cat === filter) {
        card.classList.remove('hidden');
        // Ré-animer
        card.classList.remove('revealed');
        setTimeout(() => card.classList.add('revealed'), 50);
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ==================================================
   7. UPLOAD PHOTOS DE PROJETS
================================================== */
const uploadBtn = document.getElementById('uploadBtn');
const uploadZone = document.getElementById('uploadZone');
const fileInput = document.getElementById('fileInput');
const confirmUpload = document.getElementById('confirmUpload');
const previewContainer = document.createElement('div');
previewContainer.id = 'preview-container';

let selectedFiles = [];

// Afficher/masquer la zone upload
uploadBtn.addEventListener('click', () => {
  const isVisible = uploadZone.style.display !== 'none';
  uploadZone.style.display = isVisible ? 'none' : 'block';
  if (!isVisible) {
    uploadZone.querySelector('.upload-meta').style.display = 'none';
    uploadZone.querySelector('.upload-inner').appendChild(previewContainer);
  }
});

// Sélection de fichiers
fileInput.addEventListener('change', (e) => {
  selectedFiles = Array.from(e.target.files);
  if (selectedFiles.length === 0) return;

  // Afficher les previews
  previewContainer.innerHTML = '';
  selectedFiles.forEach(file => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = document.createElement('img');
      img.src = ev.target.result;
      img.className = 'preview-thumb';
      previewContainer.appendChild(img);
    };
    reader.readAsDataURL(file);
  });

  // Afficher les champs de méta
  document.getElementById('uploadMeta').style.display = 'grid';
});

// Drag & Drop
const uploadInner = document.querySelector('.upload-inner');
if (uploadInner) {
  uploadInner.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadInner.style.borderColor = 'var(--orange)';
  });
  uploadInner.addEventListener('dragleave', () => {
    uploadInner.style.borderColor = '';
  });
  uploadInner.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadInner.style.borderColor = '';
    const dt = e.dataTransfer;
    if (dt.files.length) {
      fileInput.files = dt.files;
      fileInput.dispatchEvent(new Event('change'));
    }
  });
}

// Confirmer l'ajout
if (confirmUpload) {
  confirmUpload.addEventListener('click', () => {
    if (selectedFiles.length === 0) return;

    const title = document.getElementById('uploadTitle').value || 'Nouveau projet';
    const desc = document.getElementById('uploadDesc').value || '';
    const cat = document.getElementById('uploadCat').value || 'installation';

    selectedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        addProjectCard(ev.target.result, title, desc, cat);
      };
      reader.readAsDataURL(file);
    });

    // Réinitialiser
    selectedFiles = [];
    fileInput.value = '';
    previewContainer.innerHTML = '';
    document.getElementById('uploadTitle').value = '';
    document.getElementById('uploadDesc').value = '';
    document.getElementById('uploadMeta').style.display = 'none';
    uploadZone.style.display = 'none';

    // Feedback
    showNotification('Photos ajoutées avec succès !');
  });
}

function addProjectCard(src, title, desc, cat) {
  const grid = document.getElementById('projects-grid');
  const card = document.createElement('div');
  card.className = 'project-card reveal';
  card.setAttribute('data-cat', cat);
  card.innerHTML = `
    <img src="${src}" alt="${title}" />
    <div class="project-overlay">
      <span class="project-cat">${formatCat(cat)}</span>
      <h4>${title}</h4>
      <p>${desc}</p>
    </div>
    <button class="project-delete" title="Supprimer cette photo">
      <i class="fas fa-times"></i>
    </button>
  `;

  // Bouton supprimer
  card.querySelector('.project-delete').addEventListener('click', (e) => {
    e.stopPropagation();
    card.style.transition = 'opacity 0.3s, transform 0.3s';
    card.style.opacity = '0';
    card.style.transform = 'scale(0.9)';
    setTimeout(() => card.remove(), 300);
  });

  grid.insertBefore(card, grid.firstChild);

  // Déclencher reveal
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      card.classList.add('revealed');
    });
  });

  // Vérifier le filtre actif
  const activeFilter = document.querySelector('.filter-btn.active');
  if (activeFilter && activeFilter.getAttribute('data-filter') !== 'all') {
    if (activeFilter.getAttribute('data-filter') !== cat) {
      card.classList.add('hidden');
    }
  }
}

function formatCat(cat) {
  const map = {
    installation: 'Installation',
    tableau: 'Tableau',
    groupe: 'Groupe électrogène',
    solaire: 'Énergie solaire',
    surveillance: 'Vidéosurveillance',
  };
  return map[cat] || cat;
}

/* ==================================================
   8. NOTIFICATION TOAST
================================================== */
function showNotification(msg, type = 'success') {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%);
    background: ${type === 'success' ? 'linear-gradient(135deg,#E8230A,#F97316)' : '#333'};
    color: white; padding: 14px 28px; border-radius: 50px;
    font-family: 'Outfit', sans-serif; font-weight: 600; font-size: 0.9rem;
    box-shadow: 0 8px 32px rgba(0,0,0,0.25); z-index: 9999;
    animation: toastIn 0.3s ease both;
    display: flex; align-items: center; gap: 10px;
  `;
  toast.innerHTML = `<i class="fas fa-check-circle"></i> ${msg}`;

  const style = document.createElement('style');
  style.textContent = `
    @keyframes toastIn { from { opacity:0; transform:translateX(-50%) translateY(20px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
  `;
  document.head.appendChild(style);
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'opacity 0.3s, transform 0.3s';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    setTimeout(() => { toast.remove(); style.remove(); }, 350);
  }, 3000);
}

/* ==================================================
   9. FORMULAIRES (Devis + Contact)
================================================== */
const devisForm = document.getElementById('devisForm');
const devisSuccess = document.getElementById('devisSuccess');

if (devisForm) {
  devisForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nom = devisForm.nom.value;
    const tel = devisForm.tel.value;
    const service = devisForm.service.value;
    const ville = devisForm.ville.value;
    const message = devisForm.message.value;

    // Envoi WhatsApp
    const text = `*Demande de devis – APMAH TECH*\n\n👤 *Nom :* ${nom}\n📞 *Tél :* ${tel}\n🔧 *Service :* ${service}\n📍 *Ville :* ${ville}\n\n📝 *Description :*\n${message}`;
    const url = `https://wa.me/22901226265?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');

    devisSuccess.classList.add('show');
    devisForm.reset();
    setTimeout(() => devisSuccess.classList.remove('show'), 5000);
  });
}

const contactForm = document.getElementById('contactForm');
const contactSuccess = document.getElementById('contactSuccess');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nom = document.getElementById('c-nom').value;
    const email = document.getElementById('c-email').value;
    const msg = document.getElementById('c-msg').value;

    const text = `*Message – APMAH TECH*\n\n👤 *Nom :* ${nom}\n📧 *Email :* ${email}\n\n💬 *Message :*\n${msg}`;
    const url = `https://wa.me/22901226265?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');

    contactSuccess.classList.add('show');
    contactForm.reset();
    setTimeout(() => contactSuccess.classList.remove('show'), 5000);
  });
}

/* ==================================================
   10. PARTICULES HERO (canvas)
================================================== */
(function () {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let W, H;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.r = Math.random() * 1.5 + 0.3;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = -Math.random() * 0.5 - 0.1;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.color = Math.random() > 0.6
        ? `rgba(249,115,22,${this.alpha})`
        : `rgba(255,255,255,${this.alpha})`;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y < -5 || this.x < -5 || this.x > W + 5) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  for (let i = 0; i < 80; i++) particles.push(new Particle());

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ==================================================
   11. NAV LINK ACTIF AU SCROLL
================================================== */
const sections = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 120) {
      current = section.getAttribute('id');
    }
  });
  allNavLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
});