import { useEffect, useRef, useState } from 'react';

/**
 * ImageRevealGallery
 * -------------------
 * A vertical stack of images where a solid panel slides off each one as it
 * scrolls into view, revealing the photo underneath (with a slight zoom-out
 * and a caption fade-up timed just behind it).
 *
 * GSAP note: this sandbox's React preview only ships a fixed set of
 * pre-bundled packages, and GSAP isn't one of them — so `import gsap from
 * "gsap"` would fail to resolve here. This component instead loads GSAP +
 * ScrollTrigger from a CDN at runtime and reads them off `window`, which
 * works in any browser context, including this preview.
 *
 * Dropping this into a real project (Vite/Next/CRA)? Skip the CDN loader
 * below entirely and just do:
 *
 *   npm install gsap
 *   import { gsap } from 'gsap';
 *   import { ScrollTrigger } from 'gsap/ScrollTrigger';
 *   gsap.registerPlugin(ScrollTrigger);
 *
 * ...then everything from the `gsapReady` effect down works unchanged.
 */

const DEFAULT_FRAMES = [
  {
    index: '01',
    title: 'Tidepools at Dusk',
    loc: 'Big Sur, California — 36.2704° N',
    img: 'https://picsum.photos/seed/tidepool-dusk/1600/1000',
    align: 'left',
  },
  {
    index: '02',
    title: 'Low Tide, Empty Pier',
    loc: 'Morro Bay, California — 35.3658° N',
    img: 'https://picsum.photos/seed/empty-pier/1600/1000',
    align: 'right',
  },
  {
    index: '03',
    title: 'Fog Over the Headland',
    loc: 'Point Reyes, California — 38.0413° N',
    img: 'https://picsum.photos/seed/foggy-headland/1600/1000',
    align: 'left',
  },
  {
    index: '04',
    title: 'Harbor Light, Blue Hour',
    loc: 'Half Moon Bay, California — 37.4636° N',
    img: 'https://picsum.photos/seed/harbor-blue-hour/1600/1000',
    align: 'right',
  },
  {
    index: '05',
    title: 'Last Frame of the Roll',
    loc: 'Mendocino, California — 39.3076° N',
    img: 'https://picsum.photos/seed/last-frame-roll/1600/1000',
    align: 'left',
  },
];

const GSAP_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';
const SCROLLTRIGGER_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

