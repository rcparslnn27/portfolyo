document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const themeToggle = document.getElementById('themeToggle');
  const searchInput = document.getElementById('searchInput');
  const searchButton = document.getElementById('searchButton');
  const categoryButtons = [...document.querySelectorAll('.category-btn')];
  const toolCards = [...document.querySelectorAll('.tool-card')];
  const noResults = document.getElementById('noResults');

  // Tema tercihini koru; ilk ziyarette sistem tercihini kullan.
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('theme') || localStorage.getItem('pc-theme'); } catch (error) { /* storage may be disabled */ }
  const systemPrefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const applyTheme = (dark) => {
    body.classList.toggle('dark', dark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (themeToggle) {
      themeToggle.innerHTML = `<svg class="theme-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path class="icon-moon" d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.6 8.6 0 1 0 20.2 15.1Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><g class="icon-sun" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></g></svg>`;
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.setAttribute('aria-label', dark ? 'Açık temaya geç' : 'Koyu temaya geç');
    }
  };
  applyTheme(savedTheme ? savedTheme === 'dark' : Boolean(systemPrefersDark));

  themeToggle?.addEventListener('click', () => {
    const dark = !body.classList.contains('dark');
    applyTheme(dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); localStorage.setItem('pc-theme', dark ? 'dark' : 'light'); } catch (error) { /* theme still works for this page */ }
  });

  let activeCategory = 'all';
  const normalize = (value) => value
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  const filterTools = () => {
    const query = normalize(searchInput?.value || '');
    let visibleCount = 0;

    toolCards.forEach((card) => {
      const category = card.dataset.category || '';
      const title = card.querySelector('h3')?.textContent || '';
      const description = card.querySelector('p')?.textContent || '';
      const keywords = card.dataset.name || '';
      const searchable = normalize([title, description, keywords].join(' '));
      const matchesCategory = Boolean(query) || activeCategory === 'all' || category === activeCategory;
      const matchesQuery = !query || searchable.includes(query);
      const visible = matchesCategory && matchesQuery;

      const wrapper = card.closest('.tool-card-wrap');
      if (wrapper) wrapper.hidden = !visible; else card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (noResults) noResults.hidden = visibleCount !== 0;
  };

  categoryButtons.forEach((button) => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category || 'all';
      categoryButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle('active', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      filterTools();
    });
  });

  searchInput?.addEventListener('input', filterTools);
  searchButton?.addEventListener('click', filterTools);
  searchInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      filterTools();
      document.getElementById('araclar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (event.key === 'Escape') {
      searchInput.value = '';
      filterTools();
    }
  });

  // Kategori ve arama filtreleri birlikte çalışır.
  filterTools();

  const header=document.querySelector('header');
  if(header){
    const navbar=header.querySelector('.navbar')||header;
    let nav=navbar.querySelector('.nav-links');
    if(!nav){nav=document.createElement('nav');nav.className='nav-links';nav.setAttribute('aria-label','Ana menü');navbar.appendChild(nav);}
    [['Ana Sayfa','index.html'],['Araçlar','index.html#araclar'],['Hakkımızda','hakkimizda.html'],['İletişim','iletisim.html']].forEach(([label,href])=>{
      if(![...nav.querySelectorAll('a')].some(a=>a.textContent.trim().toLocaleLowerCase('tr-TR')===label.toLocaleLowerCase('tr-TR'))){const a=document.createElement('a');a.href=href;a.textContent=label;nav.appendChild(a);}
    });
    let toggle=navbar.querySelector('.menu-toggle');
    if(!toggle){toggle=document.createElement('button');toggle.type='button';toggle.className='menu-toggle';toggle.setAttribute('aria-label','Menüyü aç');toggle.setAttribute('aria-expanded','false');toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';const theme=navbar.querySelector('#themeToggle,#theme');if(theme)navbar.insertBefore(toggle,theme);else navbar.appendChild(toggle);
      toggle.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');toggle.innerHTML=open?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';});
      nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');}});
    }
  }
  const page=location.pathname.split('/').pop()||'index.html', main=document.querySelector('main');
  if(main&&page!=='index.html'&&!main.querySelector('.back-home')){const back=document.createElement('a');back.className='back-home';back.href='/';back.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6M9 12h12"/></svg><span>Ana sayfaya dön</span>';main.insertBefore(back,main.firstChild);}
  // Sayfalar arasında ortak menü sırası ve footer bağlantılarını tamamla.
  const sharedNav = document.querySelector('header .nav-links');
  if (sharedNav) {
    const ordered = [['Ana Sayfa','/'],['Araçlar','/#araclar'],['Hakkımızda','/hakkimizda'],['İletişim','/iletisim']];
    ordered.forEach(([label, href]) => {
      let link = [...sharedNav.querySelectorAll('a')].find(a => a.textContent.trim() === label);
      if (!link) { link = document.createElement('a'); link.textContent = label; sharedNav.appendChild(link); }
      link.setAttribute('href', href);
    });
    ordered.forEach(([label]) => {
      const link = [...sharedNav.querySelectorAll('a')].find(a => a.textContent.trim() === label);
      if (link) sharedNav.appendChild(link);
    });
  }
  let footer = document.querySelector('footer');
  if (!footer) { footer = document.createElement('footer'); document.body.appendChild(footer); }
  const footerNav = document.createElement('nav');
  footerNav.className = 'site-footer-links';
  footerNav.setAttribute('aria-label', 'Alt menü');
  [['İletişim','/iletisim'],['Kullanım Şartları','/kullanim-sartlari'],['Gizlilik Politikası','/gizlilik'],['Hakkımızda','/hakkimizda']].forEach(([label,href]) => {
    if (![...footer.querySelectorAll('a')].some(a => a.textContent.trim() === label)) {
      const link=document.createElement('a'); link.href=href; link.textContent=label; footerNav.appendChild(link);
    }
  });
  if (footerNav.childElementCount) footer.appendChild(footerNav);


  // Favoriler ve son kullanılanlar: yalnızca bu tarayıcıda saklanır.
  if (toolCards.length && document.getElementById('favoriteTools')) {
    let favorites=[], recent=[];
    try {
      const parsedFavorites = JSON.parse(localStorage.getItem('pc-favorites') || '[]');
      const parsedRecent = JSON.parse(localStorage.getItem('pc-recent') || '[]');
      const validItem = (item) => item && typeof item === 'object' &&
        typeof item.href === 'string' && /^[a-z0-9-]+\.html$/i.test(item.href) &&
        typeof item.title === 'string';
      favorites = Array.isArray(parsedFavorites) ? parsedFavorites.filter(validItem).slice(0, 50) : [];
      recent = Array.isArray(parsedRecent) ? parsedRecent.filter(validItem).slice(0, 8) : [];
    } catch(e) { favorites = []; recent = []; }
    toolCards.forEach(card=>{
      const wrap=document.createElement('div'); wrap.className='tool-card-wrap';
      card.parentNode.insertBefore(wrap,card); wrap.appendChild(card);
      const fav=document.createElement('button'); fav.type='button'; fav.className='favorite-toggle';
      fav.setAttribute('aria-label','Favorilere ekle'); fav.textContent='☆';
      const href=card.getAttribute('href'), title=card.querySelector('h3')?.textContent?.trim()||href;
      const paint=()=>{const on=favorites.some(x=>x.href===href);fav.classList.toggle('is-favorite',on);fav.textContent=on?'★':'☆';fav.setAttribute('aria-label',on?'Favorilerden çıkar':'Favorilere ekle');fav.setAttribute('aria-pressed',String(on));};
      paint(); wrap.appendChild(fav);
      fav.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const idx=favorites.findIndex(x=>x.href===href);if(idx>=0)favorites.splice(idx,1);else favorites.unshift({href,title});try{localStorage.setItem('pc-favorites',JSON.stringify(favorites));}catch(e){}paint();renderLists();});
      card.addEventListener('click',()=>{recent=[{href,title},...recent.filter(x=>x.href!==href)].slice(0,8);try{localStorage.setItem('pc-recent',JSON.stringify(recent));}catch(e){}});
    });
    const render=(id,items,empty)=>{const el=document.getElementById(id);if(!el)return;el.replaceChildren();if(!items.length){const span=document.createElement('span');span.textContent=empty;el.appendChild(span);return;}items.slice(0,8).forEach(item=>{const a=document.createElement('a');a.href=item.href;a.textContent=item.title;el.appendChild(a);});};
    function renderLists(){render('favoriteTools',favorites,'Henüz favori aracın yok.');render('recentTools',recent,'Henüz kullanılan araç yok.');}
    renderLists();
  }
});
