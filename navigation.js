(() => {
  const nav = document.querySelector('.site-nav');
  const button = nav.querySelector('button');
  const links = nav.querySelector('#site-links');
  const mobile = matchMedia('(max-width: 800px)');

  function toggle(open) {
    button.hidden = !mobile.matches;
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'Close' : 'Menu';
    links.hidden = mobile.matches && !open;
  }

  button.addEventListener('click', () => toggle(links.hidden));
  links.addEventListener('click', () => toggle(false));
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches) {
      toggle(false);
      button.focus();
    }
  });
  mobile.addEventListener('change', () => toggle(false));
  toggle(false);
})();
