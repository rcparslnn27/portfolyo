document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const safeGet = (key, fallback=null) => { try { const v=localStorage.getItem(key); return v===null?fallback:v; } catch (_) { return fallback; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, value); return true; } catch (_) { return false; } };
  const readList = (key, limit) => { try { const v=JSON.parse(safeGet(key,'[]')); return Array.isArray(v)?v.filter(x=>x&&typeof x.href==='string'&&typeof x.title==='string'&&/^[a-z0-9-]+\.html$/i.test(x.href)).slice(0,limit):[]; } catch (_) { return []; } };
  const page = location.pathname.split('/').filter(Boolean).pop() || 'index.html';
  const isHome = page === 'index.html' || page === '';
  const body = document.body;
  const themeButton = $('#themeToggle') || $('#theme');
  const isSpecialThemePage = ['hava-durumu.html','namaz-vakitleri.html'].includes(page);
  const savedTheme = safeGet('theme', safeGet('pc-theme', null));
  const systemDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const initialTheme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : (document.documentElement.dataset.theme || (systemDark?'dark':'light'));
  const applyTheme = (theme, persist=true) => {
    const dark = theme === 'dark';
    body.classList.toggle('dark', dark);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    if (themeButton) {
      themeButton.setAttribute('aria-pressed', String(dark));
      themeButton.setAttribute('aria-label', dark ? 'Açık temaya geç' : 'Koyu temaya geç');
      if (!themeButton.querySelector('svg')) themeButton.textContent = dark ? '☀' : '☾';
    }
    if (persist) { safeSet('theme', dark?'dark':'light'); safeSet('pc-theme', dark?'dark':'light'); }
  };
  applyTheme(initialTheme, false);
  // Hava durumu ve namaz sayfalarının kendi tema denetleyicileri vardır; çift toggle oluşturma.
  if (themeButton && !isSpecialThemePage) {
    themeButton.addEventListener('click', () => applyTheme(body.classList.contains('dark')?'light':'dark'));
  } else if (isSpecialThemePage) {
    const syncSpecialTheme = () => {
      const dark = document.documentElement.dataset.theme === 'dark' || safeGet('pc-theme') === 'dark';
      body.classList.toggle('dark', dark);
      document.documentElement.classList.toggle('dark', dark);
    };
    syncSpecialTheme();
    window.addEventListener('storage', syncSpecialTheme);
  }

  // Ana menü bağlantıları ve mobil menü.
  const header = $('header');
  const navbar = header && ($('.navbar', header) || header);
  if (navbar) {
    let nav = $('.nav-links', navbar);
    if (!nav) { nav=document.createElement('nav'); nav.className='nav-links'; nav.setAttribute('aria-label','Ana menü'); navbar.appendChild(nav); }
    const links = isHome
      ? [['Ana Sayfa','#anasayfa'],['Araçlar','#araclar'],['Hakkımızda','#hakkimizda'],['İletişim','/iletisim']]
      : [['Ana Sayfa','/'],['Araçlar','/#araclar'],['Hakkımızda','/hakkimizda'],['İletişim','/iletisim']];
    links.forEach(([label,href]) => {
      let a=$('a',nav).find(x=>x.textContent.trim().toLocaleLowerCase('tr-TR')===label.toLocaleLowerCase('tr-TR'));
      if (!a) { a=document.createElement('a'); a.textContent=label; nav.appendChild(a); }
      a.href=href;
    });
    // İletişim bağlantısı hamburger menüde her sayfada garanti olsun.
    let contact=$('a',nav).find(x=>x.textContent.trim().toLocaleLowerCase('tr-TR')==='iletişim');
    if(!contact){contact=document.createElement('a');contact.textContent='İletişim';nav.appendChild(contact);}
    contact.href='/iletisim';
    let menu=$('.menu-toggle',navbar);
    if (!menu) {
      menu=document.createElement('button'); menu.type='button'; menu.className='menu-toggle';
      menu.setAttribute('aria-label','Menüyü aç'); menu.setAttribute('aria-expanded','false');
      menu.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
      if (themeButton && themeButton.parentElement===navbar) navbar.insertBefore(menu,themeButton); else navbar.appendChild(menu);
    }
    if (!menu.dataset.pcBound) {
      menu.dataset.pcBound='true';
      menu.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');});
      nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');}});
    }
  }

  // Her araç sayfasında küçük ve tutarlı ana sayfa bağlantısı.
  if (!isHome && $('main') && !$('.back-home')) {
    const back=document.createElement('a');
    back.className='back-home';
    back.href='/#araclar';
    back.innerHTML='<span aria-hidden="true">←</span><span>Ana menüye dön</span>';
    back.addEventListener('click', (event) => {
      // Araç ana sayfadaki karttan açıldıysa tarayıcı geçmişine dön:
      // Böylece filtre, arama ve tam kaydırma konumu (ör. 5. kart) korunur.
      let previous=null;
      try { previous=new URL(document.referrer); } catch (_) {}
      const cameFromHome=previous && previous.origin===location.origin &&
        (previous.pathname==='/' || previous.pathname.endsWith('/index.html'));
      if (cameFromHome && history.length>1) {
        event.preventDefault();
        history.back();
      }
    });
    $('main').insertBefore(back,$('main').firstChild);
  }

  // Favori verisi tüm araç sayfalarında ortak.
  let favorites=readList('pc-favorites',50);
  let recent=readList('pc-recent',8);
  const persistFavorites=()=>safeSet('pc-favorites',JSON.stringify(favorites));
  const renderLists=()=>{
    const favBox=$('#favoriteTools'), recentBox=$('#recentTools');
    const render=(el,items,empty)=>{
      if(!el)return; el.replaceChildren();
      if(!items.length){const span=document.createElement('span');span.textContent=empty;el.appendChild(span);return;}
      items.slice(0,8).forEach(item=>{const a=document.createElement('a');a.href=item.href;a.textContent=item.title;el.appendChild(a);});
    };
    render(favBox,favorites,'Henüz favori aracın yok.');
    render(recentBox,recent,'Henüz kullanılan araç yok.');
  };
  const makeFavoriteButton=(href,title)=>{
    const button=document.createElement('button');button.type='button';button.className='favorite-toggle';
    const paint=()=>{const on=favorites.some(x=>x.href===href);button.classList.toggle('is-favorite',on);button.textContent=on?'★':'☆';button.setAttribute('aria-label',on?'Favorilerden çıkar':'Favorilere ekle');button.setAttribute('aria-pressed',String(on));button.title=on?'Favorilerden çıkar':'Favorilere ekle';};
    paint();
    button.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      const i=favorites.findIndex(x=>x.href===href);
      if(i>=0)favorites.splice(i,1);else favorites.unshift({href,title});
      favorites=favorites.slice(0,50);persistFavorites();paint();renderLists();
    });
    return button;
  };
  if (isHome) {
    $$('.tool-card').forEach(card=>{
      const href=card.getAttribute('href'); if(!href)return;
      const title=$('h3',card)?.textContent.trim()||href;
      let wrap=card.parentElement;
      if(!wrap.classList.contains('tool-card-wrap')){wrap=document.createElement('div');wrap.className='tool-card-wrap';card.before(wrap);wrap.appendChild(card);}
      if(!$('.favorite-toggle',wrap))wrap.appendChild(makeFavoriteButton(href,title));
      card.addEventListener('click',()=>{recent=[{href,title},...recent.filter(x=>x.href!==href)].slice(0,8);safeSet('pc-recent',JSON.stringify(recent));});
    });
  } else if (/^[a-z0-9-]+\.html$/i.test(page)) {
    const title=$('main h1')?.textContent.trim()||page.replace(/\.html$/,'');
    const href=page;
    const nav=navbar||header;
    if(nav&&!$('.favorite-toggle--nav',nav)){const star=makeFavoriteButton(href,title);star.classList.add('favorite-toggle--nav');nav.appendChild(star);}
    const main=$('main');
    if(main&&!main.dataset.recentTracked){
      main.dataset.recentTracked='true';
      recent=[{href,title},...recent.filter(x=>x.href!==href)].slice(0,8);
      safeSet('pc-recent',JSON.stringify(recent));
    }
  }
  renderLists();

  // Ana sayfa arama ve kategori filtreleri.
  const cards=$$('.tool-card'), search=$('#searchInput'), noResults=$('#noResults');
  let activeCategory='all';
  const normalize=s=>String(s).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const filterTools=()=>{
    const q=normalize(search?.value||'');let count=0;
    cards.forEach(card=>{
      const searchable=normalize([ $('h3',card)?.textContent||'', $('p',card)?.textContent||'', card.dataset.name||'' ].join(' '));
      const visible=(q||activeCategory==='all'||card.dataset.category===activeCategory)&&(!q||searchable.includes(q));
      const wrapper=card.closest('.tool-card-wrap'); if(wrapper)wrapper.hidden=!visible;else card.hidden=!visible;
      if(visible)count++;
    });
    if(noResults)noResults.hidden=count!==0;
  };
  $$('.category-btn').forEach(btn=>btn.addEventListener('click',()=>{
    activeCategory=btn.dataset.category||'all';
    $$('.category-btn').forEach(x=>{const on=x===btn;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});
    filterTools();
  }));
  search?.addEventListener('input',filterTools);
  $('#searchButton')?.addEventListener('click',filterTools);
  search?.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();filterTools();$('#araclar')?.scrollIntoView({behavior:'smooth',block:'start'});}
    if(e.key==='Escape'){search.value='';filterTools();}
  });
  filterTools();

  // Ortak alt bağlantılar: var olan footer içeriğini bozmadan eksikleri ekle.
  const footer=$('footer');
  if(footer&&!$('.site-footer-links',footer)){
    const fnav=document.createElement('nav');fnav.className='site-footer-links';fnav.setAttribute('aria-label','Alt menü');
    [['İletişim','/iletisim'],['Kullanım Şartları','/kullanim-sartlari'],['Gizlilik Politikası','/gizlilik'],['Hakkımızda','/hakkimizda']].forEach(([label,href])=>{
      if(!$$( 'a',footer).some(a=>a.textContent.trim()===label)){const a=document.createElement('a');a.href=href;a.textContent=label;fnav.appendChild(a);}
    });
    if(fnav.childElementCount)footer.appendChild(fnav);
  }
});