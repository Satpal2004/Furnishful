import { useEffect, useRef } from "react";
import HeroBack from "../assets/images/HeroBack.png";
import HeroChair from "../assets/images/Herochair.png";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onAppReady } from "../utils/appReady";

gsap.registerPlugin(ScrollTrigger);

const PARAGRAPH_LINES = [
    "Build by highly skilled craftmans with",
    "accurate and precise measurement.",
    "We have huge collection of categories",
    "and designs.",
];

const REVEAL_DURATION = 0.9;
const REVEAL_EASE = "power3.out";

const HEADLINE_WORD_BEAT = 0.15;

const LETTER_BEAT = 0.025;
const PARAGRAPH_START_GAP = 0.15;
const PARAGRAPH_LINE_BEAT = 0.12;


/*
  Each word gets its own overflow-hidden mask.
  The inner span is what GSAP moves.
*/
const MaskedWords = ({ text, wordRefs }) => {
    const words = text.split(" ");

    return words.map((word, i) => (
        <span
            key={i}
            className="inline-block overflow-hidden align-bottom pl-2"
        >
            <span
                ref={(el) => {
                    wordRefs.current[i] = el;
                }}
                className="inline-block"
            >
                {word}
                {i < words.length - 1 && "\u00A0"}
            </span>
        </span>
    ));
};


