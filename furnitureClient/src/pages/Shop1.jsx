// Shop.jsx
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X, ArrowUpRight } from "lucide-react";
import ParagraphReveal from "../components/ParagraphReveal";

const products = [
    {
        id: 1,
        name: "Arco Lounge Chair",
        category: "Seating",
        price: 24900,
        image:
            "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 2,
        name: "Miro Oak Table",
        category: "Tables",
        price: 45900,
        image:
            "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 3,
        name: "Linea Sofa",
        category: "Sofas",
        price: 78900,
        image:
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 4,
        name: "Noma Sideboard",
        category: "Storage",
        price: 52900,
        image:
            "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 5,
        name: "Luna Armchair",
        category: "Seating",
        price: 31900,
        image:
            "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 6,
        name: "Forma Dining Table",
        category: "Tables",
        price: 64900,
        image:
            "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 7,
        name: "Sera Bed",
        category: "Bedroom",
        price: 69900,
        image:
            "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85",
    },
    {
        id: 8,
        name: "Onda Desk",
        category: "Workspace",
        price: 38900,
        image:
            "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85",
    },
];

const PARAGRAPH_LINES = [
    "Discover timeless furniture designed to bring warmth",
    "character and comfort into every corner of your home.",
]

const categories = [
    "All",
    "Sofas",
    "Seating",
    "Tables",
    "Bedroom",
    "Storage",
    "Workspace",
];

