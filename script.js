
const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('.mobile-nav');
menuButton?.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  mobileNav.setAttribute('aria-hidden', String(!open));
});
mobileNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mobileNav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  mobileNav.setAttribute('aria-hidden', 'true');
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const modal = document.getElementById('legal-modal');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const legalText = {
  datenschutz: {
    title: 'Datenschutz – Platzhalter',
    body: `<p>Diese Demo enthält noch keine vollständige Datenschutzerklärung. Vor Veröffentlichung muss eine rechtlich passende Datenschutzerklärung ergänzt werden.</p><p>Zu berücksichtigen sind insbesondere Hosting, Projektberater, Kontaktangaben, eine spätere KI-Verarbeitung, Cookies, Analyse-Dienste und die Dauer der Datenspeicherung.</p>`
  }
};
document.querySelectorAll('[data-modal]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  const type = link.dataset.modal;
  modalTitle.textContent = legalText[type].title;
  modalBody.innerHTML = legalText[type].body;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
}));
document.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', () => closeLegal()));
function closeLegal() {
  modal?.classList.remove('show');
  modal?.setAttribute('aria-hidden', 'true');
}

// Digital project advisor.
const advisorForm = document.getElementById('advisor-form');
const advisorSteps = [...document.querySelectorAll('.advisor-step')];
const progressItems = [...document.querySelectorAll('[data-progress]')];
const advisorResult = document.getElementById('advisor-result');
const advisorSuccess = document.getElementById('advisor-success');
let currentStep = 1;
let pendingRequest = null;

function showStep(step) {
  currentStep = Math.max(1, Math.min(4, step));
  advisorSteps.forEach(el => el.classList.toggle('active', Number(el.dataset.step) === currentStep));
  progressItems.forEach(el => {
    const n = Number(el.dataset.progress);
    el.classList.toggle('active', n === currentStep);
    el.classList.toggle('done', n < currentStep);
  });
  advisorResult?.classList.remove('show');
  advisorSuccess?.classList.remove('show');
}

function validateStep(step) {
  const section = advisorSteps.find(el => Number(el.dataset.step) === step);
  if (!section) return true;
  let valid = true;
  section.querySelectorAll('[required]').forEach(field => {
    const radioGroup = field.type === 'radio';
    if (radioGroup) return;
    const ok = field.checkValidity();
    field.classList.toggle('invalid', !ok);
    if (!ok) valid = false;
  });
  if (step === 2) {
    const goals = section.querySelectorAll('input[name="goals"]:checked');
    const error = document.getElementById('goals-error');
    const ok = goals.length > 0;
    error?.classList.toggle('show', !ok);
    if (!ok) valid = false;
  }
  if (step === 3) {
    const scope = section.querySelector('input[name="scope"]:checked');
    const error = document.getElementById('scope-error');
    error?.classList.toggle('show', !scope);
    if (!scope) valid = false;
  }
  if (!valid) section.querySelector('.invalid, .field-error.show')?.scrollIntoView({ behavior:'smooth', block:'center' });
  return valid;
}

document.querySelectorAll('.advisor-next').forEach(btn => btn.addEventListener('click', () => {
  if (validateStep(currentStep)) showStep(currentStep + 1);
}));
document.querySelectorAll('.advisor-back').forEach(btn => btn.addEventListener('click', () => showStep(currentStep - 1)));
advisorForm?.querySelectorAll('input,select,textarea').forEach(field => field.addEventListener('input', () => field.classList.remove('invalid')));

function formDataToRequest() {
  const fd = new FormData(advisorForm);
  return {
    company: String(fd.get('company') || '').trim(),
    email: String(fd.get('email') || '').trim(),
    industry: String(fd.get('industry') || ''),
    website: String(fd.get('website') || '').trim(),
    goals: fd.getAll('goals').map(String),
    important: String(fd.get('important') || '').trim(),
    scope: String(fd.get('scope') || ''),
    features: fd.getAll('features').map(String),
    timeline: String(fd.get('timeline') || '').trim(),
    designStyle: String(fd.get('designStyle') || ''),
    colors: String(fd.get('colors') || '').trim(),
    inspiration: String(fd.get('inspiration') || '').trim(),
    notes: String(fd.get('notes') || '').trim()
  };
}

