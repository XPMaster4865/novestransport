// Click a fleet or bus photo to see it big on the page. Click anywhere, press Esc or the X to close.
(function () {
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<button type="button" class="lb-close" aria-label="Close">✕</button><figure class="lb-fig"><div class="lb-pic fleet"></div><figcaption class="lb-cap"></figcaption></figure>';
  document.body.append(box);
  const pic = box.querySelector('.lb-pic');
  const cap = box.querySelector('.lb-cap');
  let last = null;

  function open(picture, caption) {
    pic.replaceChildren(picture);
    cap.textContent = caption || '';
    cap.hidden = !caption;
    last = document.activeElement;
    box.hidden = false;
    document.body.classList.add('lb-open');
    box.querySelector('.lb-close').focus();
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true;
    pic.replaceChildren();
    document.body.classList.remove('lb-open');
    if (last) last.focus();
  }

  document.addEventListener('click', e => {
    if (!box.hidden) return close();
    const img = e.target.closest('.gallery img');
    if (!img) return;
    e.preventDefault();
    const crop = img.closest('.crop');
    if (crop) {
      // Fleet: keep the same zoom on the bus, just bigger.
      const c = crop.cloneNode(true);
      c.querySelector('img').removeAttribute('loading');
      open(c, img.closest('figure')?.querySelector('figcaption')?.textContent);
    } else {
      const big = document.createElement('img');
      big.src = img.closest('a')?.getAttribute('href') || img.src;
      big.alt = img.alt;
      open(big, img.parentElement.querySelector('span')?.textContent);
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
