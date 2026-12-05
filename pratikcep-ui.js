(() => {
  const ready = (fn) => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn, { once:true }) : fn();
  ready(() => {
    const header = document.querySelector("header") || (() => {
      const h=document.createElement("header"); h.className="header";
      const nav=document.createElement("div"); nav.className="container navbar";
      const logo=document.createElement("a"); logo.className="logo"; logo.href="index.html"; logo.innerHTML='<span class="logo-icon">P</span>Pratik<span>Cep</span>';
      nav.append(logo); h.append(nav); document.body.prepend(h); return h;
    })();
    const navWrap = header.querySelector(".navbar") || header;
    const oldNav = navWrap.querySelector(".nav-links, nav");
    if(oldNav) oldNav.remove();
    let toolsNav = navWrap.querySelector(".pc-nav");
    if(!toolsNav){
      toolsNav=document.createElement("div"); toolsNav.className="pc-nav";
      const toggle=document.createElement("button");
      toggle.className="pc-menu-toggle"; toggle.type="button"; toggle.setAttribute("aria-label","Menüyü aç"); toggle.setAttribute("aria-expanded","false"); toggle.setAttribute("aria-controls","pc-main-menu");
      toggle.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
      const menu=document.createElement("nav"); menu.className="pc-menu"; menu.id="pc-main-menu"; menu.setAttribute("aria-label","Ana menü");
      menu.innerHTML='<a href="index.html">Ana Sayfa</a><a href="index.html#araclar">Tüm Araçlar</a><a href="index.html#hakkimizda">Hakkımızda</a><a href="iletisim.html">İletişim</a>';
      toolsNav.append(toggle,menu); navWrap.append(toolsNav);
      const backdrop=document.createElement("div"); backdrop.className="pc-menu-backdrop"; backdrop.setAttribute("aria-hidden","true"); document.body.append(backdrop);
      const close=()=>{menu.classList.remove("is-open");backdrop.classList.remove("is-open");toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-label","Menüyü aç");};
      toggle.addEventListener("click",()=>{const open=!menu.classList.contains("is-open");menu.classList.toggle("is-open",open);backdrop.classList.toggle("is-open",open);toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Menüyü kapat":"Menüyü aç");});
      backdrop.addEventListener("click",close); document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
      menu.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));
    }
    if(!document.querySelector(".pc-home-return")){
      const target=document.querySelector("main") || document.querySelector(".kutu") || document.body;
      const link=document.createElement("a"); link.className="pc-home-return"; link.href="index.html";
      link.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/><path d="M9 12h12"/><path d="M3 5v14"/></svg><span>Ana sayfaya dön</span>';
      if(target.tagName==="MAIN") target.prepend(link); else target.insertBefore(link,target.firstChild);
    }
  });
})();