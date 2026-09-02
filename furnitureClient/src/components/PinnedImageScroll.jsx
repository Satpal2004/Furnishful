
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef } from "react"
import './PinnedImageScroll.css';

import image1 from "../assets/images/image1.jpg";
import image2 from "../assets/images/image2.jpg";
import image3 from "../assets/images/image3.jpg";
import image4 from "../assets/images/image4.jpg";
import image5 from "../assets/images/image5.jpg";

gsap.registerPlugin(ScrollTrigger);

/* ──────────────────────────────────────────────────────────
   SLIDE DATA — swap images & text to customise
   ────────────────────────────────────────────────────────── */
const SLIDES = [
  {
    image: image1,
    text: 'Explore the Heights',
  },
  {
    image: image2,
    text: 'Beyond Our World',
  },
  {
    image: image3,
    text: 'Into the Wild',
  },
  {
    image: image4,
    text: 'Embrace the Night',
  },
  {
    image: image5,
    text: 'Feel the Horizon',
  },
];

/* ──────────────────────────────────────────────────────────
   COMPONENT
   ────────────────────────────────────────────────────────── */
const PinnedImageScroll = () => {
  const sectionRef = useRef(null);
  const imageRefs = useRef([]);
  const textRefs = useRef([]);
  const counterRefs = useRef([]);
  const indicatorRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const images = imageRefs.current;
    const texts = textRefs.current;
    const counters = counterRefs.current;
    const indicator = indicatorRef.current;
    const numSlides = SLIDES.length;

    if (!section || images.length === 0) return;

    const ctx = gsap.context(() => {
      /* ── Initial states ─────────────────────────────── */
      images.forEach((img, i) => {
        if (!img) return;
        // All images after the first start fully clipped (hidden)
        if (i > 0) gsap.set(img, { clipPath: 'inset(100% 0% 0% 0%)' });
        // Ken Burns starting scale
        const inner = img.querySelector('.pinned-slide__img');
        if (inner) gsap.set(inner, { scale: 1.15 });
      });

      texts.forEach((txt, i) => {
        if (!txt) return;
        if (i > 0) gsap.set(txt, { yPercent: 30, opacity: 0 });
      });

      counters.forEach((c, i) => {
        if (!c) return;
        if (i > 0) gsap.set(c, { opacity: 0, y: 12 });
      });

      /* ── Scroll-driven timeline ─────────────────────── */
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${window.innerHeight * numSlides}`,
          pin: true,
          scrub: 1,
          // pinSpacing: false,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Ken Burns zoom-out on the first visible image
      const firstInner = images[0]?.querySelector('.pinned-slide__img');
      if (firstInner) {
        tl.to(firstInner, { scale: 1.02, duration: 0.5, ease: 'none' }, 0);
      }

      // Fade the scroll indicator as soon as scrolling begins
      if (indicator) {
        tl.to(
          indicator,
          { opacity: 0, yPercent: 40, duration: 0.25, ease: 'power2.in' },
          0
        );
      }

      /* ── Per-slide transitions ──────────────────────── */
      for (let i = 1; i < numSlides; i++) {
        // Each transition block occupies 1.5 units in the timeline.
        // The 0.5 initial offset lets the first slide linger.
        const t = (i - 1) * 1.5 + 0.5;

        // 1 ▸ Fade-out previous text (slides up & disappears)
        tl.to(
          texts[i - 1],
          { yPercent: -30, opacity: 0, duration: 0.4, ease: 'power3.in' },
          t
        );

        // 2 ▸ Reveal next image — clip-path curtain from bottom
        tl.to(
          images[i],
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.7,
            ease: 'power2.inOut',
          },
          t + 0.15
        );

        // 3 ▸ Ken Burns zoom-out on the entering image
        const inner = images[i]?.querySelector('.pinned-slide__img');
        if (inner) {
          tl.to(
            inner,
            { scale: 1.0, duration: 1.3, ease: 'power1.out' },
            t + 0.15
          );
        }

        // 4 ▸ Fade-in next text (rises into place)
        tl.fromTo(
          texts[i],
          { yPercent: 30, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.4, ease: 'power3.out' },
          t + 0.65
        );

        // 5 ▸ Counter transition
        if (counters[i - 1]) {
          tl.to(
            counters[i - 1],
            { opacity: 0, y: -12, duration: 0.2, ease: 'power2.in' },
            t + 0.3
          );
        }
        if (counters[i]) {
          tl.fromTo(
            counters[i],
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' },
            t + 0.45
          );
        }
      }
    }, section);

    return () => ctx.revert();
  }, []);

  /* ── Render ──────────────────────────────────────────── */
  return (
    <section ref={sectionRef} className="pinned-section" aria-label="Image showcase">
      {/* ── Image stack ───────────────────────────────── */}
      <div className="pinned-section__images">
        {SLIDES.map((slide, i) => (
          <div
            key={i}
            ref={(el) => (imageRefs.current[i] = el)}
            className="pinned-slide"
            style={{ zIndex: i + 1 }}
          >
            <div
              className="pinned-slide__img"
              style={{ backgroundImage: `url(${slide.image})` }}
              role="img"
              aria-label={slide.text}
            />
          </div>
        ))}
      </div>

      {/* ── Darkening overlay ─────────────────────────── */}
      <div className="pinned-section__overlay" aria-hidden="true" />

      {/* ── Text layer ────────────────────────────────── */}
      <div className="pinned-section__content">
        {SLIDES.map((slide, i) => (
          <h2
            key={i}
            ref={(el) => (textRefs.current[i] = el)}
            className="pinned-section__heading"
          >
            {slide.text}
          </h2>
        ))}
      </div>

      {/* ── Slide counter  ─── 01 / 05 ───────────────── */}
      <div className="pinned-section__counter" aria-hidden="true">
        <span className="pinned-section__counter-nums">
          {SLIDES.map((_, i) => (
            <span
              key={i}
              ref={(el) => (counterRefs.current[i] = el)}
              className="pinned-section__counter-num"
            >
              {String(i + 1).padStart(2, '0')}
            </span>
          ))}
        </span>
        <span className="pinned-section__counter-sep">/</span>
        <span className="pinned-section__counter-total">
          {String(SLIDES.length).padStart(2, '0')}
        </span>
      </div>

      {/* ── Scroll indicator ──────────────────────────── */}
      <div ref={indicatorRef} className="pinned-section__indicator">
        <span className="pinned-section__indicator-label">Scroll to explore</span>
        <div className="pinned-section__indicator-track">
          <div className="pinned-section__indicator-dot" />
        </div>
      </div>
    </section>
  );
};

export default PinnedImageScroll;
