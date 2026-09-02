// AboutUs.jsx

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  ArrowUpRight,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);


import craft5 from  '../assets/images/craft5.avif'
import craft9 from  '../assets/images/craft9.jpg'
import craft8 from  '../assets/images/craft8.avif'
import abt1 from  '../assets/images/abt1.jpg'
import craft1 from  '../assets/images/craft1.avif'
import craft12 from  '../assets/images/craft12.jpg'
import abt2 from '../assets/images/abt2.avif'
import abt3 from '../assets/images/abt3.avif'
import abt4 from '../assets/images/abt4.avif'
import abt5 from '../assets/images/abt5.avif'
import abt6 from '../assets/images/abt6.avif'
import abt7 from '../assets/images/abt7.avif'


// ----------------------------------------------------
// DATA
// ----------------------------------------------------

const timeline = [
  {
    year: "2004",
    title: "The First Workshop",
    text: "A small workshop, a handful of tools and a belief that good furniture should be made slowly.",
    image: craft5,
  },
  {
    year: "2009",
    title: "A Growing Family",
    text: "What started as a small local practice began finding its way into homes beyond our neighbourhood.",
    image: craft9,
  },
  {
    year: "2014",
    title: "A New Language",
    text: "We began combining traditional woodworking with simpler, contemporary forms.",
    image: craft8,
  },
  {
    year: "2020",
    title: "Made for More",
    text: "Our workshop grew, but our approach remained personal — fewer shortcuts, more attention.",
    image: abt1,
  },
  {
    year: "Today",
    title: "Still Becoming",
    text: "We continue to build furniture with the same curiosity that started everything.",
    image: craft1, 
  },
];

const memories = [
  {
    year: "2004",
    label: "The beginning",
    image: craft12,
    rotate: "-3deg",
  },
  {
    year: "2007",
    label: "The first collection",
    image: abt2,
    rotate: "2deg",
  },
  {
    year: "2011",
    label: "A family portrait",
    image: abt2,
    rotate: "-2deg",
  },
  {
    year: "2016",
    label: "A workshop morning",
    image: abt3,
    rotate: "3deg",
  },
  {
    year: "2021",
    label: "Ideas on paper",
    image: abt4,
    rotate: "-2deg",
  },
];

const impactNumbers = [
  {
    number: "20+",
    title: "Years",
    text: "of designing and making furniture.",
  },
  {
    number: "50K+",
    title: "Homes",
    text: "that have welcomed one of our pieces.",
  },
  {
    number: "120+",
    title: "Artisans",
    text: "who have contributed to our journey.",
  },
  {
    number: "18",
    title: "Regions",
    text: "where our furniture now lives.",
  },
];

// ----------------------------------------------------
// COMPONENT
// ----------------------------------------------------

