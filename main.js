// ── Progress bar ───────────────────────────────────────────────
const progressBar = document.getElementById('progress-bar');
window.addEventListener('scroll', () => {
  const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = (window.scrollY / totalHeight) * 100;
  progressBar.style.width = progress + '%';
});

// ── GSAP ScrollTrigger ─────────────────────────────────────────
gsap.registerPlugin(ScrollTrigger);

const heroImg         = document.getElementById('hero-image');
const introText       = document.getElementById('intro-text');
const skillsText      = document.getElementById('skills-text');
const softwaresPanel  = document.getElementById('softwares-panel');
const scrollIndicator = document.getElementById('scroll-indicator');

// Initial centered/offset states (transforms controlled by GSAP)
gsap.set(heroImg,        { xPercent: -50, yPercent: -50, x: 0 });
gsap.set(introText,      { yPercent: -50, x: 30, opacity: 0 });
gsap.set(skillsText,     { yPercent: -50, x: 30, opacity: 0 });
gsap.set(softwaresPanel, { yPercent: -50, x: 30, opacity: 0 });

// ── Master timeline for phases 1–3 ──
// SCROLL SPEED is controlled by #scroll-container height in main.css (360vh).
// "scrub" below = how smoothly the animation follows the scroll wheel.
// Higher scrub = smoother/laggier (slower-feeling). EDIT scrub to taste.
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '#scroll-container',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1.5,            // EDIT: smoothness/slowness of the scroll-linked motion
    onUpdate: self => {
      if (self.progress > 0.03) {
        scrollIndicator.style.opacity = '0';
        scrollIndicator.style.pointerEvents = 'none';
      } else {
        scrollIndicator.style.opacity = '1';
      }
    }
  }
});

// Phase 1 -> 2: full-screen hero shrinks into a card and slides right; intro fades in.
// These are functions so they recompute per screen size (phone/tablet/laptop).
// EDIT the numbers to taste; on phones the card centers (x = 0).
const isPhone   = () => window.innerWidth <= 768;
const heroCardW = () => (isPhone() ? Math.min(360, window.innerWidth * 0.78) : 420);
const heroCardH = () => heroCardW() * (560 / 420);   // keep the 3:4 portrait ratio
const heroCardX = () => (isPhone() ? 0 : window.innerWidth * 0.20);

tl.to(heroImg, {
  x: heroCardX,
  width: heroCardW,
  height: heroCardH,
  duration: 1.0,
  ease: 'power2.inOut',
}, 0);

tl.to(introText, { opacity: 1, x: 0, duration: 0.8, ease: 'power2.out' }, 0.3);

// Phase 2 -> 3: hero + intro fade out; skills (left) + softwares (right) fade in
tl.to(heroImg,   { opacity: 0, duration: 0.5, ease: 'power1.in' }, 1.3);
tl.to(introText, { opacity: 0, x: -20, duration: 0.5, ease: 'power1.in' }, 1.3);

tl.to(skillsText,     { opacity: 1, x: 0, duration: 0.8, ease: 'power2.out' }, 1.7);
tl.to(softwaresPanel, { opacity: 1, x: 0, duration: 0.8, ease: 'power2.out' }, 1.8);

// Stagger the software tiles in
tl.from('.sw-tile', {
  opacity: 0, y: 16, scale: 0.9, stagger: 0.03, duration: 0.6, ease: 'power2.out'
}, 1.9);

// ── Subtle parallax on hero photo (early scroll) ───────────────
gsap.to('#hero-image img', {
  yPercent: -4, ease: 'none',
  scrollTrigger: { trigger: '#scroll-container', start: 'top top', end: '20% top', scrub: 2 }
});

// ── Entrance animations on load ────────────────────────────────
gsap.from(heroImg, { opacity: 0, scale: 0.98, duration: 1.4, ease: 'power3.out', delay: 0.2 });
gsap.from('nav', { opacity: 0, duration: 1, ease: 'power2.out', delay: 0.4 });
gsap.from('#scroll-indicator', { opacity: 0, y: 10, duration: 1, ease: 'power2.out', delay: 1.0 });

// ── Project sections: animate each one as it enters view ───────
gsap.utils.toArray('.project').forEach(section => {
  const info  = section.querySelectorAll('.project-name, .project-block');
  const tiles = section.querySelectorAll('.ptile');
  const num   = section.querySelector('.project-num');

  gsap.from(info, {
    opacity: 0, y: 40, stagger: 0.08, duration: 0.9, ease: 'power3.out',
    scrollTrigger: { trigger: section, start: 'top 65%' }
  });
  gsap.from(tiles, {
    opacity: 0, y: 30, scale: 0.96, stagger: 0.07, duration: 0.9, ease: 'power2.out',
    scrollTrigger: { trigger: section, start: 'top 60%' }
  });
  gsap.from(num, {
    opacity: 0, duration: 1.2, ease: 'power2.out',
    scrollTrigger: { trigger: section, start: 'top 60%' }
  });
});

