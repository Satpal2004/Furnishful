/**
 * MeetOurBestTeam.jsx
 *
 * GSAP + ScrollTrigger
 *
 * Architecture:
 * - React renders every member once.
 * - ScrollTrigger only decides which member is active.
 * - GSAP handles the visual crossfade.
 * - No recursive animation functions.
 * - No React state mutation inside animation timelines.
 */

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import port3 from "../assets/images/port3.jpg";
import port4 from "../assets/images/port4.jpg";
import port5 from "../assets/images/port5.jpg";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_TEAM = [
  {
    name: "Mohit Roy",
    role: "Senior Sales Executive",
    img: port3,
  },
  {
    name: "Ananya Verma",
    role: "Marketing Lead",
    img: port4,
  },
  {
    name: "Kabir Malhotra",
    role: "Product Manager",
    img: port5,
  },
  {
    name: "Priya Nair",
    role: "Client Relations Head",
    img: "https://randomuser.me/api/portraits/women/68.jpg",
  },
  {
    name: "Rohan Desai",
    role: "Operations Director",
    img: "https://randomuser.me/api/portraits/men/54.jpg",
  },
];

export default function MeetOurBestTeam({
  teamMembers = DEFAULT_TEAM,
  eyebrowLeft = "MEET OUR",
  eyebrowRight = "BEST TEAM",
  description =
  "We have a best working team with huge experiences from different fields and regions.",
}) {
  const members =
    teamMembers?.length > 0
      ? teamMembers
      : DEFAULT_TEAM;

  const total = members.length;

  const sectionRef = useRef(null);
  const pinRef = useRef(null);

  // Contains all rendered slides
  const slidesRef = useRef([]);

  const identitySlidesRef = useRef([]);
  // Current GSAP animation
  const animationRef = useRef(null);

  // Prevent unnecessary animation calls
  const activeIndexRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);

  /*
   * ------------------------------------------------------------
   * Helpers
   * ------------------------------------------------------------
   */

  const setSlideRef = (element, index) => {
    slidesRef.current[index] = element;
  };

  /*
   * ------------------------------------------------------------
   * Slide transition
   * ------------------------------------------------------------
   *
   * GSAP controls opacity/scale.
   *
   * React doesn't mount/unmount the slide during transition.
   */

  const animateToSlide = (index) => {
    if (
      index === activeIndexRef.current ||
      !slidesRef.current[index]
    ) {
      return;
    }

    const currentIndex =
      activeIndexRef.current;

    const currentSlide =
      slidesRef.current[currentIndex];

    const nextSlide =
      slidesRef.current[index];

    const currentIdentity =
      identitySlidesRef.current[currentIndex];

    const nextIdentity =
      identitySlidesRef.current[index];

    if (
      !currentSlide ||
      !nextSlide ||
      !currentIdentity ||
      !nextIdentity
    ) {
      return;
    }

    activeIndexRef.current = index;

    animationRef.current?.kill();

    const reduceMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    /*
     * Reduced motion
     */

    if (reduceMotion) {
      gsap.set(currentSlide, {
        opacity: 0,
        scale: 0.98,
      });

      gsap.set(nextSlide, {
        opacity: 1,
        scale: 1,
      });

      setActiveIndex(index);

      return;
    }

    /*
     * Prepare incoming slide.
     */

    gsap.set(nextSlide, {
      opacity: 0,
      scale: 0.97,
      y: 12,
      zIndex: 2,
    });

    gsap.set(currentSlide, {
      zIndex: 1,
    });

    /*
     * Animate both simultaneously.
     */

    animationRef.current = gsap.timeline({
      defaults: {
        ease: "power2.out",
      },

      onComplete: () => {
        setActiveIndex(index);

        /*
         * Reset old slide so future transitions
         * remain predictable.
         */

        gsap.set(currentSlide, {
          opacity: 0,
          scale: 0.97,
          y: 12,
          zIndex: 0,
        });

        gsap.set(currentIdentity, {
          opacity: 0,
          y: 10,
          zIndex: 0,
        });
      },
    });

    animationRef.current
      .to(
        currentSlide,
        {
          opacity: 0,
          scale: 0.97,
          y: -8,
          duration: 0.28,
          ease: "power2.inOut",
        },
        0
      )
      .to(
        nextSlide,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.38,
          ease: "power2.out",
        },
        0.08
      )

      // OLD NAME OUT
      .to(
        currentIdentity,
        {
          opacity: 0,
          y: -8,
          duration: 0.22,
          ease: "power2.inOut",
        },
        0
      )

      // NEW NAME IN
      .to(
        nextIdentity,
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          ease: "power2.out",
        },
        0.08
      );
  };

  /*
   * ------------------------------------------------------------
   * ScrollTrigger
   * ------------------------------------------------------------
   */

  useLayoutEffect(() => {
    if (!sectionRef.current || !pinRef.current) {
      return;
    }

    if (total <= 1) {
      return;
    }


    const context = gsap.context(() => {

      gsap.set(identitySlidesRef.current, {
        opacity: 0,
        y: 10,
        zIndex: 0,
      });

      gsap.set(identitySlidesRef.current[0], {
        opacity: 1,
        y: 0,
        zIndex: 1,
      });

      ScrollTrigger.create({
        trigger: sectionRef.current,

        start: "top top",

        /*
         * One viewport of scroll for each transition.
         */

        end: () =>
          `+=${window.innerHeight * (total - 1)}`,

        pin: pinRef.current,
        // pin: sectionRef.current,

        pinSpacing: true,

        scrub: 0.8,

        invalidateOnRefresh: true,

        snap: {
          snapTo: 1 / (total - 1),

          duration: {
            min: 0.15,
            max: 0.4,
          },

          delay: 0.05,

          ease: "power2.inOut",
        },

        onUpdate: (self) => {
          const index = Math.round(
            self.progress * (total - 1)
          );

          if (
            index !== activeIndexRef.current
          ) {
            animateToSlide(index);
          }
        },
      });
    }, sectionRef);

    return () => {
      animationRef.current?.kill();
      animationRef.current = null;

      context.revert();
    };
  }, [total]);

  /*
   * ------------------------------------------------------------
   * Screen reader update
   * ------------------------------------------------------------
   */

  useEffect(() => {
    const current = members[activeIndex];

    if (!current) {
      return;
    }

    const liveRegion =
      document.querySelector(
        ".mobt-sr-only"
      );

    if (liveRegion) {
      liveRegion.textContent =
        `${current.name}, ${current.role}`;
    }
  }, [activeIndex, members]);

  /*
   * ------------------------------------------------------------
   * Empty state
   * ------------------------------------------------------------
   */

  if (!members.length) {
    return null;
  }

  /*
   * ------------------------------------------------------------
   * Render
   * ------------------------------------------------------------
   */

  return (
    <section
      ref={sectionRef}
      className="mobt-wrapper"
      style={{
        height: `${total * 100}dvh`,
      }}
    >
      <style>{`

  .mobt-wrapper {
    position: relative;
    width: 100%;
  }

  .mobt-pin {
    position: relative;
    width: 100%;
    height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f0decb;
    overflow: hidden;
  }

  .mobt-grid {
    width: min(1180px, 100%);
    padding-inline: 48px;

    display: grid;
    grid-template-columns: 1fr 300px 1fr;
    grid-template-rows: auto auto auto;

    column-gap: 40px;
    row-gap: 28px;

    align-items: center;
  }

  /* --------------------------------------------------
     Identity
  -------------------------------------------------- */

  .mobt-identity {
    grid-column: 1;
    grid-row: 1;

    align-self: start;
    min-height: 80px;

    position: relative;
  }

  .mobt-identity-slides {
    position: relative;
    width: 100%;
  }

  .mobt-identity-slide {
    position: absolute;
    inset: 0;

    opacity: 0;

    transform:
      translateY(10px)
      scale(0.98);

    pointer-events: none;

    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .mobt-name {
    margin: 0 0 4px;

    font-family: Poppins, sans-serif;
    font-weight: 800;

    font-size: clamp(
      1.6rem,
      2.6vw,
      2.4rem
    );

    color: #1c1a17;
  }

  .mobt-role {
    margin: 0;

    font-family: Inter, sans-serif;

    font-size: clamp(
      0.9rem,
      1.1vw,
      1.05rem
    );

    color: #5a534a;
  }

  /* --------------------------------------------------
     Headings
  -------------------------------------------------- */

  .mobt-headline {
    margin: 0;

    font-family: Inter, sans-serif;
    font-weight: 500;

    font-size: clamp(
      1.8rem,
      4vw,
      3.1rem
    );

    color: #1c1a17;

    white-space: nowrap;
  }

  .mobt-headline--left {
    grid-column: 1;
    grid-row: 2;

    justify-self: start;
  }

  .mobt-headline--right {
    grid-column: 3;
    grid-row: 2;

    justify-self: end;
  }

  /* --------------------------------------------------
     Photo stack
  -------------------------------------------------- */

  .mobt-photos {
    grid-column: 2;
    grid-row: 1 / 4;

    position: relative;

    width: 300px;
    height: 530px;

    display: flex;
    align-items: center;
    justify-content: center;
  }

  .mobt-slide {
    position: absolute;
    inset: 0;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    opacity: 0;

    transform:
      scale(0.97)
      translateY(12px);

    pointer-events: none;
  }

  .mobt-slide:first-child {
    opacity: 1;
    transform:
      scale(1)
      translateY(0);
  }

  .mobt-circle {
    border-radius: 50%;

    overflow: hidden;

    background: #d9d2c6;

    border: 6px solid #f0decb;
  }

  .mobt-circle img {
    display: block;

    width: 100%;
    height: 100%;

    object-fit: cover;
  }

  .mobt-circle--sm {
    width: 108px;
    height: 108px;
  }

  .mobt-circle--top {
    margin-bottom: -34px;
    z-index: 1;
  }

  .mobt-circle--bottom {
    margin-top: -34px;
    z-index: 1;
  }

  .mobt-circle--lg {
    width: 300px;
    height: 300px;

    z-index: 2;

    box-shadow:
      0 24px 48px -16px
      rgba(28, 26, 23, 0.4);
  }

  /* --------------------------------------------------
     Description
  -------------------------------------------------- */

  .mobt-desc {
    grid-column: 3;
    grid-row: 3;

    max-width: 230px;

    margin: 0;

    justify-self: end;

    font-family: Inter, sans-serif;

    font-size: 0.95rem;
    line-height: 1.65;

    color: #6b645c;
  }

  /* --------------------------------------------------
     Progress
  -------------------------------------------------- */

  .mobt-progress {
    position: absolute;

    left: 50%;
    bottom: 28px;

    transform: translateX(-50%);

    display: flex;
    gap: 8px;
  }

  .mobt-dot {
    width: 6px;
    height: 6px;

    border-radius: 50%;

    background: #1c1a17;

    opacity: 0.25;

    transition:
      opacity 0.2s ease,
      transform 0.2s ease;
  }

  .mobt-dot--active {
    opacity: 0.9;
    transform: scale(1.4);
  }

  /* --------------------------------------------------
     Screen reader
  -------------------------------------------------- */

  .mobt-sr-only {
    position: absolute;

    width: 1px;
    height: 1px;

    overflow: hidden;

    clip: rect(0 0 0 0);

    white-space: nowrap;
  }

  /* ==================================================
     LARGE TABLET
  ================================================== */

  @media (max-width: 1024px) {

    .mobt-grid {
      padding-inline: 32px;

      grid-template-columns:
        1fr
        260px
        1fr;

      column-gap: 24px;
    }

    .mobt-photos {
      width: 260px;
      height: 480px;
    }

    .mobt-circle--lg {
      width: 260px;
      height: 260px;
    }

    .mobt-circle--sm {
      width: 96px;
      height: 96px;
    }

    .mobt-headline {
      font-size: clamp(
        1.6rem,
        3.5vw,
        2.6rem
      );
    }
  }

  /* ==================================================
     TABLET → SINGLE COLUMN
  ================================================== */

  @media (max-width: 860px) {

    .mobt-pin {
      align-items: center;
      overflow: hidden;
    }

    .mobt-grid {
      width: 100%;

      padding-inline: 24px;

      display: grid;

      /*
        Everything is now one column
        and stacked vertically
      */
      grid-template-columns: 1fr;

      grid-template-rows:
        auto
        auto
        minmax(280px, 380px)
        auto
        auto;

      column-gap: 0;
      row-gap: 14px;

      text-align: center;
    }

    /* Identity */

    .mobt-identity {
      grid-column: 1;
      grid-row: 1;

      width: 100%;

      justify-self: center;
      align-self: center;
    }

    /* Left heading */

    .mobt-headline--left {
      grid-column: 1;
      grid-row: 2;

      justify-self: center;

      text-align: center;
    }

    /* Photos */

    .mobt-photos {
      grid-column: 1;
      grid-row: 3;

      width: 260px;
      height: 360px;

      justify-self: center;
    }

    .mobt-circle--lg {
      width: 220px;
      height: 220px;
    }

    .mobt-circle--sm {
      width: 84px;
      height: 84px;
    }

    /* Right heading */

    .mobt-headline--right {
      grid-column: 1;
      grid-row: 4;

      justify-self: center;

      text-align: center;
    }

    /* Description */

    .mobt-desc {
      grid-column: 1;
      grid-row: 5;

      max-width: 320px;

      justify-self: center;

      text-align: center;
    }
  }

  /* ==================================================
     MOBILE
  ================================================== */

  @media (max-width: 600px) {

    .mobt-grid {
      padding-inline: 16px;

      grid-template-rows:
        auto
        auto
        300px
        auto
        auto;

      row-gap: 8px;
    }

    .mobt-name {
      font-size: 1.4rem;
    }

    .mobt-role {
      font-size: 0.8rem;
    }

    .mobt-headline {
      font-size: 1.5rem;

      white-space: normal;

      line-height: 1.15;
    }

    .mobt-photos {
      width: 220px;
      height: 290px;
    }

    .mobt-circle--lg {
      width: 185px;
      height: 185px;
    }

    .mobt-circle--sm {
      width: 68px;
      height: 68px;
    }

    .mobt-circle--top {
      margin-bottom: -22px;
    }

    .mobt-circle--bottom {
      margin-top: -22px;
    }

    .mobt-desc {
      max-width: 290px;

      font-size: 0.8rem;
      line-height: 1.45;
    }

    .mobt-progress {
      bottom: 16px;
    }
  }

  /* ==================================================
     SMALL MOBILE
  ================================================== */

  @media (max-width: 400px) {

    .mobt-grid {
      padding-inline: 12px;

      grid-template-rows:
        auto
        auto
        260px
        auto
        auto;

      row-gap: 6px;
    }

    .mobt-name {
      font-size: 1.25rem;
    }

    .mobt-role {
      font-size: 0.75rem;
    }

    .mobt-headline {
      font-size: 1.3rem;
    }

    .mobt-photos {
      width: 190px;
      height: 250px;
    }

    .mobt-circle--lg {
      width: 160px;
      height: 160px;
    }

    .mobt-circle--sm {
      width: 58px;
      height: 58px;
    }

    .mobt-circle--top {
      margin-bottom: -20px;
    }

    .mobt-circle--bottom {
      margin-top: -20px;
    }

    .mobt-desc {
      max-width: 270px;
      font-size: 0.75rem;
    }
  }

`}</style>

      <div
        ref={pinRef}
        className="mobt-pin"
      >
        <div className="mobt-grid">

          {/* ------------------------------------------------
             Identity
          ------------------------------------------------ */}

          <div className="mobt-identity">
            <div className="mobt-identity-slides">

              {members.map((member, index) => (
                <div
                  key={`${member.name}-${index}`}
                  ref={(element) => {
                    identitySlidesRef.current[index] = element;
                  }}
                  className="mobt-identity-slide"
                >
                  <h2 className="mobt-name">
                    {member.name}
                  </h2>

                  <p className="mobt-role">
                    {member.role}
                  </p>
                </div>
              ))}

            </div>
          </div>

          {/* ------------------------------------------------
             Left heading
          ------------------------------------------------ */}

          <h1
            className="
              mobt-headline
              mobt-headline--left
            "
          >
            {eyebrowLeft}
          </h1>

          {/* ------------------------------------------------
             Photo slides
          ------------------------------------------------ */}

          <div className="mobt-photos">

            {members.map((member, index) => {
              const previous =
                members[
                (index - 1 + total) % total
                ];

              const following =
                members[
                (index + 1) % total
                ];

              return (
                <div
                  key={`${member.name}-${index}`}
                  ref={(element) =>
                    setSlideRef(element, index)
                  }
                  className="mobt-slide"
                >

                  {/* Previous preview */}

                  <div
                    className="
                      mobt-circle
                      mobt-circle--sm
                      mobt-circle--top
                    "
                  >
                    <img
                      src={previous.img}
                      alt=""
                      aria-hidden="true"
                    />
                  </div>

                  {/* Main photo */}

                  <div
                    className="
                      mobt-circle
                      mobt-circle--lg
                    "
                  >
                    <img
                      src={member.img}
                      alt={member.name}
                    />
                  </div>

                  {/* Next preview */}

                  <div
                    className="
                      mobt-circle
                      mobt-circle--sm
                      mobt-circle--bottom
                    "
                  >
                    <img
                      src={following.img}
                      alt=""
                      aria-hidden="true"
                    />
                  </div>

                </div>
              );
            })}

          </div>

          {/* ------------------------------------------------
             Right heading
          ------------------------------------------------ */}

          <h1
            className="
              mobt-headline
              mobt-headline--right
            "
          >
            {eyebrowRight}
          </h1>

          {/* ------------------------------------------------
             Description
          ------------------------------------------------ */}

          <p className="mobt-desc">
            {description}
          </p>

        </div>

        {/* --------------------------------------------------
           Progress
        -------------------------------------------------- */}

        <div
          className="mobt-progress"
          aria-hidden="true"
        >
          {members.map((_, index) => (
            <span
              key={index}
              className={
                index === activeIndex
                  ? "mobt-dot mobt-dot--active"
                  : "mobt-dot"
              }
            />
          ))}
        </div>

        {/* --------------------------------------------------
           Accessibility
        -------------------------------------------------- */}

        <div
          className="mobt-sr-only"
          role="status"
          aria-live="polite"
        />
      </div>
    </section>
  );
}