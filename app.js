const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktopMedia = window.matchMedia('(min-width: 901px)');
const menuButton = document.querySelector('.menu-toggle');
const mobileNavigation = document.querySelector('#mobile-nav');
const header = document.querySelector('.site-header');

function closeMenu(returnFocus = false) {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  mobileNavigation.hidden = true;
  if (returnFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileNavigation.hidden = !open;
});
mobileNavigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileNavigation.hidden) closeMenu(true);
});
document.addEventListener('click', event => {
  if (!mobileNavigation.hidden && !header.contains(event.target)) closeMenu();
});
window.matchMedia('(min-width: 701px)').addEventListener('change', () => closeMenu());

const serviceTabs = [...document.querySelectorAll('[data-tab]')];
function activateService(key, moveFocus = false) {
  if (!serviceTabs.some(tab => tab.dataset.tab === key)) return;
  serviceTabs.forEach(tab => {
    const selected = tab.dataset.tab === key;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.querySelector(`#panel-${tab.dataset.tab}`).hidden = !selected;
    if (selected && moveFocus) tab.focus();
  });
}
serviceTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateService(tab.dataset.tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % serviceTabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + serviceTabs.length) % serviceTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = serviceTabs.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      activateService(serviceTabs[next].dataset.tab, true);
    }
  });
});
document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {
  activateService(link.dataset.service);
}));

const projectForm = document.querySelector('#project-form');
const resultPanel = document.querySelector('#message-result');
const preparedMessage = document.querySelector('#prepared-message');
const copyStatus = document.querySelector('#copy-status');
const emailMessage = document.querySelector('#email-message');
function updateEmailDraft() {
  emailMessage.href = `mailto:ngprain@outlook.com?subject=${encodeURIComponent('Project inquiry — ' + projectForm.elements.vehicle.value.trim())}&body=${encodeURIComponent(preparedMessage.value)}`;
}
preparedMessage.addEventListener('input', updateEmailDraft);
function editInquiry() {
  projectForm.hidden = false;
  resultPanel.hidden = true;
}
function startInquiry(service) {
  editInquiry();
  if ([...projectForm.elements.service.options].some(option => option.value === service)) {
    projectForm.elements.service.value = service;
  }
  document.querySelector('#contact').scrollIntoView({behavior:prefersReducedMotion.matches ? 'instant' : 'smooth',block:'start'});
  projectForm.elements.vehicle.focus({preventScroll:true});
}
document.querySelectorAll('[data-quote]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  startInquiry(link.dataset.quote);
}));
projectForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(projectForm);
  const name = String(data.get('name') || '').trim();
  const vehicle = String(data.get('vehicle') || '').trim();
  const details = String(data.get('details') || '').trim();
  if (!vehicle || !details) {
    const field = !vehicle ? projectForm.elements.vehicle : projectForm.elements.details;
    field.setCustomValidity('Please add a few details here.');
    field.reportValidity();
    field.addEventListener('input', () => field.setCustomValidity(''), {once:true});
    return;
  }
  preparedMessage.value = [
    `Hey Staggered Performance!${name ? ` My name is ${name}.` : ''}`,
    `I’d like to talk about ${String(data.get('service')).toLowerCase()}.`,
    `My vehicle: ${vehicle}`,
    details,
    'What would be the next step? Thanks!'
  ].join('\n\n');
  copyStatus.textContent = '';
  updateEmailDraft();
  projectForm.hidden = true;
  resultPanel.hidden = false;
  preparedMessage.focus({preventScroll:true});
  resultPanel.scrollIntoView({behavior:prefersReducedMotion.matches ? 'instant' : 'smooth',block:'start'});
});
document.querySelector('#edit-message').addEventListener('click', () => {
  editInquiry();
  projectForm.elements.vehicle.focus({preventScroll:true});
});
document.querySelector('#copy-message').addEventListener('click', async () => {
  if (!preparedMessage.value.trim()) {
    copyStatus.textContent = 'Add your message before copying.';
    preparedMessage.focus();
    return;
  }
  try {
    await navigator.clipboard.writeText(preparedMessage.value);
    copyStatus.textContent = 'Copied. Paste it into your email or Instagram message.';
  } catch {
    preparedMessage.focus();
    preparedMessage.select();
    copyStatus.textContent = 'Select and copy your message above, then paste it into your email or Instagram message.';
  }
});

