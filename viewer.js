(() => {
  const dialog = document.querySelector('.viewer');
  const stage = dialog.querySelector('.stage');
  const display = stage.querySelector('img');
  const caption = dialog.querySelector('.viewer-caption > span');
  const buttons = dialog.querySelector('.controls');
  const source = dialog.querySelector('.original');
  const zoom = dialog.querySelector('.enlarge');
  const number = n => String(n).padStart(2,'0');
  let group, index, touch;

  // Keep nearby previews ready, including slides inside horizontal rails.
  function load(img) {
    if (!img.hasAttribute('src')) img.src = img.dataset.src;
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      load(entry.target);
      observer.unobserve(entry.target);
    }
  }, {rootMargin:'180px 0px'}) : null;
  function resetZoom() {
    stage.classList.remove('zoomed');
    zoom.setAttribute('aria-pressed','false');
    stage.scrollTo(0,0);
  }
  function move(delta) {
    resetZoom();
    index = (index + delta + group.length) % group.length;
    const tile = group[index];
    const preview = tile.querySelector('img');
    load(preview);
    display.src = preview.src;
    display.alt = preview.alt;
    caption.textContent = tile.dataset.description;
    source.href = tile.href;
    buttons.hidden = group.length < 2;
    buttons.querySelector('.measure').textContent = number(index+1)+' / '+number(group.length);
    if (!navigator.connection?.saveData && group.length > 1) {
      load(group[(index+1)%group.length].querySelector('img'));
    }
  }
  for (const container of document.querySelectorAll('.rail,.paper-grid')) {
    const tiles = [...container.querySelectorAll('.tile')];
    tiles.forEach((tile,i) => {
      const img = tile.querySelector('img');
      img.onerror = () => {
        img.onerror = null;
        img.src = tile.href;
      };
      if(observer) observer.observe(img);
      else {img.loading = 'lazy';load(img)}
      tile.onfocus = () => load(img);
      tile.onclick = e => {
        if(e.metaKey || e.ctrlKey || e.shiftKey || !dialog.showModal) return;
        e.preventDefault();
        group = tiles;
        index = i;
        move(0);
        dialog.showModal();
        dialog.querySelector('.dismiss').focus();
      };
    });
    if (!container.matches('.rail') || tiles.length < 2) continue;
    const controls = container.closest('.series').querySelector('.controls');
    const counter = controls.querySelector('.measure');
    const offset = tile => tile.offsetLeft - tiles[0].offsetLeft;
    function update(){
      const start = container.scrollLeft, end = start + container.clientWidth;
      const visible = tiles.filter(t => offset(t) + t.offsetWidth > start + 2 && offset(t) < end - 2);
      if(!visible.length) return;
      const first = number(tiles.indexOf(visible[0])+1);
      const last = number(tiles.indexOf(visible.at(-1))+1);
      const range = first === last ? first : first + '–' + last;
      const label = range + ' / ' + number(tiles.length);
      if(counter.textContent !== label) counter.textContent = label;
      controls.hidden = container.scrollWidth <= container.clientWidth + 1;
    }
    function step(delta) {
      const end = container.scrollWidth - container.clientWidth;
      const x = container.scrollLeft;
      let left;
      if(delta>0) {
        const next = tiles.find(t=>offset(t)>x+3);
        left = x>=end-2 ? 0 : next ? Math.min(end,offset(next)) : end;
      } else {
        const prev = tiles.slice().reverse().find(t=>offset(t)<x-3);
        left = x<=2 ? end : prev ? offset(prev) : 0;
      }
      container.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
    }
    container.addEventListener('scroll', update);
    container.addEventListener('load', update, true);
    new ResizeObserver(update).observe(container);
    update();
    controls.querySelector('.back').onclick = () => step(-1);
    controls.querySelector('.ahead').onclick = () => step(1);
  }
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.onclose = () => { resetZoom(); display.removeAttribute('src'); };
  buttons.querySelector('.back').onclick = () => move(-1);
  buttons.querySelector('.ahead').onclick = () => move(1);
  dialog.onkeydown = e => {
    if(e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      move(e.key==='ArrowRight'?1:-1);
    }
  };
  zoom.onclick = display.onclick = () => {
    if(stage.classList.contains('zoomed')) return resetZoom();
    stage.classList.add('zoomed');
    zoom.setAttribute('aria-pressed','true');
    stage.scrollTo((stage.scrollWidth-stage.clientWidth)/2,(stage.scrollHeight-stage.clientHeight)/2);
  };
  stage.ontouchstart = e => {touch=e.touches.length===1 ? e.touches[0] : null};
  stage.ontouchend = e => {
    if(!touch || stage.classList.contains('zoomed')) return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)) move(dx<0?1:-1);
    touch=null;
  };
})();
