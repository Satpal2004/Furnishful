import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  getProducts,
  getCategories,
} from "../services/api";

function Shop() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  /* ---------------------------------------------
     FETCH SHOP DATA
  --------------------------------------------- */
  useEffect(() => {
    const loadShopData = async () => {
      try {
        setLoading(true);
        setError("");

        const [productData, categoryData] = await Promise.all([
          getProducts(),
          getCategories(),
        ]);

        setProducts(productData?.products || []);
        setCategories(categoryData?.categories || []);
      } catch (err) {
        console.error("Shop data error:", err);
        setError(err.message || "Unable to load shop data.");
      } finally {
        setLoading(false);
      }
    };

    loadShopData();
  }, []);

  /* ---------------------------------------------
     FILTER PRODUCTS
  --------------------------------------------- */
  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
      /* CATEGORY */
      const matchesCategory =
        activeCategory === "All" ||
        product.category?.name?.toLowerCase() ===
        activeCategory.toLowerCase() ||
        product.category?.slug?.toLowerCase() ===
        activeCategory.toLowerCase() ||
        product.category === activeCategory;

      /* SEARCH */
      const matchesSearch =
        !search ||
        product.name?.toLowerCase().includes(search) ||
        product.description?.toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, searchTerm]);

  /* ---------------------------------------------
     CLEAR FILTERS
  --------------------------------------------- */
  const clearFilters = () => {
    setActiveCategory("All");
    setSearchTerm("");
  };

  /* ---------------------------------------------
     CATEGORY NAME
  --------------------------------------------- */
  const getCategoryName = (product) => {
    if (!product?.category) return "Furniture";

    if (typeof product.category === "object") {
      return product.category.name || "Furniture";
    }

    return product.category;
  };

  /* ---------------------------------------------
     LOADING
  --------------------------------------------- */
  if (loading) {
    return (
      <main className="bg-[#f0ddbc] text-[#411900] min-h-screen">

        {/* HEADER */}
        <section className="px-5 md:px-10 lg:px-16 pt-28 pb-16">
          <div className="max-w-[1600px] mx-auto">

            <div className="h-4 w-24 bg-[#411900]/10 animate-pulse mb-6" />

            <div className="h-16 md:h-24 w-2/3 bg-[#411900]/10 animate-pulse" />

          </div>
        </section>

        {/* SKELETON GRID */}
        <section className="px-5 md:px-10 lg:px-16 pb-28">
          <div className="max-w-[1600px] mx-auto">

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-12">

              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index}>

                  <div className="aspect-4/5 bg-[#411900]/10 animate-pulse" />

                  <div className="pt-4">
                    <div className="h-5 w-2/3 bg-[#411900]/10 animate-pulse" />

                    <div className="h-3 w-1/3 bg-[#411900]/10 animate-pulse mt-3" />
                  </div>

                </div>
              ))}

            </div>

          </div>
        </section>

      </main>
    );
  }

  /* ---------------------------------------------
     ERROR
  --------------------------------------------- */
  if (error) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] flex items-center justify-center px-5">

        <div className="text-center max-w-xl">

          <p className="text-xs uppercase tracking-[0.25em] opacity-50 mb-5">
            Something went wrong
          </p>

          <h1 className="text-4xl md:text-5xl font-light mb-6">
            We couldn't load
            <br />
            the collection.
          </h1>

          <p className="text-sm opacity-60 mb-8">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="border-b border-[#411900] pb-1 text-sm"
          >
            Try again
          </button>

        </div>

      </main>
    );
  }

  return (
    <main className="bg-[#f0ddbc] text-[#411900] min-h-screen">

      {/* ==================================================
          HERO
      ================================================== */}
      <section className="px-5 md:px-10 lg:px-16 pt-28 md:pt-36 pb-16">

        <div className="max-w-[1600px] mx-auto">

          <p className="text-xs uppercase tracking-[0.25em] opacity-50 mb-6">
            The Collection
          </p>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">

            <div>

              <h1 className="text-5xl md:text-7xl lg:text-8xl font-light leading-[0.95] tracking-[-0.04em]">
                Furniture
                <br />
                made to last.
              </h1>

            </div>

            <p className="max-w-md text-sm md:text-base leading-relaxed opacity-60">
              Thoughtfully crafted pieces designed to bring warmth,
              character, and permanence into your space.
            </p>

          </div>

        </div>

      </section>

      {/* ==================================================
          FILTER BAR
      ================================================== */}
      <section className="px-5 md:px-10 lg:px-16 pb-10">

        <div className="max-w-[1600px] mx-auto">

          <div className="border-t border-[#411900]/20 pt-6">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

              {/* CATEGORIES */}
              <div className="flex flex-wrap gap-2">

                <button
                  onClick={() => setActiveCategory("All")}
                  className={`
                    px-4 py-2 text-xs uppercase tracking-[0.14em]
                    border rounded-full transition-all duration-300
                    ${activeCategory === "All"
                      ? "bg-[#411900] text-[#f0ddbc] border-[#411900]"
                      : "border-[#411900]/20 hover:border-[#411900]"
                    }
                  `}
                >
                  All
                </button>

                {categories.map((category) => (
                  <button
                    key={category._id}
                    onClick={() => setActiveCategory(category.name)}
                    className={`
                      px-4 py-2 text-xs uppercase tracking-[0.14em]
                      border rounded-full transition-all duration-300
                      ${activeCategory === category.name
                        ? "bg-[#411900] text-[#f0ddbc] border-[#411900]"
                        : "border-[#411900]/20 hover:border-[#411900]"
                      }
                    `}
                  >
                    {category.name}
                  </button>
                ))}

              </div>

              {/* SEARCH */}
              <div className="relative w-full lg:w-70">

                <Search
                  size={16}
                  strokeWidth={1.5}
                  className="absolute left-0 top-1/2 -translate-y-1/2 opacity-50"
                />

                <input
                  type="text"
                  placeholder="Search furniture..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="
                    w-full
                    bg-transparent
                    border-b
                    border-[#411900]/20
                    pl-7 pr-8 py-3
                    text-sm
                    placeholder:text-[#411900]/40
                    outline-none
                    focus:border-[#411900]
                    transition-colors
                  "
                />

                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-0 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"
                  >
                    <X size={16} strokeWidth={1.5} />
                  </button>
                )}

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ==================================================
          PRODUCT GRID
      ================================================== */}
      <section className="px-5 md:px-10 lg:px-16 pb-28">

        <div className="max-w-[1600px] mx-auto">

          {/* COUNT + ACTIVE FILTER */}
          <div className="flex justify-between items-center mb-8">

            <p className="text-sm opacity-60">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1
                ? "product"
                : "products"}
            </p>

            {(activeCategory !== "All" || searchTerm) && (
              <button
                onClick={clearFilters}
                className="
                  text-xs
                  uppercase
                  tracking-[0.15em]
                  underline
                  underline-offset-4
                "
              >
                {searchTerm
                  ? `Searching "${searchTerm}"`
                  : `Showing ${activeCategory}`}
              </button>
            )}

          </div>

          {/* PRODUCTS */}
          {filteredProducts.length > 0 ? (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-12">

              {filteredProducts.map((product) => {

                const categoryName = getCategoryName(product);

                return (
                  <article
                    key={product._id}
                    className="group cursor-pointer"
                    onClick={(e) => {
                          e.stopPropagation();
                          navigate(`${product._id}`);
                        }}
                  // onClick={() => navigate(`/Shop/${product._id}`)}
                  >

                    {/* IMAGE */}
                    <div className="relative aspect-4/5 overflow-hidden bg-[#e2cda7]">

                      <img
                        src={
                          product.image ||
                          product.images?.[0] ||
                          "/placeholder-furniture.jpg"
                        }
                        alt={product.name}
                        loading="lazy"
                        className="
                          w-full
                          h-full
                          object-cover
                          transition-transform
                          duration-700
                          ease-out
                          group-hover:scale-105
                        "
                      />

                      {/* IMAGE OVERLAY */}
                      <div
                        className="
                          absolute inset-0
                          bg-[#411900]/0
                          group-hover:bg-[#411900]/10
                          transition-colors
                          duration-700
                        "
                      />

                      {/* HOVER BUTTON */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`${product._id}`);
                        }}
                        className="
                          absolute
                          bottom-4
                          right-4
                          w-12
                          h-12
                          rounded-full
                          bg-[#f0ddbc]
                          text-[#411900]
                          flex
                          items-center
                          justify-center
                          opacity-0
                          translate-y-3 
                          group-hover:opacity-100
                          group-hover:translate-y-0
                          transition-all
                          duration-400
                          hover:scale-110"
                       >
                        <ArrowUpRight
                          size={20}
                          strokeWidth={1.5}
                        />
                      </button>

                      {/* CATEGORY */}
                      <span
                        className="
                          absolute
                          top-4
                          left-4
                          bg-[#f0ddbc]
                          px-3
                          py-2
                          text-[10px]
                          uppercase
                          tracking-[0.15em]
                        "
                      >
                        {categoryName}
                      </span>

                    </div>

                    {/* INFO */}
                    <div className="pt-4">

                      <div className="flex justify-between items-start gap-4">

                        <div className="min-w-0">

                          <h2 className="text-lg font-normal truncate">
                            {product.name}
                          </h2>

                          <p className="text-xs opacity-50 mt-1">
                            {product.material ||
                              product.description ||
                              "Solid wood collection"}
                          </p>

                        </div>

                        <p className="text-sm whitespace-nowrap">
                          ₹
                          {Number(product.price || 0).toLocaleString(
                            "en-IN"
                          )}
                        </p>

                      </div>

                    </div>

                  </article>
                );
              })}

            </div>

          ) : (

            /* ==================================================
               EMPTY STATE
            ================================================== */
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
}

export default Shop;
