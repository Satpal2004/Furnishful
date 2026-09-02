import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

import Decor from '../assets/images/decor.jpg'
import bedroom from '../assets/images/bedroom.avif'
import dining from  '../assets/images/dining.avif'
import living from '../assets/images/living.avif'
import allfurniture from  '../assets/images/allfurniture.jpg'
import office from  '../assets/images/craft9.jpg'

const categories = [
  {
    number: "01",
    title: "All Furnitures",
    description: "Sofas, lounge chairs & tables",
    image: allfurniture,
  },
  {
    number: "02",
    title: "Living Room",
    description: "Sofas, lounge chairs & tables",
    image: living,
  },
  {
    number: "03",
    title: "Dining",
    description: "Tables, chairs & dining sets",
    image: dining,
  },
  {
    number: "04",
    title: "Bedroom",
    description: "Beds, nightstands & storage",
    image: bedroom,
  },
  {
    number: "05",
    title: "Workspace",
    description: "Desks, chairs & essentials",
    image: office,
  },
  {
    number: "06",
    title: "Decor",
    description: "Lamps, Showcases & decoration items",
    image: Decor,
  },
];

const Categories = () => {
  const [active, setActive] = useState(null);

  return (
    <section
      className="w-full bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32 overflow-hidden"
    >
      {/* Header */}
      <div className="max-w-[1600px] mx-auto">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">

          {/* Left */}
          <div>
            <p className="text-xs tracking-[0.3em] uppercase mb-5 opacity-70">
              Explore Collection
            </p>

            <h2 className="text-5xl md:text-7xl lg:text-8xl font-light leading-[0.9] tracking-[-0.04em]">
              Find your
              <br />
              <span className="italic">space.</span>
            </h2>
          </div>

          {/* Right */}
          <div className="max-w-sm">
            <p className="text-sm md:text-base leading-relaxed opacity-75">
              Thoughtfully designed furniture for the spaces where life
              happens. Discover pieces made to bring warmth, comfort and
              character into your home.
            </p>
          </div>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-10">
          {categories.map((category, index) => (
            <div
              key={category.number}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              className="group cursor-pointer"
            >
              {/* Image */}
              <div className="relative w-full aspect-4/3 overflow-hidden bg-[#411900]">

                <img
                  src={category.image}
                  alt={category.title}
                  className={`
                    absolute inset-0 w-full h-full object-cover
                    transition-transform duration-1000 ease-[cubic-bezier(.2,.8,.2,1)]
                    ${
                      active === index
                        ? "scale-110"
                        : "scale-100"
                    }
                  `}
                />

                {/* Overlay */}
                <div
                  className={`
                    absolute inset-0 bg-[#411900]/20
                    transition-opacity duration-500
                    ${
                      active === index
                        ? "opacity-100"
                        : "opacity-0"
                    }
                  `}
                />

                {/* Number */}
                <div className="absolute top-5 left-5">
                  <span className="flex items-center justify-center w-10 h-10 rounded-full bg-[#f0ddbc] text-[#411900] text-xs">
                    {category.number}
                  </span>
                </div>

                {/* Arrow */}
                <div
                  className={`
                    absolute top-5 right-5
                    w-12 h-12 rounded-full
                    bg-[#f0ddbc] text-[#411900]
                    flex items-center justify-center
                    transition-all duration-500
                    ${
                      active === index
                        ? "opacity-100 translate-y-0 rotate-0"
                        : "opacity-0 -translate-y-3 -rotate-12"
                    }
                  `}
                >
                  <ArrowUpRight size={20} strokeWidth={1.5} />
                </div>

                {/* Bottom label */}
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">

                  <div className="flex items-end justify-between">

                    <div>
                      <p className="text-[#f0ddbc]/70 text-xs uppercase tracking-[0.2em] mb-2">
                        Collection
                      </p>

                      <h3 className="text-[#f0ddbc] text-3xl md:text-4xl lg:text-5xl font-light tracking-tight">
                        {category.title}
                      </h3>
                    </div>

                    <span
                      className={`
                        hidden md:block text-[#f0ddbc]/70 text-sm
                        transition-all duration-500
                        ${
                          active === index
                            ? "opacity-100 translate-x-0"
                            : "opacity-0 translate-x-5"
                        }
                      `}
                    >
                      {category.description}
                    </span>
                  </div>
                </div>
              </div>

              {/* Mobile description */}
              <div className="flex justify-between items-center pt-4 md:hidden">
                <p className="text-sm opacity-60">
                  {category.description}
                </p>

                <ArrowUpRight
                  size={18}
                  strokeWidth={1.5}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="mt-16 pt-6 border-t border-[#411900]/20 flex flex-col sm:flex-row justify-between gap-4 text-xs uppercase tracking-[0.2em]">

          <span className="opacity-60">
            Designed for living
          </span>

          <button className="group flex items-center gap-3 hover:gap-5 transition-all duration-300">
            View all furniture
            <ArrowUpRight
              size={16}
              strokeWidth={1.5}
              className="transition-transform duration-300 group-hover:rotate-45"
            />
          </button>

        </div>
      </div>
    </section>
  );
};

export default Categories;
