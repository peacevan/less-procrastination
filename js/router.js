// router.js — roteador hash-based simples

(function(){
  const ROUTES = {
    '': 'home',
    '/': 'home',
    '/objetivos': 'objetivos',
    '/backlog': 'backlog',
    '/planejamento': 'planejamento',
    '/execucao': 'execucao',
    '/dashboard': 'dashboard'
  };

  function route() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const path = hash.split('?')[0];
    const view = ROUTES[path] || 'home';

    // update active nav
    document.querySelectorAll('.bottom-nav .nav-item').forEach(a => a.classList.remove('active'));
    const activeLink = document.querySelector(`.bottom-nav a[href="#${path}"]`);
    if (activeLink) activeLink.classList.add('active');

    const main = document.querySelector('main.app-main');
    const homeChildren = Array.from(main.querySelectorAll('[data-home]'));

    if (view === 'home') {
      // remove SPA view if present
      const spaView = document.getElementById('spa-view');
      if (spaView) spaView.remove();
      // restore main layout
      main.classList.remove('spa-full');
      homeChildren.forEach(n => n.style.display = '');
      // Prefer explicit SPA initializer if provided
      if (typeof window.init_home === 'function') return window.init_home();
      if (typeof window.renderHome === 'function') return window.renderHome();
      return;
    }

    // hide home sections
    homeChildren.forEach(n => n.style.display = 'none');

    // ensure container
    let spaView = document.getElementById('spa-view');
    if (!spaView) {
      spaView = document.createElement('div');
      spaView.id = 'spa-view';
      main.appendChild(spaView);
    }
    // make main full-bleed for SPA views
    main.classList.add('spa-full');

    // load fragment into spaView
    const url = `pages/${view}.html`;
    fetch(url).then(r => {
      if (!r.ok) throw new Error('Não encontrado');
      return r.text();
    }).then(html => {
      spaView.innerHTML = html;
      const initName = 'init_' + view;
      if (typeof window[initName] === 'function') window[initName]();
    }).catch(() => {
      spaView.innerHTML = `<section class="section-card"><h6 class="section-title">${view}</h6><div class="empty-state">Conteúdo não disponível.</div></section>`;
    });
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('DOMContentLoaded', () => {
    // delegate internal links to prevent full reloads
    document.body.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#/"]');
      if (a) {
        e.preventDefault();
        location.hash = a.getAttribute('href');
      }
    });
    route();
  });
})();
