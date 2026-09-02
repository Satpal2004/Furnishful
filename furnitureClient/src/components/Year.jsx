// import React from 'react'
// import chair1 from "../assets/images/ref1.jpg"
// import chair2 from "../assets/images/ref4.webp"
import OdometerText from "./OdometerText"
import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import frameImage1 from "../assets/images/ref1.jpg";
import frameImage2 from "../assets/images/ref8.jpg";
// import ParagraphReveal from "./ParagraphReveal";


const frames = [
    {
        index: '01',
        image: frameImage1,
        width: '200',
        align: 'left',
    },
    {
        index: '02',
        image: frameImage2,
        width: '140',
        align: 'right',
    },
]

// const PARAGRAPH_LINES = [
//     "of assembling",
//     "wooden pieces to",
//     "deliver art structure."
// ]

const Year = () => {

    gsap.registerPlugin(ScrollTrigger);

    // const frameCoverRef = useRef(null);
    const galleryRef = useRef(null);
    useLayoutEffect(() => {
        if (!galleryRef.current) return undefined;

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const cleanupFns = [];

        const ctx = gsap.context(() => {
            const frameEls = galleryRef.current.querySelectorAll('.irs-frame');

            frameEls.forEach((frame) => {
                const cover = frame.querySelector('.irs-cover');
                const img = frame.querySelector('.irs-media img');
                // const caption = frame.querySelector('.irs-caption');
                const slideTo = frame.dataset.align === 'right' ? -100 : 100;

                if (reduceMotion) {
                    gsap.set(cover, { xPercent: slideTo });
                    gsap.set(img, { scale: 1 });
                    // gsap.set(caption, { opacity: 1, y: 0 });
                    return;
                }

                // gsap.set(caption, { opacity: 0, y: 16 });

                gsap
                    .timeline({
                        scrollTrigger: {
                            trigger: frame,
                            start: 'top 68%',
                            toggleActions: 'play none none none',
                        },
                    })
                    .to(cover, { xPercent: slideTo, duration: 1.1, ease: 'power4.inOut' })
                    .to(img, { scale: 1, duration: 1.5, ease: 'power3.out' }, 0)
                // .to(caption, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, '-=0.55');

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
    }, []);



    return (
        <section id="about" className="relative w-screen h-[120vh] sm:h-[150vh] md:h-[220vh] px-15 flex flex-col justify-between py-20 md:py-25 overflow-hidden">

            <div className="w-full flex justify-center cursor-default">
                <h1
                    className="text-center font-normal leading-[1.15] text-[clamp(1.2rem,5vw,3rem)]"
                >
                    <span
                        className="relative inline-flex items-center align-middle whitespace-nowrap bg-[#411900] text-[#f0ddbc] rounded-full px-4 sm:px-5 md:px-6 lg:px-7 h-[1.3em] transition-all duration-300 ease-out hover:scale-[0.95]"
                    >
                        <OdometerText
                            className="text-[1em] leading-[1.3]"
                        >
                            20 Years
                        </OdometerText>
                    </span>

                    {" "}of assembling
                    <br />

                    wooden pieces to
                    <br />

                    deliver art structure
                </h1>
            </div>

            {/* sample-------------- */}
            <div className="irs-gallery" ref={galleryRef}>
                {frames.map((frame) => (
                    <article key={frame.index} className="irs-frame" data-align={frame.align}>
                        <div className="irs-media">
                            <img className="h-auto" src={frame.image} alt="frame" />
                            <div className="irs-cover" aria-hidden="true" />
                        </div>
                    </article>
                ))}
            </div>

        </section>
    )
}

export default Year