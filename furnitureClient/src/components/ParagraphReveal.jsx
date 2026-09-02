import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ParagraphReveal = ({
    lineparagraph = [],
    className = "",
    lineClassName = "",
    letterClassName = "",
    duration = 0.6,
    letterBeat = 0.025,
    lineBeat = 0.12,
    start = "top 85%",
    ease = "power3.out",
    once = true,
    // tag = "",
}) => {
    const containerRef = useRef(null);
    const lineRefs = useRef([]);

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            // Get every letter from every line
            const paragraphLetterEls = lineRefs.current.map((line) =>
                line
                    ? Array.from(line.querySelectorAll("[data-letter]"))
                    : []
            );

            // Initial state
            gsap.set(
                paragraphLetterEls.flat(),
                {
                    yPercent: 100,
                    opacity: 0,
                }
            );

            /*
             * One ScrollTrigger controls the entire paragraph.
             *
             * Each line starts after the previous line by `lineBeat`.
             * Letters inside each line animate with `letterBeat`.
             */
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    start,
                    once,
                },
            });

            paragraphLetterEls.forEach((letters, lineIndex) => {
                tl.to(
                    letters,
                    {
                        yPercent: 0,
                        opacity: 1,
                        duration,
                        ease,
                        stagger: letterBeat,
                    },
                    lineIndex * lineBeat
                );
            });
        }, containerRef);

        return () => ctx.revert();
    }, [
        lineparagraph,
        duration,
        letterBeat,
        lineBeat,
        start,
        ease,
        once,
        // tag,
    ]);

    return (
        <div
            ref={containerRef}
            className={className}
        >
            {lineparagraph.map((line, lineIndex) => (
                <div
                    key={lineIndex}
                    ref={(el) => {
                        lineRefs.current[lineIndex] = el;
                    }}
                    className={`block overflow-hidden ${lineClassName}`}
                >
                    {line.split("").map((char, charIndex) => (
                        <span
                            key={charIndex}
                            data-letter
                            className={`inline-block ${letterClassName}`}
                        >
                            {char === " " ? "\u00A0" : char}
                        </span>
                    ))}
                </div>
            ))}
        </div>
    );
};

export default ParagraphReveal;