const Shop1 = () => {
    const [activeCategory, setActiveCategory] = useState("All");
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("featured");
    const [showFilters, setShowFilters] = useState(false);
    const [maxPrice, setMaxPrice] = useState(100000);

    const filteredProducts = useMemo(() => {
        let result = products.filter((product) => {
            const matchesCategory =
                activeCategory === "All" ||
                product.category === activeCategory;

            const matchesSearch = product.name
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesPrice = product.price <= maxPrice;

            return matchesCategory && matchesSearch && matchesPrice;
        });

        if (sort === "low") {
            result.sort((a, b) => a.price - b.price);
        }

        if (sort === "high") {
            result.sort((a, b) => b.price - a.price);
        }

        if (sort === "name") {
            result.sort((a, b) => a.name.localeCompare(b.name));
        }

        return result;
    }, [activeCategory, search, sort, maxPrice]);

    const clearFilters = () => {
        setActiveCategory("All");
        setSearch("");
        setMaxPrice(100000);
        setSort("featured");
    };

    return (
        <main className="min-h-screen bg-[#f0ddbc] text-[#411900]">

            {/* HERO */}
            <section className="px-5 md:px-10 lg:px-16 pt-28 pb-16">
                <div className="max-w-[1600px] mx-auto">

                    <p className="text-xs uppercase tracking-[0.3em] opacity-60 mb-6">
                        The Collection
                    </p>

                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">

                        <h1 className="text-6xl md:text-8xl font-light tracking-tighter leading-[0.85]">
                            Shop
                            <br />
                            <span className="italic">Furniture.</span>
                        </h1>

                        {/* <p className="max-w-md text-sm md:text-base leading-relaxed opacity-70"> */}
                            <ParagraphReveal
                                lineparagraph={PARAGRAPH_LINES}
                                className="max-w-md text-sm md:text-base leading-relaxed opacity-70"
                            />
                        {/* </p> */}

                    </div>
                </div>
            </section>

            {/* CATEGORY BAR */}
            <section className="px-5 md:px-10 lg:px-16">
                <div className="max-w-[1600px] mx-auto border-y border-[#411900]/20">

                    <div className="flex items-center gap-7 overflow-x-auto py-5 scrollbar-hide">

                        <span className="text-xs uppercase tracking-[0.2em] opacity-50 shrink-0">
                            Categories
                        </span>

                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                className={`
                  relative shrink-0 text-sm transition-all duration-300
                  ${activeCategory === category
                                        ? "font-medium"
                                        : "opacity-50 hover:opacity-100"
                                    }
                `}
                            >
                                {category}

                                {activeCategory === category && (
                                    <span className="absolute -bottom-5 left-0 w-full h-0.5 bg-[#411900]" />
                                )}
                            </button>
                        ))}

                    </div>

                </div>
            </section>

            {/* SEARCH + FILTER */}
            <section className="px-5 md:px-10 lg:px-16 py-8">
                <div className="max-w-[1600px] mx-auto">

                    <div className="flex flex-col md:flex-row gap-4 justify-between">

                        {/* Search */}
                        <div className="relative w-full md:max-w-md">

                            <Search
                                size={19}
                                strokeWidth={1.5}
                                className="absolute left-0 top-1/2 -translate-y-1/2 opacity-60"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search furniture..."
                                className="w-full bg-transparent border-b border-[#411900]/30 py-3 pl-8 pr-8 outline-none placeholder:text-[#411900]/50 focus:border-[#411900] transition-colors"
                            />

                            {search && (
                                <button
                                    onClick={() => setSearch("")}
                                    className="absolute right-0 top-1/2 -translate-y-1/2"
                                >
                                    <X size={17} strokeWidth={1.5} />
                                </button>
                            )}

                        </div>

                        {/* Controls */}
                        <div className="flex gap-3">

                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="flex items-center gap-3 border border-[#411900]/30 px-5 py-3 text-sm hover:bg-[#411900] hover:text-[#f0ddbc] transition-colors"
                            >
                                <SlidersHorizontal size={17} strokeWidth={1.5} />
                                Filters
                            </button>

                            <select
                                value={sort}
                                onChange={(e) => setSort(e.target.value)}
                                className="bg-transparent border border-[#411900]/30 px-5 py-3 text-sm outline-none cursor-pointer"
                            >
                                <option value="featured">Featured</option>
                                <option value="low">Price: Low to High</option>
                                <option value="high">Price: High to Low</option>
                                <option value="name">Name</option>
                            </select>

                        </div>
                    </div>

                    {/* FILTER PANEL */}
                    {showFilters && (
                        <div className="mt-6 border border-[#411900]/20 p-6 md:p-8">

                            <div className="flex justify-between items-center mb-8">

                                <div>
                                    <p className="text-xs uppercase tracking-[0.2em] opacity-50 mb-2">
                                        Filter
                                    </p>

                                    <h3 className="text-2xl font-light">
                                        Refine your search
                                    </h3>
                                </div>

                                <button
                                    onClick={clearFilters}
                                    className="text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                                >
                                    Clear all
                                </button>

                            </div>

                            <div className="max-w-xl">

                                <div className="flex justify-between text-sm mb-4">
                                    <span>Maximum price</span>
                                    <span>
                                        ₹{maxPrice.toLocaleString("en-IN")}
                                    </span>
                                </div>

                                <input
                                    type="range"
                                    min="10000"
                                    max="100000"
                                    step="5000"
                                    value={maxPrice}
                                    onChange={(e) =>
                                        setMaxPrice(Number(e.target.value))
                                    }
                                    className="w-full accent-[#411900]"
                                />

                                <div className="flex justify-between text-xs opacity-50 mt-2">
                                    <span>₹10,000</span>
                                    <span>₹1,00,000</span>
                                </div>

                            </div>

                        </div>
                    )}

                </div>
            </section>

            {/* PRODUCTS */}
            <section className="px-5 md:px-10 lg:px-16 pb-28">

                <div className="max-w-[1600px] mx-auto">

                    <div className="flex justify-between items-center mb-8">

                        <p className="text-sm opacity-60">
                            {filteredProducts.length}{" "}
                            {filteredProducts.length === 1
                                ? "product"
                                : "products"}
                        </p>

                        {activeCategory !== "All" && (
                            <button
                                onClick={() => setActiveCategory("All")}
                                className="text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                            >
                                Showing {activeCategory}
                            </button>
                        )}

                    </div>

                    {filteredProducts.length > 0 ? (

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-12">

                            {filteredProducts.map((product) => (

                                <article
                                    key={product.id}
                                    className="group cursor-pointer"
                                >

                                    {/* IMAGE */}
                                    <div className="relative aspect-4/5 overflow-hidden bg-[#e2cda7]">

                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                        />

                                        {/* Hover button */}
                                        <button
                                            className="
                        absolute bottom-4 right-4
                        w-12 h-12 rounded-full
                        bg-[#f0ddbc] text-[#411900]
                        flex items-center justify-center
                        opacity-0 translate-y-3
                        group-hover:opacity-100
                        group-hover:translate-y-0
                        transition-all duration-400
                      "
                                        >
                                            <ArrowUpRight
                                                size={20}
                                                strokeWidth={1.5}
                                            />
                                        </button>

                                        {/* Category */}
                                        <span className="absolute top-4 left-4 bg-[#f0ddbc] px-3 py-2 text-[10px] uppercase tracking-[0.15em]">
                                            {product.category}
                                        </span>

                                    </div>

                                    {/* INFO */}
                                    <div className="pt-4">

                                        <div className="flex justify-between items-start gap-4">

                                            <div>
                                                <h2 className="text-lg font-normal">
                                                    {product.name}
                                                </h2>

                                                <p className="text-xs opacity-50 mt-1">
                                                    Solid wood collection
                                                </p>
                                            </div>

                                            <p className="text-sm whitespace-nowrap">
                                                ₹{product.price.toLocaleString("en-IN")}
                                            </p>

                                        </div>

                                    </div>

                                </article>

                            ))}

                        </div>

                    ) : (

                        /* EMPTY STATE */
                        <div className="py-32 text-center border-t border-b border-[#411900]/20">

                            <p className="text-xs uppercase tracking-[0.25em] opacity-50 mb-5">
                                Nothing found
                            </p>

                            <h2 className="text-4xl md:text-5xl font-light mb-6">
                                No furniture matches
                                <br />
                                your search.
                            </h2>

                            <button
                                onClick={clearFilters}
                                className="border-b border-[#411900] pb-1 text-sm"
                            >
                                Clear filters
                            </button>

                        </div>

                    )}

                </div>

            </section>

        </main>
    );
};

export default Shop1;