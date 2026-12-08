import './styles/main.css';
import Lenis from 'lenis';
import { CHAPTERS } from './data/chapters.js';
import { OrvaeWorld } from './scene/world.js';
import { Soundscape } from './audio/soundscape.js';
import { CustomCursor } from './ui/cursor.js';

const uiRoot = document.getElementById('ui-root');
const uiContent = document.getElementById('ui-content');
const chapterNumEl = document.getElementById('ui-chapter-num');
const chapterTitleEl = document.getElementById('ui-chapter-title');
const knowBtn = document.getElementById('btn-know-more');
const knowLabel = document.getElementById('ui-know-label');
const cueEl = document.getElementById('ui-cue');
const railBtns = [...document.querySelectorAll('.ui-rail__pt')];

const preloader = document.getElementById('preloader');
const preloaderStage = document.getElementById('preloader-stage');
const preloaderGild = document.getElementById('preloader-gild');
const preloaderBarFill = document.getElementById('preloader-bar-fill');
const enterBtn = document.getElementById('btn-enter');

const aboutModal = document.getElementById('ui-about');
const aboutBtn = document.getElementById('btn-about');
const aboutCloseBtn = document.getElementById('btn-about-close');
const logoBtn = document.getElementById('btn-logo');
const musicBtn = document.getElementById('btn-music');

const mosaicCanvas = document.getElementById('mosaic-transition');
const storySubWrap = document.getElementById('story-sub-wrap');
const storyFuseFill = document.getElementById('story-fuse-fill');
const storyCloseBtn = document.getElementById('story-close');

// 1. Initialize 3D World & Audio
const world = new OrvaeWorld(document.getElementById('webgl'));
const sound = new Soundscape();

let activeChapterIdx = -1;
let hasEntered = false;
let storyTimer = null;

// Split KNOW MORE label into per-character spans for hover hop
function initKnowLabel() {
  const text = 'KNOW MORE';
  knowLabel.innerHTML = '';
  [...text].forEach((ch, idx) => {
    const span = document.createElement('span');
    span.className = 'ui-know__char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.style.animationDelay = `${idx * 22}ms`;
    knowLabel.appendChild(span);
  });
}
initKnowLabel();

// Magnetic attraction on KNOW MORE
knowBtn.addEventListener('pointermove', (e) => {
  const rect = knowBtn.getBoundingClientRect();
  const dx = e.clientX - (rect.left + rect.width / 2);
  const dy = e.clientY - (rect.top + rect.height / 2);
  knowBtn.style.transform = `translate(${dx * 0.16}px, ${dy * 0.2}px)`;
});
knowBtn.addEventListener('pointerleave', () => {
  knowBtn.style.transform = '';
});

// Render Chapter Title with per-character reveal + golden shimmer
function setChapter(idx) {
  if (idx === activeChapterIdx) return;
  activeChapterIdx = idx;
  const ch = CHAPTERS[idx];

  uiContent.classList.remove('is-visible');
  chapterTitleEl.classList.remove('is-shine');

  requestAnimationFrame(() => {
    uiContent.dataset.chapter = String(ch.index);
    uiContent.dataset.side = ch.side;
    uiRoot.dataset.side = ch.side;
    chapterNumEl.textContent = ch.num;
    knowBtn.classList.toggle('is-hidden', !ch.hasKnowMore);

    // Build word & character spans
    chapterTitleEl.innerHTML = '';
    const words = ch.title.split(' ');
    let charCounter = 0;
    words.forEach((word, wIdx) => {
      const wSpan = document.createElement('span');
      wSpan.className = 'ui-title__w';
      [...word].forEach((letter) => {
        const cSpan = document.createElement('span');
        cSpan.className = 'ui-title__c';
        cSpan.textContent = letter;
        cSpan.style.transitionDelay = `${charCounter * 18}ms`;
        charCounter++;
        wSpan.appendChild(cSpan);
      });
      chapterTitleEl.appendChild(wSpan);
      if (wIdx < words.length - 1) {
        chapterTitleEl.appendChild(document.createTextNode(' '));
      }
    });

    railBtns.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === idx);
    });

    requestAnimationFrame(() => {
      uiContent.classList.add('is-visible');
      setTimeout(() => chapterTitleEl.classList.add('is-shine'), 260);
    });
  });
}

// 2. Preloader & Entry Gate
let loadProgress = 0;
const loadInterval = setInterval(() => {
  loadProgress = Math.min(100, loadProgress + 4.5);
  const clipTop = 100 - loadProgress;
  preloaderGild.style.clipPath = `inset(${clipTop}% 0 0 0)`;
  preloaderBarFill.style.width = `${loadProgress}%`;

  if (loadProgress >= 100) {
    clearInterval(loadInterval);
    enterBtn.classList.add('is-ready');
  }
}, 40);

preloader.addEventListener('pointermove', (e) => {
  const rx = ((e.clientY / window.innerHeight) - 0.5) * -10;
  const ry = ((e.clientX / window.innerWidth) - 0.5) * 12;
  preloaderStage.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
});

enterBtn.addEventListener('click', () => {
  if (hasEntered) return;
  hasEntered = true;
  preloader.classList.add('is-done');
  setChapter(0);
  sound.playChime(587.33);
});

// 3. Lenis Smooth Scroll (Seamless Infinite Loop from Chapter 5 back to Chapter 1)
const lenis = new Lenis({
  duration: 1.35,
  smoothWheel: true,
  infinite: true,
});

const CHAPTER_TARGETS = [0.005, 0.23, 0.42, 0.59, 0.76];

