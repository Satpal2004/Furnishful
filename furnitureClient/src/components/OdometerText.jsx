import { useState } from "react";

const OdometerText = ({
  children,
  className = "",
  duration = 350,
  stagger = 40,
}) => {
  const text = String(children);
  const [hovered, setHovered] = useState(false);

  return (
    <span
      className={`inline-flex cursor-pointer align-middle ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {text.split("").map((char, index) => {
        if (char === " ") {
          return (
            <span key={index} className="w-[0.3em]">
              &nbsp;
            </span>
          );
        }

        return (
          <span
            key={index}
            className="relative inline-block overflow-hidden align-middle"
            style={{
              height: "1em",
              lineHeight: "1em",
            }}
          >
            <span
              className="flex flex-col"
              style={{
                transform: hovered
                  ? "translateY(-50%)"
                  : "translateY(0%)",
                transition: `transform ${duration}ms cubic-bezier(0.76, 0, 0.24, 1)`,
                transitionDelay: hovered
                  ? `${index * stagger}ms`
                  : `${(text.length - index) * 20}ms`,
              }}
            >
              {/* Original */}
              <span className="h-[1em] leading-none">
                {char}
              </span>

              {/* Rolling character */}
              <span className="h-[1em] leading-none">
                {char}
              </span>
            </span>
          </span>
        );
      })}
    </span>
  );
};

export default OdometerText;