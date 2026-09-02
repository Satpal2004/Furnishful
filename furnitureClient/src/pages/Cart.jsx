import { useMemo, useState } from "react";

import {
  ArrowLeft,
  ArrowUpRight,
  Minus,
  Plus,
  Trash2,
  Truck,
  ShieldCheck,
  Lock,
  RefreshCw,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../context/useCart";

const FREE_SHIPPING_LIMIT = 75000;
const SHIPPING_CHARGE = 1499;

const Cart = () => {
  const navigate = useNavigate();

  const {
    items,
    loading,
    error,
    updateItem,
    removeItem,
    clear,
  } = useCart();

  const [updatingProduct, setUpdatingProduct] =
    useState(null);

  const [removingProduct, setRemovingProduct] =
    useState(null);

  const [clearing, setClearing] =
    useState(false);

  const [promo, setPromo] =
    useState("");

  const [promoApplied, setPromoApplied] =
    useState(false);

  /*
  |--------------------------------------------------------------------------
  | SUBTOTAL
  |--------------------------------------------------------------------------
  */

  const subtotal = useMemo(() => {
    return items.reduce((total, item) => {
      const price = Number(
        item?.product?.price || 0
      );

      const quantity = Number(
        item?.quantity || 0
      );

      return total + price * quantity;
    }, 0);
  }, [items]);

  /*
  |--------------------------------------------------------------------------
  | SHIPPING
  |--------------------------------------------------------------------------
  */

  const shipping =
    subtotal === 0
      ? 0
      : subtotal >= FREE_SHIPPING_LIMIT
        ? 0
        : SHIPPING_CHARGE;

  /*
  |--------------------------------------------------------------------------
  | DISCOUNT
  |--------------------------------------------------------------------------
  */

  const discount = promoApplied
    ? subtotal * 0.1
    : 0;

  /*
  |--------------------------------------------------------------------------
  | TOTAL
  |--------------------------------------------------------------------------
  */

  const total =
    subtotal +
    shipping -
    discount;

  /*
  |--------------------------------------------------------------------------
  | FREE SHIPPING PROGRESS
  |--------------------------------------------------------------------------
  */

  const remainingForFreeShipping =
    Math.max(
      0,
      FREE_SHIPPING_LIMIT - subtotal
    );

  const progress =
    Math.min(
      100,
      (subtotal /
        FREE_SHIPPING_LIMIT) *
        100
    );

  /*
  |--------------------------------------------------------------------------
  | UPDATE QUANTITY
  |--------------------------------------------------------------------------
  */

  const handleUpdateQuantity = async (
    productId,
    currentQuantity,
    change,
    stock
  ) => {
    if (!productId) {
      return;
    }

    const newQuantity =
      currentQuantity + change;

    /*
     * Minimum quantity
     */

    if (newQuantity < 1) {
      return;
    }

    /*
     * Do not allow quantity above stock
     */

    if (
      stock !== undefined &&
      stock !== null &&
      newQuantity > Number(stock)
    ) {
      alert(
        `Only ${stock} units are available.`
      );

      return;
    }

    try {
      setUpdatingProduct(productId);

      await updateItem(
        productId,
        newQuantity
      );
    } catch (err) {
      alert(
        err?.message ||
          "Unable to update quantity."
      );
    } finally {
      setUpdatingProduct(null);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | REMOVE PRODUCT
  |--------------------------------------------------------------------------
  */

  const handleRemove = async (
    productId
  ) => {
    if (!productId) {
      return;
    }

    try {
      setRemovingProduct(productId);

      await removeItem(productId);
    } catch (err) {
      alert(
        err?.message ||
          "Unable to remove product."
      );
    } finally {
      setRemovingProduct(null);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | CLEAR CART
  |--------------------------------------------------------------------------
  */

  const handleClearCart = async () => {
    if (items.length === 0) {
      return;
    }

    const confirmed =
      window.confirm(
        "Are you sure you want to clear your cart?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setClearing(true);

      await clear();
    } catch (err) {
      alert(
        err?.message ||
          "Unable to clear cart."
      );
    } finally {
      setClearing(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | PROMO
  |--------------------------------------------------------------------------
  */

  const applyPromo = () => {
    const code =
      promo.trim().toUpperCase();

    if (code === "WELCOME10") {
      setPromoApplied(true);
      return;
    }

    setPromoApplied(false);

    alert("Invalid promo code.");
  };

  /*
  |--------------------------------------------------------------------------
  | IMAGE URL
  |--------------------------------------------------------------------------
  */

  const getImageUrl = (image) => {
    if (!image) {
      return "/images/products/placeholder.jpg";
    }

    /*
     * Already a complete URL
     */

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    /*
     * Already contains frontend image path
     */

    if (
      image.startsWith(
        "/images/products/"
      )
    ) {
      return image;
    }

    /*
     * Database stores filename only
     *
     * table.jpg
     * chair.jpg
     */

    return `/images/products/${image}`;
  };

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32">

        <div className="max-w-[1550px] mx-auto">

          <div className="animate-pulse">

            <div className="h-4 w-24 bg-[#411900]/10 mb-7" />

            <div className="h-16 md:h-24 w-72 md:w-125 bg-[#411900]/10" />

            <div className="grid lg:grid-cols-[1fr_430px] gap-12 mt-16">

              <div className="space-y-6">

                {[1, 2, 3].map(
                  (item) => (
                    <div
                      key={item}
                      className="grid grid-cols-[120px_1fr] sm:grid-cols-[170px_1fr] gap-6"
                    >

                      <div className="aspect-4/5 bg-[#411900]/10" />

                      <div className="space-y-4">

                        <div className="h-6 w-2/3 bg-[#411900]/10" />

                        <div className="h-4 w-1/3 bg-[#411900]/10" />

                        <div className="h-10 w-32 bg-[#411900]/10" />

                      </div>

                    </div>
                  )
                )}

              </div>

              <div className="h-125 bg-[#411900]/10" />

            </div>

          </div>

        </div>

      </main>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ERROR
  |--------------------------------------------------------------------------
  */

  if (error) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] flex items-center justify-center px-5">

        <div className="max-w-xl text-center">

          <p className="text-xs uppercase tracking-[0.25em] opacity-50 mb-6">
            Something went wrong
          </p>

          <h1 className="text-4xl md:text-5xl font-light">
            We couldn't load
            <br />
            your cart.
          </h1>

          <p className="mt-5 text-sm opacity-60">
            {error}
          </p>

          <button
            type="button"
            onClick={() =>
              window.location.reload()
            }
            className="mt-8 inline-flex items-center gap-2 border-b border-[#411900] pb-1 text-sm"
          >
            <RefreshCw size={15} />
            Try again
          </button>

        </div>

      </main>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | EMPTY CART
  |--------------------------------------------------------------------------
  */

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32">

        <div className="max-w-[1550px] mx-auto">

          <header className="mb-16 md:mb-20">

            <div className="flex items-center gap-4 mb-7">

              <span className="w-10 h-px bg-[#411900]/50" />

              <span className="text-xs uppercase tracking-[0.3em] opacity-60">
                Shopping Bag
              </span>

            </div>

            <h1 className="text-6xl md:text-8xl font-light tracking-[-0.06em] leading-[0.82]">
              Your
              <br />
              <span className="italic">
                Cart.
              </span>
            </h1>

          </header>

          <section className="min-h-[55vh] flex flex-col items-center justify-center text-center border-y border-[#411900]/20">

            <p className="text-xs uppercase tracking-[0.25em] opacity-50 mb-6">
              Your collection is empty
            </p>

            <h2 className="text-5xl md:text-7xl font-light tracking-[-0.04em] mb-8">
              Nothing here
              <br />
              <span className="italic">
                yet.
              </span>
            </h2>

            <Link
              to="/Shop"
              className="group flex items-center gap-4 border-b border-[#411900] pb-2 text-sm uppercase tracking-[0.15em]"
            >
              Continue shopping

              <ArrowUpRight
                size={18}
                strokeWidth={1.4}
                className="transition-transform duration-300 group-hover:rotate-45"
              />
            </Link>

          </section>

        </div>

      </main>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | MAIN CART
  |--------------------------------------------------------------------------
  */

  return (
    <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32">

      <div className="max-w-[1550px] mx-auto">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <header className="mb-16 md:mb-20">

          <div className="flex items-center gap-4 mb-7">

            <span className="w-10 h-px bg-[#411900]/50" />

            <span className="text-xs uppercase tracking-[0.3em] opacity-60">
              Shopping Bag
            </span>

          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">

            <h1 className="text-6xl md:text-8xl font-light tracking-[-0.06em] leading-[0.82]">
              Your
              <br />
              <span className="italic">
                Cart.
              </span>
            </h1>

            <p className="max-w-sm text-sm md:text-base leading-relaxed opacity-65">
              A collection of considered pieces,
              ready to become part of your space.
            </p>

          </div>

        </header>

        {/* =====================================================
            FREE SHIPPING
        ===================================================== */}

        <div className="border-y border-[#411900]/20 py-5 mb-12">

          <div className="flex flex-col sm:flex-row sm:justify-between gap-3 mb-3 text-xs uppercase tracking-[0.15em]">

            <span className="opacity-60">

              {remainingForFreeShipping > 0
                ? `Add ₹${remainingForFreeShipping.toLocaleString(
                    "en-IN"
                  )} for free delivery`
                : "You unlocked free delivery"}

            </span>

            <span>
              {Math.round(progress)}%
            </span>

          </div>

          <div className="h-0.5 w-full bg-[#411900]/10 overflow-hidden">

            <div
              className="h-full bg-[#411900] transition-all duration-700"
              style={{
                width: `${progress}%`,
              }}
            />

          </div>

        </div>

        {/* =====================================================
            MAIN CONTENT
        ===================================================== */}

        <div className="grid lg:grid-cols-[1fr_430px] gap-12 xl:gap-20">

          {/* =================================================
              CART ITEMS
          ================================================= */}

          <section className="p-5">

            <div className="flex justify-between items-center pb-5 border-b border-[#411900]/20">

              <p className="text-xs uppercase tracking-[0.2em] opacity-60">

                {items.reduce(
                  (total, item) =>
                    total +
                    Number(
                      item.quantity || 0
                    ),
                  0
                )}{" "}
                Items

              </p>

              <button
                type="button"
                onClick={handleClearCart}
                disabled={clearing}
                className="text-xs uppercase tracking-[0.15em] opacity-60 hover:opacity-100 transition-opacity disabled:opacity-30"
              >
                {clearing
                  ? "Clearing..."
                  : "Clear cart"}
              </button>

            </div>

            {/* =================================================
                PRODUCTS
            ================================================= */}

            <div>

              {items.map((item) => {

                const product =
                  item?.product;

                /*
                 * Backend cart should contain:
                 *
                 * item.product._id
                 * item.product.name
                 * item.product.price
                 * item.product.image
                 * item.product.images
                 */

                const productId =
                  product?._id;

                const productName =
                  product?.name ||
                  "Furniture";

                const productPrice =
                  Number(
                    product?.price || 0
                  );

                const quantity =
                  Number(
                    item?.quantity || 1
                  );

                const stock =
                  Number(
                    product?.stock ?? 999999
                  );

                const image =
                  product?.image ||
                  product?.images?.[0];

                const category =
                  typeof product?.category ===
                  "object"
                    ? product?.category?.name
                    : product?.category ||
                      "Furniture";

                const material =
                  product?.material ||
                  "Premium furniture";

                const itemSubtotal =
                  productPrice *
                  quantity;

                return (
                  <article
                    key={
                      item._id ||
                      productId
                    }
                    className="group grid grid-cols-[110px_1fr] sm:grid-cols-[170px_1fr] gap-5 md:gap-8 py-7 md:py-10 border-b border-[#411900]/15"
                  >

                    {/* ======================================
                        IMAGE
                    ====================================== */}

                    <Link
                      to={`/Shop/${productId}`}
                      className="relative aspect-4/5 overflow-hidden bg-[#e5d1ac]"
                    >

                      <img
                        src={getImageUrl(
                          image
                        )}
                        alt={productName}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />

                      <span className="absolute top-3 left-3 px-2.5 py-1.5 bg-[#f0ddbc] text-[9px] uppercase tracking-[0.15em]">
                        {category}
                      </span>

                    </Link>

                    {/* ======================================
                        DETAILS
                    ====================================== */}

                    <div className="flex flex-col justify-between py-1">

                      <div>

                        <div className="flex justify-between gap-5">

                          <div className="min-w-0">

                            <p className="text-xs uppercase tracking-[0.15em] opacity-45 mb-2">
                              Furniture Collection
                            </p>

                            <Link
                              to={`/Shop/${productId}`}
                              className="block"
                            >
                              <h2 className="text-2xl md:text-3xl font-light tracking-[-0.03em] hover:opacity-60 transition-opacity">
                                {productName}
                              </h2>
                            </Link>

                            <p className="text-sm opacity-50 mt-2">
                              {material}
                            </p>

                          </div>

                          <p className="text-sm md:text-base whitespace-nowrap">

                            ₹
                            {itemSubtotal.toLocaleString(
                              "en-IN"
                            )}

                          </p>

                        </div>

                        {/* PRICE PER ITEM */}

                        <p className="text-xs opacity-40 mt-3">
                          ₹
                          {productPrice.toLocaleString(
                            "en-IN"
                          )}{" "}
                          each
                        </p>

                      </div>

                      {/* ====================================
                          CONTROLS
                      ==================================== */}

                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mt-8">

                        {/* QUANTITY */}

                        <div>

                          <p className="text-[10px] uppercase tracking-[0.2em] opacity-45 mb-2">
                            Quantity
                          </p>

                          <div className="flex items-center border border-[#411900]/25 w-fit">

                            <button
                              type="button"
                              disabled={
                                quantity <=
                                  1 ||
                                updatingProduct ===
                                  productId
                              }
                              onClick={() =>
                                handleUpdateQuantity(
                                  productId,
                                  quantity,
                                  -1,
                                  stock
                                )
                              }
                              className="w-10 h-10 flex items-center justify-center hover:bg-[#411900] hover:text-[#f0ddbc] transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#411900]"
                            >

                              <Minus
                                size={15}
                                strokeWidth={1.3}
                              />

                            </button>

                            <span className="w-10 text-center text-sm">

                              {updatingProduct ===
                              productId
                                ? "..."
                                : quantity}

                            </span>

                            <button
                              type="button"
                              disabled={
                                quantity >=
                                  stock ||
                                updatingProduct ===
                                  productId
                              }
                              onClick={() =>
                                handleUpdateQuantity(
                                  productId,
                                  quantity,
                                  1,
                                  stock
                                )
                              }
                              className="w-10 h-10 flex items-center justify-center hover:bg-[#411900] hover:text-[#f0ddbc] transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#411900]"
                            >

                              <Plus
                                size={15}
                                strokeWidth={1.3}
                              />

                            </button>

                          </div>

                          {/* STOCK INFO */}

                          {stock <
                            999999 && (
                            <p className="text-[10px] mt-2 opacity-45">
                              {stock > 0
                                ? `${stock} available`
                                : "Out of stock"}
                            </p>
                          )}

                        </div>

                        {/* REMOVE */}

                        <button
                          type="button"
                          disabled={
                            removingProduct ===
                            productId
                          }
                          onClick={() =>
                            handleRemove(
                              productId
                            )
                          }
                          className="group/remove flex items-center gap-2 text-xs uppercase tracking-[0.15em] opacity-50 hover:opacity-100 transition-opacity disabled:opacity-30"
                        >

                          <Trash2
                            size={15}
                            strokeWidth={1.3}
                            className="group-hover/remove:rotate-[-10deg] transition-transform"
                          />

                          {removingProduct ===
                          productId
                            ? "Removing..."
                            : "Remove"}

                        </button>

                      </div>

                    </div>

                  </article>
                );
              })}

            </div>

            {/* =================================================
                CONTINUE SHOPPING
            ================================================= */}

            <Link
              to="/Shop"
              className="group mt-8 flex items-center gap-3 text-sm uppercase tracking-[0.15em] w-fit"
            >

              <ArrowLeft
                size={18}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:-translate-x-2"
              />

              Continue shopping

            </Link>

          </section>

          {/* =================================================
              ORDER SUMMARY
          ================================================= */}

          <aside className="lg:sticky lg:top-8 h-fit">

            <div className="border border-[#411900]/20 p-6 md:p-8">

              <p className="text-xs uppercase tracking-[0.25em] opacity-50 mb-6">
                Order Summary
              </p>

              {/* SUMMARY */}

              <div className="space-y-4 pb-7 border-b border-[#411900]/15">

                <div className="flex justify-between text-sm">

                  <span className="opacity-60">
                    Subtotal
                  </span>

                  <span>
                    ₹
                    {subtotal.toLocaleString(
                      "en-IN"
                    )}
                  </span>

                </div>

                <div className="flex justify-between text-sm">

                  <span className="opacity-60">
                    Delivery
                  </span>

                  <span>

                    {shipping ===
                    0
                      ? "Free"
                      : `₹${shipping.toLocaleString(
                          "en-IN"
                        )}`}

                  </span>

                </div>

                {promoApplied && (
                  <div className="flex justify-between text-sm">

                    <span className="opacity-60">
                      Discount
                    </span>

                    <span>
                      -₹
                      {discount.toLocaleString(
                        "en-IN",
                        {
                          maximumFractionDigits: 0,
                        }
                      )}
                    </span>

                  </div>
                )}

              </div>

              {/* TOTAL */}

              <div className="flex justify-between items-end py-7">

                <span className="text-sm uppercase tracking-[0.15em]">
                  Total
                </span>

                <span className="text-3xl font-light">

                  ₹
                  {total.toLocaleString(
                    "en-IN",
                    {
                      maximumFractionDigits: 0,
                    }
                  )}

                </span>

              </div>

              {/* PROMO */}

              <div className="mb-6">

                <div className="flex border-b border-[#411900]/30">

                  <input
                    type="text"
                    value={promo}
                    onChange={(e) =>
                      setPromo(
                        e.target.value
                      )
                    }
                    placeholder="Promo code"
                    className="flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-[#411900]/40"
                  />

                  <button
                    type="button"
                    onClick={
                      applyPromo
                    }
                    className="text-xs uppercase tracking-[0.15em] py-3"
                  >
                    Apply
                  </button>

                </div>

                {promoApplied && (
                  <p className="text-xs mt-3 text-green-700">
                    WELCOME10 applied —
                    10% off.
                  </p>
                )}

              </div>

              {/* CHECKOUT */}

              <button
                type="button"
                onClick={() =>
                  navigate("/checkout")
                }
                className="group w-full bg-[#411900] text-[#f0ddbc] py-5 px-6 flex items-center justify-between hover:opacity-90 transition-opacity"
              >

                <span className="text-sm uppercase tracking-[0.18em]">
                  Proceed to checkout
                </span>

                <ArrowUpRight
                  size={21}
                  strokeWidth={1.3}
                  className="transition-transform duration-300 group-hover:rotate-45"
                />

              </button>

              {/* TRUST */}

              <div className="grid grid-cols-3 gap-3 mt-7 pt-6 border-t border-[#411900]/15">

                <div className="text-center">

                  <Truck
                    size={17}
                    strokeWidth={1.3}
                    className="mx-auto mb-2 opacity-60"
                  />

                  <p className="text-[9px] uppercase tracking-[0.12em] opacity-50">
                    Delivery
                  </p>

                </div>

                <div className="text-center">

                  <ShieldCheck
                    size={17}
                    strokeWidth={1.3}
                    className="mx-auto mb-2 opacity-60"
                  />

                  <p className="text-[9px] uppercase tracking-[0.12em] opacity-50">
                    Secure
                  </p>

                </div>

                <div className="text-center">

                  <Lock
                    size={17}
                    strokeWidth={1.3}
                    className="mx-auto mb-2 opacity-60"
                  />

                  <p className="text-[9px] uppercase tracking-[0.12em] opacity-50">
                    Protected
                  </p>

                </div>

              </div>

            </div>

            <p className="text-[11px] leading-relaxed opacity-40 mt-5">
              Taxes and final delivery charges
              are calculated during checkout
              based on your location.
            </p>

          </aside>

        </div>

      </div>

    </main>
  );
};

export default Cart;