export default function ImageRevealGallery({ frames = DEFAULT_FRAMES }) {
  const galleryRef = useRef(null);
  const [gsapReady, setGsapReady] = useState(false);

  // Load GSAP + ScrollTrigger once, on mount.
  useEffect(() => {
    let cancelled = false;
    Promise.all([loadScript(GSAP_SRC), loadScript(SCROLLTRIGGER_SRC)])
      .then(() => {
        if (!cancelled) setGsapReady(true);
      })
      .catch((err) => console.error(err));
    return () => {
      cancelled = true;
    };
  }, []);

  // Wire up the reveal animation once GSAP is available and the DOM exists.
  useEffect(() => {
    if (!gsapReady || !galleryRef.current) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cleanupFns = [];

    const ctx = gsap.context(() => {
      const frameEls = galleryRef.current.querySelectorAll('.irs-frame');

      frameEls.forEach((frame) => {
        const cover = frame.querySelector('.irs-cover');
        const img = frame.querySelector('.irs-media img');
        const caption = frame.querySelector('.irs-caption');
        const slideTo = frame.dataset.align === 'right' ? -100 : 100;

        if (reduceMotion) {
          gsap.set(cover, { xPercent: slideTo });
          gsap.set(img, { scale: 1 });
          gsap.set(caption, { opacity: 1, y: 0 });
          return;
        }

        gsap.set(caption, { opacity: 0, y: 16 });

        gsap
          .timeline({
            scrollTrigger: {
              trigger: frame,
              start: 'top 78%',
              toggleActions: 'play none none none',
            },
          })
          .to(cover, { xPercent: slideTo, duration: 1.1, ease: 'power4.inOut' })
          .to(img, { scale: 1, duration: 1.5, ease: 'power3.out' }, 0)
          .to(caption, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, '-=0.55');

        const onEnter = () => gsap.to(img, { scale: 1.04, duration: 0.7, ease: 'power2.out' });
        const onLeave = () => gsap.to(img, { scale: 1, duration: 0.7, ease: 'power2.out' });
        frame.addEventListener('mouseenter', onEnter);
        frame.addEventListener('mouseleave', onLeave);
        cleanupFns.push(() => {
          frame.removeEventListener('mouseenter', onEnter);
          frame.removeEventListener('mouseleave', onLeave);
        });
      });
    }, galleryRef);

    // Recalculate trigger positions once web fonts have finished swapping in.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      cleanupFns.forEach((fn) => fn());
      ctx.revert();
    };
  }, [gsapReady]);

  return (
    <div className="irs-root">
      <style>{CSS}</style>

      <div className="irs-page">
        <header className="irs-masthead">
          <span className="irs-eyebrow">Field Notes — No. 04</span>
          <h1 className="irs-title">
            Coastal
            <br />
            Edition
          </h1>
          <p className="irs-intro">
            Six frames from three weeks along the Pacific edge — tidepools, fog, and the small towns in between.
          </p>
        </header>

        <main className="irs-gallery" ref={galleryRef}>
          {frames.map((frame) => (
            <article key={frame.index} className="irs-frame" data-align={frame.align}>
              <div className="irs-media">
                <img src={frame.img} alt={`${frame.title} — ${frame.loc}`} loading="lazy" />
                <div className="irs-cover" aria-hidden="true" />
              </div>
              <div className="irs-caption">
                <span className="irs-index">{frame.index}</span>
                <h3 className="irs-frame-title">{frame.title}</h3>
                <p className="irs-loc">{frame.loc}</p>
              </div>
            </article>
          ))}
        </main>

        <footer className="irs-colophon">
          <span>Shot on 35mm — scanned &amp; sequenced by hand</span>
          <span>End of roll</span>
        </footer>
      </div>
    </div>
  );
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,500&family=Archivo:wght@400;500;600&family=Space+Mono:wght@400;700&display=swap');

  .irs-root {
    --paper:  #EDE8DF;
    --ink:    #17181C;
    --indigo: #1F2C52;
    --gold:   #C7A233;
    --line:   #CFC7B4;

    --font-display: 'Fraunces', serif;
    --font-body: 'Archivo', sans-serif;
    --font-mono: 'Space Mono', monospace;

    background: var(--paper);
    color: var(--ink);
    font-family: var(--font-body);
    -webkit-font-smoothing: antialiased;
  }

  .irs-root * { box-sizing: border-box; }

  .irs-page { max-width: 1040px; margin: 0 auto; }

  .irs-masthead {
    padding: clamp(3rem, 9vw, 6rem) clamp(1.25rem, 5vw, 2.5rem) clamp(2.5rem, 6vw, 4rem);
    border-bottom: 1px solid var(--line);
  }

  .irs-eyebrow {
    display: block;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 1.1rem;
  }

  .irs-title {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(2.75rem, 8vw, 5.25rem);
    line-height: 0.94;
    letter-spacing: -0.01em;
    margin: 0 0 1.1rem;
  }

  .irs-intro {
    max-width: 38ch;
    font-size: clamp(1rem, 1.6vw, 1.125rem);
    line-height: 1.55;
    opacity: 0.78;
    margin: 0;
  }

  .irs-gallery {
    display: flex;
    flex-direction: column;
    gap: clamp(3.5rem, 9vw, 6.5rem);
    padding: clamp(3.5rem, 9vw, 6rem) clamp(1.25rem, 5vw, 2.5rem) clamp(4rem, 10vw, 7rem);
  }

  .irs-media {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    border-radius: 2px;
    background: var(--indigo);
  }

  .irs-media img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transform: scale(1.15);
    will-change: transform;
  }

  .irs-media::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(0,0,0,0.6), rgba(0,0,0,0) 48%);
    z-index: 1;
    pointer-events: none;
  }

  .irs-cover {
    position: absolute;
    inset: 0;
    background: var(--indigo);
    z-index: 3;
  }

  .irs-caption {
    position: absolute;
    bottom: clamp(1rem, 3vw, 1.75rem);
    z-index: 2;
    max-width: 60%;
  }

  .irs-frame[data-align='left'] .irs-caption  { left: clamp(1rem, 3.5vw, 2rem);  text-align: left; }
  .irs-frame[data-align='right'] .irs-caption { right: clamp(1rem, 3.5vw, 2rem); text-align: right; }

  .irs-index {
    display: block;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    color: var(--gold);
    margin-bottom: 0.4rem;
  }

  .irs-frame-title {
    font-family: var(--font-display);
    font-style: italic;
    font-weight: 500;
    font-size: clamp(1.4rem, 3.2vw, 2.1rem);
    line-height: 1.1;
    color: #fff;
    margin: 0 0 0.3rem;
  }

  .irs-loc {
    font-family: var(--font-body);
    font-size: 0.8rem;
    letter-spacing: 0.02em;
    color: rgba(255,255,255,0.78);
    margin: 0;
  }

  .irs-colophon {
    border-top: 1px solid var(--line);
    padding: 1.75rem clamp(1.25rem, 5vw, 2.5rem) 3rem;
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.55;
  }

  @media (max-width: 640px) {
    .irs-media { aspect-ratio: 4 / 5; }
    .irs-caption { max-width: 80%; }
  }

  @media (prefers-reduced-motion: reduce) {
    .irs-media img { transform: none; }
  }
`;
