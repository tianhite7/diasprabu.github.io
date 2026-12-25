(() => {
  const root=document.querySelector('.main-nav');
  const menu=root.querySelector('.menu');
  const links=document.querySelector('#links');
  const compact=matchMedia('(max-width:820px)');
  function expand(open){
    menu.hidden=!compact.matches;
    menu.setAttribute('aria-expanded',String(open));
    menu.firstChild.textContent=open?'Close ':'Menu ';
    links.hidden=compact.matches && !open;
  }
  menu.onclick=()=>expand(links.hidden);
  root.addEventListener('keydown', e=>{
    if (e.key==='Escape' && compact.matches){expand(false);menu.focus()}
  });
  links.addEventListener('click', ()=>expand(false));
  compact.addEventListener('change',()=>expand(false));
  expand(false);

  const hero=document.querySelector('.featured');
  if(!hero) return;
  const works=Array.from(hero.querySelectorAll('.slide'));
  let selected=0;
  function shift(step){
    works[selected].hidden=true;
    selected=(selected+step+works.length)%works.length;
    const next=works[selected];
    const img=next.querySelector('img');
    if (!img.hasAttribute('src')) img.src=img.dataset.src;
    next.hidden=false;
    hero.querySelector('.measure b').textContent=String(selected+1).padStart(2,'0');
  }
  hero.querySelector('.back').onclick=()=>shift(-1);
  hero.querySelector('.ahead').onclick=()=>shift(1);
  hero.onkeydown=e=>{
    if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
      const refocus=e.target.matches('.slide');
      shift(e.key==='ArrowLeft'?-1:1);
      if(refocus) works[selected].focus();
    }
  };
  let touch;
  hero.ontouchstart=e=>touch=e.touches[0];
  hero.ontouchend=e=>{
    const diff=e.changedTouches[0].clientX-touch.clientX;
    if(Math.abs(diff)>65 && Math.abs(e.changedTouches[0].clientY-touch.clientY)<50) shift(diff<0?1:-1);
  };
})();