const films = {
  c6: {
    title:'Corvette C6', category:'INSIDE THE SHOP',
    description:'A red Corvette C6 inside the workshop.',
    file:'./assets/c6-sound.mp4',poster:'./assets/c6-poster.jpg',
    original:'https://www.instagram.com/reel/DflG-AeT0l2/',length:'16 seconds',service:'Performance upgrades'
  },
  headers: {
    title:'C6 headers\n& mid-pipe', category:'PERFORMANCE WORK',
    description:'A black Corvette C6 in for headers and a full mid-pipe.',
    file:'./assets/headers-sound.mp4',poster:'./assets/headers-poster.jpg',
    original:'https://www.instagram.com/reel/DeUuJqOzPSg/',length:'20 seconds',service:'Exhaust fabrication & welding'
  },
  bmw: {
    title:'BMW at the shop', category:'FROM THE SHOP’S COLLECTION',
    description:'A white BMW inside the workshop. Ask about service for your specific model.',
    file:'./assets/bmw-sound.mp4',poster:'./assets/bmw-upload.jpg',
    original:null,length:'10 seconds',service:'Repairs & maintenance'
  }
};
const filmKeys = Object.keys(films);
const filmDialog = document.querySelector('#film-dialog');
const projectVideo = document.querySelector('#project-video');
const dialogClose = document.querySelector('.dialog-close');
let currentFilm = 'c6';
let filmTrigger = null;
let focusInquiryOnClose = false;
function setFilm(key) {
  if (!films[key]) return;
  currentFilm = key;
  const film = films[key];
  projectVideo.pause();
  document.querySelector('#film-title').textContent = film.title;
  document.querySelector('#film-category').textContent = film.category;
  document.querySelector('#film-description').textContent = film.description;
  document.querySelector('#film-format').textContent = `${film.length}${film.original ? ' · From Instagram' : ' · Supplied by the shop'}`;
  document.querySelector('#film-original').hidden = !film.original;
  if (film.original) document.querySelector('#film-original').href = film.original;
  document.querySelector('#film-status').textContent = '';
  projectVideo.poster = film.poster;
  projectVideo.src = film.file;
  projectVideo.setAttribute('aria-label', `${film.title.replace('\n',' ')} — project video`);
  projectVideo.load();
  if (filmDialog.open) projectVideo.play().catch(() => {});
}
document.querySelectorAll('.film-trigger').forEach(button => button.addEventListener('click', () => {
  filmTrigger = button;
  focusInquiryOnClose = false;
  closeMenu();
  ambientVideo.pause();
  setFilm(button.dataset.film);
  filmDialog.showModal();
  document.body.classList.add('dialog-open');
  dialogClose.focus({preventScroll:true});
  projectVideo.play().catch(() => {});
}));
dialogClose.addEventListener('click', () => filmDialog.close());
filmDialog.addEventListener('click', event => {
  if (event.target !== filmDialog) return;
  const rect = filmDialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) filmDialog.close();
});
filmDialog.addEventListener('close', () => {
  projectVideo.pause();
  projectVideo.removeAttribute('src');
  projectVideo.load();
  document.body.classList.remove('dialog-open');
  if (focusInquiryOnClose) startInquiry(films[currentFilm].service);
  else if (filmTrigger?.isConnected) filmTrigger.focus({preventScroll:true});
  syncAmbient();
});
projectVideo.addEventListener('error', () => {
  if (filmDialog.open) document.querySelector('#film-status').textContent = films[currentFilm].original ? 'This clip couldn’t load. You can watch the original reel on Instagram.' : 'This clip couldn’t load. Please try again or contact the shop on Instagram.';
});
document.querySelector('#previous-film').addEventListener('click', () => {
  const index = filmKeys.indexOf(currentFilm);
  setFilm(filmKeys[(index + filmKeys.length - 1) % filmKeys.length]);
});
document.querySelector('#next-film').addEventListener('click', () => {
  const index = filmKeys.indexOf(currentFilm);
  setFilm(filmKeys[(index + 1) % filmKeys.length]);
});
document.querySelector('#film-inquiry').addEventListener('click', event => {
  event.preventDefault();
  focusInquiryOnClose = true;
  filmDialog.close();
});


