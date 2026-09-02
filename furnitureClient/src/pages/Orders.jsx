import {
  useCallback,
  useEffect,
  useState,
  useRef,
} from "react";

import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  CreditCard,
  Package,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useAuth } from "../context/useAuth";
import { getMyOrders } from "../services/api";

const Orders = () => {
  const {
    token,
    isAuthenticated,
  } = useAuth();

  const [orders, setOrders] = useState([]);

  /*
   * We start loading only when there is already a token.
   * No setState is required inside useEffect just to start loading.
   */
  const [loading, setLoading] = useState(
    Boolean(token)
  );

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");

  const [expandedOrder, setExpandedOrder] =
    useState(null);

  const requestIdRef = useRef(0);

  /*
  ============================================================
  LOAD ORDERS
  ============================================================
  IMPORTANT:
  There are NO synchronous state updates at the beginning
  of this function.

  The first state update happens only after the asynchronous
  API request completes.
  ============================================================
  */

// Shared core: no setState before the await, so it's safe to call from an effect.
const fetchOrdersOnce = useCallback(
  async (requestId) => {
    try {
      const data = await getMyOrders(token);
      if (requestId !== requestIdRef.current) return; // a newer call has superseded this one
      setOrders(data.orders || []);
      setError("");
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err.message || "Unable to load your orders.");
    }
  },
  [token]
);

useEffect(() => {
  if (!isAuthenticated || !token) return;

  const requestId = ++requestIdRef.current;
  fetchOrdersOnce(requestId).finally(() => {
    if (requestId === requestIdRef.current) setLoading(false);
  });
}, [isAuthenticated, token, fetchOrdersOnce]);

