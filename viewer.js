const viewer = document.querySelector('.viewer');
const picture = viewer.querySelector('img');
let group, index, zoom, startX;
function show(step) {
  index = (index + step + group.length) % group.length;
  const item = group[index];
  picture.src = item.dataset.full || item.src;
  picture.alt = item.alt;
  zoom = 1;
  picture.style.transform = 'none';
  viewer.querySelector('span').textContent = item.dataset.desc || item.alt;
}
for (const section of document.querySelectorAll('.series-slider, .paper-gallery')) {
  const items = [...section.querySelectorAll('img')];
  items.forEach((item, position) => {
    item.onclick = () => {
      group = items;
      for (const button of viewer.querySelectorAll('.prev, .next')) {
        button.hidden = items.length === 1;
      }
      index = position;
      show(0);
      viewer.showModal();
    };
    item.onkeydown = event => {
      if (['Enter', ' '].includes(event.key)) {
        event.preventDefault();
        item.click();
      }
    };
  });
}
viewer.querySelector('.close').onclick = () => viewer.close();
viewer.querySelector('.next').onclick = () => show(1);
viewer.querySelector('.prev').onclick = () => show(-1);
viewer.onkeydown = e => {
  if (e.key === 'ArrowLeft') show(-1);
  if (e.key === 'ArrowRight') show(1);
};
picture.onwheel = e => {
  e.preventDefault();
  zoom = Math.max(1, Math.min(3, zoom - e.deltaY * .003));
  picture.style.transform = 'scale(' + zoom + ')';
};
picture.ontouchstart = e => startX = e.touches.length === 1 ? e.touches[0].clientX : null;
picture.ontouchend = e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (startX !== null && Math.abs(dx) > 50) show(dx < 0 ? 1 : -1);
  startX = null;
};