const photos = [
  {key:'corvette',file:'corvette-c7.jpg',title:'Corvette C7',category:'CORVETTE / SHOP COLLECTION',description:'A red C7 with black center stripes inside the workshop.',service:'Performance upgrades'},
  {key:'welding',file:'corvette-welding.jpg',title:'Exhaust work',category:'EXHAUST FABRICATION & WELDING',description:'Exhaust welding beneath a Corvette on the lift.',service:'Exhaust fabrication & welding'},
  {key:'exhaust',file:'custom-exhaust.jpg',title:'Custom exhaust',category:'FABRICATION / PIPING & TIPS',description:'Custom piping, welds, and exhaust tips viewed from below.',service:'Exhaust fabrication & welding'},
  {key:'tips',file:'exhaust-tips.jpg',title:'The finishing details',category:'EXHAUST FABRICATION',description:'A closer view of the finished exhaust tips.',service:'Exhaust fabrication & welding'},
  {key:'turbo',file:'turbo-front.jpg',title:'Under the hood',category:'PERFORMANCE / PROJECT COLLECTION',description:'The exposed turbo setup at the front of the project car.',service:'Performance upgrades'},
  {key:'engine-bay',file:'turbo-build.jpg',title:'The engine bay',category:'PERFORMANCE UPGRADES',description:'A wider view of the engine bay, charge piping, and fittings.',service:'Performance upgrades'},
  {key:'turbo-detail',file:'turbo-detail.jpg',title:'Up close',category:'FABRICATION / TURBO DETAILS',description:'The turbocharger, manifold, and connecting pipework up close.',service:'Exhaust fabrication & welding'},
  {key:'header-detail',file:'fabrication-detail.jpg',title:'Piping & welds',category:'CUSTOM FABRICATION',description:'Manifold routing and welded pipe sections.',service:'Exhaust fabrication & welding'},
  {key:'timing',file:'engine-detail.jpg',title:'The smaller details',category:'PERFORMANCE / ENGINE DETAILS',description:'Exposed timing components and adjustable cam gears.',service:'Performance upgrades'},
  {key:'intake',file:'intake-detail.jpg',title:'A closer look',category:'PERFORMANCE / ENGINE BAY',description:'Intake piping and fittings against the gold engine bay.',service:'Performance upgrades'},
  {key:'side',file:'turbo-side.jpg',title:'The whole project',category:'PERFORMANCE / PROJECT COLLECTION',description:'The turbo project with its hood open.',service:'Performance upgrades'},
  {key:'repair',file:'major-repair.jpg',title:'Inside the workshop',category:'EXTENSIVE REPAIRS',description:'Rear bodywork removed during a repair on the shop floor.',service:'Repairs & maintenance'},
  {key:'style',file:'custom-sedan.jpg',title:'A style of its own',category:'CUSTOM STYLE / PROJECT COLLECTION',description:'An orange custom sedan photographed at night.',service:'Wraps & star lighting'}
];
const photoDialog = document.querySelector('#photo-dialog');
const projectPhoto = document.querySelector('#project-photo');
let currentPhoto = 0;
let photoTrigger = null;
let photoInquiryOnClose = false;
function setPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const photo = photos[currentPhoto];
  projectPhoto.src = `./assets/${photo.file}`;
  projectPhoto.alt = `${photo.title} — ${photo.category.toLowerCase()}`;
  document.querySelector('#photo-title').textContent = photo.title;
  document.querySelector('#photo-category').textContent = photo.category;
  document.querySelector('#photo-description').textContent = photo.description;
  document.querySelector('#photo-counter').textContent = `Photo ${currentPhoto + 1} of ${photos.length}`;
}
document.querySelectorAll('.photo-trigger').forEach(button => button.addEventListener('click', () => {
  const index = photos.findIndex(photo => photo.key === button.dataset.photo);
  if (index < 0) return;
  photoTrigger = button;
  photoInquiryOnClose = false;
  closeMenu();
  ambientVideo.pause();
  setPhoto(index);
  photoDialog.showModal();
  document.body.classList.add('dialog-open');
  document.querySelector('.photo-close').focus({preventScroll:true});
}));
document.querySelector('.photo-close').addEventListener('click', () => photoDialog.close());
photoDialog.addEventListener('click', event => {
  if (event.target !== photoDialog) return;
  const rect = photoDialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) photoDialog.close();
});
photoDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  if (photoInquiryOnClose) startInquiry(photos[currentPhoto].service);
  else if (photoTrigger?.isConnected) photoTrigger.focus({preventScroll:true});
  syncAmbient();
});
document.querySelector('#previous-photo').addEventListener('click', () => setPhoto(currentPhoto - 1));
document.querySelector('#next-photo').addEventListener('click', () => setPhoto(currentPhoto + 1));
photoDialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') { event.preventDefault(); setPhoto(currentPhoto + 1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); setPhoto(currentPhoto - 1); }
});
document.querySelector('#photo-inquiry').addEventListener('click', event => {
  event.preventDefault();
  photoInquiryOnClose = true;
  photoDialog.close();
});

