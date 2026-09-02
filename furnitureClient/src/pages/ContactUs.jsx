// ContactUs.jsx

import { useRef, useState } from "react";
import gsap from "gsap";
import {
    ArrowUpRight,
    ArrowDown,
    Mail,
    Phone,
    MapPin,
    //   Instagram,
    ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import { submitContactEnquiry } from "../services/api";
import { useAuth } from "../context/useAuth";

import ParagraphReveal from "../components/ParagraphReveal";
import contactBg from '../assets/images/contactoffice.jpg';
import abt1 from '../assets/images/abt1.jpg';

const paragraph = [
    "Whether you're furnishing a home, planning a project or",
    "simply want to know more about how we work, we'd love to",
    " hear from you.,"
]

const ContactUs = () => {
    const formRef = useRef(null);

    const [formData, setFormData] =
        useState({
            name: null,
            email: null,
            phone: null,
            enquiry: "General Enquiry",
            message: "",
        });

    const { user, token, isAuthenticated } = useAuth();

    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isAuthenticated || !token) {
            alert(
                "Please login before sending an enquiry."
            );

            return;
        }

        const name =
            formData.name ??
            user?.name ??
            "";

        const email =
            formData.email ??
            user?.email ??
            "";

        const phone =
            formData.phone ??
            user?.phone ??
            "";

        if (!name || !email) {
            alert(
                "Your account details could not be loaded."
            );

            return;
        }

        if (!formData.message.trim()) {
            alert(
                "Please enter your message."
            );

            return;
        }

        try {
            setSubmitting(true);

            await submitContactEnquiry(
                token,
                {
                    name,
                    email,
                    phone,
                    enquiry:
                        formData.enquiry,
                    message:
                        formData.message.trim(),
                }
            );

            setSubmitted(true);

            gsap.fromTo(
                ".success-message",
                {
                    y: 30,
                    opacity: 0,
                },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.8,
                    ease: "power3.out",
                }
            );
        } catch (error) {
            console.error(
                "Contact submission error:",
                error
            );

            alert(
                error.message ||
                "Unable to send enquiry."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#f0ddbc] text-[#411900] overflow-hidden">

            {/* =====================================================
          HERO
      ===================================================== */}

            <section className="relative min-h-[90vh] flex items-end px-5 md:px-10 lg:px-16 pb-12 md:pb-16">

                <div className="absolute inset-0">

                    <img
                        src={contactBg}
                        alt="Furniture studio"
                        className="w-full h-full object-cover"
                    />

                    <div className="absolute inset-0 bg-[#411900]/45" />

                </div>

                <div className="relative z-10 max-w-[1600px] mx-auto w-full text-[#f0ddbc]">

                    <div className="flex items-center gap-4 mb-8">

                        <span className="w-10 h-px bg-[#f0ddbc]/70" />

                        <span className="text-xs uppercase tracking-[0.3em]">
                            Get in touch
                        </span>

                    </div>

                    <h1 className="text-[14vw] md:text-[11vw] lg:text-[9vw] leading-[0.8] tracking-[-0.06em] font-light">

                        Let's
                        <br />

                        <span className="italic">
                            talk.
                        </span>

                    </h1>

                    <div className="flex justify-between items-end mt-12">


                        <ParagraphReveal
                            lineparagraph={paragraph}
                            className="max-w-md text-sm md:text-base leading-relaxed text-[#f0ddbc]/80" />
                        {/* Whether you're furnishing a home, planning a project or
                            simply want to know more about how we work, we'd love to
                            hear from you. */}

                        <div className="hidden md:flex flex-col items-center gap-3">

                            <span className="text-[10px] uppercase tracking-[0.2em]">
                                Scroll
                            </span>

                            <ArrowDown size={18} strokeWidth={1} />

                        </div>

                    </div>

                </div>

            </section>


            {/* =====================================================
          CONTACT INTRO
      ===================================================== */}

            <section className="px-5 md:px-10 lg:px-16 py-28 md:py-40">

                <div className="max-w-375 mx-auto">

                    <div className="grid lg:grid-cols-12 gap-12">

                        <div className="lg:col-span-4">

                            <p className="text-xs uppercase tracking-[0.3em] opacity-50">
                                01 / Start a conversation
                            </p>

                        </div>

                        <div className="lg:col-span-8">

                            <ParagraphReveal
                                lineparagraph={["Some of the best",
                                    "things begin with",
                                    "a simple hello",]}
                                className="text-4xl md:text-6xl lg:text-7xl font-light leading-[0.92] tracking-[-0.04em]" />

                        </div>

                    </div>

                </div>

            </section>

            {!isAuthenticated ? (
                <div className="border-y border-[#411900]/20 py-16 flex flex-col justify-center items-center">
                    <p className="text-xs uppercase tracking-[0.25em] opacity-50">
                        Login required
                    </p>

                    <h2 className="mt-4 text-4xl md:text-5xl font-light">
                        Please login to
                        <br />
                        <span className="italic">
                            contact us.
                        </span>
                    </h2>

                    <p className="mt-6 max-w-md text-sm leading-relaxed opacity-60">
                        Login to automatically use your account
                        details when sending an enquiry.
                    </p>

                    <Link
                        to="/login"
                        className="mt-8 inline-flex items-center gap-3 border-b border-[#411900] pb-2 text-sm uppercase tracking-[0.15em]"
                    >
                        Login

                        <ArrowUpRight
                            size={17}
                        />
                    </Link>
                </div>
            ) : (
                /* your existing form */

                <section className="px-5 md:px-10 lg:px-16 pb-32 md:pb-48">

                    <div className="max-w-375 mx-auto grid lg:grid-cols-12 gap-16">

                        {/* FORM */}

                        <div className="lg:col-span-7">

                            {!submitted ? (

                                <form
                                    ref={formRef}
                                    onSubmit={handleSubmit}
                                    className="space-y-8"
                                >

                                    <div className="grid md:grid-cols-2 gap-8">

                                        {/* NAME */}

                                        <div>
                                            <label className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3">
                                                Your name
                                            </label>

                                            <input
                                                type="text"
                                                name="name"
                                                id="name"
                                                value={formData.name ?? user?.name ?? ""}
                                                onChange={handleChange}
                                                placeholder="John Doe"
                                                required
                                                readOnly
                                                className="
                                                w-full
                                                bg-transparent
                                                border-b
                                                border-[#411900]/30
                                                py-4
                                                outline-none
                                                text-base
                                                placeholder:text-[#411900]/30
                                                focus:border-[#411900]
                                                transition-colors
                                            "
                                            />
                                        </div>

                                        {/* EMAIL */}

                                        <div>
                                            <label className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3">
                                                Email address
                                            </label>

                                            <input
                                                type="email"
                                                name="email"
                                                id="email"
                                                value={formData.email ?? user?.email ?? ""}
                                                onChange={handleChange}
                                                placeholder="hello@example.com"
                                                required
                                                readOnly
                                                className="
                                                w-full
                                                bg-transparent
                                                border-b
                                                border-[#411900]/30
                                                py-4
                                                outline-none
                                                text-base
                                                placeholder:text-[#411900]/30
                                                focus:border-[#411900]
                                                transition-colors
                                            "
                                            />
                                        </div>

                                    </div>


                                    {/* PHONE */}

                                    <div>

                                        <label className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3">
                                            Phone number
                                        </label>

                                        <input
                                            type="tel"
                                            name="phone"
                                            id="phone"
                                            value={formData.phone ?? user?.phone ?? ""}
                                            onChange={handleChange}
                                            placeholder="+91 00000 00000"
                                            className="
                                            w-full
                                            bg-transparent
                                            border-b
                                            border-[#411900]/30
                                            py-4
                                            outline-none
                                            text-base
                                            placeholder:text-[#411900]/30
                                            focus:border-[#411900]
                                            transition-colors
                                            "
                                        />

                                    </div>


                                    {/* ENQUIRY */}

                                    <div>

                                        <label className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3">
                                            What can we help with?
                                        </label>

                                        <div className="relative">

                                            <select
                                                name="enquiry"
                                                value={formData.enquiry}
                                                onChange={handleChange}
                                                className="
                                                appearance-none
                                                w-full
                                                bg-transparent
                                                border-b
                                                border-[#411900]/30
                                                py-4
                                                outline-none
                                                text-base
                                                cursor-pointer
                                            "
                                            >
                                                <option>General Enquiry</option>
                                                <option>Furniture Order</option>
                                                <option>Custom Furniture</option>
                                                <option>Interior Project</option>
                                                <option>Showroom Visit</option>
                                                <option>Trade / Business</option>
                                            </select>

                                            <ArrowDown
                                                size={16}
                                                strokeWidth={1.2}
                                                className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none"
                                            />

                                        </div>

                                    </div>


                                    {/* MESSAGE */}

                                    <div>

                                        <label className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3">
                                            Tell us more
                                        </label>

                                        <textarea
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            placeholder="Tell us about your project..."
                                            required
                                            rows={5}
                                            className="
                                            w-full
                                            bg-transparent
                                            border-b
                                            border-[#411900]/30
                                            py-4
                                            outline-none
                                            text-base
                                            resize-none
                                            placeholder:text-[#411900]/30
                                            focus:border-[#411900]
                                            transition-colors
                                            "
                                        />

                                    </div>


                                    {/* SUBMIT */}

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="
                                        group
                                        mt-5
                                        flex
                                        items-center
                                        gap-5
                                        bg-[#411900]
                                        text-[#f0ddbc]
                                        px-7
                                        py-5
                                        text-sm
                                        uppercase
                                        tracking-[0.18em]
                                        hover:bg-[#5a2500]
                                        transition-colors
                                        disabled:opacity-50
                                        disabled:cursor-not-allowed
                                    "
                                    >

                                        {submitting
                                            ? "Sending..."
                                            : "Send enquiry"}

                                        <ArrowUpRight
                                            size={19}
                                            strokeWidth={1.3}
                                            className="
                                            transition-transform
                                            duration-300
                                            group-hover:rotate-45
                                            "
                                        />

                                    </button>

                                </form>

                            ) : (

                                <div className="success-message min-h-125 flex flex-col justify-center border-y border-[#411900]/20">

                                    <div className="w-14 h-14 rounded-full bg-[#411900] text-[#f0ddbc] flex items-center justify-center mb-8">

                                        <ArrowRight
                                            size={20}
                                            strokeWidth={1.2}
                                        />

                                    </div>

                                    <p className="text-xs uppercase tracking-[0.25em] opacity-50 mb-5">
                                        Message received
                                    </p>

                                    <h2 className="text-5xl md:text-7xl font-light leading-[0.9] tracking-[-0.04em]">
                                        Thank you
                                        <br />
                                        <span className="italic">
                                            for reaching out.
                                        </span>
                                    </h2>

                                    <p className="max-w-md text-sm leading-relaxed opacity-60 mt-8">
                                        We've received your enquiry and will get back to you
                                        as soon as possible.
                                    </p>

                                </div>

                            )}

                        </div>


                        {/* CONTACT DETAILS */}

                        <aside className="lg:col-span-4 lg:col-start-9">

                            <div className="lg:sticky lg:top-10">

                                <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-8">
                                    Contact details
                                </p>


                                {/* EMAIL */}

                                <a
                                    href="mailto:hello@yourfurniture.com"
                                    className="group block border-t border-[#411900]/20 py-6"
                                >

                                    <div className="flex justify-between items-start">

                                        <div>

                                            <Mail
                                                size={19}
                                                strokeWidth={1.2}
                                                className="mb-5 opacity-60"
                                            />

                                            <p className="text-xs uppercase tracking-[0.18em] opacity-45 mb-2">
                                                Email
                                            </p>

                                            <p className="text-lg">
                                                hello@yourfurniture.com
                                            </p>

                                        </div>

                                        <ArrowUpRight
                                            size={19}
                                            strokeWidth={1.2}
                                            className="transition-transform duration-300 group-hover:rotate-45"
                                        />

                                    </div>

                                </a>


                                {/* PHONE */}

                                <a
                                    href="tel:+910000000000"
                                    className="group block border-t border-[#411900]/20 py-6"
                                >

                                    <div className="flex justify-between items-start">

                                        <div>

                                            <Phone
                                                size={19}
                                                strokeWidth={1.2}
                                                className="mb-5 opacity-60"
                                            />

                                            <p className="text-xs uppercase tracking-[0.18em] opacity-45 mb-2">
                                                Phone
                                            </p>

                                            <p className="text-lg">
                                                +91 00000 00000
                                            </p>

                                        </div>

                                        <ArrowUpRight
                                            size={19}
                                            strokeWidth={1.2}
                                            className="transition-transform duration-300 group-hover:rotate-45"
                                        />

                                    </div>

                                </a>


                                {/* STUDIO */}

                                <div className="border-t border-[#411900]/20 py-6">

                                    <MapPin
                                        size={19}
                                        strokeWidth={1.2}
                                        className="mb-5 opacity-60"
                                    />

                                    <p className="text-xs uppercase tracking-[0.18em] opacity-45 mb-2">
                                        Studio & showroom
                                    </p>

                                    <p className="text-lg leading-relaxed">
                                        24 Design Street
                                        <br />
                                        New Delhi, India
                                        <br />
                                        110001
                                    </p>

                                </div>


                                {/* HOURS */}

                                <div className="border-t border-[#411900]/20 py-6">

                                    <p className="text-xs uppercase tracking-[0.18em] opacity-45 mb-4">
                                        Opening hours
                                    </p>

                                    <div className="space-y-2 text-sm">

                                        <div className="flex justify-between">
                                            <span className="opacity-60">
                                                Monday — Friday
                                            </span>

                                            <span>
                                                10:00 — 18:00
                                            </span>
                                        </div>

                                        <div className="flex justify-between">
                                            <span className="opacity-60">
                                                Saturday
                                            </span>

                                            <span>
                                                11:00 — 16:00
                                            </span>
                                        </div>

                                        <div className="flex justify-between">
                                            <span className="opacity-60">
                                                Sunday
                                            </span>

                                            <span>
                                                Closed
                                            </span>
                                        </div>

                                    </div>

                                </div>


                                {/* SOCIAL */}

                                <div className="border-t border-[#411900]/20 py-6">
                                    <a
                                        href="#"
                                        className="group flex justify-between items-center"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-medium">
                                                Instagram
                                            </span>

                                            <span className="text-sm opacity-60">
                                                @yourfurniture
                                            </span>
                                        </div>

                                        <ArrowUpRight
                                            size={18}
                                            strokeWidth={1.2}
                                            className="transition-transform duration-300 group-hover:rotate-45"
                                        />
                                    </a>
                                </div>

                            </div>

                        </aside>

                    </div>

                </section>
            )}


            {/* =====================================================
          SHOWROOM IMAGE
      ===================================================== */}

            <section className="px-5 md:px-10 lg:px-16 pb-32">

                <div className="max-w-375 mx-auto">

                    <div className="relative h-[65vh] md:h-[75vh] overflow-hidden">

                        <img
                            src={abt1}
                            alt="Furniture showroom"
                            className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
                        />

                        <div className="absolute inset-0 bg-[#411900]/20" />

                        <div className="absolute bottom-8 left-8 md:left-12 text-[#f0ddbc]">

                            <p className="text-xs uppercase tracking-[0.3em] mb-4">
                                Come say hello
                            </p>

                            <h2 className="text-4xl md:text-6xl font-light leading-[0.9]">
                                See it.
                                <br />
                                Feel it.
                            </h2>

                        </div>

                        <button
                            className="
                absolute
                top-7
                right-7
                md:top-10
                md:right-10
                w-16
                h-16
                rounded-full
                bg-[#f0ddbc]
                text-[#411900]
                flex
                items-center
                justify-center
                hover:scale-110
                transition-transform
              "
                        >
                            <ArrowUpRight
                                size={22}
                                strokeWidth={1.2}
                            />
                        </button>

                    </div>

                </div>

            </section>


            {/* =====================================================
          CLOSING
      ===================================================== */}

            <section className="bg-[#411900]! text-[#f0ddbc] px-5 md:px-10 lg:px-16 py-32 md:py-44">

                <div className="max-w-375 mx-auto">

                    <p className="text-xs uppercase tracking-[0.3em] text-[#f0ddbc]/45 mb-10">
                        We'd love to hear from you
                    </p>

                    <h2 className="text-5xl md:text-7xl lg:text-[7vw] font-light leading-[0.85] tracking-[-0.06em]">
                        Every good
                        <br />
                        project starts
                        <br />
                        with a <span className="italic">conversation.</span>
                    </h2>

                    <div className="mt-16 pt-7 border-t border-[#f0ddbc]/20 flex flex-col md:flex-row md:justify-between gap-7">

                        <p className="max-w-md text-sm leading-relaxed text-[#f0ddbc]/55">
                            From a single chair to an entire space, tell us what
                            you're imagining and let's make it together.
                        </p>

                        <a
                            href="#top"
                            className="group flex items-center gap-4 self-start text-sm uppercase tracking-[0.18em]"
                        >

                            Start a conversation

                            <ArrowUpRight
                                size={20}
                                strokeWidth={1.3}
                                className="transition-transform duration-300 group-hover:rotate-45"
                            />

                        </a>

                    </div>

                </div>

            </section>

        </main>
    );
};

export default ContactUs;