const packages = {
  onepage: {
    name:'Onepage',
    benefits:['Eine individuell gestaltete Seite','Mobile Optimierung','Kontaktformular','Basis-SEO','Klare Nutzerführung'],
    examples:'Ristorante Luce · kompakte Dienstleistungsseiten'
  },
  business: {
    name:'Unternehmenswebsite',
    benefits:['Bis zu 5 individuelle Seiten','Leistungs- und Referenzbereiche','Premium Design','Google-Grundoptimierung','Einweisung und Support'],
    examples:'Materia Studio · Atelier Élan'
  },
  custom: {
    name:'Maßgeschneiderte Lösung',
    benefits:['Individuelles Konzept','Besondere Funktionen','Integrationen und Abläufe','Mehrsprachigkeit möglich','Priorisierte Umsetzung'],
    examples:'Buchungsportale · Kundenbereiche · komplexe Unternehmensseiten'
  }
};

function getRecommendation(data) {
  const advanced = data.features.some(f => ['Termin- oder Tischbuchung','Shop oder Bezahlung','Kundenbereich oder externe Anbindung'].includes(f));
  let key = 'onepage';
  if (data.scope === 'custom' || advanced) key = 'custom';
  else if (data.scope === 'business' || data.features.includes('Mehrsprachigkeit') || data.features.includes('Galerie oder Referenzen') || data.goals.length >= 3) key = 'business';

  let reason = '';
  let advice = '';
  if (key === 'onepage') {
    reason = 'Eine kompakte, hochwertig aufgebaute Seite deckt deine genannten Ziele ab, ohne das Projekt unnötig groß oder teuer zu machen.';
    advice = 'Ein größeres Paket wäre aktuell nur sinnvoll, wenn mehrere getrennte Leistungsbereiche, viele Referenzen oder besondere Funktionen hinzukommen.';
  } else if (key === 'business') {
    reason = 'Mehrere Inhalte und Ziele brauchen eine klarere Seitenstruktur. So lassen sich Leistungen, Vertrauen und Kontaktwege verständlich voneinander trennen.';
    advice = 'Eine maßgeschneiderte Lösung ist nicht nötig, solange keine komplexe Buchung, Bezahlung, externe Integration oder ein Kundenbereich gebraucht wird.';
  } else {
    reason = 'Die gewünschten Funktionen gehen über eine normale Unternehmenswebsite hinaus und benötigen eine individuell geplante technische Lösung.';
    advice = 'Der genaue Umfang sollte zuerst in einem Gespräch abgegrenzt werden. So werden nur Funktionen gebaut, die dem Unternehmen wirklich Nutzen bringen.';
  }
  return { key, ...packages[key], reason, advice };
}

function renderRecommendation(data, recommendation) {
  document.getElementById('result-package').textContent = recommendation.name;
  document.getElementById('result-reason').textContent = recommendation.reason;
  document.getElementById('result-advice-text').textContent = recommendation.advice;
  document.getElementById('result-benefits').innerHTML = recommendation.benefits.map(x => `<li>${escapeHtml(x)}</li>`).join('');
  const priorities = [...data.goals, ...data.features].slice(0, 6);
  document.getElementById('result-priorities').innerHTML = priorities.map(x => `<li>${escapeHtml(x)}</li>`).join('') || '<li>Klare Unternehmenspräsentation</li>';
  document.getElementById('result-examples').textContent = recommendation.examples;
}

document.getElementById('show-recommendation')?.addEventListener('click', () => {
  if (!validateStep(4)) return;
  const data = formDataToRequest();
  const recommendation = getRecommendation(data);
  pendingRequest = { ...data, recommendation };
  advisorForm.style.display = 'none';
  advisorResult.classList.add('show');
  renderRecommendation(data, recommendation);
  advisorResult.scrollIntoView({ behavior:'smooth', block:'center' });
});

document.getElementById('edit-request')?.addEventListener('click', () => {
  advisorResult.classList.remove('show');
  advisorForm.style.display = '';
  showStep(4);
});

const STORAGE_KEY = 'novaura_orders_v2';
function getStoredOrders() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}
function storeOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}
function createOrder(data) {
  const orders = getStoredOrders();
  const order = {
    id: `NV-${Date.now().toString().slice(-7)}`,
    createdAt: new Date().toISOString(),
    status:'new',
    researchStatus:'not_started',
    ...data
  };
  orders.unshift(order);
  storeOrders(orders);
  return order;
}

document.getElementById('submit-request')?.addEventListener('click', () => {
  if (!pendingRequest) return;
  createOrder(pendingRequest);
  advisorResult.classList.remove('show');
  advisorSuccess.classList.add('show');
  advisorSuccess.scrollIntoView({ behavior:'smooth', block:'center' });
  renderAdmin();
});

