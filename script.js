// =========================================================
// Société des Amis de la Constitution — comportements du site
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
  initSealOverlay();
  initDateline();
  initNavToggle();
  initStatCounters();
  initMotionTabs();
  initVoteButtons();
  initSocietyDirectory();
  initAdhesionForm();
});

/* ---------- Cachet de cire : retirer après l'animation ---------- */
function initSealOverlay() {
  const seal = document.getElementById('sealOverlay');
  if (!seal) return;
  window.setTimeout(() => {
    seal.style.display = 'none';
  }, 2600);
  seal.addEventListener('click', () => { seal.style.display = 'none'; });
}

/* ---------- Date du jour façon calendrier révolutionnaire simplifié ---------- */
function initDateline() {
  const el = document.getElementById('dateline');
  if (!el) return;
  const jours = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const now = new Date();
  const texte = `Ce jour, ${jours[now.getDay()]} ${now.getDate()} ${mois[now.getMonth()]} — séance ordinaire, Paris`;
  el.textContent = texte;
}

/* ---------- Menu mobile ---------- */
function initNavToggle() {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('primaryNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- Compteurs animés du panneau "Registre public" ---------- */
function initStatCounters() {
  const figures = document.querySelectorAll('.stat-figure');
  if (!figures.length) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const duration = 1200;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target).toLocaleString('fr-FR');
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  figures.forEach(fig => observer.observe(fig));
}

/* ---------- Onglets des motions ---------- */
function initMotionTabs() {
  const tabs = document.querySelectorAll('.motion-tab');
  const panels = document.querySelectorAll('.motion-panel');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('is-active'));
      panels.forEach(p => p.classList.remove('is-active'));

      tab.classList.add('is-active');
      const target = document.getElementById(tab.dataset.target);
      if (target) target.classList.add('is-active');
    });
  });
}

/* ---------- Boutons de vote (interaction locale, non persistante) ---------- */
function initVoteButtons() {
  document.querySelectorAll('.motion-vote').forEach(group => {
    let voted = false;
    group.querySelectorAll('.vote-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (voted) return;
        voted = true;
        const countEl = btn.querySelector('.vote-count');
        countEl.textContent = (parseInt(countEl.textContent, 10) + 1).toString();
        group.querySelectorAll('.vote-btn').forEach(b => {
          b.disabled = true;
          b.style.opacity = b === btn ? '1' : '0.5';
        });
        btn.style.opacity = '1';
        btn.setAttribute('aria-pressed', 'true');
      });
    });
  });
}

/* ---------- Annuaire des sociétés affiliées ---------- */
const SOCIETES_AFFILIEES = [
  { ville: 'Rennes', region: 'Bretagne', membres: 340 },
  { ville: 'Marseille', region: 'Provence', membres: 610 },
  { ville: 'Lyon', region: 'Rhône', membres: 480 },
  { ville: 'Bordeaux', region: 'Guyenne', membres: 390 },
  { ville: 'Strasbourg', region: 'Alsace', membres: 275 },
  { ville: 'Nantes', region: 'Bretagne', membres: 320 },
  { ville: 'Toulouse', region: 'Languedoc', membres: 355 },
  { ville: 'Lille', region: 'Flandre', membres: 210 },
  { ville: 'Dijon', region: 'Bourgogne', membres: 190 },
  { ville: 'Rouen', region: 'Normandie', membres: 265 },
  { ville: 'Nîmes', region: 'Languedoc', membres: 300 },
  { ville: 'Besançon', region: 'Franche-Comté', membres: 150 },
];

function initSocietyDirectory() {
  const grid = document.getElementById('societyGrid');
  const search = document.getElementById('citySearch');
  if (!grid) return;

  function render(list) {
    grid.innerHTML = '';
    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'society-empty';
      empty.textContent = 'Aucune société correspondante ne porte ce nom dans le registre.';
      grid.appendChild(empty);
      return;
    }
    list.forEach(s => {
      const card = document.createElement('article');
      card.className = 'society-card';
      card.innerHTML = `
        <p class="society-city">${s.ville}</p>
        <p class="society-meta">${s.region} — ${s.membres.toLocaleString('fr-FR')} membres</p>
      `;
      grid.appendChild(card);
    });
  }

  render(SOCIETES_AFFILIEES);

  if (search) {
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      const filtered = SOCIETES_AFFILIEES.filter(s =>
        s.ville.toLowerCase().includes(q) || s.region.toLowerCase().includes(q)
      );
      render(filtered);
    });
  }
}

/* ---------- Formulaire d'admission ---------- */
function initAdhesionForm() {
  const form = document.getElementById('adhesionForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      status.textContent = 'Veuillez compléter tous les champs requis et prêter le serment avant de soumettre votre demande.';
      status.style.color = 'var(--red-deep)';
      return;
    }

    const nom = document.getElementById('nom').value.trim();
    status.style.color = 'var(--blue)';
    status.textContent = `Votre demande a été consignée au registre, citoyen ${nom}. Le comité d'admission l'examinera avant la prochaine séance.`;
    form.reset();
  });
}