// Keep the permanent QR destination useful while Google verification is pending.
const siteConfig = window.STAGGERED_SITE || {};
function isGoogleLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && (url.hostname === 'g.page' || url.hostname === 'maps.app.goo.gl' || url.hostname === 'google.com' || url.hostname.endsWith('.google.com'));
  } catch { return false; }
}
if (siteConfig.googleProfileVerified && isGoogleLink(siteConfig.googleReviewUrl)) {
  document.querySelector('#google-review-link').href = siteConfig.googleReviewUrl;
  document.querySelector('#google-review-link').textContent = 'Leave a Google review';
  document.querySelector('#google-review-link').target = '_blank';
  document.querySelector('#review-intro').textContent = 'Tell others about your visit to Staggered Performance. Scan the code or leave a review here.';
  document.querySelector('#review-availability').textContent = 'GOOGLE REVIEWS';
}
if (siteConfig.googleProfileVerified && isGoogleLink(siteConfig.googleMapsUrl)) {
  document.querySelectorAll('.directions-link').forEach(link => { link.href = siteConfig.googleMapsUrl; });
}

const ambientVideo = document.querySelector('#ambient-film');
const ambientToggle = document.querySelector('#ambient-toggle');
let heroInView = true;
let manuallyPaused = true;
let ambientFailed = false;
function syncAmbient() {
  const shouldPlay = desktopMedia.matches && !prefersReducedMotion.matches && !navigator.connection?.saveData && heroInView && !filmDialog.open && !photoDialog.open && !document.hidden && !manuallyPaused && !ambientFailed;
  if (shouldPlay) {
    if (!ambientVideo.getAttribute('src')) ambientVideo.src = ambientVideo.dataset.src;
    ambientVideo.play().catch(() => { ambientToggle.hidden = true; });
  } else ambientVideo.pause();
}
if (desktopMedia.matches && !prefersReducedMotion.matches && !navigator.connection?.saveData) {
  ambientToggle.hidden = false;
  ambientToggle.setAttribute('aria-label', 'Play background video');
  ambientToggle.querySelector('span').textContent = 'Play motion';
  ambientToggle.querySelector('use').setAttribute('href', '#icon-play');
}
ambientVideo.addEventListener('playing', () => {
  ambientVideo.classList.add('has-frame');
  ambientToggle.hidden = false;
  ambientToggle.setAttribute('aria-label','Pause background video');
  ambientToggle.querySelector('span').textContent = 'Pause motion';
  ambientToggle.querySelector('use').setAttribute('href','#icon-pause');
});
ambientVideo.addEventListener('pause', () => {
  ambientToggle.setAttribute('aria-label','Play background video');
  ambientToggle.querySelector('span').textContent = 'Play motion';
  ambientToggle.querySelector('use').setAttribute('href','#icon-play');
});
ambientVideo.addEventListener('error', () => {
  ambientFailed = true;
  ambientToggle.hidden = true;
  ambientVideo.classList.remove('has-frame');
});
ambientToggle.addEventListener('click', () => {
  manuallyPaused = !ambientVideo.paused;
  syncAmbient();
});
const mobileContactBar = document.querySelector('.mobile-contact-bar');
const heroObserver = new IntersectionObserver(entries => {
  heroInView = entries[0].isIntersecting;
  mobileContactBar.hidden = heroInView;
  syncAmbient();
},{threshold:.05});
heroObserver.observe(document.querySelector('.hero'));
document.addEventListener('visibilitychange', syncAmbient);
prefersReducedMotion.addEventListener('change', syncAmbient);
desktopMedia.addEventListener('change', syncAmbient);