function getChapterIndexFromProgress(p) {
  if (p < 0.17) return 0;
  if (p < 0.35) return 1;
  if (p < 0.53) return 2;
  if (p < 0.71) return 3;
  if (p < 0.90) return 4;
  return 0;
}

function getScrollFraction() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max <= 0) return 0;
  return Math.min(0.9999, Math.max(0, window.scrollY / max));
}

function jumpToChapter(idx) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const frac = CHAPTER_TARGETS[idx] ?? 0.01;
  const targetY = frac * max;
  lenis.scrollTo(targetY, { duration: 1.4 });
  sound.playChime(440 + idx * 55);
}

railBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.chapterIdx);
    jumpToChapter(idx);
  });
});

logoBtn.addEventListener('click', () => {
  jumpToChapter(0);
});

// 4. About Modal
aboutBtn.addEventListener('click', () => {
  uiRoot.classList.add('is-about');
  aboutModal.classList.add('is-open');
  aboutModal.setAttribute('aria-hidden', 'false');
});

aboutCloseBtn.addEventListener('click', () => {
  uiRoot.classList.remove('is-about');
  aboutModal.classList.remove('is-open');
  aboutModal.setAttribute('aria-hidden', 'true');
});

// 5. Music Toggle
musicBtn.addEventListener('click', () => {
  const playing = sound.toggle();
  musicBtn.classList.toggle('is-off', !playing);
  musicBtn.setAttribute('aria-pressed', String(playing));
});

// 6. Mosaic Transition + Story Mode
function triggerMosaicWipe(onMidpoint) {
  const ctx = mosaicCanvas.getContext('2d');
  mosaicCanvas.width = window.innerWidth;
  mosaicCanvas.height = window.innerHeight;
  mosaicCanvas.style.opacity = '1';

  const cols = 18;
  const rows = 10;
  const cw = mosaicCanvas.width / cols;
  const ch = mosaicCanvas.height / rows;
  let frame = 0;
  const totalFrames = 26;
  let midFired = false;

  function step() {
    frame++;
    ctx.clearRect(0, 0, mosaicCanvas.width, mosaicCanvas.height);
    const phase = frame / totalFrames;
    const density = phase < 0.5 ? phase * 2 : (1 - phase) * 2;

    if (phase >= 0.5 && !midFired) {
      midFired = true;
      if (onMidpoint) onMidpoint();
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const threshold = ((r * 7 + c * 13) % 19) / 19;
        if (density > threshold * 0.85) {
          ctx.fillStyle = `rgba(10, 10, 14, ${0.88 * Math.min(1, density * 1.2)})`;
          ctx.fillRect(c * cw, r * ch, cw + 1, ch + 1);
        }
      }
    }

    if (frame < totalFrames) {
      requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, mosaicCanvas.width, mosaicCanvas.height);
      mosaicCanvas.style.opacity = '0';
    }
  }
  requestAnimationFrame(step);
}

function startStoryMode() {
  const ch = CHAPTERS[activeChapterIdx] || CHAPTERS[0];
  if (!ch.story.length) return;

  triggerMosaicWipe(() => {
    document.documentElement.classList.add('is-story');
    world.setStoryMode(true);
    sound.playChime(659.25);
    runSubtitles(ch.story);
  });
}

function stopStoryMode() {
  clearTimeout(storyTimer);
  triggerMosaicWipe(() => {
    document.documentElement.classList.remove('is-story');
    world.setStoryMode(false);
    storySubWrap.innerHTML = '';
    storyFuseFill.style.width = '0%';
  });
}

function runSubtitles(lines) {
  clearTimeout(storyTimer);
  const totalDuration = lines.reduce((acc, l) => acc + l.duration, 0);
  const startTime = performance.now();
  let lineIdx = 0;

  function showLine() {
    if (lineIdx >= lines.length) {
      stopStoryMode();
      return;
    }
    const line = lines[lineIdx];
    const words = line.text.split(' ');
    storySubWrap.innerHTML = '';
    const wordEls = words.map((w) => {
      const span = document.createElement('span');
      span.className = 'story-sub__word';
      span.textContent = w;
      storySubWrap.appendChild(span);
      return span;
    });

    const stepMs = line.duration / (words.length + 1);
    wordEls.forEach((el, i) => {
      setTimeout(() => el.classList.add('is-lit'), i * stepMs);
    });

    lineIdx++;
    storyTimer = setTimeout(showLine, line.duration);
  }

  function updateFuse() {
    if (!document.documentElement.classList.contains('is-story')) return;
    const elapsed = performance.now() - startTime;
    const pct = Math.min(100, (elapsed / totalDuration) * 100);
    storyFuseFill.style.width = `${pct}%`;
    if (pct < 100) requestAnimationFrame(updateFuse);
  }

  showLine();
  requestAnimationFrame(updateFuse);
}

knowBtn.addEventListener('click', startStoryMode);
storyCloseBtn.addEventListener('click', stopStoryMode);

// 7. Custom Cursor with Hold-to-Discover
new CustomCursor(document.getElementById('ox-cursor'), {
  onHoldComplete: () => {
    if (!hasEntered) return;
    if (CHAPTERS[activeChapterIdx]?.hasKnowMore) {
      startStoryMode();
    } else {
      jumpToChapter((activeChapterIdx + 1) % CHAPTERS.length);
    }
  },
});

// 8. Main Animation Loop
function raf(time) {
  lenis.raf(time);

  if (hasEntered) {
    const p = getScrollFraction();
    world.setScrollProgress(p);

    // Hide Scroll To Discover cue once user scrolls past initial threshold
    cueEl.classList.toggle('is-hidden', p > 0.035);

    const chIdx = getChapterIndexFromProgress(p);
    setChapter(chIdx);
  }

  world.render();
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);