const handleRefresh = async () => {
  if (!token) return;

  const requestId = ++requestIdRef.current;
  setRefreshing(true);

  try {
    await fetchOrdersOnce(requestId);
  } finally {
    if (requestId === requestIdRef.current) setRefreshing(false);
  }
};
  /*
  ============================================================
  NOT AUTHENTICATED
  ============================================================
  */
  if (!isAuthenticated || !token) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] flex items-center justify-center px-5 md:px-10">
        <section className="max-w-xl w-full text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-[#411900] text-[#f0ddbc] flex items-center justify-center mb-8">
            <Package
              size={30}
              strokeWidth={1.3}
            />
          </div>

          <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
            Your account
          </p>

          <h1 className="text-6xl md:text-8xl font-light leading-[0.82] tracking-[-0.06em]">
            My
            <br />
            <span className="italic">
              orders.
            </span>
          </h1>

          <p className="max-w-md mx-auto mt-10 text-sm md:text-base leading-relaxed opacity-65">
            Log in to view your previous orders and
            track their delivery status.
          </p>

          <div className="mt-10 flex justify-center">
            <Link
              to="/login"
              className="group flex items-center gap-3 border-b border-[#411900] pb-2 text-sm uppercase tracking-[0.15em]"
            >
              Login to view orders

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
  LOADING
  ============================================================
  */
  if (loading) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-3 w-24 bg-[#411900]/10 mb-6 rounded" />

            <div className="h-20 md:h-28 w-72 md:w-96 bg-[#411900]/10 rounded" />

            <div className="mt-14 border-t border-[#411900]/15">
              <div className="py-8">
                <div className="h-5 w-64 bg-[#411900]/10 rounded" />
              </div>

              <div className="py-8">
                <div className="h-40 bg-[#411900]/10 rounded" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /*
  ============================================================
  ERROR
  ============================================================
  */
  if (error && orders.length === 0) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32">
        <div className="max-w-6xl mx-auto">
          <header className="mb-16">
            <Link
              to="/"
              className="group inline-flex items-center gap-3 text-xs uppercase tracking-[0.18em] opacity-60 hover:opacity-100 transition-opacity mb-10"
            >
              <ArrowLeft
                size={17}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />

              Back home
            </Link>

            <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
              Orders
            </p>

            <h1 className="text-6xl md:text-8xl font-light leading-[0.82] tracking-[-0.06em]">
              Something
              <br />
              <span className="italic">
                went wrong.
              </span>
            </h1>
          </header>

          <div className="border border-[#411900]/15 p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-3">
              <XCircle
                size={18}
                strokeWidth={1.3}
                className="shrink-0 mt-0.5"
              />

              <p className="text-sm opacity-65">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="group inline-flex items-center gap-3 border-b border-[#411900] pb-2 text-xs uppercase tracking-[0.15em] disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                strokeWidth={1.3}
                className={
                  refreshing
                    ? "animate-spin"
                    : ""
                }
              />

              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  /*
  ============================================================
  EMPTY
  ============================================================
  */
  if (!orders.length) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32">
        <div className="max-w-6xl mx-auto">
          <header className="mb-20">
            <Link
              to="/"
              className="group inline-flex items-center gap-3 text-xs uppercase tracking-[0.18em] opacity-60 hover:opacity-100 transition-opacity mb-10"
            >
              <ArrowLeft
                size={17}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />

              Back home
            </Link>

            <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
              Purchase history
            </p>

            <h1 className="text-6xl md:text-8xl font-light leading-[0.82] tracking-[-0.06em]">
              My
              <br />
              <span className="italic">
                orders.
              </span>
            </h1>
          </header>

          <div className="border-t border-[#411900]/15 py-24 text-center">
            <div className="mx-auto w-20 h-20 rounded-full border border-[#411900]/20 flex items-center justify-center mb-8">
              <Package
                size={30}
                strokeWidth={1.3}
              />
            </div>

            <p className="text-xs uppercase tracking-[0.3em] opacity-45 mb-5">
              No orders yet
            </p>

            <h2 className="text-3xl md:text-5xl font-light tracking-[-0.04em]">
              Your collection
              <br />
              <span className="italic">
                starts here.
              </span>
            </h2>

            <p className="max-w-md mx-auto mt-7 text-sm leading-relaxed opacity-55">
              You haven't placed an order yet. Explore
              our collection and find something made for
              your space.
            </p>

            <Link
              to="/Shop"
              className="group inline-flex items-center gap-3 mt-9 border-b border-[#411900] pb-2 text-xs uppercase tracking-[0.15em]"
            >
              Explore collection

              <ArrowUpRight
                size={17}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:rotate-45"
              />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /*
  ============================================================
  MAIN PAGE
  ============================================================
  */
  return (
    <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-24 md:py-32">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <header className="mb-16 md:mb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <Link
                to="/"
                className="group inline-flex items-center gap-3 text-xs uppercase tracking-[0.18em] opacity-60 hover:opacity-100 transition-opacity mb-10"
              >
                <ArrowLeft
                  size={17}
                  strokeWidth={1.3}
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />

                Back home
              </Link>

              <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-6">
                Purchase history
              </p>

              <h1 className="text-6xl md:text-8xl font-light leading-[0.82] tracking-[-0.06em]">
                My
                <br />
                <span className="italic">
                  orders.
                </span>
              </h1>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="group inline-flex items-center gap-3 text-xs uppercase tracking-[0.15em] opacity-55 hover:opacity-100 transition-opacity self-start md:self-auto disabled:opacity-40"
            >
              <RefreshCw
                size={15}
                strokeWidth={1.3}
                className={
                  refreshing
                    ? "animate-spin"
                    : ""
                }
              />

              Refresh
            </button>
          </div>

          <div className="mt-10 pt-6 border-t border-[#411900]/15 flex flex-wrap gap-x-10 gap-y-3">
            <p className="text-xs uppercase tracking-[0.15em] opacity-45">
              {orders.length}{" "}
              {orders.length === 1
                ? "order"
                : "orders"}
            </p>

            <p className="text-xs uppercase tracking-[0.15em] opacity-45">
              All purchases
            </p>
          </div>
        </header>

        {/* REFRESH ERROR */}
        {error && (
          <div className="mb-8 border border-red-900/15 bg-red-900/5 p-4 flex items-center gap-3">
            <XCircle
              size={17}
              strokeWidth={1.3}
            />

            <p className="text-sm">
              {error}
            </p>
          </div>
        )}

        {/* ORDERS */}
        <section className="space-y-10 p-5">
          {orders.map((order, index) => (
            <OrderCard
              key={order._id}
              order={order}
              index={index}
              expanded={
                expandedOrder === order._id
              }
              onToggle={() =>
                setExpandedOrder((current) =>
                  current === order._id
                    ? null
                    : order._id
                )
              }
            />
          ))}
        </section>
      </div>
    </main>
  );
};

