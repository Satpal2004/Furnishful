import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  ArrowUpRight,
} from "lucide-react";

import craft1 from '../assets/images/craft1.avif'
import craft2 from '../assets/images/craft2.avif'
import craft3 from '../assets/images/craft3.avif'
import craft4 from '../assets/images/craft4.avif'
import craft5 from '../assets/images/craft5.avif'
import craft6 from '../assets/images/craft6.jpg'
import craft7 from '../assets/images/craft7.jpg'
import craft8 from '../assets/images/craft8.avif'
import craft9 from '../assets/images/craft9.jpg'
import craft10 from '../assets/images/craft10.avif'
import craft11 from '../assets/images/craft11.avif'
import craft12 from '../assets/images/craft12.jpg'
import craft13 from '../assets/images/craft13.jpg'

gsap.registerPlugin(ScrollTrigger);

const workers = [
  {
    name: "Arun Kumar",
    role: "Master Woodworker",
    image: craft1,
  },
  {
    name: "Meera Singh",
    role: "Finishing Specialist",
    image: craft2,
  },
  {
    name: "Ravi Das",
    role: "Joinery Artisan",
    image: craft3,
  },
];

const process = [
  {
    number: "01",
    title: "Selecting",
    text: "Every piece begins with the right material. We study the grain, weight, tone and natural character before a piece of wood ever reaches the workshop.",
    image: craft4,
  },
  {
    number: "02",
    title: "Shaping",
    text: "Machines help us with precision, but the final shape is guided by the hand. Curves, edges and proportions are refined one movement at a time.",
    image: craft5,
  },
  {
    number: "03",
    title: "Joining",
    text: "Strong furniture starts from strong connections. Traditional joinery techniques allow each part to work together naturally.",
    image: craft6,
  },
  {
    number: "04",
    title: "Finishing",
    text: "The final surface is built slowly through sanding, oiling and polishing until the material feels as good as it looks.",
    image: craft7,
  },
];

const gallery = [
  craft8, craft9, craft10, craft11, craft12, craft13,
];

