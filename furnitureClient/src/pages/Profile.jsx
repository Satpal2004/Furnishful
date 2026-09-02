import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  UserRound,
  Mail,
  CalendarDays,
  Package,
  ShoppingBag,
  ArrowUpRight,
  LogOut,
  Settings,
  MapPin,
  Pencil,
  X,
  Save,
  ChevronRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import { getMyOrders } from "../services/api";

const SAVED_PIECES_KEY = "savedPieces";
const DELIVERY_ADDRESS_KEY = "deliveryAddress";

/* =========================================================
   HELPERS
========================================================= */

const getOrdersFromResponse = (data) => {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.orders)) return data.orders;

  if (Array.isArray(data?.data)) return data.data;

  return [];
};

const getOrderId = (order) => {
  return (
    order?._id ||
    order?.id ||
    order?.orderId ||
    order?.orderNumber ||
    "order"
  );
};

const getOrderDisplayId = (order) => {
  const rawId = getOrderId(order);

  if (!rawId || rawId === "order") {
    return "Order";
  }

  const stringId = String(rawId);

  if (stringId.startsWith("#")) {
    return stringId;
  }

  return `#${stringId.slice(-8).toUpperCase()}`;
};

const getOrderStatus = (order) => {
  return (
    order?.status ||
    order?.orderStatus ||
    order?.paymentStatus ||
    "Processing"
  );
};

