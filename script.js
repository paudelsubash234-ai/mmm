// ── Disable pull-to-refresh ────────────────────────────────
document.addEventListener('touchmove', function(e) {
  const el = e.target.closest('#home-view');
  if (!el) { e.preventDefault(); return; }
  const atTop = el.scrollTop <= 0;
  const goingDown = e.touches[0].clientY < (el._startY || 0);
  if (atTop && !goingDown) e.preventDefault();
}, { passive: false });

document.addEventListener('touchstart', function(e) {
  const el = e.target.closest('#home-view');
  if (el) el._startY = e.touches[0].clientY;
}, { passive: true });

// ── Projects ───────────────────────────────────────────────
const sites = {
  interest_calc:  'https://paudelsubash234-ai.github.io/interest_calc/',
  Tax_calculator: 'https://paudelsubash234-ai.github.io/Tax_calculator/',
  latefee:        'https://paudelsubash234-ai.github.io/latefee/',
  surrender_calc: 'https://paudelsubash234-ai.github.io/surrender_calc/'
};

const labels = {
  interest_calc:  'Interest Calculator',
  Tax_calculator: 'Tax Calculator',
  latefee:        'Late Fee Settlement',
  surrender_calc: 'Surrender Calculator'
};

const frame       = document.getElementById('frame');
const toolView    = document.getElementById('tool-view');
const homeView    = document.getElementById('home-view');
const bar         = document.getElementById('bar');
const toolLoading = document.getElementById('tool-loading');
const loadingLbl  = document.getElementById('loading-label');
const titleEl     = document.getElementById('topbar-title');
const backBtn     = document.getElementById('back-btn');
const menuBtn     = document.querySelector('.menu-btn');
const sidebar     = document.getElementById('sidebar');
const mainEl      = document.getElementById('main');
const overlay     = document.getElementById('overlay');
let activeBtn     = document.getElementById('btn-home');
let sidebarOpen   = true;

function setActive(btn) {
  if (activeBtn) activeBtn.classList.remove('active');
  activeBtn = btn;
  if (btn) btn.classList.add('active');
}

function showHome() {
  // hide tool view
  toolView.classList.remove('on');
  frame.classList.remove('ready');
  frame.src = '';

  // show home
  setTimeout(() => {
    homeView.classList.remove('off');
    titleEl.textContent = 'Home';
    backBtn.style.display = 'none';
    menuBtn.style.display = 'flex';
  }, 250);

  setActive(document.getElementById('btn-home'));
  history.pushState({}, '', location.pathname);
}

function openTool(key, btn) {
  const url = sites[key];
  if (!url) return;

  // hide home
  homeView.classList.add('off');

  // update topbar
  titleEl.textContent = labels[key] || key;
  backBtn.style.display = 'flex';
  menuBtn.style.display = 'none';

  // show loading
  toolLoading.classList.add('show');
  loadingLbl.textContent = 'Opening ' + (labels[key] || key) + '...';
  frame.classList.remove('ready');

  // animate bar
  bar.style.transition = 'none';
  bar.style.width = '0%';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    bar.style.transition = 'width 1.2s ease';
    bar.style.width = '70%';
  }));

  // show tool view
  setTimeout(() => {
    toolView.classList.add('on');
    if (!sidebarOpen || window.innerWidth <= 700) {
      toolView.classList.add('full');
    }
    frame.src = url;
  }, 220);

  // on load: hide spinner show iframe
  frame.onload = () => {
    bar.style.transition = 'width .3s ease';
    bar.style.width = '100%';
    setTimeout(() => {
      toolLoading.classList.remove('show');
      frame.classList.add('ready');
      bar.style.opacity = '0';
      setTimeout(() => {
        bar.style.width = '0%';
        bar.style.opacity = '1';
      }, 400);
    }, 200);
  };

  setActive(btn);
  history.pushState({}, '', '?project=' + key);
}

function toggleSidebar() {
  if (window.innerWidth <= 700) {
    const isOpen = sidebar.classList.toggle('open');
    overlay.classList.toggle('show', isOpen);
  } else {
    sidebarOpen = !sidebarOpen;
    sidebar.classList.toggle('hide', !sidebarOpen);
    mainEl.classList.toggle('full', !sidebarOpen);
    toolView.classList.toggle('full', !sidebarOpen);
  }
}

function toggleTheme() {
  const isLight = document.body.classList.toggle('light');
  document.body.classList.toggle('dark', !isLight);
  document.getElementById('theme-icon').textContent = isLight ? 'dark_mode' : 'light_mode';
  document.getElementById('theme-label').textContent = isLight ? 'Dark Mode' : 'Light Mode';
}

window.addEventListener('popstate', () => {
  const p = new URLSearchParams(location.search).get('project');
  if (p && sites[p]) openTool(p, document.getElementById('btn-' + p));
  else showHome();
});

window.addEventListener('DOMContentLoaded', () => {
  const p = new URLSearchParams(location.search).get('project');
  if (p && sites[p]) openTool(p, document.getElementById('btn-' + p));
});
