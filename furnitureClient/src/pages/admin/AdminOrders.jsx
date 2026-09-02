import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  X,
  ShoppingBag,
  IndianRupee,
  CalendarDays,
  MapPin,
  Mail,
  Phone,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

const API_URL = import.meta.env.VITE_API_URL;


// ============================================================
// ORDERS PAGE
// ============================================================

const AdminOrders = () => {
  const navigate = useNavigate();

  const { token, loading: authLoading} = useAuth();

  const [orders, setOrders] = useState([]);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("All");

  const [showFilters, setShowFilters] =
    useState(false);

  const [selectedOrder, setSelectedOrder] =
    useState(null);

  const [editingOrder, setEditingOrder] =
    useState(null);


  // ==========================================================
  // FETCH ORDERS
  // ==========================================================
  //
  // `fetchOrders` takes the token as an argument instead of closing
  // over it, so it keeps a stable ([]) dependency array. That fixes
  // the cascading re-render: previously this was memoized on
  // [token], so any re-render that produced a "new" token value
  // recreated the function, which re-triggered the effect below,
  // which updated state, which re-rendered, and so on.
  const fetchOrders = useCallback(
    async (authToken, isRefresh = false) => {
      if (!authToken) {
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      }

      setError("");

      try {
        const response = await fetch(
          `${API_URL}/orders`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to fetch orders."
          );
        }

        const orderData = Array.isArray(data)
          ? data
          : Array.isArray(data?.orders)
          ? data.orders
          : [];

        setOrders(orderData);
      } catch (err) {
        console.error(
          "Fetch orders error:",
          err
        );

        setError(
          err?.message ||
            "Unable to load orders."
        );
      } finally {
        if (isRefresh) {
          setRefreshing(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    if (authLoading || !token) {
      return;
    }

    fetchOrders(token);
  }, [authLoading, token, fetchOrders]);

  // ==========================================================
  // NORMALIZE ORDER DATA
  // ==========================================================

  const normalizedOrders = useMemo(() => {
    return orders.map((order) => {

      const id =
        order._id ||
        order.id ||
        "";


      // --------------------------------------------------------
      // CUSTOMER
      // --------------------------------------------------------

      const customer =
        order.user ||
        order.customer ||
        {};


      const customerName =
        customer.name ||
        order.customerName ||
        "Unknown customer";


      const customerEmail =
        customer.email ||
        order.customerEmail ||
        "No email";


      const customerPhone =
        customer.phone ||
        order.customerPhone ||
        "No phone";


      // --------------------------------------------------------
      // ITEMS
      // --------------------------------------------------------

      const items =
        Array.isArray(order.items)
          ? order.items
          : Array.isArray(order.products)
          ? order.products
          : [];


      const itemCount = items.reduce(
        (total, item) =>
          total +
          Number(
            item.quantity ||
              item.qty ||
              1
          ),
        0
      );


      const productNames = items
        .map(
          (item) =>
            item.name ||
            item.product?.name ||
            "Product"
        )
        .join(", ");


      // --------------------------------------------------------
      // TOTAL
      // --------------------------------------------------------

      const total =
        Number(
          order.total ??
            order.totalAmount ??
            order.amount ??
            0
        ) || 0;


      // --------------------------------------------------------
      // STATUS
      // --------------------------------------------------------

      const status =
        order.status ||
        order.orderStatus ||
        "Pending";


      // --------------------------------------------------------
      // PAYMENT
      // --------------------------------------------------------

      const paymentMethod =
        order.paymentMethod ||
        order.payment?.method ||
        "Unknown";


      const paymentStatus =
        order.paymentStatus ||
        order.payment?.status ||
        "Pending";


      // --------------------------------------------------------
      // ADDRESS
      // --------------------------------------------------------

      const shippingAddress =
        order.shippingAddress ||
        order.address ||
        {};

      const city =
        shippingAddress.city ||
        order.city ||
        "";

      const state =
        shippingAddress.state ||
        order.state ||
        "";

      const pincode =
        shippingAddress.pincode ||
        shippingAddress.zipCode ||
        order.pincode ||
        "";

      const address =
        shippingAddress.address ||
        shippingAddress.street ||
        order.address ||
        "";


      // --------------------------------------------------------
      // DATE
      // --------------------------------------------------------

      const createdAt =
        order.createdAt ||
        order.orderDate ||
        order.date;


      const formattedDate =
        createdAt
          ? new Date(
              createdAt
            ).toLocaleDateString(
              "en-IN",
              {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }
            )
          : "—";


      const formattedTime =
        createdAt
          ? new Date(
              createdAt
            ).toLocaleTimeString(
              "en-IN",
              {
                hour: "2-digit",
                minute: "2-digit",
              }
            )
          : "";


      return {
        id,

        customerName,
        customerEmail,
        customerPhone,

        items,
        itemCount,
        productNames,

        total,

        status,

        paymentMethod,
        paymentStatus,

        address,
        city,
        state,
        pincode,

        formattedDate,
        formattedTime,
      };
    });
  }, [orders]);


  // ==========================================================
  // SEARCH + FILTER
  // ==========================================================

  const filteredOrders = useMemo(() => {

    const query =
      search.trim().toLowerCase();

    return normalizedOrders.filter(
      (order) => {

        const matchesSearch =
          order.id
            .toLowerCase()
            .includes(query) ||

          order.customerName
            .toLowerCase()
            .includes(query) ||

          order.customerEmail
            .toLowerCase()
            .includes(query) ||

          order.productNames
            .toLowerCase()
            .includes(query);


        const matchesStatus =
          statusFilter === "All" ||
          order.status === statusFilter;


        return (
          matchesSearch &&
          matchesStatus
        );
      }
    );
  }, [
    normalizedOrders,
    search,
    statusFilter,
  ]);


  // ==========================================================
  // STATISTICS
  // ==========================================================

  const totalOrders =
    normalizedOrders.length;


  const pendingOrders =
    normalizedOrders.filter(
      (order) =>
        order.status === "Pending"
    ).length;


  const processingOrders =
    normalizedOrders.filter(
      (order) =>
        order.status ===
        "Processing"
    ).length;


  const deliveredOrders =
    normalizedOrders.filter(
      (order) =>
        order.status ===
        "Delivered"
    ).length;


  const totalRevenue =
    normalizedOrders.reduce(
      (total, order) =>
        total + order.total,
      0
    );


  // ==========================================================
  // UPDATE ORDER STATUS
  // ==========================================================

  const updateOrder = async (
    updatedOrder
  ) => {

    if (!updatedOrder?.id) {
      setError(
        "Order ID is missing."
      );

      return false;
    }


    try {

      setError("");

      const response = await fetch(
        `${API_URL}/orders/${updatedOrder.id}/status`,
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            status:
              updatedOrder.status,

            paymentStatus:
              updatedOrder.paymentStatus,
          }),
        }
      );


      const data =
        await response.json();


      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to update order."
        );
      }


      const updated =
        data.order || data;


      setOrders((current) =>
        current.map((order) => {

          const orderId =
            order._id ||
            order.id;

          if (
            orderId !==
            updatedOrder.id
          ) {
            return order;
          }


          return {
            ...order,
            ...updated,
          };
        })
      );


      setEditingOrder(null);

      return true;

    } catch (err) {

      console.error(
        "Update order error:",
        err
      );

      setError(
        err.message ||
          "Unable to update order."
      );

      return false;
    }
  };


  // ==========================================================
  // DELETE ORDER
  // ==========================================================

  const deleteOrder = async (
    order
  ) => {

    if (!order?.id) {
      setError(
        "Order ID is missing."
      );

      return;
    }


    const confirmed =
      window.confirm(
        `Delete order #${order.id.slice(
          -6
        )}?`
      );


    if (!confirmed) return;


    try {

      setError("");

      const response =
        await fetch(
          `${API_URL}/orders/${order.id}`,
          {
            method: "DELETE",

            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );


      const data =
        await response.json();


      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to delete order."
        );
      }


      setOrders((current) =>
        current.filter(
          (item) =>
            (item._id || item.id) !==
            order.id
        )
      );


      setSelectedOrder(null);

    } catch (err) {

      console.error(
        "Delete order error:",
        err
      );

      setError(
        err.message ||
          "Unable to delete order."
      );
    }
  };


  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <main className="min-h-screen bg-[#f0ddbc] text-[#411900]">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <section className="px-5 md:px-8 xl:px-10 py-8 md:py-10">

        <div className="max-w-[1600px] mx-auto">


          <button
            type="button"
            onClick={() =>
              navigate(-1)
            }
            className="
              group
              flex
              items-center
              gap-3
              text-xs
              uppercase
              tracking-[0.18em]
              opacity-60
              hover:opacity-100
              transition-opacity
              mb-10
            "
          >

            <ArrowLeft
              size={17}
              strokeWidth={1.3}
              className="
                transition-transform
                duration-300
                group-hover:-translate-x-1
              "
            />

            Back

          </button>


          <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-7">

            <div>

              <p className="text-[10px] uppercase tracking-[0.3em] opacity-45">
                Admin / Orders
              </p>

              <h1 className="mt-4 text-4xl md:text-6xl font-light leading-[0.9] tracking-[-0.04em]">

                Order
                <br />

                <span className="italic">
                  management.
                </span>

              </h1>

              <p className="max-w-xl mt-6 text-sm md:text-base leading-relaxed opacity-60">
                View placed orders, customer information,
                payments and order status.
              </p>

            </div>


            <button
              type="button"
              onClick={() =>
                fetchOrders(token, true)
              }
              disabled={refreshing}
              className="
                flex
                items-center
                justify-center
                gap-3
                border
                border-[#411900]/20
                px-5
                py-3
                text-sm
                w-fit
                hover:bg-[#411900]
                hover:text-[#f0ddbc]
                transition-colors
                disabled:opacity-50
              "
            >

              <RefreshCw
                size={16}
                strokeWidth={1.3}
                className={
                  refreshing
                    ? "animate-spin"
                    : ""
                }
              />

              {refreshing
                ? "Refreshing..."
                : "Refresh"}

            </button>

          </div>


          {/* ERROR */}

          {error && (
            <div className="mt-7 border border-red-900/20 bg-red-900/5 px-5 py-4 flex items-start justify-between gap-5">

              <p className="text-sm text-red-900">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  setError("")
                }
              >

                <X
                  size={17}
                  strokeWidth={1.3}
                />

              </button>

            </div>
          )}


          {/* ==================================================
              STATS
          ================================================== */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mt-10">

            <StatCard
              label="Total orders"
              value={totalOrders}
              icon={ShoppingBag}
            />

            <StatCard
              label="Pending"
              value={pendingOrders}
              icon={CalendarDays}
            />

            <StatCard
              label="Processing"
              value={processingOrders}
              icon={ShoppingBag}
            />

            <StatCard
              label="Delivered"
              value={deliveredOrders}
              icon={ShoppingBag}
            />

            <StatCard
              label="Revenue"
              value={`₹${totalRevenue.toLocaleString(
                "en-IN"
              )}`}
              icon={IndianRupee}
            />

          </div>

        </div>
      </section>


      {/* ======================================================
          SEARCH / FILTER
      ====================================================== */}

      <section className="px-5 md:px-8 xl:px-10 pb-6">

        <div className="max-w-[1600px] mx-auto">

          <div className="flex flex-col md:flex-row gap-4">

            {/* SEARCH */}

            <div className="relative flex-1">

              <Search
                size={17}
                strokeWidth={1.3}
                className="absolute left-0 top-1/2 -translate-y-1/2 opacity-45"
              />

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search by order ID, customer or product..."
                className="
                  w-full
                  bg-transparent
                  border-b
                  border-[#411900]/25
                  py-3
                  pl-7
                  pr-3
                  text-sm
                  outline-none
                  placeholder:text-[#411900]/35
                  focus:border-[#411900]
                "
              />

            </div>


            {/* FILTER */}

            <button
              type="button"
              onClick={() =>
                setShowFilters(
                  (prev) => !prev
                )
              }
              className="
                flex
                items-center
                justify-center
                gap-2
                border
                border-[#411900]/20
                px-5
                py-3
                text-sm
                md:w-36
              "
            >

              <Filter
                size={16}
                strokeWidth={1.3}
              />

              Filters

            </button>


            {/* STATUS */}

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value
                )
              }
              className="
                bg-transparent
                border
                border-[#411900]/20
                px-4
                py-3
                text-sm
                outline-none
                cursor-pointer
                md:w-44
              "
            >

              <option value="All">
                All orders
              </option>

              <option value="Pending">
                Pending
              </option>

              <option value="Processing">
                Processing
              </option>

              <option value="Shipped">
                Shipped
              </option>

              <option value="Delivered">
                Delivered
              </option>

              <option value="Cancelled">
                Cancelled
              </option>

            </select>

          </div>


          {showFilters && (
            <div className="mt-5 border border-[#411900]/15 p-5">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-[10px] uppercase tracking-[0.18em] opacity-45">
                    Current filter
                  </p>

                  <p className="text-sm mt-2">
                    Status:{" "}
                    {statusFilter}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter(
                      "All"
                    )
                  }
                  className="text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                >
                  Clear
                </button>

              </div>

            </div>
          )}

        </div>

      </section>


      {/* ======================================================
          ORDER TABLE
      ====================================================== */}

      <section className="px-5 md:px-8 xl:px-10 pb-12">

        <div className="max-w-[1600px] mx-auto border border-[#411900]/15">

          <div className="p-5 md:p-7 border-b border-[#411900]/15 flex justify-between items-end">

            <div>

              <p className="text-[10px] uppercase tracking-[0.18em] opacity-45">
                Orders
              </p>

              <h2 className="text-2xl md:text-3xl font-light mt-2">
                Recent orders
              </h2>

            </div>

            <p className="text-xs opacity-45">
              {filteredOrders.length}{" "}
              result
              {filteredOrders.length !==
              1
                ? "s"
                : ""}
            </p>

          </div>


          {/* ==================================================
              DESKTOP
          ================================================== */}

          <div className="hidden lg:block overflow-x-auto">

            <table className="w-full border-collapse">

              <thead>

                <tr className="border-b border-[#411900]/10 text-[9px] uppercase tracking-[0.18em] opacity-45">

                  <th className="text-left px-6 py-4 font-normal">
                    Order
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Customer
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Items
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Amount
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Payment
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Status
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Date
                  </th>

                  <th />

                </tr>

              </thead>


              <tbody>

                {filteredOrders.map(
                  (order) => (

                    <tr
                      key={order.id}
                      className="
                        border-b
                        border-[#411900]/10
                        hover:bg-[#411900]/5
                        transition-colors
                      "
                    >

                      {/* ORDER */}

                      <td className="px-6 py-5">

                        <p className="text-sm font-medium">
                          #
                          {order.id
                            ? order.id.slice(
                                -8
                              )
                            : "—"}
                        </p>

                        <p className="text-[10px] opacity-40 mt-1">
                          {order.itemCount}{" "}
                          item
                          {order.itemCount !==
                          1
                            ? "s"
                            : ""}
                        </p>

                      </td>


                      {/* CUSTOMER */}

                      <td className="px-6 py-5">

                        <div className="flex items-center gap-3">

                          <Avatar
                            name={
                              order.customerName
                            }
                          />

                          <div>

                            <p className="text-sm">
                              {order.customerName}
                            </p>

                            <p className="text-[10px] opacity-45 mt-1">
                              {order.customerEmail}
                            </p>

                          </div>

                        </div>

                      </td>


                      {/* ITEMS */}

                      <td className="px-6 py-5 max-w-64">

                        <p className="text-sm truncate">
                          {order.productNames ||
                            "No items"}
                        </p>

                        <p className="text-[10px] opacity-45 mt-1">
                          {order.itemCount}{" "}
                          total items
                        </p>

                      </td>


                      {/* AMOUNT */}

                      <td className="px-6 py-5 text-sm">
                        ₹{order.total.toLocaleString(
                          "en-IN"
                        )}
                      </td>


                      {/* PAYMENT */}

                      <td className="px-6 py-5">

                        <p className="text-xs">
                          {order.paymentMethod}
                        </p>

                        <p
                          className={`
                            text-[9px]
                            uppercase
                            tracking-widest
                            mt-1
                            ${
                              order.paymentStatus ===
                              "Paid"
                                ? "text-green-900"
                                : "text-yellow-900"
                            }
                          `}
                        >
                          {order.paymentStatus}
                        </p>

                      </td>


                      {/* STATUS */}

                      <td className="px-6 py-5">

                        <OrderStatus
                          status={
                            order.status
                          }
                        />

                      </td>


                      {/* DATE */}

                      <td className="px-6 py-5">

                        <p className="text-xs">
                          {order.formattedDate}
                        </p>

                        <p className="text-[10px] opacity-40 mt-1">
                          {order.formattedTime}
                        </p>

                      </td>


                      {/* ACTIONS */}

                      <td className="px-6 py-5">

                        <OrderActions
                          onView={() =>
                            setSelectedOrder(
                              order
                            )
                          }
                          onEdit={() =>
                            setEditingOrder(
                              order
                            )
                          }
                          onDelete={() =>
                            deleteOrder(
                              order
                            )
                          }
                        />

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>


          {/* ==================================================
              MOBILE
          ================================================== */}

          <div className="lg:hidden">

            {filteredOrders.map(
              (order) => (

                <article
                  key={order.id}
                  className="
                    p-5
                    md:p-6
                    border-b
                    border-[#411900]/10
                  "
                >

                  <div className="flex items-start justify-between gap-4">

                    <div>

                      <p className="text-[10px] uppercase tracking-[0.15em] opacity-40">
                        Order #
                        {order.id
                          ? order.id.slice(
                              -8
                            )
                          : "—"}
                      </p>

                      <h3 className="text-base mt-2">
                        {order.customerName}
                      </h3>

                      <p className="text-xs opacity-45 mt-1">
                        {order.customerEmail}
                      </p>

                    </div>

                    <OrderActions
                      onView={() =>
                        setSelectedOrder(
                          order
                        )
                      }
                      onEdit={() =>
                        setEditingOrder(
                          order
                        )
                      }
                      onDelete={() =>
                        deleteOrder(
                          order
                        )
                      }
                    />

                  </div>


                  <div className="mt-6">

                    <p className="text-sm">
                      {order.productNames ||
                        "No items"}
                    </p>

                    <p className="text-xs opacity-45 mt-1">
                      {order.itemCount}{" "}
                      item
                      {order.itemCount !==
                      1
                        ? "s"
                        : ""}
                    </p>

                  </div>


                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-6">

                    <OrderMiniData
                      label="Amount"
                      value={`₹${order.total.toLocaleString(
                        "en-IN"
                      )}`}
                    />

                    <OrderMiniData
                      label="Payment"
                      value={
                        order.paymentStatus
                      }
                    />

                    <OrderMiniData
                      label="Date"
                      value={
                        order.formattedDate
                      }
                    />

                    <div>

                      <p className="text-[9px] uppercase tracking-[0.15em] opacity-40 mb-2">
                        Status
                      </p>

                      <OrderStatus
                        status={
                          order.status
                        }
                      />

                    </div>

                  </div>

                </article>

              )
            )}

          </div>


          {/* EMPTY */}

          {filteredOrders.length === 0 && (
            <div className="py-20 text-center">

              <ShoppingBag
                size={28}
                strokeWidth={1.2}
                className="mx-auto opacity-30"
              />

              <p className="mt-5 text-sm opacity-50">
                No orders found.
              </p>

              {(search ||
                statusFilter !==
                  "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter(
                      "All"
                    );
                  }}
                  className="mt-4 text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                >
                  Clear search
                </button>
              )}

            </div>
          )}


          {/* PAGINATION */}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 md:p-6">

            <p className="text-xs opacity-45">
              Showing{" "}
              {filteredOrders.length}{" "}
              of{" "}
              {normalizedOrders.length}
            </p>

            <div className="flex gap-2">

              <button
                type="button"
                disabled
                className="
                  w-9
                  h-9
                  border
                  border-[#411900]/15
                  flex
                  items-center
                  justify-center
                  opacity-30
                "
              >
                <ChevronLeft
                  size={16}
                  strokeWidth={1.3}
                />
              </button>

              <span
                className="
                  w-9
                  h-9
                  bg-[#411900]
                  text-[#f0ddbc]
                  flex
                  items-center
                  justify-center
                  text-xs
                "
              >
                1
              </span>

              <button
                type="button"
                disabled
                className="
                  w-9
                  h-9
                  border
                  border-[#411900]/15
                  flex
                  items-center
                  justify-center
                  opacity-30
                "
              >
                <ChevronRight
                  size={16}
                  strokeWidth={1.3}
                />
              </button>

            </div>

          </div>

        </div>

      </section>


      {/* ======================================================
          DETAILS DRAWER
      ====================================================== */}

      {selectedOrder && (
        <OrderDrawer
          order={selectedOrder}
          onClose={() =>
            setSelectedOrder(null)
          }
          onEdit={() => {
            setEditingOrder(
              selectedOrder
            );

            setSelectedOrder(null);
          }}
          onDelete={() =>
            deleteOrder(
              selectedOrder
            )
          }
        />
      )}


      {/* ======================================================
          EDIT ORDER
      ====================================================== */}

      {editingOrder && (
        <EditOrderModal
          order={editingOrder}
          onClose={() =>
            setEditingOrder(null)
          }
          onSave={updateOrder}
        />
      )}

    </main>
  );
};


// ============================================================
// STAT CARD
// ============================================================

const StatCard = ({
  label,
  value,
  icon: Icon,
}) => {
  return (
    <div className="border border-[#411900]/15 p-5 md:p-6">

      <div className="flex justify-between items-start">

        <div>

          <p className="text-[9px] uppercase tracking-[0.18em] opacity-45">
            {label}
          </p>

          <p className="mt-5 text-2xl md:text-3xl font-light">
            {value}
          </p>

        </div>

        <div className="w-10 h-10 border border-[#411900]/15 flex items-center justify-center">

          <Icon
            size={18}
            strokeWidth={1.2}
          />

        </div>

      </div>

    </div>
  );
};


// ============================================================
// AVATAR
// ============================================================

const Avatar = ({ name }) => {

  const initials =
    name
      ?.split(" ")
      .filter(Boolean)
      .map(
        (word) => word[0]
      )
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";

  return (
    <div className="w-10 h-10 rounded-full bg-[#411900] text-[#f0ddbc] flex items-center justify-center text-xs shrink-0">
      {initials}
    </div>
  );
};


// ============================================================
// STATUS
// ============================================================

const OrderStatus = ({
  status,
}) => {

  const styles = {
    Pending:
      "bg-yellow-900/10 text-yellow-900",

    Processing:
      "bg-blue-900/10 text-blue-900",

    Shipped:
      "bg-purple-900/10 text-purple-900",

    Delivered:
      "bg-green-900/10 text-green-900",

    Cancelled:
      "bg-red-900/10 text-red-900",
  };

  return (
    <span
      className={`
        inline-flex
        px-3
        py-1.5
        text-[9px]
        uppercase
        tracking-widest
        ${
          styles[status] ||
          "bg-[#411900]/10 text-[#411900]/60"
        }
      `}
    >
      {status}
    </span>
  );
};


// ============================================================
// ORDER ACTIONS
// ============================================================

const OrderActions = ({
  onView,
  onEdit,
  onDelete,
}) => {

  const [open, setOpen] =
    useState(false);

  return (
    <div className="relative">

      <button
        type="button"
        onClick={() =>
          setOpen(
            (prev) => !prev
          )
        }
        className="
          w-9
          h-9
          flex
          items-center
          justify-center
          border
          border-[#411900]/15
          hover:bg-[#411900]
          hover:text-[#f0ddbc]
          transition-colors
        "
      >
        <MoreHorizontal
          size={17}
          strokeWidth={1.3}
        />
      </button>


      {open && (
        <div className="absolute right-0 top-11 z-30 w-48 bg-[#f0ddbc] border border-[#411900]/15 shadow-xl p-1">

          <button
            type="button"
            onClick={() => {
              onView();
              setOpen(false);
            }}
            className="
              w-full
              flex
              items-center
              gap-3
              px-3
              py-2.5
              text-sm
              text-left
              hover:bg-[#411900]
              hover:text-[#f0ddbc]
            "
          >

            <Eye
              size={15}
              strokeWidth={1.3}
            />

            View details

          </button>


          <button
            type="button"
            onClick={() => {
              onEdit();
              setOpen(false);
            }}
            className="
              w-full
              flex
              items-center
              gap-3
              px-3
              py-2.5
              text-sm
              text-left
              hover:bg-[#411900]
              hover:text-[#f0ddbc]
            "
          >

            <Pencil
              size={15}
              strokeWidth={1.3}
            />

            Update order

          </button>


          <button
            type="button"
            onClick={() => {
              onDelete();
              setOpen(false);
            }}
            className="
              w-full
              flex
              items-center
              gap-3
              px-3
              py-2.5
              text-sm
              text-left
              text-red-800
              hover:bg-red-800
              hover:text-white
            "
          >

            <Trash2
              size={15}
              strokeWidth={1.3}
            />

            Delete

          </button>

        </div>
      )}

    </div>
  );
};


// ============================================================
// MINI DATA
// ============================================================

const OrderMiniData = ({
  label,
  value,
}) => {
  return (
    <div>

      <p className="text-[9px] uppercase tracking-[0.15em] opacity-40 mb-2">
        {label}
      </p>

      <p className="text-sm wrap-break-words">
        {value}
      </p>

    </div>
  );
};


// ============================================================
// ORDER DRAWER
// ============================================================

const OrderDrawer = ({
  order,
  onClose,
  onEdit,
  onDelete,
}) => {

  const location =
    order.city ||
    order.state
      ? `${order.city}${
          order.city &&
          order.state
            ? ", "
            : ""
        }${order.state}${
          order.pincode
            ? ` - ${order.pincode}`
            : ""
        }`
      : "Not available";


  return (
    <div className="fixed inset-0 z-100">

      <button
        type="button"
        aria-label="Close order details"
        onClick={onClose}
        className="absolute inset-0 bg-[#411900]/35"
      />


      <aside className="absolute right-0 top-0 h-full w-full max-w-xl bg-[#f0ddbc] text-[#411900] overflow-y-auto shadow-2xl">

        <div className="p-6 md:p-8">

          {/* HEADER */}

          <div className="flex justify-between items-start gap-5">

            <div>

              <p className="text-[10px] uppercase tracking-[0.2em] opacity-45">
                Order details
              </p>

              <h2 className="text-3xl md:text-4xl font-light mt-3">
                #
                {order.id
                  ? order.id.slice(
                      -8
                    )
                  : "—"}
              </h2>

            </div>


            <button
              type="button"
              onClick={onClose}
              className="
                w-10
                h-10
                border
                border-[#411900]/15
                flex
                items-center
                justify-center
                shrink-0
              "
            >
              <X
                size={18}
                strokeWidth={1.3}
              />
            </button>

          </div>


          {/* STATUS */}

          <div className="mt-7">

            <OrderStatus
              status={
                order.status
              }
            />

          </div>


          {/* CUSTOMER */}

          <div className="mt-10 pb-7 border-b border-[#411900]/15">

            <p className="text-[10px] uppercase tracking-[0.18em] opacity-45 mb-5">
              Customer
            </p>

            <div className="flex items-center gap-4">

              <Avatar
                name={
                  order.customerName
                }
              />

              <div>

                <p className="text-lg">
                  {order.customerName}
                </p>

                <p className="text-xs opacity-50 mt-1">
                  {order.customerEmail}
                </p>

              </div>

            </div>

          </div>


          {/* CONTACT */}

          <div className="border-b border-[#411900]/15">

            <DetailRow
              icon={Mail}
              label="Email"
              value={
                order.customerEmail
              }
            />

            <DetailRow
              icon={Phone}
              label="Phone"
              value={
                order.customerPhone
              }
            />

            <DetailRow
              icon={MapPin}
              label="Address"
              value={
                order.address ||
                location
              }
            />

            <DetailRow
              icon={CalendarDays}
              label="Ordered"
              value={`${order.formattedDate} ${order.formattedTime}`}
            />

          </div>


          {/* ITEMS */}

          <div className="py-7 border-b border-[#411900]/15">

            <p className="text-[10px] uppercase tracking-[0.18em] opacity-45 mb-5">
              Items
            </p>

            <div className="space-y-5">

              {order.items.length >
              0 ? (
                order.items.map(
                  (item, index) => {

                    const itemName =
                      item.name ||
                      item.product?.name ||
                      "Product";

                    const quantity =
                      item.quantity ||
                      item.qty ||
                      1;

                    const price =
                      Number(
                        item.price ||
                          item.product?.price ||
                          0
                      );

                    return (
                      <div
                        key={
                          item._id ||
                          item.id ||
                          index
                        }
                        className="flex justify-between gap-5"
                      >

                        <div>

                          <p className="text-sm">
                            {itemName}
                          </p>

                          <p className="text-xs opacity-45 mt-1">
                            Qty:{" "}
                            {quantity}
                          </p>

                        </div>

                        <p className="text-sm whitespace-nowrap">
                          ₹{(
                            price *
                            quantity
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </p>

                      </div>
                    );
                  }
                )
              ) : (
                <p className="text-sm opacity-50">
                  No item information available.
                </p>
              )}

            </div>

          </div>


          {/* PAYMENT */}

          <div className="py-7 border-b border-[#411900]/15">

            <p className="text-[10px] uppercase tracking-[0.18em] opacity-45 mb-5">
              Payment
            </p>

            <div className="grid grid-cols-2 gap-5">

              <div>

                <p className="text-[9px] uppercase tracking-[0.15em] opacity-40">
                  Method
                </p>

                <p className="text-sm mt-2">
                  {order.paymentMethod}
                </p>

              </div>

              <div>

                <p className="text-[9px] uppercase tracking-[0.15em] opacity-40">
                  Status
                </p>

                <p className="text-sm mt-2">
                  {order.paymentStatus}
                </p>

              </div>

            </div>

          </div>


          {/* TOTAL */}

          <div className="py-7 flex justify-between items-end">

            <span className="text-sm uppercase tracking-[0.15em]">
              Total
            </span>

            <span className="text-3xl font-light">
              ₹{order.total.toLocaleString(
                "en-IN"
              )}
            </span>

          </div>


          {/* ACTIONS */}

          <div className="grid grid-cols-2 gap-3">

            <button
              type="button"
              onClick={onEdit}
              className="
                flex
                items-center
                justify-center
                gap-2
                border
                border-[#411900]/25
                py-4
                text-sm
                hover:bg-[#411900]
                hover:text-[#f0ddbc]
                transition-colors
              "
            >

              <Pencil
                size={16}
                strokeWidth={1.3}
              />

              Update

            </button>


            <button
              type="button"
              onClick={onDelete}
              className="
                flex
                items-center
                justify-center
                gap-2
                bg-red-900
                text-[#f0ddbc]
                py-4
                text-sm
                hover:bg-red-950
                transition-colors
              "
            >

              <Trash2
                size={16}
                strokeWidth={1.3}
              />

              Delete

            </button>

          </div>

        </div>

      </aside>

    </div>
  );
};


// ============================================================
// DETAIL ROW
// ============================================================

const DetailRow = ({
  icon: Icon,
  label,
  value,
}) => {
  return (
    <div className="grid grid-cols-[32px_90px_1fr] gap-3 items-start py-5 border-b border-[#411900]/10">

      <Icon
        size={17}
        strokeWidth={1.2}
        className="opacity-50"
      />

      <span className="text-[10px] uppercase tracking-[0.15em] opacity-45">
        {label}
      </span>

      <span className="text-sm wrap-break-words">
        {value || "Not available"}
      </span>

    </div>
  );
};


// ============================================================
// EDIT ORDER MODAL
// ============================================================

const EditOrderModal = ({
  order,
  onClose,
  onSave,
}) => {

  const [status, setStatus] =
    useState(
      order.status || "Pending"
    );

  const [paymentStatus, setPaymentStatus] =
    useState(
      order.paymentStatus ||
        "Pending"
    );

  const [saving, setSaving] =
    useState(false);


  const handleSubmit = async (
    e
  ) => {

    e.preventDefault();

    setSaving(true);

    try {

      await onSave({
        ...order,
        status,
        paymentStatus,
      });

    } finally {

      setSaving(false);

    }
  };


  return (
    <div className="fixed inset-0 z-110 flex items-center justify-center px-5">

      <button
        type="button"
        onClick={onClose}
        aria-label="Close edit order"
        className="absolute inset-0 bg-[#411900]/40"
      />


      <div className="relative w-full max-w-lg bg-[#f0ddbc] border border-[#411900]/15 shadow-2xl">

        {/* HEADER */}

        <div className="flex justify-between items-start p-6 md:p-8 border-b border-[#411900]/15">

          <div>

            <p className="text-[10px] uppercase tracking-[0.2em] opacity-45">
              Order management
            </p>

            <h2 className="text-3xl font-light mt-2">
              Update order
            </h2>

          </div>

          <button
            type="button"
            onClick={onClose}
            className="
              w-10
              h-10
              border
              border-[#411900]/15
              flex
              items-center
              justify-center
            "
          >
            <X
              size={18}
              strokeWidth={1.3}
            />
          </button>

        </div>


        <form
          onSubmit={handleSubmit}
          className="p-6 md:p-8 space-y-7"
        >

          {/* STATUS */}

          <div>

            <label className="block text-[10px] uppercase tracking-[0.18em] opacity-45 mb-3">
              Order status
            </label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(
                  e.target.value
                )
              }
              className="
                w-full
                bg-transparent
                border-b
                border-[#411900]/25
                py-3
                outline-none
              "
            >

              <option value="Pending">
                Pending
              </option>

              <option value="Processing">
                Processing
              </option>

              <option value="Shipped">
                Shipped
              </option>

              <option value="Delivered">
                Delivered
              </option>

              <option value="Cancelled">
                Cancelled
              </option>

            </select>

          </div>


          {/* PAYMENT STATUS */}

          <div>

            <label className="block text-[10px] uppercase tracking-[0.18em] opacity-45 mb-3">
              Payment status
            </label>

            <select
              value={paymentStatus}
              onChange={(e) =>
                setPaymentStatus(
                  e.target.value
                )
              }
              className="
                w-full
                bg-transparent
                border-b
                border-[#411900]/25
                py-3
                outline-none
              "
            >

              <option value="Pending">
                Pending
              </option>

              <option value="Paid">
                Paid
              </option>

              <option value="Failed">
                Failed
              </option>

              <option value="Refunded">
                Refunded
              </option>

            </select>

          </div>


          {/* INFO */}

          <div className="border border-[#411900]/10 p-4">

            <p className="text-[9px] uppercase tracking-[0.15em] opacity-40">
              Customer
            </p>

            <p className="text-sm mt-2">
              {order.customerName}
            </p>

            <p className="text-xs opacity-45 mt-1">
              Order #
              {order.id
                ? order.id.slice(
                    -8
                  )
                : "—"}
            </p>

          </div>


          {/* BUTTONS */}

          <div className="flex justify-end gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="
                px-5
                py-3
                border
                border-[#411900]/20
                text-sm
                disabled:opacity-50
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="
                px-6
                py-3
                bg-[#411900]
                text-[#f0ddbc]
                text-sm
                disabled:opacity-50
              "
            >
              {saving
                ? "Saving..."
                : "Save changes"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};


export default AdminOrders;