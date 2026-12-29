// The first illustration remains visible if JavaScript is unavailable.
(() => {
  const gallery = document.querySelector('.cover .plate');
  if (!gallery) return;
  const images = gallery.querySelectorAll('img[data-label]');
  const caption = gallery.querySelector('.plate-label');
  if (images.length < 2 || !caption) return;
  let current = 0;
  gallery.querySelectorAll('[data-step]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      images[current].hidden = true;
      current = (current + Number(button.dataset.step) + images.length) % images.length;
      images[current].hidden = false;
      caption.textContent = images[current].dataset.label;
    });
  });
})();
