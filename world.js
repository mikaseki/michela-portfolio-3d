(() => {
  const avatar = document.getElementById('character');
  const scene = document.getElementById('scene');
  const world = document.getElementById('world');
  const replay = document.getElementById('replay');
  if (!avatar || !scene || !world) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let sittingTimer, selecting = false;
  function greeting() {
    clearTimeout(sittingTimer);
    avatar.className = 'avatar'; scene.classList.remove('is-seated');
    avatar.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:reduceDuration(450),easing:'ease-out'});
    sittingTimer = setTimeout(() => {
      if (selecting) return;
      avatar.classList.add('is-seated');scene.classList.add('is-seated');
      avatar.animate([{transform:'translateY(-8px) scale(1.025)'},{transform:'translateY(0) scale(1)'}],{duration:reduceDuration(360),easing:'cubic-bezier(.2,.8,.3,1)'});
    }, reduced.matches ? 0 : 1550);
  }
  function reduceDuration(ms){return reduced.matches?0:ms}
  greeting();
  replay.addEventListener('click',()=>{if(!selecting)greeting()});
  document.querySelectorAll('.book-link').forEach(book=>{
    book.addEventListener('click',e=>{
      if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||reduced.matches)return;
      e.preventDefault(); if(selecting)return; selecting=true;clearTimeout(sittingTimer);
      const start = avatar.getBoundingClientRect();
      const dest = book.querySelector('.book-object').getBoundingClientRect();
      // Position feet over the selected book; shrink the character as she travels away from the welcome platform.
      const targetScale=Math.max(.38,Math.min(.63,dest.width/start.width*.76));
      const dx=dest.left+dest.width/2-(start.left+start.width/2);
      const dy=dest.top+dest.height*.22-start.bottom;
      avatar.className='avatar is-jumping';
      const animation=avatar.animate([
        {transform:'translate(0px, 0px) scale(1)',offset:0},
        {transform:'translate('+dx*.45+'px,'+(dy*.30-90)+'px) scale(.8) rotate('+(dx<0?-5:5)+'deg)',offset:.42},
        {transform:'translate('+dx+'px,'+dy+'px) scale('+targetScale+')',offset:1}
      ],{duration:760,easing:'cubic-bezier(.28,.65,.38,1)',fill:'forwards'});
      animation.finished.then(()=>{
        avatar.className='avatar is-landing';book.classList.add('opening');
        setTimeout(()=>world.classList.add('departing'),480);
        setTimeout(()=>location.assign(book.href),780);
      }).catch(()=>location.assign(book.href));
    });
  });
  // Back/forward cache should restore the initial scene rather than the previous jump.
  addEventListener('pageshow',e=>{if(e.persisted){selecting=false;world.classList.remove('departing');avatar.getAnimations().forEach(a=>a.cancel());document.querySelectorAll('.opening').forEach(b=>b.classList.remove('opening'));greeting()}});
})();
