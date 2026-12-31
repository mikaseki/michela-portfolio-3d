(() => {
  const root = document.documentElement;
  const header = document.querySelector('.header');
  const mobile = matchMedia('(max-width:790px)');
  const menu = header.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  const navLinks = [...nav.querySelectorAll('a')];
  const sections = document.body.classList.contains('home') ? navLinks.map(link => document.getElementById(link.dataset.nav)) : [];
  function setMenu(open, restoreFocus = false) {
    header.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (restoreFocus) menu.focus();
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open) navLinks[0].focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.menu-toggle') && header.classList.contains('menu-open')) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) setMenu(false,true);
  });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
  });
  mobile.addEventListener('change', () => setMenu(false));
  let current = -1;
  function onScroll() {
    header.classList.toggle('scrolled', scrollY > 16);
    if (!sections.length) return;
    let visible = 0;
    for (let i=1; i<sections.length; i++) {
      if (sections[i].getBoundingClientRect().top < Math.max(header.offsetHeight + 30,innerHeight*.35)) visible = i;
    }
    if (scrollY + innerHeight >= root.scrollHeight-2) visible=sections.length-1;
    if (current !== visible) {
      navLinks.forEach((a,i)=>i===visible?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
      current = visible;
    }
  }
  onScroll();
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  window.addEventListener('pageshow',onScroll);
  const controls = document.querySelector('.display-mode');
  if (controls) {
    controls.hidden=false;
    const choices=controls.querySelectorAll('button');
    const showcase=document.querySelector('.projects');
    const showMode=mode=>{
      showcase.classList.toggle('as-list',mode==='list');
      choices.forEach(item=>item.setAttribute('aria-pressed',item.dataset.mode===mode));
    };
    choices.forEach(item=>item.addEventListener('click',()=>{
      showMode(item.dataset.mode);
      try{sessionStorage.setItem('project-view',item.dataset.mode)}catch{}
    }));
    try{if (sessionStorage.getItem('project-view')==='list') showMode('list')}catch{}
  }
  const message = document.getElementById('notice');
  const linkDialog = document.getElementById('link-dialog');
  const urlBox = document.getElementById('share-link');
  let timer;
  function notice(text) {
    clearTimeout(timer);
    message.textContent=text;
    message.classList.add('show');
    timer=setTimeout(()=>{message.classList.remove('show');message.textContent=''},2900);
  }
  linkDialog.querySelector('.close').addEventListener('click',()=>linkDialog.close());
  urlBox.addEventListener('click',()=>urlBox.select());
  document.querySelectorAll('[data-share]').forEach(button=>{
    button.addEventListener('click',async()=>{
      const url=button.dataset.share;
      const title=url.endsWith('/')?'Michela Seki Narsi | Business Development & Partnerships':document.title;
      if (navigator.share) {
        try{await navigator.share({title,url});return}
        catch(e){if(e.name==='AbortError')return}
      }
      try{
        await navigator.clipboard.writeText(url);
        notice('Link copied');
      } catch {
        urlBox.value=url;
        if (typeof linkDialog.showModal==='function') {
          linkDialog.showModal();urlBox.focus();urlBox.select();
        } else window.prompt('Copy this link',url);
      }
    });
  });
  const openBeforePrint = new Set();
  window.addEventListener('beforeprint',()=>document.querySelectorAll('details:not([open])').forEach(el=>{openBeforePrint.add(el);el.open=true}));
  window.addEventListener('afterprint',()=>{openBeforePrint.forEach(el=>el.open=false);openBeforePrint.clear()});
})();

document.querySelectorAll('.flow').forEach(flow=>{
  const controls=flow.querySelector('.flow-buttons');
  flow.querySelectorAll('.flow-label').forEach(title=>title.hidden=true);
  if (!controls) return;
  const buttons=controls.querySelectorAll('button');
  function show(view) {
    buttons.forEach(button=>{
      const active=button===view;
      button.setAttribute('aria-pressed', String(active));
      document.getElementById(button.getAttribute('aria-controls')).hidden=!active;
    });
  }
  controls.hidden=false;
  buttons.forEach(button=>button.addEventListener('click',()=>show(button)));
  show(buttons[0]);
});
