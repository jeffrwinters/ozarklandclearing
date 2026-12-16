(() => {
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-contact-method]');
    if (!link || typeof window.gtag !== 'function') return;
    // A contact click is intent, not a completed inquiry or booked job.
    window.gtag('event', 'contact_click', {
      contact_method: link.dataset.contactMethod,
      contact_location: link.dataset.contactLocation
    });
  });

  const serviceMenu = document.querySelector('.services-dropdown');
  if (serviceMenu) {
    document.addEventListener('click', event => {
      if (!serviceMenu.contains(event.target) || event.target.closest('a')) serviceMenu.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && serviceMenu.open) {
        serviceMenu.open = false;
        serviceMenu.querySelector('summary').focus();
      }
    });
    serviceMenu.addEventListener('focusout', event => {
      if (!serviceMenu.contains(event.relatedTarget)) serviceMenu.open = false;
    });
  }

  const slider = document.querySelector('.slider-control');
  const overlay = document.querySelector('.overlay');
  if (slider && overlay) {
    slider.addEventListener('input', () => { overlay.style.width = slider.value + '%'; });
  }

  const dustLayer = document.querySelector('.dust-layer');
  if (dustLayer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 25; i++) {
      const particle = document.createElement('div');
      particle.className = 'dust';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.top = Math.random() * 100 + '%';
      dustLayer.appendChild(particle);
    }
  }
})();