const getOrderDate = (order) => {
  const rawDate =
    order?.createdAt ||
    order?.date ||
    order?.orderDate;

  if (!rawDate) {
    return "Date unavailable";
  }

  const date = new Date(rawDate);

  if (Number.isNaN(date.getTime())) {
    return String(rawDate);
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getOrderAmount = (order) => {
  const amount =
    order?.totalAmount ??
    order?.total ??
    order?.grandTotal ??
    order?.amount ??
    order?.price ??
    0;

  const numericAmount = Number(amount);

  if (Number.isNaN(numericAmount)) {
    return String(amount);
  }

  return `₹${numericAmount.toLocaleString("en-IN")}`;
};

const getOrderProduct = (order) => {
  if (Array.isArray(order?.items) && order.items.length > 0) {
    const firstItem = order.items[0];

    const productName =
      firstItem?.product?.name ||
      firstItem?.productName ||
      firstItem?.name ||
      "Furniture item";

    if (order.items.length > 1) {
      return `${productName} + ${order.items.length - 1} more`;
    }

    return productName;
  }

  return (
    order?.product?.name ||
    order?.productName ||
    order?.name ||
    "Furniture order"
  );
};

const getStatusClasses = (status) => {
  const normalized = String(status).toLowerCase();

  if (
    normalized.includes("deliver") ||
    normalized.includes("complete")
  ) {
    return "bg-green-900/10 text-green-900";
  }

  if (
    normalized.includes("ship") ||
    normalized.includes("transit")
  ) {
    return "bg-purple-900/10 text-purple-900";
  }

  if (
    normalized.includes("cancel") ||
    normalized.includes("fail")
  ) {
    return "bg-red-900/10 text-red-900";
  }

  return "bg-yellow-900/10 text-yellow-900";
};

const isDeliveredStatus = (status) => {
  const normalized = String(status).toLowerCase();

  return (
    normalized.includes("deliver") ||
    normalized.includes("complete")
  );
};

const readSavedPieces = () => {
  try {
    const stored = localStorage.getItem(SAVED_PIECES_KEY);

    if (!stored) return [];

    const parsed = JSON.parse(stored);

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const readDeliveryAddress = () => {
  try {
    const stored = localStorage.getItem(
      DELIVERY_ADDRESS_KEY
    );

    if (!stored) {
      return {
        line1: "",
        line2: "",
        city: "",
        state: "",
        pincode: "",
        country: "India",
      };
    }

    const parsed = JSON.parse(stored);

    return {
      line1: parsed?.line1 || "",
      line2: parsed?.line2 || "",
      city: parsed?.city || "",
      state: parsed?.state || "",
      pincode: parsed?.pincode || "",
      country: parsed?.country || "India",
    };
  } catch {
    return {
      line1: "",
      line2: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
    };
  }
};

/* =========================================================
   PROFILE
========================================================= */

const Profile = () => {
  const navigate = useNavigate();

  const { user, token, logout } = useAuth();

  const [orders, setOrders] = useState([]);

  const [ordersLoading, setOrdersLoading] = useState(
    () => Boolean(token)
  );

  const [ordersError, setOrdersError] = useState("");

  const [savedPieces, setSavedPieces] = useState(
    () => readSavedPieces()
  );

  const [deliveryAddress, setDeliveryAddress] =
    useState(() => readDeliveryAddress());

  const [isProfileModalOpen, setIsProfileModalOpen] =
    useState(false);

  const [isAddressModalOpen, setIsAddressModalOpen] =
    useState(false);

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
  });

  const [addressForm, setAddressForm] =
    useState(() => readDeliveryAddress());

  /* =======================================================
     LOAD ORDERS
  ======================================================= */

//   const addSavedPiece = (product) => {
//   setSavedPieces((current) => {
//     const exists = current.some(
//       (item) => item._id === product._id
//     );

//     if (exists) {
//       return current;
//     }

//     const updated = [...current, product];

//     localStorage.setItem(
//       SAVED_PIECES_KEY,
//       JSON.stringify(updated)
//     );

//     return updated;
//   });
// };

// const removeSavedPiece = (productId) => {
//   setSavedPieces((current) => {
//     const updated = current.filter(
//       (item) => item._id !== productId
//     );

//     localStorage.setItem(
//       SAVED_PIECES_KEY,
//       JSON.stringify(updated)
//     );

//     return updated;
//   });
// };

  useEffect(() => {
  let active = true;

  if (!token) {
    return () => {
      active = false;
    };
  }

  getMyOrders(token)
    .then((data) => {
      if (!active) return;

      setOrders(getOrdersFromResponse(data));
      setOrdersError("");
    })
    .catch((error) => {
      if (!active) return;

      setOrders([]);
      setOrdersError(
        error?.message || "Unable to load your orders."
      );
    })
    .finally(() => {
      if (!active) return;

      setOrdersLoading(false);
    });

  return () => {
    active = false;
  };
}, [token]);

  /* =======================================================
     DERIVED STATS
  ======================================================= */

  const deliveredOrders = useMemo(() => {
    return orders.filter((order) =>
      isDeliveredStatus(getOrderStatus(order))
    );
  }, [orders]);

  const recentOrders = useMemo(() => {
    return orders.slice(0, 3);
  }, [orders]);

  /* =======================================================
     LOGOUT
  ======================================================= */

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  /* =======================================================
     REFRESH ORDERS
  ======================================================= */

  const handleRefreshOrders = async () => {
    if (!token) return;

    setOrdersLoading(true);
    setOrdersError("");

    try {
      const data = await getMyOrders(token);

      setOrders(getOrdersFromResponse(data));
    } catch (error) {
      setOrdersError(
        error?.message || "Unable to refresh your orders."
      );
    } finally {
      setOrdersLoading(false);
    }
  };

  /* =======================================================
     PROFILE MODAL
  ======================================================= */

  const openProfileModal = () => {
    setProfileForm({
      name: user?.name || "",
      email: user?.email || "",
    });

    setIsProfileModalOpen(true);
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleProfileSave = (event) => {
    event.preventDefault();

    /*
      Your current API does not expose an update-profile endpoint.

      Therefore, this keeps the profile edit interaction working
      in the current session/local browser without pretending
      that the backend was updated.
    */

    const nextUser = {
      ...(user || {}),
      name:
        profileForm.name.trim() ||
        user?.name ||
        "Furniture customer",
    };

    localStorage.setItem(
      "user",
      JSON.stringify(nextUser)
    );

    setIsProfileModalOpen(false);

    /*
      If AuthContext exposes a setUser/updateUser function later,
      replace the localStorage-only behavior with that method.
    */
  };

  /* =======================================================
     ADDRESS MODAL
  ======================================================= */

  const openAddressModal = () => {
    setAddressForm(deliveryAddress);
    setIsAddressModalOpen(true);
  };

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddressSave = (event) => {
    event.preventDefault();

    const cleanAddress = {
      line1: addressForm.line1.trim(),
      line2: addressForm.line2.trim(),
      city: addressForm.city.trim(),
      state: addressForm.state.trim(),
      pincode: addressForm.pincode.trim(),
      country:
        addressForm.country.trim() || "India",
    };

    localStorage.setItem(
      DELIVERY_ADDRESS_KEY,
      JSON.stringify(cleanAddress)
    );

    setDeliveryAddress(cleanAddress);
    setAddressForm(cleanAddress);
    setIsAddressModalOpen(false);
  };

  /* =======================================================
     ADDRESS DISPLAY
  ======================================================= */

  const hasAddress =
    deliveryAddress.line1 ||
    deliveryAddress.city ||
    deliveryAddress.state ||
    deliveryAddress.pincode;

  const formattedAddress = [
    deliveryAddress.line1,
    deliveryAddress.line2,
    deliveryAddress.city,
    deliveryAddress.state,
    deliveryAddress.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <main className="min-h-screen bg-[#f0ddbc] text-[#411900] px-5 md:px-10 lg:px-16 py-28 md:py-36">
      <div className="max-w-375 mx-auto">

        {/* =================================================
            HEADER
        ================================================= */}

        <section className="mb-14 md:mb-20">
          <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-5">
            My Account
          </p>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <h1 className="text-6xl md:text-8xl font-light leading-[0.82] tracking-[-0.06em]">
                Hello,
                <br />
                <span className="italic">
                  {user?.name || "there"}.
                </span>
              </h1>

              <p className="text-sm opacity-55 mt-8 max-w-lg leading-relaxed">
                Manage your orders, account details and
                saved furniture pieces from one place.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="group flex items-center gap-3 text-xs uppercase tracking-[0.18em] border-b border-[#411900] pb-2 w-fit"
            >
              <LogOut
                size={16}
                strokeWidth={1.3}
              />

              Logout

              <ArrowUpRight
                size={15}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:rotate-45"
              />
            </button>
          </div>
        </section>

        {/* =================================================
            PROFILE + STATS
        ================================================= */}

        <section className="grid lg:grid-cols-12 gap-6 mb-8">

          {/* PROFILE CARD */}

          <div className="lg:col-span-7 border border-[#411900]/15 p-6 md:p-8">

            <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-10">
              <div className="w-20 h-20 rounded-full bg-[#411900] text-[#f0ddbc] flex items-center justify-center shrink-0">
                <UserRound
                  size={30}
                  strokeWidth={1.2}
                />
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.2em] opacity-45 mb-2">
                  Account
                </p>

                <h2 className="text-3xl font-light">
                  {user?.name ||
                    "Furniture customer"}
                </h2>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-8">

              {/* EMAIL */}

              <div className="border-t border-[#411900]/15 pt-5">
                <div className="flex items-center gap-3 mb-3">
                  <Mail
                    size={17}
                    strokeWidth={1.2}
                    className="opacity-50"
                  />

                  <span className="text-[10px] uppercase tracking-[0.18em] opacity-45">
                    Email
                  </span>
                </div>

                <p className="text-sm break-all">
                  {user?.email ||
                    "Not available"}
                </p>
              </div>

              {/* MEMBER */}

              <div className="border-t border-[#411900]/15 pt-5">
                <div className="flex items-center gap-3 mb-3">
                  <CalendarDays
                    size={17}
                    strokeWidth={1.2}
                    className="opacity-50"
                  />

                  <span className="text-[10px] uppercase tracking-[0.18em] opacity-45">
                    Member since
                  </span>
                </div>

                <p className="text-sm">
                  {user?.createdAt
                    ? new Date(
                        user.createdAt
                      ).toLocaleDateString(
                        "en-IN",
                        {
                          month: "short",
                          year: "numeric",
                        }
                      )
                    : "Furniture community"}
                </p>
              </div>
            </div>

            {/* ADDRESS */}

            <div className="mt-8 pt-6 border-t border-[#411900]/15 flex flex-col sm:flex-row justify-between gap-5">

              <div className="flex items-start gap-3">
                <MapPin
                  size={17}
                  strokeWidth={1.2}
                  className="opacity-50 mt-0.5"
                />

                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] opacity-45 mb-1">
                    Default location
                  </p>

                  <p className="text-sm max-w-md leading-relaxed">
                    {hasAddress
                      ? formattedAddress
                      : "Add your delivery address"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={openAddressModal}
                className="text-xs uppercase tracking-[0.15em] border-b border-[#411900] pb-1 self-start"
              >
                {hasAddress
                  ? "Edit address"
                  : "Add address"}
              </button>
            </div>

            {/* EDIT PROFILE */}

            <button
              type="button"
              onClick={openProfileModal}
              className="group mt-8 w-full border border-[#411900]/15 p-4 flex items-center justify-between hover:bg-[#411900] hover:text-[#f0ddbc] transition-colors"
            >
              <span className="flex items-center gap-3 text-xs uppercase tracking-[0.15em]">
                <Pencil
                  size={15}
                  strokeWidth={1.2}
                />

                Edit profile
              </span>

              <ArrowUpRight
                size={17}
                strokeWidth={1.2}
                className="transition-transform duration-300 group-hover:rotate-45"
              />
            </button>
          </div>

          {/* STATS */}

          <div className="lg:col-span-5 grid sm:grid-cols-2 gap-6">

            <ProfileStat
              icon={ShoppingBag}
              label="Orders"
              value={orders.length}
              onClick={() => navigate("/orders")}
            />

            <ProfileStat
              icon={Package}
              label="Delivered"
              value={deliveredOrders.length}
              onClick={() => navigate("/orders")}
            />

            <ProfileStat
              icon={Settings}
              label="Saved pieces"
              value={savedPieces.length}
              onClick={() => {
                navigate("/Shop");
              }}
            />

            <div className="border border-[#411900]/15 bg-[#411900] text-[#f0ddbc] p-6 flex flex-col justify-between">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#f0ddbc]/45">
                Discover
              </p>

              <div>
                <h3 className="text-2xl font-light leading-tight">
                  Find something
                  <br />
                  <span className="italic">
                    worth keeping.
                  </span>
                </h3>

                <Link
                  to="/Shop"
                  className="group flex items-center gap-3 mt-7 text-xs uppercase tracking-[0.15em]"
                >
                  Shop furniture

                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.3}
                    className="transition-transform duration-300 group-hover:rotate-45"
                  />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            ORDERS
        ================================================= */}

        <section className="border border-[#411900]/15">

          <div className="p-6 md:p-8 border-b border-[#411900]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-5">

            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-45 mb-3">
                Purchase history
              </p>

              <h2 className="text-3xl md:text-4xl font-light">
                Recent orders
              </h2>
            </div>

            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={handleRefreshOrders}
                disabled={ordersLoading}
                className="group flex items-center gap-2 text-xs uppercase tracking-[0.15em] disabled:opacity-40"
              >
                <RefreshCw
                  size={14}
                  strokeWidth={1.3}
                  className={
                    ordersLoading
                      ? "animate-spin"
                      : ""
                  }
                />

                Refresh
              </button>

              <Link
                to="/orders"
                className="text-xs uppercase tracking-[0.15em] border-b border-[#411900] pb-1 w-fit"
              >
                View all
              </Link>
            </div>
          </div>

          {/* ERROR */}

          {ordersError && (
            <div className="p-6 md:p-8 border-b border-[#411900]/10">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={18}
                  strokeWidth={1.3}
                  className="mt-0.5 shrink-0"
                />

                <div>
                  <p className="text-sm">
                    {ordersError}
                  </p>

                  <button
                    type="button"
                    onClick={handleRefreshOrders}
                    className="mt-3 text-xs uppercase tracking-[0.15em] border-b border-[#411900]"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* LOADING */}

          {ordersLoading && (
            <div className="p-10 md:p-14 text-center">
              <RefreshCw
                size={22}
                strokeWidth={1.2}
                className="animate-spin mx-auto opacity-45"
              />

              <p className="text-xs uppercase tracking-[0.18em] opacity-45 mt-4">
                Loading your orders
              </p>
            </div>
          )}

          {/* EMPTY */}

          {!ordersLoading &&
            !ordersError &&
            recentOrders.length === 0 && (
              <div className="p-10 md:p-14 text-center">
                <Package
                  size={30}
                  strokeWidth={1.2}
                  className="mx-auto opacity-35"
                />

                <h3 className="text-xl font-light mt-5">
                  No orders yet
                </h3>

                <p className="text-sm opacity-50 mt-2">
                  Your furniture journey starts here.
                </p>

                <Link
                  to="/Shop"
                  className="inline-flex items-center gap-2 mt-6 text-xs uppercase tracking-[0.15em] border-b border-[#411900] pb-1"
                >
                  Explore furniture

                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.3}
                  />
                </Link>
              </div>
            )}

          {/* ORDERS */}

          {!ordersLoading &&
            recentOrders.length > 0 && (
              <div>
                {recentOrders.map((order) => {
                  const orderId = getOrderId(order);
                  const status =
                    getOrderStatus(order);

                  return (
                    <button
                      type="button"
                      key={orderId}
                      onClick={() =>
                        navigate(
                          `/orders/${orderId}`
                        )
                      }
                      className="w-full text-left grid grid-cols-1 md:grid-cols-[130px_1fr_auto] gap-4 md:gap-8 p-6 md:p-8 border-b border-[#411900]/10 last:border-b-0 hover:bg-[#411900]/5 transition-colors"
                    >
                      {/* ORDER ID */}

                      <div>
                        <p className="text-xs uppercase tracking-[0.12em] opacity-45">
                          Order
                        </p>

                        <p className="text-sm mt-2">
                          {getOrderDisplayId(
                            order
                          )}
                        </p>
                      </div>

                      {/* PRODUCT */}

                      <div>
                        <h3 className="text-lg">
                          {getOrderProduct(
                            order
                          )}
                        </h3>

                        <p className="text-xs opacity-45 mt-2">
                          {getOrderDate(order)}
                        </p>
                      </div>

                      {/* STATUS + PRICE */}

                      <div className="md:text-right flex md:flex-col items-center md:items-end justify-between gap-3">

                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1.5 text-[9px] uppercase tracking-[0.12em] ${getStatusClasses(
                              status
                            )}`}
                          >
                            {status}
                          </span>

                          <ChevronRight
                            size={15}
                            strokeWidth={1.2}
                            className="opacity-40 md:hidden"
                          />
                        </div>

                        <span className="text-sm">
                          {getOrderAmount(order)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
        </section>

        {/* =================================================
            ACCOUNT LINKS
        ================================================= */}

        <section className="grid md:grid-cols-3 gap-4 mt-8">

          <AccountLink
            title="Your orders"
            description="Track and manage your purchases."
            href="/orders"
          />

          <AccountLink
            title="Delivery address"
            description="Manage your saved delivery details."
            onClick={openAddressModal}
          />

          <AccountLink
            title="Account settings"
            description="Update your account information."
            href="/profile/settings"
          />
        </section>

        {/* =================================================
            BOTTOM
        ================================================= */}

        <div className="mt-16 pt-6 border-t border-[#411900]/15 flex flex-col sm:flex-row justify-between gap-3 text-[10px] uppercase tracking-[0.15em] opacity-35">
          <span>Your furniture journey</span>

          <span>Designed with intention</span>
        </div>
      </div>

      {/* =====================================================
          EDIT PROFILE MODAL
      ===================================================== */}

      {isProfileModalOpen && (
        <ModalOverlay
          onClose={() =>
            setIsProfileModalOpen(false)
          }
        >
          <div>
            <ModalHeader
              title="Edit profile"
              onClose={() =>
                setIsProfileModalOpen(false)
              }
            />

            <form
              onSubmit={handleProfileSave}
              className="space-y-5"
            >
              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] opacity-50 mb-2">
                  Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={profileForm.name}
                  onChange={
                    handleProfileChange
                  }
                  className="w-full border border-[#411900]/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-[#411900]"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.16em] opacity-50 mb-2">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={profileForm.email}
                  disabled
                  className="w-full border border-[#411900]/10 bg-[#411900]/5 px-4 py-3 text-sm outline-none opacity-60 cursor-not-allowed"
                />

                <p className="text-[10px] opacity-40 mt-2">
                  Email editing requires a backend
                  profile update endpoint.
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-[#411900] text-[#f0ddbc] py-4 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.15em]"
              >
                <Save
                  size={15}
                  strokeWidth={1.2}
                />

                Save changes
              </button>
            </form>
          </div>
        </ModalOverlay>
      )}

      {/* =====================================================
          ADDRESS MODAL
      ===================================================== */}

      {isAddressModalOpen && (
        <ModalOverlay
          onClose={() =>
            setIsAddressModalOpen(false)
          }
        >
          <div>
            <ModalHeader
              title="Delivery address"
              onClose={() =>
                setIsAddressModalOpen(false)
              }
            />

            <form
              onSubmit={handleAddressSave}
              className="space-y-5"
            >
              <AddressInput
                label="Address line 1"
                name="line1"
                value={addressForm.line1}
                onChange={handleAddressChange}
                placeholder="House / flat / street"
              />

              <AddressInput
                label="Address line 2"
                name="line2"
                value={addressForm.line2}
                onChange={handleAddressChange}
                placeholder="Area / landmark"
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <AddressInput
                  label="City"
                  name="city"
                  value={addressForm.city}
                  onChange={handleAddressChange}
                  placeholder="City"
                />

                <AddressInput
                  label="State"
                  name="state"
                  value={addressForm.state}
                  onChange={handleAddressChange}
                  placeholder="State"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <AddressInput
                  label="Pincode"
                  name="pincode"
                  value={addressForm.pincode}
                  onChange={handleAddressChange}
                  placeholder="Pincode"
                />

                <AddressInput
                  label="Country"
                  name="country"
                  value={addressForm.country}
                  onChange={handleAddressChange}
                  placeholder="Country"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#411900] text-[#f0ddbc] py-4 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.15em]"
              >
                <Save
                  size={15}
                  strokeWidth={1.2}
                />

                Save address
              </button>

              <p className="text-[10px] leading-relaxed opacity-40">
                The current API does not include a
                server-side address endpoint, so this
                address is stored in this browser.
              </p>
            </form>
          </div>
        </ModalOverlay>
      )}
    </main>
  );
};

/* =========================================================
   STAT COMPONENT
========================================================= */

const ProfileStat = ({
  icon: Icon,
  label,
  value,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left border border-[#411900]/15 p-6 flex flex-col justify-between min-h-44 hover:bg-[#411900] hover:text-[#f0ddbc] transition-colors group"
    >
      <div className="flex items-start justify-between">
        <Icon
          size={20}
          strokeWidth={1.2}
          className="opacity-50"
        />

        <ArrowUpRight
          size={17}
          strokeWidth={1.2}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        />
      </div>

      <div>
        <p className="text-4xl font-light">
          {value}
        </p>

        <p className="text-[10px] uppercase tracking-[0.18em] opacity-45 mt-2">
          {label}
        </p>
      </div>
    </button>
  );
};

/* =========================================================
   ACCOUNT LINK
========================================================= */

const AccountLink = ({
  title,
  description,
  href,
  onClick,
}) => {
  const content = (
    <>
      <div className="flex justify-between items-start gap-5">
        <div>
          <h3 className="text-xl font-light">
            {title}
          </h3>

          <p className="text-sm opacity-55 group-hover:opacity-65 mt-3 leading-relaxed">
            {description}
          </p>
        </div>

        <ArrowUpRight
          size={19}
          strokeWidth={1.3}
          className="shrink-0 transition-transform duration-300 group-hover:rotate-45"
        />
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="group text-left border border-[#411900]/15 p-6 md:p-7 hover:bg-[#411900] hover:text-[#f0ddbc] transition-colors"
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      to={href}
      className="group border border-[#411900]/15 p-6 md:p-7 hover:bg-[#411900] hover:text-[#f0ddbc] transition-colors"
    >
      {content}
    </Link>
  );
};

/* =========================================================
   MODAL
========================================================= */

const ModalOverlay = ({
  children,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-100 bg-[#411900]/40 backdrop-blur-sm flex items-center justify-center p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#f0ddbc] border border-[#411900]/15 p-6 md:p-8 shadow-2xl">
        {children}
      </div>
    </div>
  );
};

const ModalHeader = ({
  title,
  onClose,
}) => {
  return (
    <div className="flex items-center justify-between gap-5 mb-8 pb-5 border-b border-[#411900]/15">
      <h2 className="text-3xl font-light">
        {title}
      </h2>

      <button
        type="button"
        onClick={onClose}
        className="w-9 h-9 border border-[#411900]/15 flex items-center justify-center hover:bg-[#411900] hover:text-[#f0ddbc] transition-colors"
        aria-label="Close"
      >
        <X
          size={17}
          strokeWidth={1.2}
        />
      </button>
    </div>
  );
};

/* =========================================================
   ADDRESS INPUT
========================================================= */

const AddressInput = ({
  label,
  name,
  value,
  onChange,
  placeholder,
}) => {
  return (
    <div>
      <label className="block text-[10px] uppercase tracking-[0.16em] opacity-50 mb-2">
        {label}
      </label>

      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full border border-[#411900]/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-[#411900]"
      />
    </div>
  );
};

export default Profile;