// ── Gallery sections: RANDOMIZED entrance for every image/item ──
// Each item flies in from a random offset, scale, tilt, and timing,
// so no two galleries (or items) animate the same way.
// EDIT the gsap.utils.random(min, max) ranges below to tune the randomness.
gsap.utils.toArray('.gallery').forEach(gallery => {
  const items = gallery.querySelectorAll('.g-item');
  items.forEach(item => {
    gsap.from(item, {
      opacity: 0,
      y: gsap.utils.random(40, 100),        // random vertical drop
      x: gsap.utils.random(-40, 40),        // random sideways drift
      scale: gsap.utils.random(0.82, 0.97), // random starting scale
      rotation: gsap.utils.random(-4, 4),   // slight random tilt
      duration: gsap.utils.random(0.7, 1.3),// random speed
      ease: 'power3.out',
      scrollTrigger: { trigger: item, start: 'top 92%' }
    });
  });
});

// ── Floating button: show after the skills section, scroll to top ──
// "Past skills" = once we've scrolled near the end of the sticky stage.
const floatBtn = document.getElementById('float-btn');
const stageWrap = document.getElementById('scroll-container');
function toggleFloatBtn() {
  // EDIT 0.8 → smaller shows the button earlier, larger shows it later.
  const showAfter = stageWrap.offsetTop + stageWrap.offsetHeight * 0.8 - window.innerHeight;
  if (window.scrollY > showAfter) floatBtn.classList.add('visible');
  else floatBtn.classList.remove('visible');
}
window.addEventListener('scroll', toggleFloatBtn);
window.addEventListener('resize', toggleFloatBtn);
toggleFloatBtn();
// EDIT: change what the button does here (currently: smooth-scroll to top).
floatBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ── Header: hide on scroll-down, reveal on scroll-up ──
// Keeps the fixed nav from clashing with the section content underneath.
// When visible past the top, a faint blurred bar appears so text stays readable.
const navEl = document.querySelector('nav');
let lastScrollY = window.scrollY;
function handleNav() {
  const y = window.scrollY;
  // blurred bar once we leave the very top  (EDIT 40 = how far down before the bar appears)
  if (y > 40) navEl.classList.add('nav--scrolled');
  else navEl.classList.remove('nav--scrolled');
  // hide when scrolling DOWN past 140px, reveal when scrolling UP
  if (y > lastScrollY && y > 140) navEl.classList.add('nav--hidden');
  else navEl.classList.remove('nav--hidden');
  lastScrollY = y;
}
window.addEventListener('scroll', handleNav);
handleNav();

// ── Branding showcase: stacked PDF-page carousel ───────────────
// Arrow-navigated (left/right). You can have AS MANY .branding sections
// as you like — each one is wired up independently below.
// When duplicating a section: keep class="branding" but do NOT reuse
// id="branding" (IDs must be unique). Add/remove .brand-page freely.
gsap.utils.toArray('.branding').forEach(section => {
  const pages   = Array.from(section.querySelectorAll('.brand-page'));
  const prevBtn = section.querySelector('.brand-prev');
  const nextBtn = section.querySelector('.brand-next');
  const curEl   = section.querySelector('.bc-cur');
  const totalEl = section.querySelector('.bc-total');
  const n = pages.length;
  if (!n) return;

  const pad = num => String(num + 1).padStart(2, '0');
  if (totalEl) totalEl.textContent = String(n).padStart(2, '0');

  let current = 0;

  function render(idx) {
    current = Math.max(0, Math.min(n - 1, idx));
    pages.forEach((page, i) => {
      page.classList.remove('is-active', 'is-next', 'is-prev', 'is-far-next', 'is-far-prev');
      if (i === current)      page.classList.add('is-active');
      else if (i === current + 1) page.classList.add('is-next');
      else if (i === current - 1) page.classList.add('is-prev');
      else if (i > current)   page.classList.add('is-far-next');
      else                    page.classList.add('is-far-prev');
    });
    if (curEl) curEl.textContent = pad(current);
    if (prevBtn) prevBtn.classList.toggle('disabled', current === 0);
    if (nextBtn) nextBtn.classList.toggle('disabled', current === n - 1);
  }

  render(0);
  if (n === 1) return;

  function goTo(idx) { render(Math.max(0, Math.min(n - 1, idx))); }
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
  if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));

  // Keyboard ← / → control whichever branding section is on screen
  window.addEventListener('keydown', e => {
    const r = section.getBoundingClientRect();
    const inView = r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5;
    if (!inView) return;
    if (e.key === 'ArrowRight') goTo(current + 1);
    if (e.key === 'ArrowLeft')  goTo(current - 1);
  });
});

// ── Image protection (deterrents) ─────────────────────────────
// Blocks right-click "Save image", dragging images out, and marks them
// non-draggable. This deters casual saving — it cannot fully prevent it
// (browsers must download images to display them). Server-side hotlink
// rules are in the .htaccess file for stronger protection.
document.querySelectorAll('img').forEach(img => { img.draggable = false; });
document.addEventListener('contextmenu', e => {
  if (e.target && e.target.tagName === 'IMG') e.preventDefault();
});
document.addEventListener('dragstart', e => {
  if (e.target && e.target.tagName === 'IMG') e.preventDefault();
});

// Recalculate scroll positions + responsive hero values on resize
window.addEventListener('resize', () => {
  tl.invalidate();          // re-read the responsive hero size/position functions
  ScrollTrigger.refresh();
});