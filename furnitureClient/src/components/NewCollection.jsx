import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import ref4 from "../assets/images/ref4.jpg";
import ref3 from "../assets/images/ref3.jpg";
import ref5 from "../assets/images/ref5.jpg";
import ref6 from "../assets/images/ref6.jpg";
import ref7 from "../assets/images/ref7.jpg";
import ref9 from "../assets/images/ref9.jpg";
import ref8 from "../assets/images/ref8.jpg";
import ref10 from "../assets/images/ref10.jpg";

gsap.registerPlugin(ScrollTrigger);

const referenceImages = [
  { image: ref4 },
  { image: ref3 },
  { image: ref5 },
  { image: ref6 },
  { image: ref7 },
  { image: ref9 },
  { image: ref8 },
  { image: ref10 },
];

const NewCollection = () => {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;

    if (!section || !track) return;

    const ctx = gsap.context(() => {

      const getScrollDistance = () => {
        return Math.max(
          0,
          track.scrollWidth - section.clientWidth
        );
      };

      gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: "none",

        scrollTrigger: {
          trigger: section,

          start: "top top",

          end: () => `+=${getScrollDistance()}`,

          scrub: 1,

          pin: true,

          pinSpacing: true,

          invalidateOnRefresh: true,

          // Don't start pinning early
          anticipatePin: 0,
        },
      });

      const images = track.querySelectorAll("img");

      const refresh = () => {
        ScrollTrigger.refresh();
      };

      images.forEach((image) => {
        if (!image.complete) {
          image.addEventListener("load", refresh, {
            once: true,
          });
        }
      });

    }, sectionRef);

    return () => {
      ctx.revert();
    };

  }, []);

  return (
    <section
      id="collection"
      ref={sectionRef}
      className="
          relative
          w-full
          min-h-screen
          flex
          flex-col
          justify-between
          overflow-hidden
          py-10 sm:py-12 md:py-14 lg:py-16 xl:py-20
        "
      >
      <div className="w-full flex justify-center h-[20vh] items-center">
        <h1 className="text-center text-4xl sm:text-5xl md:text-5xl lg:text-6xl xl:text-6xl font-normal">
          Our New Collection
        </h1>
      </div>

      <div
        ref={trackRef}
        className="
                relative
                flex
                w-max
                max-w-375
                h-100
                sm:h-112.5
                md:h-125
                lg:h-137.5
                xl:h-150
                items-center
                gap-4
                sm:gap-6
                md:gap-8
                pl-4
                sm:pl-6
                md:pl-10
                lg:pl-12
                xl:pl-15
                will-change-transform
              "
        >
        {referenceImages.map(
          ({ image }, index) => (
            <div
              key={index}
              className="
                  w-90 sm:w-120 md:w-135 lg:w-150 xl:w-170
                  h-[80%]
                  overflow-hidden
                  shrink-0
              "
            >
              <img
                src={image}
                alt={`Collection item ${index + 1}`}
                className="
                  w-full
                  h-full
                  object-cover
                  will-change-transform
                  transition-transform
                  duration-700
                  ease-[cubic-bezier(0.22,1,0.36,1)]
                  hover:scale-[1.1]
                "
              />
            </div>
          )
        )}
      </div>
    </section>
  );
};

export default NewCollection;