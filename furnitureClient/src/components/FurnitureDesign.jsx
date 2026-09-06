import { useRef, useEffect } from 'react'
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ParagraphReveal from './ParagraphReveal';

import Shelf from '../assets/images/selves.jpg';
import Table from '../assets/images/table.jpg';
import Dining from '../assets/images/dining.jpg';
import Kitchen from '../assets/images/kitchen.jpg';
import Cabinate from '../assets/images/cabinate.jpg';
import Bed from '../assets/images/bed.jpg';


gsap.registerPlugin(ScrollTrigger);

const Furnitures = [
  {
    image: Shelf,
    speed: -0.18,
    top: '23%',
    left: '2.3%',
    width: '23.2%',
    height: '42.2%',
  },
  {
    image: Table,
    speed: -0.18,
    top: '70%',
    left: '2.3%',
    width: '17.5%',
    height: '33.8%',
  },
  {
    image: Dining,
    speed: 0.22,
    top: '49%',
    left: '27.5%',
    width: '21.3%',
    height: '46.5%',
  },
  {
    image: Kitchen,
    speed: 0.28,
    top: '30.9%',
    left: '50.8%',
    width: '26.7%',
    height: '48.5%',
  },
  {
    image: Cabinate,
    speed: -0.24,
    top: '13.3%',
    left: '79.4%',
    width: '16.4%',
    height: '30.6%',
  },
  {
    image: Bed,
    speed: 0.12,
    top: '56.9%',
    left: '79.4%',
    width: '17.5%',
    height: '33.8%'
  },
];

const PARAGRAPH_LINES = [
  "We are specialized in every",
  "types of furniture and",
  "designs.",
]

const style = `
.furniture-section {
  position: relative;
  width: 100%;
  aspect-ratio: 859 / 592;
  height: 180vh;
  padding: 100px 0;
  min-height: 590px;
  background: #f0dfce;
  overflow: hidden;
}

/* --------------------------------
   HEADING
-------------------------------- */

.furniture-heading {
  position: absolute;
  top: 8.2%;
  left: 27.2%;
  width: 47%;
  text-align: center;
  z-index: 2;
}

.furniture-heading h2 {
  margin: 0;
  font-family: Arial, Helvetica, sans-serif;
  font-size: clamp(25px, 3vw, 56px);
  font-weight: 500;
  line-height: 1.08;
  letter-spacing: -0.8px;
  color: #111;
}


/* --------------------------------
   COMMON IMAGE STYLE
-------------------------------- */

.furniture-image {
  position: absolute;
  overflow: hidden;
  will-change: transform;
  z-index: 1;
}

.furniture-image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
};`

const FurnitureDesign = () => {

  const furnitureRefs = useRef([]);
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      furnitureRefs.current.forEach((el) => {
        if (!el) return;

        const speed = parseFloat(el.dataset.speed || '0');
        const distance = speed * window.innerHeight;

        gsap.fromTo(
          el,
          { y: -distance },
          {
            y: distance,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: reduceMotion ? false : 1.25,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <style>{style}</style>
      <section id="design" className="furniture-section">
        {/* Heading */}
        {/* <div className="furniture-heading">
          <h2>
            We are specialized in every
            <br />
            types of furniture and
            <br />
            designs.
          </h2>
        </div> */}
        <ParagraphReveal
          lineparagraph = {PARAGRAPH_LINES}
          className="absolute top-4 sm:top-6 md:top-8 lg:top-9 xl:top-10  left-1/2 -translate-x-1/2 w-full text-center z-2"
          lineClassName="m-0 font-[aileron] font-normal leading-[35px] sm:leading:[45px] md:leading-[55px] text-[#411900] text-[clamp(1.2rem,5vw,3rem)]"
        // lineClassName="block"
        />


        {/* sample--------------- */}

        <div className="relative w-full max-w-375 left-1/2 -translate-x-1/2 h-[140vh]">


          {Furnitures.map((item, i) => (

            <div
              key={i}
              ref={(el) => (furnitureRefs.current[i] = el)}
              data-speed={item.speed}
              className="furniture-image"
              style={{
                top: item.top,
                left: item.left,
                width: item.width,
                height: item.height,
              }}
            >
              {/* <ImageReveal key={i} active={true}> */}
              <img src={item.image} alt="itemImage" />
              {/* </ImageReveal> */}
            </div>
          ))}
        </div>

      </section>
    </>
  );
};

export default FurnitureDesign;