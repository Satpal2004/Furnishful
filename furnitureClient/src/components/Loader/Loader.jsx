import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import loadinglogo from "../../assets/icons/loadinglogo.png";

/**
 * Resolves either way — a broken/404 asset should never be able
 * to hang the whole loader.
 */
const preloadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ src, ok: true });
    img.onerror = () => resolve({ src, ok: false });
    img.src = src;
  });

/**
 * @param {() => void} onComplete - called once the exit animation finishes
 * @param {string[]} assets - explicit image URLs to preload (imported
 *   paths work fine — bundlers resolve them to strings). Use this for
 *   anything that ISN'T already an <img> in the DOM at mount time:
 *   CSS background-images, lazily-fetched images, video posters, etc.
 * @param {boolean} includeDomImages - also wait on every <img> already
 *   rendered in the DOM when the loader mounts. Works well when the
 *   page underneath (e.g. Home) mounts at the same time as the loader,
 *   since its <img> tags are already in the DOM by the time this runs.
 *   Turn this off on pages with lots of below-the-fold images, where
 *   waiting on all of them would make the loader outstay its welcome —
 *   pass an explicit `assets` list of just the hero/critical images
 *   instead.
 * @param {number} minDuration - floor for how long the loader stays
 *   up, in ms, so it doesn't flash instantly on a warm cache.
 */
const Loader = ({
  onComplete,
  assets = [],
  includeDomImages = true,
  minDuration = 900,
}) => {
  const loaderRef = useRef(null);
  const numberRef = useRef(null);

  const [progress, setProgress] = useState(0);
  const display = useRef({ value: 0 });
  const hasFinished = useRef(false);
  const startTime = useRef(0);

  /* =========================================================
   GET CURRENT DATE
========================================================= */

  const getDate = () => {
    const date = new Date();
    return date.getFullYear();
  };

  // Tweens the displayed number toward each real progress step,
  // so it still reads as smooth even though the underlying steps
  // are chunky (e.g. 3 assets = jumps of ~33%).
  const animateTo = useCallback((target) => {
    gsap.to(display.current, {
      value: target,
      duration: 0.5,
      ease: "power2.out",
      onUpdate: () => {
        setProgress(Math.round(display.current.value));
      },
    });
  }, []);

  const runExit = useCallback(() => {
    if (hasFinished.current) return;
    hasFinished.current = true;

    const exitTl = gsap.timeline({ onComplete });

    exitTl
      .to(loaderRef.current, {
        yPercent: -100,
        duration: 1,
        ease: "power4.inOut",
      })
      .set(loaderRef.current, {
        display: "none",
      });
  }, [onComplete]);

  useEffect(() => {
    let cancelled = false;
    startTime.current = performance.now();

    const domImages = includeDomImages
      ? Array.from(document.images).map((img) => img.src)
      : [];

    const imageList = Array.from(
      new Set([...assets, ...domImages, loadinglogo])
    );

    // Fonts + the window "load" event (covers CSS/scripts too) count
    // as extra units of work alongside the images themselves.
    const total = imageList.length + 2;
    let done = 0;

    const bump = () => {
      if (cancelled) return;
      done += 1;
      animateTo(Math.min(100, Math.round((done / total) * 100)));
      if (done >= total) finish();
    };

    const finish = () => {
      const elapsed = performance.now() - startTime.current;
      const remaining = Math.max(0, minDuration - elapsed);
      animateTo(100);
      setTimeout(runExit, remaining + 550); // let the 100% tween land first
    };

    imageList.forEach((src) => preloadImage(src).then(bump));

    document.fonts?.ready.then(bump) ?? bump();

    if (document.readyState === "complete") {
      bump();
    } else {
      window.addEventListener("load", bump, { once: true });
    }

    // Safety net — never hang forever on one slow/broken resource.
    const timeout = setTimeout(() => {
      if (!cancelled && !hasFinished.current) {
        animateTo(100);
        runExit();
      }
    }, 10000);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      window.removeEventListener("load", bump);
      gsap.killTweensOf(display);
    };
  }, [assets, includeDomImages, minDuration, animateTo, runExit]);

  return (
    <div
      ref={loaderRef}
      className="fixed inset-0 z-9999 bg-[#411900] text-white flex items-center justify-center"
    >
      <div className="w-full px-[4vw]">

        {/* Progress ring */}
        <div className="relative mx-auto aspect-square w-[min(72vw,26rem)]" aria-label={`Loading ${progress}%`}>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 200" aria-hidden="true">
            <circle
              cx="100"
              cy="100"
              r="96"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1"
            />
            <circle
              cx="100"
              cy="100"
              r="96"
              fill="none"
              stroke="white"
              strokeWidth="1"
              strokeLinecap="round"
              strokeDasharray="603.19"
              strokeDashoffset={`${603.19 * (1 - progress / 100)}`}
              transform="rotate(-90 100 100)"
            />
            <circle
              cx="100"
              cy="4"
              r="2"
              fill="white"
              transform={`rotate(${progress * 3.6} 100 100)`}
            />
          </svg>

          <div className="absolute inset-[7%] flex items-center justify-center rounded-full bg-[#411900]">
            <img className="w-[50%]" src={loadinglogo} alt="loadinglogo" />
          </div>
        </div>

        {/* Small label */}
        <div className="flex justify-between items-center mt-4 text-xs uppercase tracking-[0.25em] text-white/50">
          <span>Loading
            {/* Percentage */}
            <span
              ref={numberRef}
              className="font-[aileron] text-[clamp(0.8rem,3vw,5rem)] leading-none"
            >
              {progress}%
            </span>
          </span>
          <span>Furniture {getDate()}</span>
        </div>

      </div>
    </div>
  );
};

export default Loader;