/*
================================================================
ORDER CARD
================================================================
*/
const OrderCard = ({
  order,
  index,
  expanded,
  onToggle,
}) => {
  const itemCount =
    order.items?.reduce(
      (total, item) =>
        total +
        (Number(item.quantity) || 0),
      0
    ) || 0;

  const orderDate = formatOrderDate(
    order.createdAt
  );

  const status = getStatusConfig(
    order.orderStatus
  );

  const payment = getPaymentConfig(
    order.paymentStatus
  );

  return (
    <article className="border-t border-[#411900]/20">
      {/* ORDER HEADER */}
      <div className="py-7 md:py-8">
        <div className="grid md:grid-cols-[1fr_auto] gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="text-xs uppercase tracking-[0.22em] opacity-45">
                Order{" "}
                {String(index + 1).padStart(
                  2,
                  "0"
                )}
              </p>

              <span className="w-1 h-1 rounded-full bg-[#411900]/30" />

              <p className="text-xs opacity-45">
                {orderDate}
              </p>
            </div>

            <h2 className="mt-4 text-xl md:text-2xl font-light break-all">
              {order.items?.[0]?.name || "Order"}
            </h2>
          </div>

          <div className="md:text-right">
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-2">
              Order total
            </p>

            <p className="text-2xl md:text-3xl font-light">
              ₹
              {Number(
                order.total || 0
              ).toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>

      {/* PRODUCT PREVIEW */}
      <div className="py-6 border-y border-[#411900]/10">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex -space-x-4">
            {order.items
              ?.slice(0, 4)
              .map((item, itemIndex) => (
                <div
                  key={`${order._id}-${itemIndex}`}
                  className="relative w-20 h-24 md:w-24 md:h-28 overflow-hidden border-2 border-[#f0ddbc] bg-[#e5d1ac] shrink-0"
                >
                  <img
                    src={
                      item.image ||
                      item.product?.images?.[0] ||
                      "/placeholder-product.jpg"
                    }
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}

            {order.items?.length > 4 && (
              <div className="w-20 h-24 md:w-24 md:h-28 rounded-full bg-[#411900] text-[#f0ddbc] flex items-center justify-center text-xs border-2 border-[#f0ddbc]">
                +{order.items.length - 4}
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <p className="text-sm">
                {itemCount}{" "}
                {itemCount === 1
                  ? "item"
                  : "items"}
              </p>

              <p className="text-xs opacity-45 mt-2">
                {order.items
                  ?.slice(0, 2)
                  .map((item) => item.name)
                  .join(" · ")}
                {order.items?.length > 2
                  ? " · More"
                  : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge
                icon={status.icon}
                label={status.label}
                className={status.className}
              />

              <StatusBadge
                icon={CreditCard}
                label={payment.label}
                className={payment.className}
              />
            </div>
          </div>
        </div>
      </div>

      {/* STATUS */}
      <div className="py-7 md:py-8">
        <div className="mb-7 flex items-center justify-between gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">
              Delivery status
            </p>

            <p className="text-sm mt-2">
              {status.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggle}
            className="group flex items-center gap-2 text-xs uppercase tracking-[0.15em] opacity-55 hover:opacity-100 transition-opacity"
          >
            {expanded
              ? "Hide details"
              : "View details"}

            <ChevronDown
              size={15}
              strokeWidth={1.3}
              className={`transition-transform duration-300 ${expanded
                ? "rotate-180"
                : ""
                }`}
            />
          </button>
        </div>

        <OrderTimeline
          orderStatus={order.orderStatus}
        />
      </div>

      {/* DETAILS */}
      {expanded && (
        <div className="border-t border-[#411900]/10 py-8">
          <div className="grid lg:grid-cols-2 gap-10">
            {/* ITEMS */}
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-6">
                Items
              </p>

              <div className="space-y-5">
                {order.items?.map(
                  (item, itemIndex) => (
                    <div
                      key={`${order._id}-item-${itemIndex}`}
                      className="flex gap-4"
                    >
                      <div className="w-16 h-20 shrink-0 overflow-hidden bg-[#e5d1ac]">
                        <img
                          src={
                            item.image ||
                            item.product?.images?.[0] ||
                            "/placeholder-product.jpg"
                          }
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 flex justify-between gap-4">
                        <div>
                          <p className="text-sm">
                            {item.name}
                          </p>

                          <p className="text-xs opacity-45 mt-1">
                            Qty {item.quantity}
                          </p>
                        </div>

                        <p className="text-sm whitespace-nowrap">
                          ₹
                          {Number(
                            item.subtotal ??
                            item.price *
                            item.quantity
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* INFORMATION */}
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-6">
                Order information
              </p>

              <div className="space-y-4">
                <InfoRow
                  label="Order date"
                  value={orderDate}
                />

                <InfoRow
                  label="Subtotal"
                  value={`₹${Number(
                    order.subtotal || 0
                  ).toLocaleString("en-IN")}`}
                />

                <InfoRow
                  label="Delivery"
                  value={
                    Number(
                      order.shippingCost || 0
                    ) === 0
                      ? "Free"
                      : `₹${Number(
                        order.shippingCost
                      ).toLocaleString(
                        "en-IN"
                      )}`
                  }
                />

                <InfoRow
                  label="Payment"
                  value={payment.label}
                />

                <InfoRow
                  label="Order status"
                  value={status.label}
                />

                <div className="pt-5 mt-5 border-t border-[#411900]/10">
                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-3">
                    Delivery address
                  </p>

                  <p className="text-sm leading-relaxed">
                    {order.shippingAddress?.fullName}
                    <br />

                    {order.shippingAddress?.addressLine}
                    <br />

                    {order.shippingAddress?.city},{" "}
                    {order.shippingAddress?.state}
                    <br />

                    {order.shippingAddress?.postalCode}
                    {order.shippingAddress
                      ?.country
                      ? `, ${order.shippingAddress.country}`
                      : ""}
                    <br />

                    {order.shippingAddress?.phone}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-7 border-t border-[#411900]/10">
            <Link
              to={`/orders/${order._id}`}
              className="group inline-flex items-center gap-3 border-b border-[#411900] pb-2 text-xs uppercase tracking-[0.15em]"
            >
              View full order

              <ArrowUpRight
                size={17}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:rotate-45"
              />
            </Link>
          </div>
        </div>
      )}
    </article>
  );
};

/*
================================================================
ORDER TIMELINE
================================================================
*/
const OrderTimeline = ({
  orderStatus,
}) => {
  const statuses = [
    {
      key: "pending",
      label: "Placed",
      icon: Clock3,
    },
    {
      key: "confirmed",
      label: "Confirmed",
      icon: Check,
    },
    {
      key: "processing",
      label: "Processing",
      icon: Package,
    },
    {
      key: "shipped",
      label: "Shipped",
      icon: Truck,
    },
    {
      key: "delivered",
      label: "Delivered",
      icon: Check,
    },
  ];

  const currentIndex =
    statuses.findIndex(
      (status) =>
        status.key === orderStatus
    );

  if (orderStatus === "cancelled") {
    return (
      <div className="flex items-center gap-4 border border-red-900/15 bg-red-900/5 p-5">
        <div className="w-10 h-10 rounded-full bg-[#411900] text-[#f0ddbc] flex items-center justify-center shrink-0">
          <XCircle
            size={18}
            strokeWidth={1.3}
          />
        </div>

        <div>
          <p className="text-sm">
            Order cancelled
          </p>

          <p className="text-xs opacity-45 mt-1">
            This order is no longer being processed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-5 gap-2">
      {statuses.map(
        (status, index) => {
          const isComplete =
            currentIndex >= index;

          const isCurrent =
            currentIndex === index;

          const Icon = status.icon;

          return (
            <div
              key={status.key}
              className="relative"
            >
              <div className="flex items-center">
                <div
                  className={`
                    w-9 h-9 md:w-10 md:h-10
                    rounded-full
                    flex
                    items-center
                    justify-center
                    shrink-0
                    ${isComplete
                      ? "bg-[#411900] text-[#f0ddbc]"
                      : "border border-[#411900]/20 text-[#411900]/25"
                    }
                  `}
                >
                  <Icon
                    size={16}
                    strokeWidth={1.3}
                  />
                </div>

                {index <
                  statuses.length - 1 && (
                    <div
                      className={`
                      h-px flex-1 mx-2
                      ${currentIndex >
                          index
                          ? "bg-[#411900]"
                          : "bg-[#411900]/15"
                        }
                    `}
                    />
                  )}
              </div>

              <p
                className={`
                  text-[9px] md:text-[10px]
                  uppercase
                  tracking-[0.08em]
                  mt-3
                  ${isCurrent
                    ? "opacity-100"
                    : isComplete
                      ? "opacity-65"
                      : "opacity-30"
                  }
                `}
              >
                {status.label}
              </p>
            </div>
          );
        }
      )}
    </div>
  );
};

/*
================================================================
STATUS BADGE
================================================================
*/
const StatusBadge = ({
  icon: Icon,
  label,
  className = "",
}) => {
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-2 text-[9px] uppercase tracking-[0.12em] ${className}`}
    >
      <Icon
        size={13}
        strokeWidth={1.3}
      />

      {label}
    </span>
  );
};

/*
================================================================
INFO ROW
================================================================
*/
const InfoRow = ({
  label,
  value,
}) => {
  return (
    <div className="flex items-center justify-between gap-6 text-sm">
      <span className="opacity-45">
        {label}
      </span>

      <span className="text-right">
        {value}
      </span>
    </div>
  );
};

/*
================================================================
ORDER STATUS CONFIG
================================================================
*/
const getStatusConfig = (status) => {
  switch (status) {
    case "confirmed":
      return {
        label: "Confirmed",
        description:
          "Your order has been confirmed and is being prepared.",
        icon: Check,
        className:
          "bg-[#411900]/8 text-[#411900]",
      };

    case "processing":
      return {
        label: "Processing",
        description:
          "Your furniture is currently being prepared for dispatch.",
        icon: Package,
        className:
          "bg-[#411900]/8 text-[#411900]",
      };

    case "shipped":
      return {
        label: "Shipped",
        description:
          "Your order is on its way to you.",
        icon: Truck,
        className:
          "bg-[#411900]/8 text-[#411900]",
      };

    case "delivered":
      return {
        label: "Delivered",
        description:
          "Your order has been delivered successfully.",
        icon: Check,
        className:
          "bg-[#411900] text-[#f0ddbc]",
      };

    case "cancelled":
      return {
        label: "Cancelled",
        description:
          "This order has been cancelled.",
        icon: XCircle,
        className:
          "bg-red-900/8 text-red-900",
      };

    case "pending":
    default:
      return {
        label: "Order placed",
        description:
          "Your order has been received and is awaiting confirmation.",
        icon: Clock3,
        className:
          "bg-[#411900]/8 text-[#411900]",
      };
  }
};

/*
================================================================
PAYMENT STATUS CONFIG
================================================================
*/
const getPaymentConfig = (status) => {
  switch (status) {
    case "paid":
      return {
        label: "Paid",
        className:
          "bg-[#411900]/8 text-[#411900]",
      };

    case "failed":
      return {
        label: "Payment failed",
        className:
          "bg-red-900/8 text-red-900",
      };

    case "refunded":
      return {
        label: "Refunded",
        className:
          "bg-[#411900]/8 text-[#411900]",
      };

    case "pending":
    default:
      return {
        label: "Payment pending",
        className:
          "bg-[#411900]/8 text-[#411900]",
      };
  }
};

/*
================================================================
DATE FORMATTER
================================================================
*/
const formatOrderDate = (date) => {
  if (!date) {
    return "Date unavailable";
  }

  const parsedDate = new Date(date);

  if (
    Number.isNaN(parsedDate.getTime())
  ) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }
  );
};

export default Orders;