const Craftsmanship = () => {
  const pageRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Hero image reveal
      gsap.from(".craft-hero-image", {
        scale: 1.15,
        duration: 1.8,
        ease: "power3.out",
      });

      gsap.from(".hero-line", {
        y: 80,
        opacity: 0,
        stagger: 0.15,
        duration: 1.1,
        ease: "power3.out",
      });

      // Scroll animations
      gsap.utils.toArray(".reveal-up").forEach((element) => {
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

      // Workshop image zoom
      gsap.to(".workshop-image", {
        scale: 1.08,
        ease: "none",
        scrollTrigger: {
          trigger: ".workshop-section",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      // Process cards
      gsap.utils.toArray(".process-card").forEach((card) => {
        gsap.from(card, {
          y: 70,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
          },
        });
      });

      // Gallery
      gsap.utils.toArray(".gallery-image").forEach((image) => {
        gsap.from(image, {
          scale: 1.08,
          opacity: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: image,
            start: "top 90%",
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <main
      ref={pageRef}
      className="bg-[#f0ddbc] text-[#411900] overflow-hidden"
    >

      {/* =====================================================
          01 — HERO
      ===================================================== */}
      <section className="relative min-h-screen px-5 md:px-10 lg:px-16 flex items-end pb-12 md:pb-16">

        <div className="absolute inset-0">

          <img
            src= {craft5}
            alt="Craftsman working with wood"
            className="craft-hero-image w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-[#411900]/35" />
        </div>

        <div className="relative z-10 w-full max-w-[1600px] mx-auto text-[#f0ddbc]">

          <div className="flex items-center gap-4 mb-8">
            <span className="w-10 h-px bg-[#f0ddbc]/70" />

            <span className="text-xs uppercase tracking-[0.3em]">
              The Art of Making
            </span>
          </div>

          <h1 className="text-[14vw] md:text-[11vw] lg:text-[9vw] leading-[0.8] tracking-[-0.06em] font-light">

            <span className="hero-line block">
              Made
            </span>

            <span className="hero-line block italic">
              by hand.
            </span>

          </h1>

          <div className="flex justify-between items-end mt-12">

            <p className="hero-line max-w-md text-sm md:text-base leading-relaxed text-[#f0ddbc]/80">
              Behind every piece is a person, a process and a patience
              that cannot be manufactured.
            </p>

            <div className="hidden md:flex flex-col items-center gap-3">
              <span className="text-[10px] uppercase tracking-[0.2em]">
                Scroll to explore
              </span>
              <ArrowDown size={18} strokeWidth={1} />
            </div>

          </div>

        </div>
      </section>


      {/* =====================================================
          02 — PHILOSOPHY
      ===================================================== */}
      <section className="px-5 md:px-10 lg:px-16 py-32 md:py-44">

        <div className="max-w-[1600px] mx-auto">

          <div className="grid lg:grid-cols-12 gap-12">

            <div className="lg:col-span-4">
              <p className="text-xs uppercase tracking-[0.3em] opacity-50 reveal-up">
                01 / Our Philosophy
              </p>
            </div>

            <div className="lg:col-span-8">

              <h2 className="reveal-up text-4xl md:text-6xl lg:text-7xl font-light leading-[0.95] tracking-[-0.04em]">

                We believe the beauty
                <br />
                of furniture lives in
                <span className="italic"> the details.</span>

              </h2>

              <div className="grid md:grid-cols-2 gap-8 mt-16">

                <p className="reveal-up text-sm md:text-base leading-relaxed opacity-70">
                  A perfectly finished edge. The feeling of natural wood
                  beneath your hand. A joint that disappears into the
                  structure. These are small things, but together they
                  create something that lasts.
                </p>

                <p className="reveal-up text-sm md:text-base leading-relaxed opacity-70">
                  Our workshop combines traditional woodworking with
                  contemporary design. Technology gives us accuracy;
                  experienced hands give every piece its character.
                </p>

              </div>

            </div>

          </div>

        </div>
      </section>


      {/* =====================================================
          03 — WORKSHOP
      ===================================================== */}
      <section className="workshop-section px-5 md:px-10 lg:px-16 pb-32 md:pb-44">

        <div className="max-w-[1600px] mx-auto">

          <div className="relative h-[70vh] md:h-[85vh] overflow-hidden">

            <img
              src= {craft9}
              alt="Furniture workshop"
              className="workshop-image w-full h-full object-cover"
            />

            <div className="absolute inset-0 bg-[#411900]/25" />

            <div className="absolute left-6 md:left-12 bottom-8 md:bottom-12 text-[#f0ddbc]">

              <p className="text-xs uppercase tracking-[0.3em] mb-5">
                Inside the workshop
              </p>

              <h2 className="text-4xl md:text-6xl font-light leading-none">
                Where ideas
                <br />
                become objects.
              </h2>

            </div>

            <div className="absolute right-6 md:right-12 top-8 md:top-12">

              <span className="flex items-center justify-center w-12 h-12 rounded-full border border-[#f0ddbc]/60 text-[#f0ddbc]">
                02
              </span>

            </div>

          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-10">

            <div className="md:col-span-2">
              <p className="text-sm md:text-base leading-relaxed max-w-xl opacity-70">
                Our workshop is where sketches, raw materials and years of
                knowledge come together. Every surface tells a story of
                cutting, shaping, sanding, joining and finishing.
              </p>
            </div>

            <div className="md:text-right">
              <span className="text-xs uppercase tracking-[0.2em] opacity-50">
                Est. 2004
              </span>
              <p className="text-sm mt-2">
                20+ years of making
              </p>
            </div>

          </div>

        </div>
      </section>


      {/* =====================================================
          04 — PROCESS
      ===================================================== */}
      <section className="px-5 md:px-10 lg:px-16 py-32 bg-[#411900]! text-[#f0ddbc]">

        <div className="max-w-[1600px] mx-auto">

          <div className="flex justify-between items-end mb-20">

            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#f0ddbc]/50 mb-5">
                03 / The Process
              </p>

              <h2 className="text-5xl md:text-7xl font-light leading-[0.9] tracking-[-0.04em]">
                Four stages.
                <br />
                <span className="italic">One purpose.</span>
              </h2>
            </div>

            <p className="hidden md:block max-w-xs text-sm leading-relaxed text-[#f0ddbc]/60">
              From the first selection of timber to the final polish,
              every stage receives the same level of attention.
            </p>

          </div>


          <div className="grid md:grid-cols-2 gap-px bg-[#f0ddbc]/20">

            {process.map((item) => (

              <article
                key={item.number}
                className="process-card bg-[#411900] p-6 md:p-10 group"
              >

                <div className="flex justify-between items-start mb-8">

                  <span className="text-xs tracking-[0.2em] text-[#f0ddbc]/50">
                    {item.number}
                  </span>

                  <ArrowUpRight
                    size={20}
                    strokeWidth={1}
                    className="transition-transform duration-500 group-hover:rotate-45"
                  />

                </div>

                <div className="overflow-hidden aspect-16/10 mb-8">

                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                </div>

                <h3 className="text-3xl md:text-4xl font-light mb-4">
                  {item.title}
                </h3>

                <p className="text-sm leading-relaxed text-[#f0ddbc]/60 max-w-md">
                  {item.text}
                </p>

              </article>

            ))}

          </div>

        </div>
      </section>


      {/* =====================================================
          05 — PEOPLE / WORKERS
      ===================================================== */}
      <section className="px-5 md:px-10 lg:px-16 py-32 md:py-44">

        <div className="max-w-[1600px] mx-auto">

          <div className="grid lg:grid-cols-12 gap-12 mb-20">

            <div className="lg:col-span-4">

              <p className="text-xs uppercase tracking-[0.3em] opacity-50">
                04 / The People
              </p>

            </div>

            <div className="lg:col-span-8">

              <h2 className="reveal-up text-5xl md:text-7xl font-light leading-[0.9] tracking-[-0.04em]">
                Meet the hands
                <br />
                <span className="italic">behind the work.</span>
              </h2>

            </div>

          </div>


          <div className="grid md:grid-cols-3 gap-6">

            {workers.map((worker, index) => (

              <article
                key={worker.name}
                className={`group reveal-up ${index === 1 ? "md:mt-20" : ""
                  }`}
              >

                <div className="relative aspect-3/4 overflow-hidden mb-5">

                  <img
                    src={worker.image}
                    alt={worker.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                  />

                  <span className="absolute top-4 left-4 bg-[#f0ddbc] px-3 py-2 text-[10px] uppercase tracking-[0.15em]">
                    Artisan
                  </span>

                </div>

                <div className="flex justify-between items-start">

                  <div>

                    <h3 className="text-xl">
                      {worker.name}
                    </h3>

                    <p className="text-sm opacity-50 mt-1">
                      {worker.role}
                    </p>

                  </div>

                  <span className="text-xs opacity-50">
                    0{index + 1}
                  </span>

                </div>

              </article>

            ))}

          </div>

        </div>
      </section>


      {/* =====================================================
          06 — MATERIALS / REFERENCES
      ===================================================== */}
      <section className="px-5 md:px-10 lg:px-16 pb-32 md:pb-44">

        <div className="max-w-[1600px] mx-auto">

          <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-8 mb-16">

            <div>

              <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-5">
                05 / Materials & References
              </p>

              <h2 className="text-5xl md:text-7xl font-light tracking-[-0.04em] leading-[0.9]">
                Nature is our
                <br />
                <span className="italic">starting point.</span>
              </h2>

            </div>

            <p className="max-w-sm text-sm leading-relaxed opacity-65">
              Grain, texture, imperfections and tone become part of the
              design. We don't hide the character of the material.
            </p>

          </div>


          {/* Masonry-style gallery */}
          <div className="grid grid-cols-2 md:grid-cols-12 gap-4">

            <div className="col-span-2 md:col-span-5">

              <div className="gallery-image aspect-4/5 overflow-hidden">
                <img
                  src={gallery[0]}
                  alt="Furniture material reference"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

            </div>


            <div className="col-span-1 md:col-span-3 md:pt-20">

              <div className="gallery-image aspect-3/4 overflow-hidden">
                <img
                  src={gallery[1]}
                  alt="Workshop reference"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

            </div>


            <div className="col-span-1 md:col-span-4">

              <div className="gallery-image aspect-4/3 overflow-hidden">
                <img
                  src={gallery[2]}
                  alt="Wood texture"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

              <div className="gallery-image aspect-4/5 overflow-hidden mt-4">
                <img
                  src={gallery[3]}
                  alt="Craft detail"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

            </div>


            <div className="col-span-1 md:col-span-4 md:col-start-3">

              <div className="gallery-image aspect-4/5 overflow-hidden">
                <img
                  src={gallery[4]}
                  alt="Furniture reference"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

            </div>


            <div className="col-span-1 md:col-span-5 md:col-start-8 md:-mt-28">

              <div className="gallery-image aspect-16/10 overflow-hidden">
                <img
                  src={gallery[5]}
                  alt="Finished furniture"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>

            </div>

          </div>

        </div>
      </section>


      {/* =====================================================
          07 — FINAL MANIFESTO
      ===================================================== */}
      <section className="min-h-[85vh] bg-[#411900] text-[#f0ddbc] flex items-center px-5 md:px-10 lg:px-16 py-32">

        <div className="max-w-[1600px] mx-auto w-full">

          <div className="grid lg:grid-cols-12 gap-12">

            <div className="lg:col-span-3">

              <p className="text-xs uppercase tracking-[0.3em] text-[#411900]/50">
                06 / Our Belief
              </p>

            </div>

            <div className="lg:col-span-9">

              <h2 className="text-5xl md:text-7xl lg:text-[7vw] font-light leading-[0.9] tracking-tighter text-[#411900]">

                Good furniture
                <br />

                should be
                <span className="italic"> felt.</span>

              </h2>

              <div className="mt-16 flex flex-col md:flex-row justify-between gap-10">

                <p className="max-w-lg text-sm md:text-base leading-relaxed text-[#411900]/60">
                  We make objects that grow older with you. Pieces that
                  collect memories, develop character and remain beautiful
                  long after trends have moved on.
                </p>

                <button
                  className="
                    group
                    self-start
                    flex items-center gap-4
                    border-b border-[#f0ddbc]/50
                    pb-3
                    text-sm
                    uppercase
                    tracking-[0.15em]
                    hover:border-[#f0ddbc]
                    transition-colors
                  "
                >
                  Explore our collection

                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.3}
                    className="transition-transform duration-300 group-hover:rotate-45"
                  />
                </button>

              </div>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
};

export default Craftsmanship;