document.getElementById('new-request')?.addEventListener('click', () => {
  advisorForm.reset();
  pendingRequest = null;
  advisorForm.style.display = '';
  showStep(1);
});

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
}

// Private admin area.
const ADMIN_PASSWORD = 'novaura2026';
const adminApp = document.getElementById('admin-app');
const adminLogin = document.getElementById('admin-login');
const adminDashboard = document.getElementById('admin-dashboard');
let selectedOrderId = null;

function openAdmin() {
  adminApp.classList.add('show');
  adminApp.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
  const loggedIn = sessionStorage.getItem('novaura_admin') === 'yes';
  adminLogin.style.display = loggedIn ? 'none' : 'grid';
  adminDashboard.classList.toggle('show', loggedIn);
  if (loggedIn) renderAdmin();
}
function closeAdmin() {
  adminApp.classList.remove('show');
  adminApp.setAttribute('aria-hidden','true');
  document.body.style.overflow = '';
}
function handleHash() {
  if (location.hash === '#admin') openAdmin();
  else if (adminApp?.classList.contains('show')) closeAdmin();
}
window.addEventListener('hashchange', handleHash);
handleHash();

document.getElementById('admin-login-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const password = document.getElementById('admin-password').value;
  const error = document.getElementById('admin-login-error');
  if (password !== ADMIN_PASSWORD) {
    error.classList.add('show');
    return;
  }
  error.classList.remove('show');
  sessionStorage.setItem('novaura_admin','yes');
  adminLogin.style.display = 'none';
  adminDashboard.classList.add('show');
  renderAdmin();
});
document.getElementById('admin-logout')?.addEventListener('click', () => {
  sessionStorage.removeItem('novaura_admin');
  adminDashboard.classList.remove('show');
  adminLogin.style.display = 'grid';
});

document.querySelectorAll('[data-admin-view]').forEach(btn => btn.addEventListener('click', () => {
  const view = btn.dataset.adminView;
  document.querySelectorAll('[data-admin-view]').forEach(x => x.classList.toggle('active', x === btn));
  document.querySelectorAll('.admin-view').forEach(x => x.classList.toggle('active', x.id === `admin-view-${view}`));
  document.getElementById('admin-title').textContent = ({overview:'Übersicht',orders:'Aufträge',research:'Recherche'})[view];
}));

document.getElementById('order-search')?.addEventListener('input', renderAdmin);
document.getElementById('order-filter')?.addEventListener('change', renderAdmin);

const demoOrder = {
  id:'DEMO-001', createdAt:new Date().toISOString(), status:'new', researchStatus:'not_started', demo:true,
  company:'Musterbetrieb – Demo', email:'demo@beispiel.it', industry:'Handwerk', website:'',
  goals:['Mehr Anfragen','Professioneller Auftritt','Leistungen verständlich erklären'],
  important:'Leistungen, Arbeitsbeispiele, Über uns, Kontakt und Einzugsgebiet.', scope:'business',
  features:['Kontaktformular','Galerie oder Referenzen'], timeline:'Innerhalb der nächsten 6 Wochen',
  designStyle:'Modern und minimalistisch', colors:'Dunkel mit einer klaren Akzentfarbe', inspiration:'', notes:'Klare, hochwertige Darstellung ohne unnötige Effekte.',
  recommendation:{...packages.business,key:'business',reason:'Mehrere Leistungsbereiche und Referenzen benötigen eine klare Seitenstruktur.',advice:'Keine komplexe Sonderlösung nötig.'}
};