const Hero = () => {

    // Paragraph lines
    const lineRefs = useRef([]);

    // Headline words
    const designWithWordRefs = useRef([]);
    const perfectWordRefs = useRef([]);
    const measurementWordRefs = useRef([]);

    useEffect(() => {

        /*
          Keep refs aligned with the number of paragraph lines.
        */
        lineRefs.current = lineRefs.current.slice(
            0,
            PARAGRAPH_LINES.length
        );


        /*
          Collect paragraph letters.
        */
        const paragraphLetterEls = lineRefs.current.map((lineEl) => {
            if (!lineEl) return [];

            return Array.from(
                lineEl.querySelectorAll("[data-letter]")
            );
        });


        const allParagraphLetters =
            paragraphLetterEls.flat();


        /*
          Headline words in the exact order
          we want them to animate.
        */
        const allHeadlineWords = [
            ...designWithWordRefs.current,
            ...perfectWordRefs.current,
            ...measurementWordRefs.current,
        ];


        /*
          Initial state.

          yPercent: 100
          means the text starts below its mask.

          opacity: 0
          prevents any flash before the loader finishes.
        */
        gsap.set(
            [...allHeadlineWords, ...allParagraphLetters],
            {
                yPercent: 100,
                opacity: 0,
            }
        );


        let tl;


        /*
          Animation starts when your app loader
          reports that the application is ready.
        */
        const playIntro = () => {

            tl = gsap.timeline();


            /*
              --------------------------------
              1. HEADLINE
              --------------------------------

              Design
              ↓
              with
              ↓
              perfect
              ↓
              Measurement
            */

            tl.to(
                allHeadlineWords,
                {
                    yPercent: 0,
                    opacity: 1,
                    duration: REVEAL_DURATION,
                    ease: REVEAL_EASE,
                    stagger: HEADLINE_WORD_BEAT,
                },
                0
            );


            /*
              Label marks the moment the
              complete headline has finished.
            */
            tl.addLabel("headlineDone");


            /*
              --------------------------------
              2. PARAGRAPH
              --------------------------------

              Line 1
              ↓
              Line 2
              ↓
              Line 3
              ↓
              Line 4

              Every line itself reveals
              letter-by-letter.
            */

            paragraphLetterEls.forEach(
                (letters, lineIndex) => {

                    tl.to(
                        letters,
                        {
                            yPercent: 0,
                            opacity: 1,
                            duration: REVEAL_DURATION,
                            ease: REVEAL_EASE,
                            stagger: LETTER_BEAT,
                        },
                        `headlineDone+=${PARAGRAPH_START_GAP +
                        lineIndex * PARAGRAPH_LINE_BEAT}`
                    );

                }
            );
        };


        /*
          Start immediately when already ready,
          otherwise wait for appReady.
        */
        const unsubscribe = onAppReady(playIntro);


        /*
          Cleanup.
        */
        return () => {

            unsubscribe();

            tl?.kill();

            gsap.killTweensOf([
                ...allHeadlineWords,
                ...allParagraphLetters,
            ]);

        };

    }, []);


    return (
        <section
            id="home"
            className="
                relative
                h-screen
                w-screen
                m-auto
                overflow-hidden
            "
        >
            {/* Background */}
            <div className="h-full w-full overflow-hidden">
                <img
                    className="w-full h-full object-cover"
                    src={HeroBack}
                    alt="HeroBack"
                />
            </div>

            {/* Chair */}
            <div
                className="
                    absolute
                    bottom-20
                    sm:bottom-6
                    md:bottom-8
                    lg:bottom-10
                    xl:bottom-10
                    left-1/2
                    -translate-x-1/2
                    z-20
                    "
            >
                <img
                    className="
                        w-[115vw]
                        sm:w-[80vw]
                        md:w-[60vw]
                        lg:w-[48vw]
                        xl:w-[36vw]
                        max-w-162.5
                        h-auto
                    "
                    src={HeroChair}
                    alt="HeroChair"
                />
            </div>

            {/* HERO TEXT */}
            <div
                className="z-10 w-full m-auto absolute top-20 left-1/2 -translate-x-1/2 max-w-375 px-[4%] sm:px-[5%] sm:top-20 md:top-20 lg:top-20 xl:top-20 flex flex-col justify-center items-center"
                >
                {/* DESIGN WITH */}
                <div
                    className=" overflow-hidden w-full flex justify-start items-center "
                >
                    <h1
                        className="
                            text-[clamp(32px,7vw,110px)]
                            font-[perfecto]
                            self-start
                            whitespace-nowrap
                            "
                    >
                        <MaskedWords
                            text="Design with"
                            wordRefs={designWithWordRefs}
                        />
                    </h1>
                </div>

                {/* PERFECT */}
                <div
                    className="
                        overflow-hidden
                        w-full
                        flex
                        justify-center
                        items-center
                        leading-[15vh]
                        sm:leading-[18vh]
                        md:leading-[14vh]
                        lg:leading-[13vh]
                        xl:leading-55
                    "
                >
                    <h1
                        className="
                            text-[clamp(4.375rem,-0.028rem+18.785vw,15rem)]
                            uppercase
                            font-[bierika]
                            self-center
                            text-[#411900]
                            whitespace-nowrap
                            "
                    >
                        <MaskedWords
                            text="perfect"
                            wordRefs={perfectWordRefs}
                        />
                    </h1>
                </div>

                {/* PARAGRAPH + MEASUREMENT */}
                <div
                    className="
                        overflow-hidden
                        w-full
                        flex
                        justify-between
                        items-center
                        leading-[10vw]
                        sm:leading-[12vw]
                        md:leading-25
                        lg:leading-29
                        xl:leading-32.5
                    "
                >
                    {/* Paragraph */}
                    <h1
                        className="
                            text-[clamp(7px,0.9vw+3px,15px)]
                            font-[aileron]
                            leading-[1.4]
                            max-w-[38%]
                            sm:max-w-[35%]
                            md:max-w-[30%]
                            "
                    >
                        {PARAGRAPH_LINES.map(
                            (line, lineIndex) => (
                                <span
                                    key={lineIndex}
                                    ref={(el) => {
                                        lineRefs.current[lineIndex] = el;
                                    }}
                                    className="block overflow-hidden"
                                >
                                    {line.split("").map(
                                        (char, charIndex) => (
                                            <span
                                                key={charIndex}
                                                data-letter
                                                className="inline-block"
                                            >
                                                {char === " "
                                                    ? "\u00A0"
                                                    : char}
                                            </span>
                                        )
                                    )}
                                </span>
                            )
                        )}
                    </h1>

                    {/* Measurement */}
                    <h1
                        className="
                            text-[32px]
                            sm:text-[55px]
                            md:text-[75px]
                            lg:text-[95px]
                            xl:text-[110px]
                            font-[perfecto]
                            justify-self-start
                            self-end
                            whitespace-nowrap
                            "
                    >
                        <MaskedWords
                            text="Measurement"
                            wordRefs={measurementWordRefs}
                        />
                    </h1>
                </div>
            </div>
        </section>
    );
};

export default Hero;