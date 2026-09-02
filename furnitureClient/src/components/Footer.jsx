// import React from "react";
import {
    ArrowUpRight,
    ArrowRight,
} from "lucide-react";


import {
    FaInstagram,
    FaFacebookF,
    FaEnvelope,
} from "react-icons/fa";

const Footer = () => {
    return (
        <footer className="bg-[#411900] text-[#f0ddbc]">

            {/* Top */}
            <div className="px-5 md:px-10 lg:px-16 py-20 md:py-28">
                <div className="max-w-[1600px] mx-auto">

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">

                        {/* Brand */}
                        <div className="lg:col-span-5">

                            <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
                                Furniture with character
                            </p>

                            <h2 className="text-5xl md:text-7xl lg:text-8xl font-light leading-[0.85] tracking-tighter">
                                Made to
                                <br />
                                <span className="italic">stay.</span>
                            </h2>

                            <p className="max-w-sm mt-8 text-sm leading-relaxed text-[#f0ddbc]/60">
                                Thoughtful furniture, honest materials and timeless forms
                                made for the spaces and moments that matter.
                            </p>

                        </div>

                        {/* Navigation */}
                        <div className="lg:col-span-2 lg:col-start-7">

                            <p className="text-xs uppercase tracking-[0.2em] opacity-40 mb-6">
                                Explore
                            </p>

                            <nav className="flex flex-col gap-4 text-sm">

                                <a
                                    href="/shop"
                                    className="group flex items-center gap-2 w-fit"
                                >
                                    Shop
                                    <ArrowUpRight
                                        size={14}
                                        strokeWidth={1.3}
                                        className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                                    />
                                </a>

                                <a
                                    href="/categories"
                                    className="group flex items-center gap-2 w-fit"
                                >
                                    Categories
                                    <ArrowUpRight
                                        size={14}
                                        strokeWidth={1.3}
                                        className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                                    />
                                </a>

                                <a
                                    href="/craftsmanship"
                                    className="group flex items-center gap-2 w-fit"
                                >
                                    Craftsmanship
                                    <ArrowUpRight
                                        size={14}
                                        strokeWidth={1.3}
                                        className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                                    />
                                </a>

                                <a
                                    href="/about"
                                    className="group flex items-center gap-2 w-fit"
                                >
                                    About
                                    <ArrowUpRight
                                        size={14}
                                        strokeWidth={1.3}
                                        className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                                    />
                                </a>

                                <a
                                    href="/contact"
                                    className="group flex items-center gap-2 w-fit"
                                >
                                    Contact
                                    <ArrowUpRight
                                        size={14}
                                        strokeWidth={1.3}
                                        className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                                    />
                                </a>

                            </nav>
                        </div>

                        {/* Newsletter */}
                        <div className="lg:col-span-4">

                            <p className="text-xs uppercase tracking-[0.2em] opacity-40 mb-6">
                                Stay in the loop
                            </p>

                            <h3 className="text-2xl md:text-3xl font-light leading-tight">
                                Notes on furniture,
                                <br />
                                spaces & making.
                            </h3>

                            <form className="mt-8 flex border-b border-[#f0ddbc]/30">

                                <FaEnvelope
                                    size={18}
                                    strokeWidth={1.2}
                                    className="opacity-50 mr-3 mb-3 shrink-0"
                                />

                                <input
                                    type="email"
                                    placeholder="Your email address"
                                    className="flex-1 bg-transparent outline-none pb-3 text-sm placeholder:text-[#f0ddbc]/35"
                                />

                                <button
                                    type="submit"
                                    className="pb-3 pl-4 group"
                                    aria-label="Subscribe"
                                >
                                    <ArrowRight
                                        size={19}
                                        strokeWidth={1.3}
                                        className="group-hover:translate-x-1 transition-transform"
                                    />
                                </button>

                            </form>

                        </div>

                    </div>
                </div>
            </div>


            {/* Middle */}
            <div className="border-t border-[#f0ddbc]/15 px-5 md:px-10 lg:px-16">

                <div className="max-w-[1600px] mx-auto py-8 flex flex-col md:flex-row md:items-center justify-between gap-6">

                    <div className="flex items-center gap-6">

                        <a
                            href="#"
                            aria-label="Instagram"
                            className="opacity-60 hover:opacity-100 transition-opacity"
                        >
                            <FaInstagram size={17} />
                        </a>

                        <a
                            href="#"
                            aria-label="Facebook"
                            className="opacity-60 hover:opacity-100 transition-opacity"
                        >
                            <FaFacebookF size={17} />
                        </a>

                        <a
                            href="mailto:hello@yourfurniture.com"
                            aria-label="Email"
                            className="opacity-60 hover:opacity-100 transition-opacity"
                        >
                            <FaEnvelope size={17} />
                        </a>

                    </div>
                    <p className="text-xs text-[#f0ddbc]/40">
                        New Delhi · India
                    </p>

                    <button
                        onClick={() =>
                            window.scrollTo({
                                top: 0,
                                behavior: "smooth",
                            })
                        }
                        className="group flex items-center gap-3 text-xs uppercase tracking-[0.15em]"
                    >
                        Back to top

                        <ArrowUpRight
                            size={15}
                            strokeWidth={1.3}
                            className="group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform"
                        />
                    </button>

                </div>
            </div>


            {/* Bottom */}
            <div className="border-t border-[#f0ddbc]/15 px-5 md:px-10 lg:px-16">

                <div className="max-w-[1600px] mx-auto py-6 flex flex-col sm:flex-row justify-between gap-3">

                    <p className="text-[10px] uppercase tracking-[0.15em] text-[#f0ddbc]/35">
                        © {new Date().getFullYear()} Your Furniture
                    </p>

                    <div className="flex gap-5 text-[10px] uppercase tracking-[0.15em] text-[#f0ddbc]/35">

                        <a
                            href="/privacy"
                            className="hover:text-[#f0ddbc] transition-colors"
                        >
                            Privacy
                        </a>

                        <a
                            href="/terms"
                            className="hover:text-[#f0ddbc] transition-colors"
                        >
                            Terms
                        </a>

                    </div>

                </div>
            </div>

        </footer>
    );
};

export default Footer;