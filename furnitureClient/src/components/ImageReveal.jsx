import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const styling = `.image-reveal {
  position: relative;
    width: 100%;
    height: 100%;
}

.image-reveal-media {
  position: relative;
  width: 500px;
  height: 100%;
  overflow: hidden;
  display: flex;
  align-items: center;
}

.image-reveal-media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  will-change: transform;
  transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
}

.image-reveal-media img:hover {
    transform: scale(1.1);
}

.image-reveal-cover {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: #411900;
  will-change: transform;
}`

const ImageReveal = ({
    children,
    active = false,
    direction = "left",
    duration = 1.1,
    ease = "power4.inOut",
    //   imageScale = 1.15,
    className = "",
}) => {

    const containerRef = useRef(null);
    const coverRef = useRef(null);
    const imageRef = useRef(null);

    useLayoutEffect(() => {

        const cover = coverRef.current;
        const image = imageRef.current;

        if (!cover || !image) return;

        const revealX =
            direction === "right"
                ? -100
                : 100;

        if (active) {

            gsap.to(cover, {
                xPercent: revealX,
                duration,
                ease,
            });

            gsap.to(image, {
                scale: 1,
                duration: duration + 0.4,
                ease: "power3.out",
            });

        }

    }, [active, direction, duration, ease]);

    return (
        <>
            <style>{styling}</style>
            <div
                ref={containerRef}
                className={`image-reveal ${className}`}
            >

                <div className="image-reveal-media">

                    <div ref={imageRef}>
                        {children}
                    </div>

                    <div
                        ref={coverRef}
                        className="image-reveal-cover"
                    />

                </div>

            </div>
        </>
    );
};
export default ImageReveal;