function adminOrders() {
  const stored = getStoredOrders();
  return stored.length ? stored : [demoOrder];
}
function statusLabel(status) {
  return ({new:'Neu',contacted:'Kontaktiert',research:'Recherche'})[status] || 'Neu';
}
function formatDate(iso) {
  return new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(iso));
}
function renderAdmin() {
  if (!adminDashboard?.classList.contains('show')) return;
  const all = adminOrders();
  const search = (document.getElementById('order-search')?.value || '').toLowerCase();
  const filter = document.getElementById('order-filter')?.value || 'all';
  const orders = all.filter(o => (filter === 'all' || o.status === filter) && `${o.company} ${o.recommendation?.name || ''}`.toLowerCase().includes(search));
  document.getElementById('orders-count').textContent = String(getStoredOrders().length);
  document.getElementById('metric-new').textContent = String(getStoredOrders().filter(o => o.status === 'new').length);
  document.getElementById('metric-research').textContent = String(getStoredOrders().filter(o => o.researchStatus === 'not_started').length);
  const counts = getStoredOrders().reduce((acc,o) => { const n=o.recommendation?.name; if(n) acc[n]=(acc[n]||0)+1; return acc; },{});
  const common = Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0] || '–';
  document.getElementById('metric-package').textContent = common;
  const list = document.getElementById('orders-list');
  list.innerHTML = orders.map(o => `<button class="order-row ${selectedOrderId===o.id?'active':''}" data-order-id="${escapeHtml(o.id)}"><span class="order-avatar">${escapeHtml(o.company.slice(0,2).toUpperCase())}</span><span><strong>${escapeHtml(o.company)}</strong><small>${escapeHtml(o.recommendation?.name || 'Noch offen')}</small><span class="order-status ${o.demo?'demo-badge':''}">${o.demo?'Demo':statusLabel(o.status)}</span></span><time>${formatDate(o.createdAt)}</time></button>`).join('') || '<div class="empty-detail"><div><span>⌕</span>Keine passenden Aufträge gefunden.</div></div>';
  list.querySelectorAll('[data-order-id]').forEach(btn => btn.addEventListener('click', () => { selectedOrderId=btn.dataset.orderId; renderAdmin(); }));
  if (!selectedOrderId || !all.some(o => o.id===selectedOrderId)) selectedOrderId = orders[0]?.id || all[0]?.id;
  const selected = all.find(o => o.id === selectedOrderId);
  renderOrderDetail(selected);
}
function tagList(items) {
  return `<div class="detail-tags">${(items || []).map(x => `<span>${escapeHtml(x)}</span>`).join('') || '<span>Keine Angabe</span>'}</div>`;
}
function renderOrderDetail(o) {
  const detail = document.getElementById('order-detail');
  if (!o) { detail.innerHTML='<div class="empty-detail"><div><span>▦</span>Wähle einen Auftrag aus.</div></div>'; return; }
  const design = [o.designStyle,o.colors,o.inspiration,o.notes].filter(Boolean).join('\n');
  detail.innerHTML = `<div class="detail-head"><div><span class="admin-kicker">${escapeHtml(o.id)}${o.demo?' · DEMO':''}</span><h2>${escapeHtml(o.company)}</h2><p>${escapeHtml(o.industry)} · ${escapeHtml(o.email)}${o.website?' · '+escapeHtml(o.website):''}</p></div><div class="detail-package"><span>EMPFEHLUNG</span><strong>${escapeHtml(o.recommendation?.name || 'Offen')}</strong></div></div>
  <div class="detail-grid">
    <article class="detail-card"><small>ZIELE</small>${tagList(o.goals)}</article>
    <article class="detail-card"><small>FUNKTIONEN</small>${tagList(o.features)}</article>
    <article class="detail-card full"><small>WICHTIGE INHALTE</small><p>${escapeHtml(o.important || 'Keine Angabe')}</p></article>
    <article class="detail-card"><small>UMFANG & ZEITPUNKT</small><p>${escapeHtml(({onepage:'Kompakte Website',business:'Mehrere Unterseiten',custom:'Besondere Anforderungen'})[o.scope] || o.scope)}${o.timeline?'\n'+escapeHtml(o.timeline):''}</p></article>
    <article class="detail-card"><small>DESIGNWÜNSCHE · OPTIONAL</small><p>${escapeHtml(design || 'Nicht beantwortet')}</p></article>
    <article class="detail-card full"><small>WARUM DIESES PAKET</small><p>${escapeHtml(o.recommendation?.reason || 'Noch keine Empfehlung')}</p></article>
  </div>
  <section class="research-box"><div class="research-box-head"><div><span class="admin-kicker">KI-FIRMENRECHERCHE</span><h3>Recherche für ${escapeHtml(o.company)}</h3></div><span class="research-state">NOCH NICHT GESTARTET</span></div><div class="research-checklist"><span>Bestehende Website und Inhalte</span><span>Leistungen und Positionierung</span><span>Zielgruppen und Einzugsgebiet</span><span>Google-Präsenz und Vertrauen</span><span>Lokale Wettbewerber</span><span>Chancen für Struktur und Inhalte</span></div><button class="button button-outline" disabled>KI-Verbindung erforderlich</button></section>`;
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeLegal();
    if (adminApp?.classList.contains('show')) location.hash = '';
  }
  // Private shortcut.
  if (event.ctrlKey && event.altKey && event.key.toLowerCase() === 'a') location.hash = 'admin';
});
