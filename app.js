const media = window.portfolioMedia ?? {};
const appBase = new URL('./', document.currentScript.src);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const background = document.querySelector('#ambient-video');

function updateBackground() {
  background.parentElement.classList.toggle('has-video', Boolean(media.background));
  if (!media.background || reducedMotion.matches) {
    background.pause();
    return;
  }
  if (!background.hasAttribute('src')) {
    background.src = new URL(media.background, appBase).href;
  }
  background.play().catch(() => {});
}

updateBackground();
reducedMotion.addEventListener('change', updateBackground);

const navLinks = [...document.querySelectorAll('[data-nav]')];
if (document.body.classList.contains('portfolio-page')) {
  const about = document.querySelector('#about');
  const contact = document.querySelector('#more');
  let previousSection;

  function updateActiveSection() {
    const threshold = window.innerHeight * .35;
    const currentSection = contact.getBoundingClientRect().top <= threshold
      ? 'more'
      : about.getBoundingClientRect().top <= threshold ? 'about' : 'home';
    if (currentSection === previousSection) return;
    previousSection = currentSection;
    for (const link of navLinks) {
      if (link.dataset.nav === currentSection) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  document.addEventListener('scroll', updateActiveSection, { passive: true });
  window.addEventListener('resize', updateActiveSection);
  window.addEventListener('pageshow', updateActiveSection);
  updateActiveSection();
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: .035 });

  document.querySelectorAll('.reveal, .case-media, .case-pagination').forEach(section => revealObserver.observe(section));
}

const trigger = document.querySelector('.video-trigger');
if (trigger) {
  const dialog = document.querySelector('.video-dialog');
  const video = dialog.querySelector('video');
  const status = dialog.querySelector('.video-status');

  function showVideoStatus() {
    video.hidden = true;
    status.hidden = false;
  }

  trigger.addEventListener('click', () => {
    dialog.showModal();
    if (!media.gameInvasion) {
      showVideoStatus();
      return;
    }
    status.hidden = true;
    video.hidden = false;
    if (!video.hasAttribute('src')) video.src = new URL(media.gameInvasion, appBase).href;
    video.play().catch(error => {
      if (error.name === 'NotSupportedError') showVideoStatus();
    });
  });

  video.addEventListener('error', showVideoStatus);
  dialog.addEventListener('close', () => {
    video.pause();
    trigger.focus({ preventScroll: true });
  });
}

const previewImages = document.querySelectorAll(
  '.about-grid img, .experience-image img, .strength-card img, .other-work img, .case-media img, .contact-image img',
);

if (previewImages.length) {
  const imagePreview = document.createElement('dialog');
  imagePreview.className = 'image-preview';
  imagePreview.setAttribute('aria-label', '图片预览');
  imagePreview.innerHTML = '<form method="dialog"><button>返回</button></form><img alt="">';
  document.body.append(imagePreview);

  const enlargedImage = imagePreview.querySelector('img');
  let lastImage;

  function openImagePreview(image) {
    lastImage = image;
    enlargedImage.src = image.currentSrc || image.src;
    enlargedImage.style.setProperty('--preview-width', `${Math.min(Math.max(image.naturalWidth * 2.5, 540), 1300)}px`);
    enlargedImage.alt = image.alt;
    imagePreview.showModal();
  }

  for (const image of previewImages) {
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-haspopup', 'dialog');
    image.setAttribute('aria-label', image.alt ? `预览图片：${image.alt}` : '预览图片');
    image.dataset.imagePreview = '';
    image.addEventListener('click', () => openImagePreview(image));
    image.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openImagePreview(image);
    });
  }

  imagePreview.addEventListener('close', () => {
    enlargedImage.removeAttribute('src');
    lastImage?.focus({ preventScroll: true });
  });
}