const AboutUs = () => {
  const pageRef = useRef(null);

  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorText, setCursorText] = useState("View memory");
  const cursorRef = useRef(null);

  // --------------------------------------------------
  // GSAP
  // --------------------------------------------------

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // HERO
      gsap.from(".about-hero-title span", {
        y: 120,
        opacity: 0,
        stagger: 0.12,
        duration: 1.2,
        ease: "power4.out",
      });

      gsap.from(".about-hero-image", {
        scale: 1.12,
        duration: 1.8,
        ease: "power3.out",
      });

      gsap.from(".hero-meta", {
        y: 30,
        opacity: 0,
        duration: 1,
        delay: 0.5,
        stagger: 0.12,
      });

      // GENERAL REVEALS
      gsap.utils.toArray(".about-reveal").forEach((element) => {
        gsap.from(element, {
          y: 80,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 85%",
          },
        });
      });

      // PARALLAX ARCHIVE IMAGE
      gsap.utils.toArray(".archive-parallax").forEach((image) => {
        gsap.to(image, {
          yPercent: -10,
          ease: "none",
          scrollTrigger: {
            trigger: image,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // TIMELINE IMAGE
      gsap.utils.toArray(".timeline-image").forEach((image) => {
        gsap.from(image, {
          scale: 1.15,
          opacity: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: image,
            start: "top 85%",
          },
        });
      });

      // NUMBERS
      gsap.utils.toArray(".impact-number").forEach((number) => {
        gsap.from(number, {
          y: 80,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: number,
            start: "top 90%",
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // --------------------------------------------------
  // CUSTOM CURSOR
  // --------------------------------------------------

  const moveCursor = (e) => {
    if (!cursorRef.current) return;

    gsap.to(cursorRef.current, {
      x: e.clientX,
      y: e.clientY,
      duration: 0.25,
      ease: "power3.out",
    });
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <main
      ref={pageRef}
      className="bg-[#f0ddbc] text-[#411900] overflow-hidden"
    >

      {/* =================================================
          CUSTOM CURSOR
      ================================================== */}

      <div
        ref={cursorRef}
        className={`
          fixed
          top-0
          left-0
          z-100
          pointer-events-none
          -translate-x-1/2
          -translate-y-1/2
          transition-[opacity,transform]
          duration-300
          ${cursorVisible ? "opacity-100" : "opacity-0"}
        `}
      >
        <div
          className="
            w-24
            h-24
            rounded-full
            bg-[#411900]
            text-[#f0ddbc]
            flex
            items-center
            justify-center
            text-[10px]
            uppercase
            tracking-[0.16em]
          "
        >
          {cursorText}
        </div>
      </div>

      {/* =================================================
          01 — HERO
      ================================================== */}

      <section className="relative min-h-screen flex items-end px-5 md:px-10 lg:px-16 pb-10 md:pb-16">

        <div className="absolute inset-0">

          <img
            src= {abt1}
            alt="Furniture interior"
            className="
              about-hero-image
              w-full
              h-full
              object-cover
            "
          />

          <div className="absolute inset-0 bg-[#411900]/35" />

        </div>

        <div className="relative z-10 max-w-[1600px] mx-auto w-full text-[#f0ddbc]">

          <div className="hero-meta flex items-center gap-4 mb-8">

            <span className="w-10 h-px bg-[#f0ddbc]/70" />

            <span className="text-xs uppercase tracking-[0.3em]">
              Our Story
            </span>

          </div>

          <h1 className="about-hero-title text-[14vw] md:text-[11vw] lg:text-[9vw] leading-[0.8] tracking-[-0.06em] font-light overflow-hidden">

            <span className="block">
              Built on
            </span>

            <span className="block italic">
              memory.
            </span>

          </h1>

          <div className="flex justify-between items-end mt-12">

            <p className="hero-meta max-w-md text-sm md:text-base leading-relaxed text-[#f0ddbc]/80">
              A story of people, places, furniture and the years that
              shaped the way we make.
            </p>

            <div className="hero-meta hidden md:flex flex-col items-center gap-3">

              <span className="text-[10px] uppercase tracking-[0.2em]">
                Scroll
              </span>

              <ArrowDown size={18} strokeWidth={1} />

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          02 — OPENING STORY
      ================================================== */}

      <section className="px-5 md:px-10 lg:px-16 py-32 md:py-48">

        <div className="max-w-375 mx-auto">

          <div className="grid lg:grid-cols-12 gap-12">

            <div className="lg:col-span-4">

              <p className="about-reveal text-xs uppercase tracking-[0.3em] opacity-50">
                01 / Where it started
              </p>

            </div>

            <div className="lg:col-span-8">

              <h2 className="about-reveal text-5xl md:text-7xl lg:text-[6.5vw] leading-[0.92] font-light tracking-tighter">

                Before there was a
                <br />

                <span className="italic">brand,</span>

                <br />

                there was a table.

              </h2>

              <div className="grid md:grid-cols-2 gap-10 mt-20">

                <p className="about-reveal text-sm md:text-base leading-relaxed opacity-70">
                  It was simple. Handmade, slightly imperfect and made
                  for a home that was always full of people. That table
                  taught us something we still believe today: objects
                  become meaningful when life happens around them.
                </p>

                <p className="about-reveal text-sm md:text-base leading-relaxed opacity-70">
                  Our company grew from that idea. Not from a desire to
                  make more furniture, but from a desire to make furniture
                  worth keeping.
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          03 — FOUNDERS
      ================================================== */}

      <section className="px-5 md:px-10 lg:px-16 pb-32 md:pb-48">

        <div className="max-w-375 mx-auto">

          <div className="grid lg:grid-cols-12 gap-10 items-start">

            <div className="lg:col-span-5">

              <div className="relative aspect-4/5 overflow-hidden">

                <img
                  src= {abt5}
                  alt="Founder portrait"
                  className="w-full h-full object-cover"
                />

                <div className="absolute bottom-5 left-5 bg-[#f0ddbc] px-4 py-3">

                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-50">
                    Co-founder
                  </p>

                  <p className="text-lg mt-1">
                    Arvind Sharma
                  </p>

                </div>

              </div>

            </div>

            <div className="lg:col-span-1" />

            <div className="lg:col-span-6 lg:pt-20">

              <p className="about-reveal text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
                02 / The Founders
              </p>

              <h2 className="about-reveal text-4xl md:text-6xl font-light leading-[0.95] tracking-[-0.04em]">

                Two people.
                <br />
                One stubborn belief.

              </h2>

              <div className="mt-10 space-y-7">

                <p className="about-reveal text-sm md:text-base leading-relaxed opacity-70">
                  The company began with two people who disagreed about
                  almost everything except one thing: furniture should
                  have a reason to exist.
                </p>

                <p className="about-reveal text-sm md:text-base leading-relaxed opacity-70">
                  They wanted to build pieces that felt natural in a home,
                  aged gracefully and could be passed from one generation
                  to another.
                </p>

              </div>

              <div className="mt-12 pt-6 border-t border-[#411900]/20 flex justify-between">

                <span className="text-xs uppercase tracking-[0.18em] opacity-50">
                  Founded
                </span>

                <span className="text-sm">
                  2004
                </span>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          04 — TIME / TIMELINE
      ================================================== */}

      <section className="bg-[#411900]! text-[#f0ddbc] px-5 md:px-10 lg:px-16 py-32 md:py-48">

        <div className="max-w-375 mx-auto">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-24">

            <div>

              <p className="text-xs uppercase tracking-[0.3em] text-[#f0ddbc]/50 mb-6">
                03 / Through the years
              </p>

              <h2 className="text-5xl md:text-7xl lg:text-[7vw] font-light leading-[0.88] tracking-tighter">

                Every period
                <br />

                left a <span className="italic">mark.</span>

              </h2>

            </div>

            <p className="max-w-sm text-sm leading-relaxed text-[#f0ddbc]/60">
              The collection changed. The workshop changed. The world
              changed. But the reason for making never did.
            </p>

          </div>


          <div className="relative">

            {/* Vertical timeline line */}

            <div className="absolute left-0 md:left-1/2 top-0 bottom-0 w-px bg-[#f0ddbc]/15" />


            <div className="space-y-28 md:space-y-40">

              {timeline.map((item, index) => (

                <article
                  key={item.year}
                  className={`
                    relative
                    grid
                    md:grid-cols-2
                    gap-10
                    md:gap-20
                    ${index % 2 !== 0 ? "" : ""}
                  `}
                >

                  <div
                    className={`
                      ${index % 2 !== 0 ? "md:order-2 md:pl-12" : "md:pr-12"}
                    `}
                  >

                    <div className="timeline-image overflow-hidden">

                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full aspect-4/3 object-cover"
                      />

                    </div>

                  </div>


                  <div
                    className={`
                      flex flex-col justify-center
                      ${index % 2 !== 0
                        ? "md:order-1 md:text-right md:items-end md:pr-12"
                        : "md:pl-12"
                      }
                    `}
                  >

                    <span className="text-4xl md:text-5xl font-light mb-5">
                      {item.year}
                    </span>

                    <h3 className="text-3xl md:text-4xl font-light mb-5">
                      {item.title}
                    </h3>

                    <p className="max-w-md text-sm leading-relaxed text-[#f0ddbc]/55">
                      {item.text}
                    </p>

                  </div>

                </article>

              ))}

            </div>

          </div>

        </div>
      </section>


      {/* =================================================
          05 — MEMORY ARCHIVE / CUSTOM CURSOR
      ================================================== */}

      <section
        className="relative px-5 md:px-10 lg:px-16 py-32 md:py-48"
        onMouseMove={moveCursor}
        onMouseEnter={() => {
          setCursorVisible(true);
          setCursorText("View memory");
        }}
        onMouseLeave={() => setCursorVisible(false)}
      >

        <div className="max-w-375 mx-auto">

          <div className="flex flex-col md:flex-row justify-between gap-8 mb-20">

            <div>

              <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-5">
                04 / From the archive
              </p>

              <h2 className="text-5xl md:text-7xl font-light leading-[0.9] tracking-[-0.04em]">
                Things we
                <br />
                <span className="italic">remember.</span>
              </h2>

            </div>

            <p className="max-w-sm text-sm leading-relaxed opacity-60">
              Some photographs were never meant for a website. They were
              simply moments that happened to be captured. Those are the
              ones we kept.
            </p>

          </div>


          {/* ARCHIVE GRID */}

          <div className="grid grid-cols-2 md:grid-cols-12 gap-5 items-start">

            {memories.map((memory, index) => {

              const layouts = [
                "col-span-2 md:col-span-5 md:mt-10",
                "col-span-1 md:col-span-3 md:mt-32",
                "col-span-1 md:col-span-4",
                "col-span-1 md:col-span-4 md:col-start-2 md:mt-16",
                "col-span-1 md:col-span-5 md:col-start-8 md:mt-[-40px]",
              ];

              return (
                <article
                  key={memory.year}
                  className={`${layouts[index]} group`}
                >

                  <div
                    className="bg-[#e7d2ad] p-3 pb-8 shadow-xl transition-transform duration-500 group-hover:rotate-0"
                    style={{
                      transform: `rotate(${memory.rotate})`,
                    }}
                  >

                    <div className="overflow-hidden aspect-4/3">

                      <img
                        src={memory.image}
                        alt={memory.label}
                        className="
                          archive-parallax
                          w-full
                          h-[110%]
                          object-cover
                          grayscale
                          group-hover:grayscale-0
                          transition-all
                          duration-700
                        "
                      />

                    </div>

                    <div className="flex justify-between items-end pt-5 px-2">

                      <div>

                        <p className="font-serif text-lg">
                          {memory.label}
                        </p>

                        <p className="text-[10px] uppercase tracking-[0.2em] opacity-50 mt-1">
                          Personal archive
                        </p>

                      </div>

                      <span className="text-xs opacity-50">
                        {memory.year}
                      </span>

                    </div>

                  </div>

                </article>
              );
            })}

          </div>

        </div>

      </section>


      {/* =================================================
          06 — SNAPSHOTS / MOTION FRAMES
      ================================================== */}

      <section className="bg-[#ded0b4] px-5 md:px-10 lg:px-16 py-32 md:py-44">

        <div className="max-w-375 mx-auto">

          <div className="grid lg:grid-cols-12 gap-12">

            <div className="lg:col-span-4">

              <p className="about-reveal text-xs uppercase tracking-[0.3em] opacity-50 ">
                05 / Small moments
              </p>

            </div>

            <div className="lg:col-span-8">

              <h2 className="about-reveal text-5xl md:text-7xl font-light tracking-[-0.04em] leading-[0.9]">
                A brand is built
                <br />
                in the <span className="italic">in-between.</span>
              </h2>

            </div>

          </div>


          {/* Motion frame */}
          <div className="relative mt-20 min-h-162.5">

            <div
              className="
                absolute
                left-[5%]
                top-10
                w-[48%]
                md:w-[32%]
                aspect-3/4
                -rotate-6
                shadow-2xl
              "
            >

              <img
                src= {abt6}
                alt="Design sketch"
                className="w-full h-full object-cover"
              />

            </div>


            <div
              className="
                absolute
                right-[5%]
                top-28
                w-[50%]
                md:w-[35%]
                aspect-4/3
                rotate-[4deg]
                shadow-2xl
              "
            >

              <img
                src= {abt7}
                alt="Furniture detail"
                className="w-full h-full object-cover"
              />

            </div>


            <div
              className="
                absolute
                left-[25%]
                md:left-[38%]
                bottom-4
                w-[52%]
                md:w-[30%]
                aspect-3/4
                rotate-3
                shadow-2xl
              "
            >

              <img
                src= {craft8}
                alt="Furniture interior"
                className="w-full h-full object-cover"
              />

            </div>


            <div
              className="
                absolute
                left-1/2
                top-1/2
                -translate-x-1/2
                -translate-y-1/2
                hidden md:flex
                w-28
                h-28
                rounded-full
                bg-[#411900]
                text-[#f0ddbc]
                items-center
                justify-center
                text-center
                text-[10px]
                uppercase
                tracking-[0.18em]
              "
            >
              Made with
              <br />
              intention
            </div>

          </div>

        </div>
      </section>


      {/* =================================================
          07 — IMPACT
      ================================================== */}

      <section className="px-5 md:px-10 lg:px-16 py-32 md:py-48">

        <div className="max-w-375 mx-auto">

          <div className="grid lg:grid-cols-12 gap-12 mb-20">

            <div className="lg:col-span-4">

              <p className="about-reveal text-xs uppercase tracking-[0.3em] opacity-50">
                06 / Our impact
              </p>

            </div>

            <div className="lg:col-span-8">

              <h2 className="about-reveal text-5xl md:text-7xl font-light leading-[0.9] tracking-tighter">
                Growth means
                <br />
                <span className="italic">more than numbers.</span>
              </h2>

              <p className="about-reveal mt-10 max-w-xl text-sm md:text-base leading-relaxed opacity-65">
                It means creating meaningful work, supporting skilled
                hands, preserving knowledge and making objects that stay
                useful long after they leave our workshop.
              </p>

            </div>

          </div>


          <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-t border-[#411900]/20">

            {impactNumbers.map((item) => (

              <div
                key={item.title}
                className="
                  impact-number
                  py-10
                  px-6
                  border-b
                  lg:border-b-0
                  lg:border-r
                  border-[#411900]/20
                  last:border-r-0
                "
              >

                <div className="text-6xl md:text-7xl font-light tracking-tighter">
                  {item.number}
                </div>

                <h3 className="mt-5 text-xl">
                  {item.title}
                </h3>

                <p className="mt-3 max-w-55 text-sm leading-relaxed opacity-55">
                  {item.text}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* =================================================
          08 — VISION
      ================================================== */}

      <section className="bg-[#411900]! text-[#f0ddbc] px-5 md:px-10 lg:px-16 py-32 md:py-48">

        <div className="max-w-375 mx-auto">

          <p className="about-reveal text-xs uppercase tracking-[0.3em] text-[#f0ddbc]/50 mb-10">
            07 / The Vision
          </p>

          <h2 className="about-reveal text-5xl md:text-7xl lg:text-[8vw] leading-[0.85] tracking-[-0.06em] font-light">

            Make less.
            <br />

            Make better.
            <br />

            <span className="italic">
              Keep it longer.
            </span>

          </h2>

          <div className="grid md:grid-cols-2 gap-12 mt-20 pt-8 border-t border-[#f0ddbc]/20">

            <p className="about-reveal max-w-lg text-sm md:text-base leading-relaxed text-[#f0ddbc]/65">
              Our vision isn't to fill every room. It is to help people
              choose fewer things and choose them well.
            </p>

            <p className="about-reveal max-w-lg text-sm md:text-base leading-relaxed text-[#f0ddbc]/65">
              We want the furniture we make today to become part of
              someone's memories tomorrow — scratched, repaired,
              inherited and still loved.
            </p>

          </div>

        </div>
      </section>


      {/* =================================================
          09 — CLOSING
      ================================================== */}

      <section className="relative min-h-[90vh] flex items-center px-5 md:px-10 lg:px-16">

        <div className="absolute inset-0">

          <img
            src= {abt1}
            alt="Warm furniture interior"
            className="w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-[#411900]/45" />

        </div>

        <div className="relative z-10 max-w-375 mx-auto w-full text-[#f0ddbc]">

          <p className="about-reveal text-xs uppercase tracking-[0.3em] mb-8">
            08 / What comes next
          </p>

          <h2 className="about-reveal text-6xl md:text-8xl lg:text-[8vw] font-light leading-[0.82] tracking-[-0.06em]">

            The story
            <br />

            <span className="italic">
              continues.
            </span>

          </h2>

          <div className="mt-14 flex flex-col md:flex-row md:items-center justify-between gap-8">

            <p className="about-reveal max-w-md text-sm md:text-base leading-relaxed text-[#f0ddbc]/75">
              We are still designing. Still learning. Still making
              mistakes. Still looking for that piece that feels right
              before it ever reaches your home.
            </p>

            <button
              className="
                about-reveal
                group
                flex
                items-center
                gap-5
                self-start
                border-b
                border-[#f0ddbc]/50
                pb-3
                text-sm
                uppercase
                tracking-[0.18em]
              "
            >

              Explore the collection

              <ArrowUpRight
                size={20}
                strokeWidth={1.3}
                className="
                  transition-transform
                  duration-300
                  group-hover:rotate-45
                "
              />

            </button>

          </div>

        </div>

      </section>

    </main>
  );
};

export default AboutUs;