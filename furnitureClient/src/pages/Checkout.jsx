import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Lock,
  Truck,
  CreditCard,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { createOrder } from "../services/api";

const Checkout = () => {

  const { token, user, isAuthenticated, loading: authLoading } = useAuth();

  const {
    items,
    subtotal,
    loading: cartLoading,
    error: cartError,
    loadCart,
    clear,
  } = useCart();

  const [paymentMethod, setPaymentMethod] = useState("cod");

const [formData, setFormData] = useState(() => {
  const nameParts = user?.name?.trim().split(/\s+/) || [];

  return {
    firstName: nameParts[0] || "",
    lastName: nameParts.slice(1).join(" ") || "",
    email: user?.email || "",
    phone: "",
    address: "",
    apartment: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  };
});

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  /*
  ============================================================
  PREFILL LOGGED-IN USER
  ============================================================
  // */
  // useEffect(() => {
  //   if (!user) return;

  //   setFormData((prev) => ({
  //     ...prev,
  //     firstName:
  //       prev.firstName ||
  //       user.name?.split(" ")[0] ||
  //       "",
  //     lastName:
  //       prev.lastName ||
  //       user.name?.split(" ").slice(1).join(" ") ||
  //       "",
  //     email: prev.email || user.email || "",
  //   }));
  // }, [user]);

  /*
  ============================================================
  SHIPPING
  ============================================================
  IMPORTANT:
  Your current Stage 6 backend uses:
      const SHIPPING_COST = 0;

  Therefore this frontend currently uses free shipping.

  When you move to the final shipping/payment implementation,
  calculate shipping on the backend rather than trusting the
  frontend amount.
  ============================================================
  */
  const shipping = 0;

  const total = useMemo(() => {
    return subtotal + shipping;
  }, [subtotal, shipping]);

  /*
  ============================================================
  FORM HANDLER
  ============================================================
  */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (submitError) {
      setSubmitError("");
    }
  };

  /*
  ============================================================
  SUBMIT ORDER
  ============================================================
  */
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitError("");

    if (!isAuthenticated || !token) {
      setSubmitError(
        "Please log in before placing your order."
      );
      return;
    }

    if (!items.length) {
      setSubmitError("Your cart is empty.");
      return;
    }

    /*
      The Stage 6 backend expects:
      
      {
        fullName,
        phone,
        addressLine,
        city,
        state,
        postalCode,
        country
      }

      It does not need firstName/lastName/apartment separately.
    */
    const fullName = `${formData.firstName} ${formData.lastName}`
      .trim();

    if (!fullName) {
      setSubmitError("Please enter your full name.");
      return;
    }

    if (!formData.phone.trim()) {
      setSubmitError("Please enter your phone number.");
      return;
    }

    if (!formData.address.trim()) {
      setSubmitError("Please enter your delivery address.");
      return;
    }

    if (!formData.city.trim()) {
      setSubmitError("Please enter your city.");
      return;
    }

    if (!formData.state.trim()) {
      setSubmitError("Please enter your state.");
      return;
    }

    if (!formData.pincode.trim()) {
      setSubmitError("Please enter your PIN code.");
      return;
    }

    try {
      setSubmitting(true);

      const shippingAddress = {
        fullName,
        phone: formData.phone.trim(),

        addressLine: [
          formData.address.trim(),
          formData.apartment.trim(),
        ]
          .filter(Boolean)
          .join(", "),

        city: formData.city.trim(),
        state: formData.state.trim(),
        postalCode: formData.pincode.trim(),
        country: formData.country.trim() || "India",
      };

      /*
        Stage 6:
        createOrder() performs:

        - cart validation
        - stock validation
        - price calculation
        - inventory decrement
        - order creation
        - cart clearing

        Payment itself is NOT processed yet.
      */
      const data = await createOrder(
        token,
        shippingAddress
      );

      setCreatedOrder(data.order);
      setOrderPlaced(true);

      /*
        The backend already clears the cart after a
        successful order.

        Sync the frontend CartContext as well.
      */
      try {
        await clear();
      } catch {
        /*
          Backend order succeeded, so we don't want to
          turn a successful checkout into an error just
          because local cart state failed to sync.
        */
      }
    } catch (error) {
      setSubmitError(
        error.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /*
  ============================================================
  LOADING AUTH
  ============================================================
  */
  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm uppercase tracking-[0.18em] opacity-60">
          <LoaderCircle
            size={18}
            strokeWidth={1.3}
            className="animate-spin"
          />
          Loading checkout
        </div>
      </main>
    );
  }

  /*
  ============================================================
  LOGIN REQUIRED
  ============================================================
  */
  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] flex items-center justify-center px-5 md:px-10">
        <section className="max-w-xl w-full text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-[#411900] text-[#f0ddbc] flex items-center justify-center mb-8">
            <Lock size={30} strokeWidth={1.4} />
          </div>

          <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
            Authentication required
          </p>

          <h1 className="text-6xl md:text-8xl font-light leading-[0.82] tracking-[-0.06em]">
            Log
            <br />
            <span className="italic">in.</span>
          </h1>

          <p className="max-w-md mx-auto mt-10 text-sm md:text-base leading-relaxed opacity-65">
            Please log in to continue to checkout and
            place your order.
          </p>

          <div className="mt-10 flex justify-center">
            <Link
              to="/login"
              className="group flex items-center gap-3 border-b border-[#411900] pb-2 text-sm uppercase tracking-[0.15em]"
            >
              Continue to login

              <ArrowUpRight
                size={17}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:rotate-45"
              />
            </Link>
          </div>
        </section>
      </main>
    );
  }

  /*
  ============================================================
  CART LOADING
  ============================================================
  */
  if (cartLoading) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm uppercase tracking-[0.18em] opacity-60">
          <LoaderCircle
            size={18}
            strokeWidth={1.3}
            className="animate-spin"
          />
          Loading your cart
        </div>
      </main>
    );
  }

  /*
  ============================================================
  EMPTY CART
  ============================================================
  */
  if (!items.length && !orderPlaced) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] flex items-center justify-center px-5 md:px-10">
        <section className="max-w-xl w-full text-center">
          <div className="mx-auto w-20 h-20 rounded-full border border-[#411900]/20 flex items-center justify-center mb-8">
            <Truck size={30} strokeWidth={1.3} />
          </div>

          <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
            Checkout
          </p>

          <h1 className="text-6xl md:text-8xl font-light leading-[0.82] tracking-[-0.06em]">
            Your
            <br />
            <span className="italic">cart is empty.</span>
          </h1>

          <p className="max-w-md mx-auto mt-10 text-sm md:text-base leading-relaxed opacity-65">
            Add some furniture to your cart before
            continuing to checkout.
          </p>

          <div className="mt-10 flex justify-center">
            <Link
              to="/Shop"
              className="group flex items-center gap-3 border-b border-[#411900] pb-2 text-sm uppercase tracking-[0.15em]"
            >
              Continue shopping

              <ArrowUpRight
                size={17}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:rotate-45"
              />
            </Link>
          </div>
        </section>
      </main>
    );
  }

  /*
  ============================================================
  ORDER SUCCESS
  ============================================================
  */
  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] flex items-center justify-center px-5 md:px-10">
        <section className="max-w-2xl w-full text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-[#411900] text-[#f0ddbc] flex items-center justify-center mb-8">
            <Check size={30} strokeWidth={1.4} />
          </div>

          <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
            Order confirmed
          </p>

          <h1 className="text-6xl md:text-8xl font-light leading-[0.82] tracking-[-0.06em]">
            Thank
            <br />
            <span className="italic">you.</span>
          </h1>

          <p className="max-w-md mx-auto mt-10 text-sm md:text-base leading-relaxed opacity-65">
            Your order has been placed successfully.
            {formData.email
              ? " Your order details will be available in your account."
              : ""}
          </p>

          {createdOrder && (
            <div className="mt-8 border border-[#411900]/15 p-5 max-w-sm mx-auto">
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-45 mb-2">
                Order ID
              </p>

              <p className="text-sm break-all">
                {createdOrder._id}
              </p>

              <div className="mt-5 pt-5 border-t border-[#411900]/10 flex items-center justify-between">
                <span className="text-xs opacity-50">
                  Total
                </span>

                <span className="text-lg font-light">
                  ₹
                  {createdOrder.total?.toLocaleString(
                    "en-IN"
                  )}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs opacity-50">
                  Status
                </span>

                <span className="text-xs uppercase tracking-[0.12em]">
                  {createdOrder.orderStatus}
                </span>
              </div>
            </div>
          )}

          <div className="mt-10 flex flex-wrap justify-center gap-6">
            <Link
              to="/Shop"
              className="group flex items-center gap-3 border-b border-[#411900] pb-2 text-sm uppercase tracking-[0.15em]"
            >
              Continue shopping

              <ArrowUpRight
                size={17}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:rotate-45"
              />
            </Link>

            <Link
              to="/orders"
              className="group flex items-center gap-3 border-b border-[#411900] pb-2 text-sm uppercase tracking-[0.15em]"
            >
              View my orders

              <ArrowUpRight
                size={17}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:rotate-45"
              />
            </Link>
          </div>
        </section>
      </main>
    );
  }

  /*
  ============================================================
  MAIN CHECKOUT
  ============================================================
  */
  return (
    <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32">
      <div className="max-w-375 mx-auto">
        {/* =====================================================
            HEADER
        ===================================================== */}
        <header className="mb-14 md:mb-20">
          <Link
            to="/Cart"
            className="group inline-flex items-center gap-3 text-xs uppercase tracking-[0.18em] opacity-60 hover:opacity-100 transition-opacity mb-10"
          >
            <ArrowLeft
              size={17}
              strokeWidth={1.3}
              className="transition-transform duration-300 group-hover:-translate-x-1"
            />

            Back to cart
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
                Secure checkout
              </p>

              <h1 className="text-6xl md:text-8xl font-light leading-[0.82] tracking-[-0.06em]">
                Check
                <br />
                <span className="italic">out.</span>
              </h1>
            </div>

            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.15em] opacity-50">
              <Lock size={15} strokeWidth={1.3} />
              Secure & encrypted
            </div>
          </div>
        </header>

        {/* =====================================================
            CART ERROR
        ===================================================== */}
        {cartError && (
          <div className="mb-8 border border-red-900/20 bg-red-900/5 p-4 flex gap-3 items-start">
            <AlertCircle
              size={18}
              strokeWidth={1.3}
              className="shrink-0 mt-0.5"
            />

            <div>
              <p className="text-sm">
                {cartError}
              </p>

              <button
                type="button"
                onClick={loadCart}
                className="text-xs uppercase tracking-[0.15em] border-b border-[#411900] mt-3 pb-1"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* =====================================================
            CHECKOUT LAYOUT
        ===================================================== */}
        <div className="grid lg:grid-cols-[1fr_430px] gap-12 xl:gap-20">
          {/* ===================================================
              CUSTOMER FORM
          =================================================== */}
          <section>
            <form onSubmit={handleSubmit}>
              {/* =================================================
                  CONTACT
              ================================================= */}
              <div className="border-t border-[#411900]/20">
                <div className="py-7 border-b border-[#411900]/15">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#411900] text-[#f0ddbc] text-xs">
                        01
                      </span>

                      <h2 className="text-xl md:text-2xl font-light">
                        Contact information
                      </h2>
                    </div>
                  </div>
                </div>

                <div className="py-8 grid md:grid-cols-2 gap-7">
                  <InputField
                    label="First name"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                  />

                  <InputField
                    label="Last name"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />

                  <InputField
                    label="Email address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />

                  <InputField
                    label="Phone number"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* =================================================
                  SHIPPING
              ================================================= */}
              <div className="border-t border-[#411900]/20">
                <div className="py-7 border-b border-[#411900]/15">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#411900] text-[#f0ddbc] text-xs">
                      02
                    </span>

                    <h2 className="text-xl md:text-2xl font-light">
                      Delivery address
                    </h2>
                  </div>
                </div>

                <div className="py-8 space-y-7">
                  <InputField
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street address"
                    required
                  />

                  <InputField
                    label="Apartment, suite, etc. (optional)"
                    name="apartment"
                    value={formData.apartment}
                    onChange={handleChange}
                  />

                  <div className="grid md:grid-cols-3 gap-7">
                    <InputField
                      label="City"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                    />

                    <InputField
                      label="State"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      required
                    />

                    <InputField
                      label="PIN code"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      inputMode="numeric"
                      required
                    />
                  </div>

                  <InputField
                    label="Country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* =================================================
                  DELIVERY
              ================================================= */}
              <div className="border-t border-[#411900]/20">
                <div className="py-7 border-b border-[#411900]/15">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#411900] text-[#f0ddbc] text-xs">
                      03
                    </span>

                    <h2 className="text-xl md:text-2xl font-light">
                      Delivery method
                    </h2>
                  </div>
                </div>

                <div className="py-8">
                  <label className="block cursor-pointer">
                    <div className="border border-[#411900] bg-[#411900]/5 p-5 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <input
                          type="radio"
                          name="delivery"
                          defaultChecked
                          className="accent-[#411900]"
                        />

                        <div>
                          <p className="text-sm">
                            Standard delivery
                          </p>

                          <p className="text-xs opacity-50 mt-1">
                            Delivered within 5–8
                            business days
                          </p>
                        </div>
                      </div>

                      <span className="text-sm">
                        Free
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* =================================================
                  PAYMENT
              ================================================= */}
              <div className="border-t border-[#411900]/20">
                <div className="py-7 border-b border-[#411900]/15">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#411900] text-[#f0ddbc] text-xs">
                      04
                    </span>

                    <h2 className="text-xl md:text-2xl font-light">
                      Payment
                    </h2>
                  </div>
                </div>

                <div className="py-8">
                  <div className="border border-[#411900]/15 p-5">
                    <div className="flex items-start gap-4">
                      <CreditCard
                        size={19}
                        strokeWidth={1.3}
                        className="mt-0.5"
                      />

                      <div>
                        <p className="text-sm">
                          Payment integration
                        </p>

                        <p className="text-xs opacity-50 mt-2 leading-relaxed">
                          Online card and UPI payment
                          will be activated in the next
                          payment integration stage.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* COD is supported as a Stage 6 order
                      option because no gateway is required. */}
                  <label
                    className={`block border p-5 cursor-pointer transition-colors mt-3 ${
                      paymentMethod === "cod"
                        ? "border-[#411900] bg-[#411900]/5"
                        : "border-[#411900]/20"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        name="payment"
                        value="cod"
                        checked={paymentMethod === "cod"}
                        onChange={(e) =>
                          setPaymentMethod(
                            e.target.value
                          )
                        }
                        className="accent-[#411900]"
                      />

                      <Truck
                        size={19}
                        strokeWidth={1.3}
                      />

                      <span className="text-sm">
                        Cash on Delivery
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* =================================================
                  SUBMIT ERROR
              ================================================= */}
              {submitError && (
                <div className="mt-8 border border-red-900/20 bg-red-900/5 p-4 flex gap-3 items-start">
                  <AlertCircle
                    size={18}
                    strokeWidth={1.3}
                    className="shrink-0 mt-0.5"
                  />

                  <p className="text-sm leading-relaxed">
                    {submitError}
                  </p>
                </div>
              )}

              {/* =================================================
                  SUBMIT
              ================================================= */}
              <div className="pt-8">
                <button
                  type="submit"
                  disabled={submitting || !items.length}
                  className={`
                    group
                    w-full
                    bg-[#411900]
                    text-[#f0ddbc]
                    py-5
                    px-6
                    flex
                    items-center
                    justify-between
                    transition-colors
                    ${
                      submitting || !items.length
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-[#5a2500]"
                    }
                  `}
                >
                  <span className="text-sm uppercase tracking-[0.18em] flex items-center gap-3">
                    {submitting && (
                      <LoaderCircle
                        size={17}
                        strokeWidth={1.3}
                        className="animate-spin"
                      />
                    )}

                    {submitting
                      ? "Placing order..."
                      : "Place order"}
                  </span>

                  {!submitting && (
                    <ArrowUpRight
                      size={21}
                      strokeWidth={1.3}
                      className="transition-transform duration-300 group-hover:rotate-45"
                    />
                  )}
                </button>

                <p className="text-[11px] text-center opacity-40 mt-4">
                  By placing your order, you agree to our
                  terms and conditions.
                </p>
              </div>
            </form>
          </section>

          {/* ===================================================
              ORDER SUMMARY
          =================================================== */}
          <aside className="lg:sticky lg:top-8 h-fit">
            <div className="border border-[#411900]/20 p-6 md:p-8">
              <div className="flex justify-between items-center mb-7">
                <p className="text-xs uppercase tracking-[0.25em] opacity-50">
                  Your order
                </p>

                <span className="text-xs opacity-40">
                  {items.reduce(
                    (count, item) =>
                      count + item.quantity,
                    0
                  )}{" "}
                  items
                </span>
              </div>

              {/* =================================================
                  ITEMS
              ================================================= */}
              <div className="space-y-5 pb-7 border-b border-[#411900]/15">
                {items.map((item) => {
                  const product = item.product;

                  if (!product) return null;

                  return (
                    <div
                      key={product._id}
                      className="flex gap-4"
                    >
                      <div className="relative w-20 h-24 shrink-0 overflow-hidden bg-[#e5d1ac]">
                        <img
                          src={
                            product.images?.[0] ||
                            "/placeholder-product.jpg"
                          }
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />

                        <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#411900] text-[#f0ddbc] text-[9px] flex items-center justify-center">
                          {item.quantity}
                        </span>
                      </div>

                      <div className="flex-1 flex justify-between gap-4">
                        <div>
                          <h3 className="text-sm">
                            {product.name}
                          </h3>

                          <p className="text-xs opacity-45 mt-1">
                            {product.material ||
                              product.category?.name ||
                              "Furniture"}
                          </p>
                        </div>

                        <span className="text-sm whitespace-nowrap">
                          ₹
                          {(
                            product.price *
                            item.quantity
                          ).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* =================================================
                  TOTAL
              ================================================= */}
              <div className="space-y-4 py-7">
                <div className="flex justify-between text-sm">
                  <span className="opacity-55">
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
                  <span className="opacity-55">
                    Delivery
                  </span>

                  <span>
                    Free
                  </span>
                </div>
              </div>

              <div className="pt-6 border-t border-[#411900]/15 flex justify-between items-end">
                <span className="text-sm uppercase tracking-[0.15em]">
                  Total
                </span>

                <span className="text-3xl font-light">
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* =================================================
                TRUST
            ================================================= */}
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="border border-[#411900]/15 p-4">
                <Lock
                  size={17}
                  strokeWidth={1.3}
                  className="mb-3 opacity-55"
                />

                <p className="text-[10px] uppercase tracking-[0.15em] opacity-50">
                  Secure checkout
                </p>
              </div>

              <div className="border border-[#411900]/15 p-4">
                <Truck
                  size={17}
                  strokeWidth={1.3}
                  className="mb-3 opacity-55"
                />

                <p className="text-[10px] uppercase tracking-[0.15em] opacity-50">
                  Safe delivery
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};

/*
=============================================================
REUSABLE INPUT
=============================================================
*/
const InputField = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  inputMode,
}) => {
  return (
    <div>
      <label className="block text-[10px] uppercase tracking-[0.2em] opacity-50 mb-3">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        inputMode={inputMode}
        className="
          w-full
          bg-transparent
          border-b
          border-[#411900]/30
          py-4
          outline-none
          text-sm
          placeholder:text-[#411900]/30
          focus:border-[#411900]
          transition-colors
        "
      />
    </div>
  );
};

export default Checkout;

