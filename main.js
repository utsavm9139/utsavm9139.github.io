(() => {
  const nav = document.querySelector('#site-nav');
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  const header = document.querySelector('.site-header');
  let ticking = false;
  function updateActive() {
    header.classList.toggle("is-scrolled", window.scrollY > 70);
    const line = Math.min(innerHeight * 0.35, 200);
    let current = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= line) current = section.id;
    }
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 5) current = sections[sections.length - 1].id;
    for (const link of links) {
      if (link.getAttribute('href') === '#' + current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    ticking = false;
  }
  addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(updateActive); ticking = true; }
  }, {passive:true});
  addEventListener('resize', updateActive);
  updateActive();
})();

(() => {
  const dialog = document.querySelector('#artwork-lightbox');
  const artworks = [...document.querySelectorAll('.artwork-tile')];
  const image = document.querySelector('#lightbox-image');
  const title = document.querySelector('#lightbox-title');
  const original = document.querySelector('#lightbox-original');
  const count = dialog.querySelector('.lightbox-count');
  const closeButton = dialog.querySelector('.lightbox-close');
  let index = 0, trigger = null;
  function showArtwork(next) {
    index = (next + artworks.length) % artworks.length;
    const artwork = artworks[index];
    const thumbnail = artwork.querySelector('img');
    image.src = artwork.href;
    image.alt = thumbnail.alt;
    title.textContent = artwork.dataset.artworkTitle;
    original.href = artwork.href;
    count.textContent = (index + 1) + ' / ' + artworks.length;
  }
  artworks.forEach((artwork, i) => artwork.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = artwork;
    showArtwork(i);
    dialog.showModal();
    document.body.classList.add('artwork-open');
    closeButton.focus();
  }));
  dialog.querySelector('.lightbox-previous').addEventListener('click', () => showArtwork(index - 1));
  dialog.querySelector('.lightbox-next').addEventListener('click', () => showArtwork(index + 1));
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showArtwork(index - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showArtwork(index + 1); }
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('artwork-open');
    if (trigger) trigger.focus({preventScroll: true});
  });
})();
