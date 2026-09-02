// AdminDashboard.jsx

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ShoppingBag,
  Users,
  Boxes,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  IndianRupee,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";

import {
  getProducts,
} from "../../services/api";

const API_URL = import.meta.env.VITE_API_URL;


// =========================================================
// FETCH ADMIN CUSTOMERS
// Backend: GET /api/admin/users
// =========================================================

const fetchAdminCustomers = async (token) => {
  const response = await fetch(
    `${API_URL}/admin/users`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch customers"
    );
  }

  return Array.isArray(data)
    ? data
    : Array.isArray(data.users)
      ? data.users
      : Array.isArray(data.customers)
        ? data.customers
        : Array.isArray(data.data)
          ? data.data
          : [];
};


// =========================================================
// FETCH ADMIN ORDERS
// IMPORTANT:
// Change this endpoint to the actual endpoint used
// by your AdminOrders page/backend.
// =========================================================

const fetchAdminOrders = async (token) => {
  const response = await fetch(
    `${API_URL}/orders`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch orders"
    );
  }

  return Array.isArray(data)
    ? data
    : Array.isArray(data.orders)
      ? data.orders
      : Array.isArray(data.data)
        ? data.data
        : [];
};


/* =========================================================
   HELPERS
========================================================= */

const getArrayFromResponse = (data, keys = []) => {
  if (Array.isArray(data)) {
    return data;
  }

  for (const key of keys) {
    if (Array.isArray(data?.[key])) {
      return data[key];
    }
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
};


const getOrderTotal = (order) => {
  const possibleValues = [
    order?.totalAmount,
    order?.total,
    order?.grandTotal,
    order?.amount,
    order?.price,
  ];

  for (const value of possibleValues) {
    const number = Number(value);

    if (Number.isFinite(number)) {
      return number;
    }
  }

  // Fallback: calculate from order items
  if (Array.isArray(order?.items)) {
    return order.items.reduce((sum, item) => {
      const price = Number(
        item?.price ??
        item?.product?.price ??
        0
      );

      const quantity = Number(
        item?.quantity ?? 1
      );

      return sum + price * quantity;
    }, 0);
  }

  return 0;
};


const getOrderCustomerName = (order) => {
  return (
    order?.user?.name ||
    order?.customer?.name ||
    order?.customerName ||
    order?.name ||
    "Customer"
  );
};


const getOrderCustomerEmail = (order) => {
  return (
    order?.user?.email ||
    order?.customer?.email ||
    order?.email ||
    ""
  );
};


const getOrderProductName = (order) => {
  if (Array.isArray(order?.items) && order.items.length > 0) {
    const firstItem = order.items[0];

    return (
      firstItem?.product?.name ||
      firstItem?.name ||
      firstItem?.productName ||
      (
        order.items.length > 1
          ? `${firstItem?.product?.name || firstItem?.name || "Product"} + ${order.items.length - 1} more`
          : "Product"
      )
    );
  }

  return (
    order?.product?.name ||
    order?.productName ||
    order?.product ||
    "Product"
  );
};


const getOrderDate = (order) => {
  const date =
    order?.createdAt ||
    order?.date ||
    order?.orderDate ||
    order?.created_at;

  if (!date) {
    return "—";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};


const getOrderTimestamp = (order) => {
  const date =
    order?.createdAt ||
    order?.date ||
    order?.orderDate ||
    order?.created_at;

  const timestamp = date
    ? new Date(date).getTime()
    : 0;

  return Number.isFinite(timestamp)
    ? timestamp
    : 0;
};


const getOrderStatus = (order) => {
  return (
    order?.status ||
    order?.orderStatus ||
    "Pending"
  );
};


const getProductStock = (product) => {
  const stock = Number(product?.stock);

  return Number.isFinite(stock)
    ? stock
    : 0;
};


const getProductPrice = (product) => {
  const price = Number(product?.price);

  return Number.isFinite(price)
    ? price
    : 0;
};


const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};


/* =========================================================
   ORDER STATUS
========================================================= */

const OrderStatus = ({ status }) => {
  const normalized = String(status)
    .toLowerCase()
    .replace(/[_-]/g, " ");

  let classes =
    "bg-[#411900]/5 text-[#411900]/60";

  if (
    normalized === "delivered" ||
    normalized === "completed" ||
    normalized === "paid"
  ) {
    classes =
      "bg-green-900/10 text-green-900";
  }

  if (
    normalized === "cancelled" ||
    normalized === "canceled" ||
    normalized === "failed"
  ) {
    classes =
      "bg-red-900/10 text-red-900";
  }

  if (
    normalized === "processing" ||
    normalized === "shipped" ||
    normalized === "pending"
  ) {
    classes =
      "bg-amber-900/10 text-amber-900";
  }

  return (
    <span
      className={`
        inline-flex
        px-2.5
        py-1
        text-[9px]
        uppercase
        tracking-[0.12em]
        ${classes}
      `}
    >
      {status}
    </span>
  );
};


/* =========================================================
   DASHBOARD
========================================================= */

const AdminDashboard = () => {
  const navigate = useNavigate();

  const { token } = useAuth();

  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [
    revenuePeriod,
    setRevenuePeriod,
  ] = useState("30");


  /* =======================================================
     FETCH DASHBOARD DATA
  ======================================================= */

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      if (!token) {
        if (!cancelled) {
          setProducts([]);
          setCustomers([]);
          setOrders([]);
          setLoading(false);
        }

        return;
      }

      try {
        setError("");

        const [
          productsResponse,
          customersResponse,
          ordersResponse,
        ] = await Promise.all([
          getProducts(),
          fetchAdminCustomers(token),
          fetchAdminOrders(token),
        ]);

        if (cancelled) {
          return;
        }

        const productsData =
          getArrayFromResponse(
            productsResponse,
            ["products"]
          );

        const customersData =
          customersResponse;

        const ordersData =
          ordersResponse;

        setProducts(productsData);
        setCustomers(customersData);
        setOrders(ordersData);
      } catch (err) {
        if (!cancelled) {
          console.error(
            "Failed to load dashboard:",
            err
          );

          setError(
            err.message ||
            "Failed to load dashboard data."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [token]);


  /* =======================================================
     SORTED ORDERS
  ======================================================= */

  const sortedOrders = useMemo(() => {
    return [...orders].sort(
      (a, b) =>
        getOrderTimestamp(b) -
        getOrderTimestamp(a)
    );
  }, [orders]);


  /* =======================================================
     TOTAL REVENUE
     
     Cancelled/failed orders are excluded.
  ======================================================= */

  const totalRevenue = useMemo(() => {
    return orders.reduce((sum, order) => {
      const status = String(
        getOrderStatus(order)
      ).toLowerCase();

      if (
        status === "cancelled" ||
        status === "canceled" ||
        status === "failed"
      ) {
        return sum;
      }

      return sum + getOrderTotal(order);
    }, 0);
  }, [orders]);


  /* =======================================================
     LOW STOCK
     
     Products with stock <= 10.
  ======================================================= */

  const lowStockProducts = useMemo(() => {
    return products.filter(
      (product) =>
        getProductStock(product) <= 10
    );
  }, [products]);


  /* =======================================================
     INVENTORY
  ======================================================= */

  const inventoryProducts = useMemo(() => {
    return [...products]
      .sort(
        (a, b) =>
          getProductStock(a) -
          getProductStock(b)
      )
      .slice(0, 4);
  }, [products]);


  /* =======================================================
     RECENT ORDERS
  ======================================================= */

  const recentOrders = useMemo(() => {
    return sortedOrders.slice(0, 6);
  }, [sortedOrders]);


  /* =======================================================
     REVENUE CHANGE
     
     Current month vs previous month.
  ======================================================= */

  const revenueChange = useMemo(() => {
    const now = new Date();

    const currentMonth =
      now.getMonth();

    const currentYear =
      now.getFullYear();

    let currentRevenue = 0;
    let previousRevenue = 0;

    orders.forEach((order) => {
      const timestamp =
        getOrderTimestamp(order);

      if (!timestamp) return;

      const date = new Date(timestamp);

      const status = String(
        getOrderStatus(order)
      ).toLowerCase();

      if (
        status === "cancelled" ||
        status === "canceled" ||
        status === "failed"
      ) {
        return;
      }

      const amount =
        getOrderTotal(order);

      if (
        date.getMonth() === currentMonth &&
        date.getFullYear() === currentYear
      ) {
        currentRevenue += amount;
      }

      const previousMonth =
        currentMonth === 0
          ? 11
          : currentMonth - 1;

      const previousYear =
        currentMonth === 0
          ? currentYear - 1
          : currentYear;

      if (
        date.getMonth() === previousMonth &&
        date.getFullYear() === previousYear
      ) {
        previousRevenue += amount;
      }
    });

    if (previousRevenue === 0) {
      return currentRevenue > 0
        ? 100
        : 0;
    }

    return (
      ((currentRevenue -
        previousRevenue) /
        previousRevenue) *
      100
    );
  }, [orders]);


  /* =======================================================
     ORDER CHANGE
  ======================================================= */

  const orderChange = useMemo(() => {
    const now = new Date();

    const currentMonth =
      now.getMonth();

    const currentYear =
      now.getFullYear();

    const previousMonth =
      currentMonth === 0
        ? 11
        : currentMonth - 1;

    const previousYear =
      currentMonth === 0
        ? currentYear - 1
        : currentYear;

    let currentCount = 0;
    let previousCount = 0;

    orders.forEach((order) => {
      const timestamp =
        getOrderTimestamp(order);

      if (!timestamp) return;

      const date = new Date(timestamp);

      if (
        date.getMonth() === currentMonth &&
        date.getFullYear() === currentYear
      ) {
        currentCount++;
      }

      if (
        date.getMonth() === previousMonth &&
        date.getFullYear() === previousYear
      ) {
        previousCount++;
      }
    });

    if (previousCount === 0) {
      return currentCount > 0
        ? 100
        : 0;
    }

    return (
      ((currentCount -
        previousCount) /
        previousCount) *
      100
    );
  }, [orders]);


  /* =======================================================
     CUSTOMER CHANGE
  ======================================================= */

  const customerChange = 0;


  /* =======================================================
     STATS
  ======================================================= */

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(
        totalRevenue
      ),
      change: `${revenueChange >= 0 ? "+" : ""}${revenueChange.toFixed(1)}%`,
      positive: revenueChange >= 0,
      icon: IndianRupee,
    },

    {
      title: "Total Orders",
      value: orders.length.toLocaleString("en-IN"),
      change: `${orderChange >= 0 ? "+" : ""}${orderChange.toFixed(1)}%`,
      positive: orderChange >= 0,
      icon: ShoppingBag,
    },

    {
      title: "Customers",
      value: customers.length.toLocaleString("en-IN"),
      change:
        customerChange >= 0
          ? `+${customerChange.toFixed(1)}%`
          : `${customerChange.toFixed(1)}%`,
      positive: customerChange >= 0,
      icon: Users,
    },

    {
      title: "Low Stock",
      value:
        lowStockProducts.length.toLocaleString(
          "en-IN"
        ),
      change: "",
      positive: true,
      icon: Boxes,
    },
  ];


  /* =======================================================
     REVENUE CHART
  ======================================================= */

  const chartData = useMemo(() => {
    const days = Number(revenuePeriod);

    const now = new Date();

    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);

      date.setDate(
        now.getDate() - i
      );

      date.setHours(
        0,
        0,
        0,
        0
      );

      const nextDate = new Date(date);

      nextDate.setDate(
        date.getDate() + 1
      );

      const revenue =
        orders.reduce(
          (sum, order) => {
            const timestamp =
              getOrderTimestamp(order);

            if (!timestamp) {
              return sum;
            }

            const status = String(
              getOrderStatus(order)
            ).toLowerCase();

            if (
              status === "cancelled" ||
              status === "canceled" ||
              status === "failed"
            ) {
              return sum;
            }

            if (
              timestamp >= date.getTime() &&
              timestamp < nextDate.getTime()
            ) {
              return (
                sum +
                getOrderTotal(order)
              );
            }

            return sum;
          },
          0
        );

      data.push({
        date,
        revenue,
      });
    }

    // To keep the UI readable, show at most
    // 12 bars.
    const step = Math.ceil(
      data.length / 12
    );

    return data.filter(
      (_, index) =>
        index % step === 0
    );
  }, [orders, revenuePeriod]);


  const maxChartRevenue = Math.max(
    ...chartData.map(
      (item) => item.revenue
    ),
    1
  );


  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0ddbc] text-[#411900]">
        <div className="px-5 md:px-8 xl:px-10 py-16">
          <div className="animate-pulse">
            <div className="h-3 w-24 bg-[#411900]/10 mb-6" />
            <div className="h-12 w-72 bg-[#411900]/10 mb-10" />

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-40 border border-[#411900]/10"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }


  /* =======================================================
     ERROR
  ======================================================= */

  if (error) {
    return (
      <div className="min-h-screen bg-[#f0ddbc] text-[#411900]">
        <div className="px-5 md:px-8 xl:px-10 py-16">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-45">
            Dashboard
          </p>

          <h2 className="mt-4 text-4xl font-light">
            Unable to load
          </h2>

          <p className="mt-4 text-sm opacity-60 max-w-xl">
            {error}
          </p>

          <button
            type="button"
            onClick={() =>
              window.location.reload()
            }
            className="
              mt-7
              bg-[#411900]
              text-[#f0ddbc]
              px-5
              py-3
              text-sm
            "
          >
            Try again
          </button>
        </div>
      </div>
    );
  }


  /* =======================================================
     MAIN
  ======================================================= */

  return (
    <div className="min-h-screen bg-[#f0ddbc] text-[#411900]">

      <main className="min-h-screen">

        <div className="px-5 md:px-8 xl:px-10 py-8 md:py-10">

          {/* =================================================
              INTRO
          ================================================= */}

          <section className="mb-10">

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">

              <div>

                <p className="text-[10px] uppercase tracking-[0.3em] opacity-45">
                  Overview
                </p>

                <h2 className="mt-4 text-4xl md:text-6xl font-light tracking-[-0.04em] leading-[0.9]">
                  Good morning,
                  <br />
                  <span className="italic">
                    Admin.
                  </span>
                </h2>

              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/admin/products/add"
                  )
                }
                className="
                  group
                  flex
                  items-center
                  gap-3
                  bg-[#411900]
                  text-[#f0ddbc]
                  px-5
                  py-3.5
                  text-sm
                  w-fit
                "
              >
                <Plus
                  size={17}
                  strokeWidth={1.3}
                />

                Add product

                <ArrowUpRight
                  size={16}
                  strokeWidth={1.3}
                  className="
                    transition-transform
                    duration-300
                    group-hover:rotate-45
                  "
                />
              </button>

            </div>

          </section>


          {/* =================================================
              STATS
          ================================================= */}

          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">

            {stats.map((stat) => {

              const Icon = stat.icon;

              return (
                <article
                  key={stat.title}
                  onClick={()=>{
                    if (stat.title === "Customers"){
                      navigate("/admin/customers");
                    }
                    if (stat.title === "Total Orders"){
                      navigate("/admin/orders");
                    }
                  }}
                  className="
                    border
                    border-[#411900]/15
                    p-5
                    md:p-6
                    bg-[#f0ddbc]/40
                  "
                >

                  <div className="flex items-start justify-between">

                    <div>

                      <p className="text-[10px] uppercase tracking-[0.18em] opacity-45">
                        {stat.title}
                      </p>

                      <p className="mt-5 text-3xl md:text-4xl font-light tracking-[-0.03em]">
                        {stat.value}
                      </p>

                    </div>

                    <div className="w-10 h-10 border border-[#411900]/15 flex items-center justify-center">
                      <Icon
                        size={18}
                        strokeWidth={1.2}
                      />
                    </div>

                  </div>

                  {stat.change && (
                    <div className="mt-6 flex items-center gap-2">

                      <span
                        className={`
                          flex
                          items-center
                          gap-1
                          text-xs
                          ${stat.positive
                            ? "text-green-800"
                            : "text-red-800"
                          }
                        `}
                      >

                        {stat.positive ? (
                          <ArrowUpRight
                            size={13}
                            strokeWidth={1.4}
                          />
                        ) : (
                          <ArrowDownRight
                            size={13}
                            strokeWidth={1.4}
                          />
                        )}

                        {stat.change}

                      </span>

                      <span className="text-[10px] opacity-35">
                        vs last month
                      </span>

                    </div>
                  )}

                </article>
              );
            })}

          </section>


          {/* =================================================
              REVENUE
          ================================================= */}

          <section className="grid xl:grid-cols-[1fr] gap-6 mb-8">

            <article className="border border-[#411900]/15 p-5 md:p-7">

              <div className="flex items-center justify-between mb-8">

                <div>

                  <p className="text-[10px] uppercase tracking-[0.18em] opacity-45">
                    Revenue
                  </p>

                  <p className="text-2xl font-light mt-2">
                    {formatCurrency(
                      totalRevenue
                    )}
                  </p>

                </div>

                <select
                  value={revenuePeriod}
                  onChange={(e) =>
                    setRevenuePeriod(
                      e.target.value
                    )
                  }
                  className="
                    bg-transparent
                    border
                    border-[#411900]/15
                    px-3
                    py-2
                    text-xs
                    outline-none
                  "
                >
                  <option value="7">
                    Last 7 days
                  </option>

                  <option value="30">
                    Last 30 days
                  </option>

                  <option value="90">
                    Last 90 days
                  </option>
                </select>

              </div>


              {/* Chart */}

              {chartData.length > 0 ? (
                <>
                  <div
                    className="
                      h-64
                      flex
                      items-end
                      gap-2
                      md:gap-3
                      border-b
                      border-l
                      border-[#411900]/15
                      px-3
                    "
                  >

                    {chartData.map(
                      (item, index) => {

                        const height =
                          (item.revenue /
                            maxChartRevenue) *
                          100;

                        return (
                          <div
                            key={`${item.date.toISOString()}-${index}`}
                            className="
                              flex-1
                              flex
                              items-end
                              h-full
                            "
                            title={`${item.date.toLocaleDateString("en-IN")}: ${formatCurrency(item.revenue)}`}
                          >
                            <div
                              className="
                                w-full
                                bg-[#411900]
                                opacity-80
                                hover:opacity-100
                                transition-opacity
                              "
                              style={{
                                height: `${Math.max(
                                  height,
                                  item.revenue > 0
                                    ? 4
                                    : 0
                                )
                                  }%`,
                              }}
                            />
                          </div>
                        );
                      }
                    )}

                  </div>

                  <div className="flex justify-between mt-3 text-[9px] uppercase tracking-[0.15em] opacity-35">

                    <span>
                      {chartData[0]?.date.toLocaleDateString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "short",
                        }
                      )}
                    </span>

                    <span>
                      {chartData[
                        chartData.length - 1
                      ]?.date.toLocaleDateString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "short",
                        }
                      )}
                    </span>

                  </div>
                </>
              ) : (
                <div className="h-64 flex items-center justify-center border-b border-l border-[#411900]/15">

                  <p className="text-sm opacity-40">
                    No revenue data available.
                  </p>

                </div>
              )}

            </article>

          </section>


          {/* =================================================
              RECENT ORDERS
          ================================================= */}

          <section className="border border-[#411900]/15">

            <div className="p-5 md:p-7 border-b border-[#411900]/15">

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">

                <div>

                  <p className="text-[10px] uppercase tracking-[0.18em] opacity-45">
                    Orders
                  </p>

                  <h3 className="text-2xl font-light mt-2">
                    Recent orders
                  </h3>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/admin/orders"
                    )
                  }
                  className="
                    flex
                    items-center
                    gap-2
                    text-xs
                    uppercase
                    tracking-[0.15em]
                    border-b
                    border-[#411900]
                    pb-1
                    w-fit
                  "
                >
                  View all orders

                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.3}
                  />
                </button>

              </div>

            </div>


            {/* Desktop */}

            <div className="hidden md:block overflow-x-auto">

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
                      Product
                    </th>

                    <th className="text-left px-6 py-4 font-normal">
                      Amount
                    </th>

                    <th className="text-left px-6 py-4 font-normal">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 font-normal">
                      Date
                    </th>

                    <th className="px-6 py-4" />

                  </tr>

                </thead>

                <tbody>

                  {recentOrders.map(
                    (order) => {

                      const orderId =
                        order?._id ||
                        order?.id ||
                        "—";

                      return (
                        <tr
                          key={orderId}
                          className="
                            border-b
                            border-[#411900]/10
                            hover:bg-[#411900]/5
                            transition-colors
                          "
                        >

                          <td className="px-6 py-5 text-sm">
                            #{String(
                              orderId
                            ).slice(-8)}
                          </td>

                          <td className="px-6 py-5">

                            <div>

                              <p className="text-sm">
                                {getOrderCustomerName(
                                  order
                                )}
                              </p>

                              <p className="text-[10px] opacity-40 mt-1">
                                {getOrderCustomerEmail(
                                  order
                                )}
                              </p>

                            </div>

                          </td>

                          <td className="px-6 py-5 text-sm opacity-70">
                            {getOrderProductName(
                              order
                            )}
                          </td>

                          <td className="px-6 py-5 text-sm">
                            {formatCurrency(
                              getOrderTotal(
                                order
                              )
                            )}
                          </td>

                          <td className="px-6 py-5">
                            <OrderStatus
                              status={getOrderStatus(
                                order
                              )}
                            />
                          </td>

                          <td className="px-6 py-5 text-xs opacity-50">
                            {getOrderDate(
                              order
                            )}
                          </td>

                          <td className="px-6 py-5">

                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/admin/orders`
                                )
                              }
                              aria-label="View order"
                            >
                              <MoreHorizontal
                                size={18}
                                strokeWidth={1.3}
                              />
                            </button>

                          </td>

                        </tr>
                      );
                    }
                  )}

                </tbody>

              </table>


              {recentOrders.length === 0 && (
                <div className="py-16 text-center">

                  <p className="text-sm opacity-50">
                    No orders found.
                  </p>

                </div>
              )}

            </div>


            {/* Mobile */}

            <div className="md:hidden">

              {recentOrders.map(
                (order) => {

                  const orderId =
                    order?._id ||
                    order?.id ||
                    "—";

                  return (
                    <article
                      key={orderId}
                      className="
                        p-5
                        border-b
                        border-[#411900]/10
                      "
                    >

                      <div className="flex justify-between items-start gap-5">

                        <div>

                          <p className="text-xs opacity-45">
                            #
                            {String(
                              orderId
                            ).slice(-8)}
                          </p>

                          <h4 className="text-base mt-2">
                            {getOrderProductName(
                              order
                            )}
                          </h4>

                          <p className="text-xs opacity-50 mt-1">
                            {getOrderCustomerName(
                              order
                            )}
                          </p>

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              "/admin/orders"
                            )
                          }
                        >
                          <MoreHorizontal
                            size={18}
                            strokeWidth={1.3}
                          />
                        </button>

                      </div>

                      <div className="flex items-center justify-between mt-5">

                        <span className="text-sm">
                          {formatCurrency(
                            getOrderTotal(
                              order
                            )
                          )}
                        </span>

                        <OrderStatus
                          status={getOrderStatus(
                            order
                          )}
                        />

                      </div>

                    </article>
                  );
                }
              )}

              {recentOrders.length === 0 && (
                <div className="py-16 text-center">

                  <p className="text-sm opacity-50">
                    No orders found.
                  </p>

                </div>
              )}

            </div>

          </section>


          {/* =================================================
              INVENTORY
          ================================================= */}

          <section className="mt-8 border border-[#411900]/15">

            <div className="p-5 md:p-7 flex items-center justify-between border-b border-[#411900]/15">

              <div>

                <p className="text-[10px] uppercase tracking-[0.18em] opacity-45">
                  Inventory
                </p>

                <h3 className="text-2xl font-light mt-2">
                  Product overview
                </h3>

              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/admin/products/add"
                  )
                }
                className="
                  text-xs
                  uppercase
                  tracking-[0.15em]
                  border-b
                  border-[#411900]
                  pb-1
                "
              >
                Manage
              </button>

            </div>


            <div className="grid md:grid-cols-2 xl:grid-cols-4">

              {inventoryProducts.map(
                (product) => {

                  const stock =
                    getProductStock(
                      product
                    );

                  const productId =
                    product?._id ||
                    product?.id ||
                    product?.slug ||
                    product?.name;

                  let status = "In Stock";

                  if (stock <= 0) {
                    status =
                      "Out of Stock";
                  } else if (
                    stock <= 10
                  ) {
                    status =
                      "Low Stock";
                  }

                  return (
                    <article
                      key={productId}
                      className="
                        p-5
                        md:p-6
                        border-b
                        xl:border-b-0
                        xl:border-r
                        border-[#411900]/10
                        last:border-r-0
                      "
                    >

                      <div className="flex justify-between items-start">

                        <div>

                          <p className="text-[9px] uppercase tracking-[0.15em] opacity-40">
                            {product?.category?.name ||
                              product?.category ||
                              "Uncategorized"}
                          </p>

                          <h4 className="text-base mt-2">
                            {product?.name ||
                              "Unnamed Product"}
                          </h4>

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              "/admin/products/add"
                            )
                          }
                        >
                          <MoreHorizontal
                            size={17}
                            strokeWidth={1.3}
                          />
                        </button>

                      </div>

                      <p className="mt-5 text-xl font-light">
                        {formatCurrency(
                          getProductPrice(
                            product
                          )
                        )}
                      </p>

                      <div className="mt-5 flex items-center justify-between">

                        <span className="text-xs opacity-50">
                          {stock} units
                        </span>

                        <span
                          className={`
                            text-[9px]
                            uppercase
                            tracking-widest
                            ${status ===
                              "Out of Stock"
                              ? "text-red-800"
                              : status ===
                                "Low Stock"
                                ? "text-amber-800"
                                : "text-green-800"
                            }
                          `}
                        >
                          {status}
                        </span>

                      </div>

                    </article>
                  );
                }
              )}

            </div>


            {inventoryProducts.length === 0 && (
              <div className="py-16 text-center">

                <p className="text-sm opacity-50">
                  No products found.
                </p>

              </div>
            )}

          </section>


          {/* =================================================
              FOOTER
          ================================================= */}

          <footer className="py-10 flex flex-col sm:flex-row justify-between gap-4 text-[10px] uppercase tracking-[0.15em] opacity-35">

            <span>
              Furniture Admin Studio
            </span>

            <span>
              ©{" "}
              {new Date().getFullYear()}{" "}
              Furniture
            </span>

          </footer>

        </div>

      </main>

    </div>
  );
};


export default AdminDashboard;