// Simple client-side app (no backend). Login stored in localStorage.
// Author: Nazky

// Mock data (sample) - you can extend/replace with API later
const DATA = {
  riders: [
    { id:1, name:"Fabio Quartararo", team:"Monster Yamaha", number:20, country:"FRA" },
    { id:2, name:"Francesco 'Pecco' Bagnaia", team:"Ducati Lenovo", number:63, country:"ITA" },
    { id:3, name:"Marc Márquez", team:"Gresini Honda", number:93, country:"ESP" },
    { id:4, name:"Joan Mir", team:"Suzuki Ecstar", number:36, country:"ESP" }
  ],
  calendar: [
    { id:1, round:"GP Qatar", date:"2025-03-08", location:"Losail" },
    { id:2, round:"GP Portugal", date:"2025-03-22", location:"Portimão" },
    { id:3, round:"GP Spain", date:"2025-04-05", location:"Jerez" }
  ],
  news: [
    { id:1, title:"Quartararo wins dramatic race", excerpt:"Lorem ipsum dolor sit amet...", date:"2025-04-06" },
    { id:2, title:"Ducati unveils updated aero package", excerpt:"Tim baru Ducati memperkenalkan...", date:"2025-03-24" }
  ]
};

// ---------------------- Helpers ----------------------
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

// Language strings
const STRINGS = {
  id: {
    login:"Masuk",
    logout:"Keluar",
    riders:"Pembalap",
    calendar:"Kalender",
    news:"Berita Terkini",
    bannerTitle:"MotoGP — Kecepatan & Drama",
    bannerSub:"Berita, jadwal, dan profil pembalap — versi ringan."
  },
  en: {
    login:"Login",
    logout:"Logout",
    riders:"Riders",
    calendar:"Calendar",
    news:"Latest News",
    bannerTitle:"MotoGP — Speed & Drama",
    bannerSub:"News, schedule, and rider profiles — lightweight version."
  }
};

// ---------------------- Auth (local) ----------------------
const AUTH_KEY = 'motogp_mini_user';

function isLoggedIn(){
  return Boolean(localStorage.getItem(AUTH_KEY));
}
function login(username){
  localStorage.setItem(AUTH_KEY, JSON.stringify({ username, loggedAt: Date.now() }));
}
function logout(){
  localStorage.removeItem(AUTH_KEY);
}

// ---------------------- Renderers ----------------------
function renderRiders(lang='id'){
  const container = $('#ridersGrid');
  container.innerHTML = '';
  DATA.riders.forEach(r => {
    const el = document.createElement('div');
    el.className = 'rider-card';
    el.innerHTML = `
      <div class="rider-photo">${r.number}</div>
      <div class="rider-meta">
        <div class="rider-name">${r.name}</div>
        <div class="rider-team">${r.team} • ${r.country}</div>
      </div>
      <div style="text-align:right;color:var(--muted);font-size:13px">#${r.number}</div>
    `;
    container.appendChild(el);
  });
}

function renderCalendar(){
  const container = $('#calendarList');
  container.innerHTML = '';
  DATA.calendar.forEach(ev => {
    const item = document.createElement('div');
    item.className = 'calendar-item';
    item.innerHTML = `<div><strong>${ev.round}</strong><div style="color:var(--muted);font-size:13px">${ev.location}</div></div>
                      <div style="text-align:right">${formatDate(ev.date)}</div>`;
    container.appendChild(item);
  });
}

function renderNews(){
  const container = $('#newsList');
  container.innerHTML = '';
  DATA.news.forEach(n => {
    const card = document.createElement('div');
    card.className = 'news-card';
    card.innerHTML = `<div class="news-title">${n.title}</div>
                      <div class="news-meta">${n.date}</div>
                      <p style="margin-top:8px;color:var(--muted)">${n.excerpt}</p>`;
    container.appendChild(card);
  });
}

function formatDate(d){
  // simple YYYY-MM-DD -> dd Mmm yyyy
  try {
    const date = new Date(d);
    return date.toLocaleDateString(getLang() === 'id' ? 'id-ID' : 'en-US', { day:'2-digit', month:'short', year:'numeric' });
  } catch (e) {
    return d;
  }
}

// ---------------------- UI Control ----------------------
function showLoginModal(show=true){
  const modal = $('#loginModal');
  modal.setAttribute('aria-hidden', String(!show));
}
function updateUIForAuth(){
  const logged = isLoggedIn();
  const main = $('#mainApp');
  const loginBtn = $('#loginBtn');
  const logoutBtn = $('#logoutBtn');
  const nav = $('#main-nav');

  if(logged){
    main.style.display = '';
    loginBtn.style.display = 'none';
    logoutBtn.style.display = '';
    // show nav links
    nav.style.display = '';
    // render content
    renderRiders();
    renderCalendar();
    renderNews();
  } else {
    main.style.display = 'none';
    loginBtn.style.display = '';
    logoutBtn.style.display = 'none';
    nav.style.display = 'none';
  }
}

// Language
function getLang(){
  return localStorage.getItem('motogp_lang') || 'id';
}
function setLang(l){
  localStorage.setItem('motogp_lang', l);
  applyLang();
}
function applyLang(){
  const lang = getLang();
  // simple replacement of strings
  $('#loginBtn').textContent = STRINGS[lang].login;
  $('#logoutBtn').textContent = STRINGS[lang].logout;
  $('#ridersTitle').textContent = STRINGS[lang].riders;
  $('#calendarTitle').textContent = STRINGS[lang].calendar;
  $('#newsTitle').textContent = STRINGS[lang].news;
  $('#bannerTitle').textContent = STRINGS[lang].bannerTitle;
  $('#bannerSub').textContent = STRINGS[lang].bannerSub;
  // set lang selector
  $('#langSwitch').value = lang;
}

// ---------------------- Event bindings ----------------------
function bindEvents(){
  // login modal open
  $('#loginBtn').addEventListener('click', () => {
    showLoginModal(true);
  });
  $('#closeModal').addEventListener('click', () => showLoginModal(false));
  // login form
  $('#loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = $('#username').value.trim();
    const p = $('#password').value.trim();
    // very simple local check (demo). In production, call backend.
    if(u && p){
      login(u);
      showLoginModal(false);
      updateUIForAuth();
      // small welcome toast (native)
      alert(`Selamat datang, ${u}!`);
    } else {
      alert('Mohon isi username & password');
    }
  });

  // logout
  $('#logoutBtn').addEventListener('click', () => {
    logout();
    updateUIForAuth();
  });

  // nav link smooth scroll to sections
  $$('.nav-link').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = a.getAttribute('data-section');
      document.getElementById(target).scrollIntoView({ behavior:'smooth' });
    });
  });

  // language switch
  $('#langSwitch').addEventListener('change', (e) => setLang(e.target.value));
}

// ---------------------- Init ----------------------
(function init(){
  // set year in footer
  document.getElementById('year').textContent = new Date().getFullYear();

  // apply saved language
  applyLang();

  // bind UI events
  bindEvents();

  // initial auth UI
  updateUIForAuth();
})();
