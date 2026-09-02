import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  X,
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShoppingBag,
  IndianRupee,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";

const API_URL = import.meta.env.VITE_API_URL;


/* =========================================================
   HELPERS
========================================================= */

const getResponseArray = (data, keys = []) => {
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


const getIdString = (value) => {
  if (value == null) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "object") {
    const id =
      value?._id ??
      value?.id ??
      "";

    return id
      ? String(id)
      : "";
  }

  return String(value);
};


const getOrderUserId = (order) => {
  const possibleValues = [
    order?.user,
    order?.userId,
    order?.customer,
    order?.customerId,
    order?.buyer,
    order?.buyerId,
  ];

  for (const value of possibleValues) {
    const id = getIdString(value);

    if (id) {
      return id;
    }
  }

  return "";
};


const getOrderUserEmail = (order) => {
  return (
    order?.user?.email ||
    order?.customer?.email ||
    order?.buyer?.email ||
    order?.email ||
    ""
  )
    .toString()
    .trim()
    .toLowerCase();
};


const getOrderStatus = (order) => {
  return (
    order?.status ||
    order?.orderStatus ||
    "pending"
  )
    .toString()
    .trim()
    .toLowerCase();
};


const isCancelledOrder = (order) => {
  const status = getOrderStatus(order);

  return (
    status === "cancelled" ||
    status === "canceled" ||
    status === "failed"
  );
};


const getOrderTotal = (order) => {
  const directValues = [
    order?.totalAmount,
    order?.grandTotal,
    order?.total,
    order?.amount,
    order?.finalAmount,
    order?.payableAmount,
  ];

  for (const value of directValues) {
    const number = Number(value);

    if (Number.isFinite(number)) {
      return number;
    }
  }

  if (Array.isArray(order?.items)) {
    return order.items.reduce(
      (sum, item) => {
        const price = Number(
          item?.price ??
          item?.unitPrice ??
          item?.product?.price ??
          0
        );

        const quantity = Number(
          item?.quantity ?? 1
        );

        if (
          !Number.isFinite(price) ||
          !Number.isFinite(quantity)
        ) {
          return sum;
        }

        return (
          sum +
          price * quantity
        );
      },
      0
    );
  }

  return 0;
};


const formatCurrency = (amount) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return "₹0";
  }

  return `₹${value.toLocaleString(
    "en-IN",
    {
      maximumFractionDigits: 0,
    }
  )}`;
};



/* =========================================================
   COMPONENT
========================================================= */

const AdminCustomers = () => {
  const { token } = useAuth();

  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("All");
  const [showFilters, setShowFilters] =
    useState(false);

  const [selectedCustomer, setSelectedCustomer] =
    useState(null);

  const [editingCustomer, setEditingCustomer] =
    useState(null);


  /* =========================================================
     FETCH CUSTOMERS
  ========================================================= */

  const fetchCustomers = useCallback(
    async (isRefresh = false) => {
      if (!token) {
        setCustomers([]);
        setOrders([]);
        setLoading(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        /*
          Fetch customers + orders together.

          Customers:
          GET /api/admin/users

          Orders:
          GET /api/orders
        */

        const [
          customersResponse,
          ordersResponse,
        ] = await Promise.all([
          fetch(
            `${API_URL}/admin/users`,
            {
              method: "GET",
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          ),

          fetch(
            `${API_URL}/orders`,
            {
              method: "GET",
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          ),
        ]);


        /* ================================================
           CUSTOMERS RESPONSE
        ================================================= */

        const customersData =
          await customersResponse.json();

        if (!customersResponse.ok) {
          throw new Error(
            customersData?.message ||
            "Failed to fetch customers."
          );
        }


        /* ================================================
           ORDERS RESPONSE
        ================================================= */

        const ordersData =
          await ordersResponse.json();

        if (!ordersResponse.ok) {
          throw new Error(
            ordersData?.message ||
            "Failed to fetch orders."
          );
        }


        const users = getResponseArray(
          customersData,
          [
            "users",
            "customers",
          ]
        );

        const allOrders = getResponseArray(
          ordersData,
          [
            "orders",
          ]
        );


        setCustomers(users);
        setOrders(allOrders);
        setError("");

      } catch (err) {
        console.error(
          "Fetch customers/orders error:",
          err
        );

        setError(
          err.message ||
          "Unable to load customer data."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token]
  );


  /* =========================================================
     INITIAL LOAD
  ========================================================= */

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);


  /* =========================================================
     BUILD ORDER STATISTICS BY CUSTOMER
  ========================================================= */

  const customerOrderStats = useMemo(() => {
    const stats = new Map();

    orders.forEach((order) => {
      /*
        Cancelled/failed orders should not contribute
        to customer spending.
      */

      const userId =
        getOrderUserId(order);

      const email =
        getOrderUserEmail(order);

      if (!userId && !email) {
        return;
      }


      const key = userId
        ? `id:${userId}`
        : `email:${email}`;


      const current =
        stats.get(key) || {
          orders: 0,
          spent: 0,
        };


      /*
        Count all non-cancelled/failed orders.
      */

      if (!isCancelledOrder(order)) {
        current.orders += 1;

        current.spent +=
          getOrderTotal(order);
      }


      stats.set(
        key,
        current
      );
    });

    return stats;
  }, [orders]);


  /* =========================================================
     NORMALIZE CUSTOMER DATA
  ========================================================= */

  const normalizedCustomers = useMemo(() => {
    return customers.map((customer) => {

      const id =
        customer?._id ||
        customer?.id ||
        "";


      const idString =
        getIdString(id);


      const fullName =
        customer?.name ||
        `${customer?.firstName || ""} ${
          customer?.lastName || ""
        }`
          .trim() ||
        "Unknown customer";


      const email =
        customer?.email ||
        "No email";


      const phone =
        customer?.phone ||
        customer?.mobile ||
        customer?.phoneNumber ||
        "No phone";


      const city =
        customer?.city ||
        customer?.address?.city ||
        "";


      const state =
        customer?.state ||
        customer?.address?.state ||
        "";


      const address =
        typeof customer?.address ===
        "object"
          ? (
              customer.address?.address ||
              customer.address?.street ||
              ""
            )
          : (
              customer?.address ||
              ""
            );


      let location =
        "Not available";


      if (city && state) {
        location =
          `${city}, ${state}`;
      } else if (city) {
        location = city;
      } else if (state) {
        location = state;
      } else if (address) {
        location = address;
      }


      /*
        First try ID matching.
      */

      let stats =
        customerOrderStats.get(
          `id:${idString}`
        );


      /*
        If the order data doesn't expose the user
        as an ID, fall back to email matching.
      */

      if (!stats && email) {
        stats =
          customerOrderStats.get(
            `email:${email
              .toString()
              .trim()
              .toLowerCase()}`
          );
      }


      stats = stats || {
        orders: 0,
        spent: 0,
      };


      const joined =
        customer?.createdAt
          ? new Date(
              customer.createdAt
            ).toLocaleDateString(
              "en-IN",
              {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }
            )
          : "—";


      const status =
        customer?.status ===
        "Inactive"
          ? "Inactive"
          : "Active";


      return {
        id: idString,

        name: fullName,

        email,

        phone,

        city,

        state,

        address,

        pincode:
          customer?.pincode ||
          customer?.address?.pincode ||
          "",

        orders:
          Number(stats.orders) || 0,

        spent:
          Number(stats.spent) || 0,

        joined,

        status,

        raw: customer,
      };
    });
  }, [
    customers,
    customerOrderStats,
  ]);


  /* =========================================================
     SEARCH + FILTER
  ========================================================= */

  const filteredCustomers =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      return normalizedCustomers.filter(
        (customer) => {

          const matchesSearch =
            customer.name
              .toLowerCase()
              .includes(query) ||
            customer.email
              .toLowerCase()
              .includes(query) ||
            customer.phone
              .toLowerCase()
              .includes(query) ||
            customer.city
              .toLowerCase()
              .includes(query) ||
            customer.state
              .toLowerCase()
              .includes(query);


          const matchesStatus =
            statusFilter === "All" ||
            customer.status ===
              statusFilter;


          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      normalizedCustomers,
      search,
      statusFilter,
    ]);


  /* =========================================================
     STATISTICS
  ========================================================= */

  const totalCustomers =
    normalizedCustomers.length;


  const activeCustomers =
    normalizedCustomers.filter(
      (customer) =>
        customer.status ===
        "Active"
    ).length;


  /*
    This comes from actual order records,
    rather than summing possibly stale/missing
    values from the users API.
  */

  const totalOrders =
    orders.filter(
      (order) =>
        !isCancelledOrder(order)
    ).length;


  const totalRevenue =
    orders.reduce(
      (total, order) => {
        if (
          isCancelledOrder(order)
        ) {
          return total;
        }

        return (
          total +
          getOrderTotal(order)
        );
      },
      0
    );


  /* =========================================================
     DELETE USER
  ========================================================= */

  const deleteCustomer = async (
    customer
  ) => {
    if (!customer?.id) {
      setError(
        "Customer ID is missing."
      );

      return;
    }

    const confirmed =
      window.confirm(
        `Are you sure you want to delete ${customer.name}?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const response =
        await fetch(
          `${API_URL}/admin/users/${customer.id}`,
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
          "Failed to delete user."
        );
      }


      setCustomers(
        (current) =>
          current.filter(
            (item) =>
              getIdString(item?._id || item?.id)
          )
      );


      setSelectedCustomer(null);

    } catch (err) {
      console.error(
        "Delete user error:",
        err
      );

      setError(
        err.message ||
        "Unable to delete customer."
      );
    }
  };


  /* =========================================================
     UPDATE USER
  ========================================================= */

  const updateCustomer = async (
    updatedCustomer
  ) => {
    if (!updatedCustomer?.id) {
      setError(
        "Customer ID is missing."
      );

      return false;
    }

    try {
      setError("");

      const response =
        await fetch(
          `${API_URL}/admin/users/${updatedCustomer.id}`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },

            body: JSON.stringify({
              name:
                updatedCustomer.name,

              email:
                updatedCustomer.email,

              phone:
                updatedCustomer.phone,

              address:
                updatedCustomer.address,

              city:
                updatedCustomer.city,

              state:
                updatedCustomer.state,

              pincode:
                updatedCustomer.pincode,

              status:
                updatedCustomer.status,
            }),
          }
        );


      const data =
        await response.json();


      if (!response.ok) {
        throw new Error(
          data.message ||
          "Failed to update user."
        );
      }


      const updatedUser =
        data.user ||
        data;


      setCustomers(
        (current) =>
          current.map(
            (customer) => {

              const customerId =
                getIdString(updatedCustomer.id)


              if (
                customerId !==
                getIdString(updatedCustomer.id)
              ) {
                return customer;
              }


              return {
                ...customer,
                ...updatedUser,
              };
            }
          )
      );


      setEditingCustomer(null);

      return true;

    } catch (err) {
      console.error(
        "Update user error:",
        err
      );

      setError(
        err.message ||
        "Unable to update customer."
      );

      return false;
    }
  };


  /* =========================================================
     TOGGLE STATUS
  ========================================================= */

  const toggleStatus = async (
    customer
  ) => {
    if (!customer?.id) {
      setError(
        "Customer ID is missing."
      );

      return;
    }

    const newStatus =
      customer.status ===
      "Active"
        ? "Inactive"
        : "Active";


    try {
      setError("");

      const response =
        await fetch(
          `${API_URL}/admin/users/${customer.id}`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },

            body: JSON.stringify({
              status:
                newStatus,
            }),
          }
        );


      const data =
        await response.json();


      if (!response.ok) {
        throw new Error(
          data.message ||
          "Failed to update status."
        );
      }


      setCustomers(
        (current) =>
          current.map(
            (item) => {

              const itemId =
                getIdString(item?._id || item?.id)


              return itemId === getIdString(customer.id)
                ? {
                    ...item,
                    status:
                      newStatus,
                  }
                : item;
            }
          )
      );

    } catch (err) {
      console.error(
        "Toggle status error:",
        err
      );

      setError(
        err.message ||
        "Unable to update status."
      );
    }
  };


  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <main
        className="
          min-h-screen
          bg-[#f0ddbc]
          text-[#411900]
          flex
          items-center
          justify-center
        "
      >
        <div
          className="
            flex
            flex-col
            items-center
            gap-5
          "
        >
          <LoaderCircle
            size={30}
            strokeWidth={1.2}
            className="animate-spin"
          />

          <p
            className="
              text-xs
              uppercase
              tracking-[0.2em]
              opacity-50
            "
          >
            Loading customers
          </p>
        </div>
      </main>
    );
  }


  /* =========================================================
     PAGE
  ========================================================= */

  return (
    <main
      className="
        min-h-screen
        bg-[#f0ddbc]
        text-[#411900]
      "
    >

      {/* =====================================================
          HEADER
      ===================================================== */}

      <section
        className="
          px-5
          md:px-8
          xl:px-10
          py-8
          md:py-10
        "
      >

        <div
          className="
            max-w-[1600px]
            mx-auto
          "
        >

          <div
            className="
              flex
              flex-col
              xl:flex-row
              xl:items-end
              xl:justify-between
              gap-7
            "
          >

            <div>

              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.3em]
                  opacity-45
                "
              >
                Admin / Customers
              </p>


              <h1
                className="
                  mt-4
                  text-4xl
                  md:text-6xl
                  font-light
                  leading-[0.9]
                  tracking-[-0.04em]
                "
              >
                Customer
                <br />
                <span className="italic">
                  management.
                </span>
              </h1>


              <p
                className="
                  max-w-xl
                  mt-6
                  text-sm
                  md:text-base
                  leading-relaxed
                  opacity-60
                "
              >
                View customer information,
                monitor activity and manage
                customer accounts.
              </p>

            </div>


            {/* REFRESH */}

            <button
              type="button"
              onClick={() =>
                fetchCustomers(true)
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
            <div
              className="
                mt-7
                border
                border-red-900/20
                bg-red-900/5
                px-5
                py-4
                flex
                items-start
                justify-between
                gap-5
              "
            >

              <p className="text-sm text-red-900">
                {error}
              </p>


              <button
                type="button"
                onClick={() =>
                  setError("")
                }
                className="shrink-0"
              >
                <X
                  size={17}
                  strokeWidth={1.3}
                />
              </button>

            </div>
          )}


          {/* =================================================
              STATS
          ================================================= */}

          <div
            className="
              grid
              grid-cols-1
              sm:grid-cols-2
              xl:grid-cols-4
              gap-4
              mt-10
            "
          >

            <StatCard
              label="Total customers"
              value={totalCustomers}
              icon={UserRound}
            />


            <StatCard
              label="Active customers"
              value={activeCustomers}
              icon={UserRound}
            />


            <StatCard
              label="Total orders"
              value={totalOrders}
              icon={ShoppingBag}
            />


            <StatCard
              label="Customer revenue"
              value={formatCurrency(
                totalRevenue
              )}
              icon={IndianRupee}
            />

          </div>

        </div>

      </section>


      {/* =====================================================
          SEARCH / FILTER
      ===================================================== */}

      <section
        className="
          px-5
          md:px-8
          xl:px-10
          pb-6
        "
      >

        <div
          className="
            max-w-[1600px]
            mx-auto
          "
        >

          <div
            className="
              flex
              flex-col
              md:flex-row
              gap-4
            "
          >

            {/* SEARCH */}

            <div
              className="
                relative
                flex-1
                md:max-w-lg
              "
            >

              <Search
                size={17}
                strokeWidth={1.3}
                className="
                  absolute
                  left-0
                  top-1/2
                  -translate-y-1/2
                  opacity-45
                "
              />


              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
                placeholder="
                  Search by name, email,
                  phone or location...
                "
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
                All customers
              </option>

              <option value="Active">
                Active
              </option>

              <option value="Inactive">
                Inactive
              </option>

            </select>

          </div>


          {/* FILTER PANEL */}

          {showFilters && (
            <div
              className="
                mt-5
                border
                border-[#411900]/15
                p-5
              "
            >

              <div
                className="
                  flex
                  flex-col
                  sm:flex-row
                  sm:items-center
                  justify-between
                  gap-4
                "
              >

                <div>

                  <p
                    className="
                      text-[10px]
                      uppercase
                      tracking-[0.18em]
                      opacity-45
                    "
                  >
                    Current filter
                  </p>

                  <p className="text-sm mt-2">
                    Status:{" "}
                    <span className="font-medium">
                      {statusFilter}
                    </span>
                  </p>

                </div>


                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter(
                      "All"
                    )
                  }
                  className="
                    text-xs
                    uppercase
                    tracking-[0.15em]
                    underline
                    underline-offset-4
                    w-fit
                  "
                >
                  Clear filter
                </button>

              </div>

            </div>
          )}

        </div>

      </section>


      {/* =====================================================
          CUSTOMER TABLE
      ===================================================== */}

      <section
        className="
          px-5
          md:px-8
          xl:px-10
          pb-12
        "
      >

        <div
          className="
            max-w-[1600px]
            mx-auto
            border
            border-[#411900]/15
          "
        >

          {/* TABLE HEADER */}

          <div
            className="
              p-5
              md:p-7
              border-b
              border-[#411900]/15
              flex
              justify-between
              items-end
              gap-5
            "
          >

            <div>

              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.18em]
                  opacity-45
                "
              >
                Customers
              </p>

              <h2
                className="
                  text-2xl
                  md:text-3xl
                  font-light
                  mt-2
                "
              >
                Customer directory
              </h2>

            </div>


            <p
              className="
                text-xs
                opacity-45
                whitespace-nowrap
              "
            >
              {filteredCustomers.length}{" "}
              result
              {filteredCustomers.length !== 1
                ? "s"
                : ""}
            </p>

          </div>


          {/* =================================================
              DESKTOP TABLE
          ================================================= */}

          <div
            className="
              hidden
              lg:block
              overflow-x-auto
            "
          >

            <table
              className="
                w-full
                border-collapse
              "
            >

              <thead>

                <tr
                  className="
                    border-b
                    border-[#411900]/10
                    text-[9px]
                    uppercase
                    tracking-[0.18em]
                    opacity-45
                  "
                >

                  <th className="text-left px-6 py-4 font-normal">
                    Customer
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Contact
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Location
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Orders
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Spent
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Joined
                  </th>

                  <th className="text-left px-6 py-4 font-normal">
                    Status
                  </th>

                  <th />

                </tr>

              </thead>


              <tbody>

                {filteredCustomers.map(
                  (customer) => (
                    <tr
                      key={customer.id}
                      className="
                        border-b
                        border-[#411900]/10
                        hover:bg-[#411900]/5
                        transition-colors
                      "
                    >

                      {/* CUSTOMER */}

                      <td className="px-6 py-5">

                        <div
                          className="
                            flex
                            items-center
                            gap-3
                          "
                        >

                          <Avatar
                            name={
                              customer.name
                            }
                          />

                          <div>

                            <p className="text-sm">
                              {customer.name}
                            </p>

                            <p
                              className="
                                text-[10px]
                                opacity-40
                                mt-1
                              "
                            >
                              {customer.id
                                ? `#${customer.id.slice(
                                    -6
                                  )}`
                                : "No ID"}
                            </p>

                          </div>

                        </div>

                      </td>


                      {/* CONTACT */}

                      <td className="px-6 py-5">

                        <p className="text-sm">
                          {customer.email}
                        </p>

                        <p
                          className="
                            text-[11px]
                            opacity-45
                            mt-1
                          "
                        >
                          {customer.phone}
                        </p>

                      </td>


                      {/* LOCATION */}

                      <td
                        className="
                          px-6
                          py-5
                          text-sm
                          opacity-70
                        "
                      >
                        {customer.city ||
                        customer.state
                          ? `${customer.city}${
                              customer.city &&
                              customer.state
                                ? ", "
                                : ""
                            }${customer.state}`
                          : customer.address ||
                            "Not available"}
                      </td>


                      {/* ORDERS */}

                      <td className="px-6 py-5 text-sm">
                        {customer.orders}
                      </td>


                      {/* SPENT */}

                      <td className="px-6 py-5 text-sm">
                        {formatCurrency(
                          customer.spent
                        )}
                      </td>


                      {/* JOINED */}

                      <td
                        className="
                          px-6
                          py-5
                          text-xs
                          opacity-50
                        "
                      >
                        {customer.joined}
                      </td>


                      {/* STATUS */}

                      <td className="px-6 py-5">

                        <CustomerStatus
                          status={
                            customer.status
                          }
                        />

                      </td>


                      {/* ACTIONS */}

                      <td className="px-6 py-5">

                        <CustomerActions
                          customer={
                            customer
                          }
                          onView={() =>
                            setSelectedCustomer(
                              customer
                            )
                          }
                          onEdit={() =>
                            setEditingCustomer(
                              customer
                            )
                          }
                          onDelete={() =>
                            deleteCustomer(
                              customer
                            )
                          }
                          onToggleStatus={() =>
                            toggleStatus(
                              customer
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


          {/* =================================================
              MOBILE / TABLET
          ================================================= */}

          <div className="lg:hidden">

            {filteredCustomers.map(
              (customer) => (

                <article
                  key={customer.id}
                  className="
                    p-5
                    md:p-6
                    border-b
                    border-[#411900]/10
                  "
                >

                  <div
                    className="
                      flex
                      items-start
                      justify-between
                      gap-4
                    "
                  >

                    <div
                      className="
                        flex
                        items-center
                        gap-3
                        min-w-0
                      "
                    >

                      <Avatar
                        name={
                          customer.name
                        }
                      />

                      <div className="min-w-0">

                        <h3 className="text-base truncate">
                          {customer.name}
                        </h3>

                        <p
                          className="
                            text-xs
                            opacity-45
                            mt-1
                            truncate
                          "
                        >
                          {customer.email}
                        </p>

                      </div>

                    </div>


                    <CustomerActions
                      customer={customer}
                      onView={() =>
                        setSelectedCustomer(
                          customer
                        )
                      }
                      onEdit={() =>
                        setEditingCustomer(
                          customer
                        )
                      }
                      onDelete={() =>
                        deleteCustomer(
                          customer
                        )
                      }
                      onToggleStatus={() =>
                        toggleStatus(
                          customer
                        )
                      }
                    />

                  </div>


                  <div
                    className="
                      grid
                      grid-cols-2
                      sm:grid-cols-4
                      gap-5
                      mt-6
                    "
                  >

                    <CustomerMiniData
                      label="Orders"
                      value={
                        customer.orders
                      }
                    />


                    <CustomerMiniData
                      label="Spent"
                      value={formatCurrency(
                        customer.spent
                      )}
                    />


                    <CustomerMiniData
                      label="Location"
                      value={
                        customer.city ||
                        customer.state
                          ? `${customer.city}${
                              customer.city &&
                              customer.state
                                ? ", "
                                : ""
                            }${customer.state}`
                          : "Not available"
                      }
                    />


                    <div>

                      <p
                        className="
                          text-[9px]
                          uppercase
                          tracking-[0.15em]
                          opacity-40
                          mb-2
                        "
                      >
                        Status
                      </p>

                      <CustomerStatus
                        status={
                          customer.status
                        }
                      />

                    </div>

                  </div>

                </article>
              )
            )}

          </div>


          {/* EMPTY */}

          {filteredCustomers.length === 0 && (
            <div className="py-20 text-center">

              <UserRound
                size={28}
                strokeWidth={1.2}
                className="mx-auto opacity-30"
              />

              <p className="mt-5 text-sm opacity-50">
                No customers found.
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
                  className="
                    mt-4
                    text-xs
                    uppercase
                    tracking-[0.15em]
                    underline
                    underline-offset-4
                  "
                >
                  Clear search
                </button>
              )}

            </div>
          )}


          {/* =================================================
              PAGINATION
          ================================================= */}

          <div
            className="
              flex
              flex-col
              sm:flex-row
              sm:items-center
              justify-between
              gap-4
              p-5
              md:p-6
            "
          >

            <p className="text-xs opacity-45">
              Showing{" "}
              {filteredCustomers.length}{" "}
              of{" "}
              {normalizedCustomers.length}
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


      {/* =====================================================
          DETAILS DRAWER
      ===================================================== */}

      {selectedCustomer && (
        <CustomerDrawer
          customer={
            selectedCustomer
          }
          onClose={() =>
            setSelectedCustomer(null)
          }
          onEdit={() => {
            setEditingCustomer(
              selectedCustomer
            );

            setSelectedCustomer(null);
          }}
          onDelete={() =>
            deleteCustomer(
              selectedCustomer
            )
          }
        />
      )}


      {/* =====================================================
          EDIT MODAL
      ===================================================== */}

      {editingCustomer && (
        <EditCustomerModal
          customer={
            editingCustomer
          }
          onClose={() =>
            setEditingCustomer(null)
          }
          onSave={
            updateCustomer
          }
        />
      )}

    </main>
  );
};


/* =============================================================
   STAT CARD
============================================================= */

const StatCard = ({
  label,
  value,
  icon: Icon,
}) => {
  return (
    <div
      className="
        border
        border-[#411900]/15
        p-5
        md:p-6
      "
    >

      <div
        className="
          flex
          justify-between
          items-start
        "
      >

        <div>

          <p
            className="
              text-[9px]
              uppercase
              tracking-[0.18em]
              opacity-45
            "
          >
            {label}
          </p>


          <p
            className="
              mt-5
              text-3xl
              md:text-4xl
              font-light
            "
          >
            {value}
          </p>

        </div>


        <div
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
          <Icon
            size={18}
            strokeWidth={1.2}
          />
        </div>

      </div>

    </div>
  );
};


/* =============================================================
   AVATAR
============================================================= */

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
      .toUpperCase() ||
    "?";

  return (
    <div
      className="
        w-10
        h-10
        rounded-full
        bg-[#411900]
        text-[#f0ddbc]
        flex
        items-center
        justify-center
        text-xs
        shrink-0
      "
    >
      {initials}
    </div>
  );
};


/* =============================================================
   STATUS
============================================================= */

const CustomerStatus = ({
  status,
}) => {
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
          status === "Active"
            ? "bg-green-900/10 text-green-900"
            : "bg-[#411900]/8 text-[#411900]/55"
        }
      `}
    >
      {status}
    </span>
  );
};


/* =============================================================
   ACTIONS
============================================================= */

const CustomerActions = ({
  customer,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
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
        aria-label={`Actions for ${customer.name}`}
      >
        <MoreHorizontal
          size={17}
          strokeWidth={1.3}
        />
      </button>


      {open && (
        <div
          className="
            absolute
            right-0
            top-11
            z-30
            w-48
            bg-[#f0ddbc]
            border
            border-[#411900]/15
            shadow-xl
            p-1
          "
        >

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

            Edit customer
          </button>


          <button
            type="button"
            onClick={() => {
              onToggleStatus();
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
            <UserRound
              size={15}
              strokeWidth={1.3}
            />

            {customer.status ===
            "Active"
              ? "Deactivate"
              : "Activate"}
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


/* =============================================================
   MINI DATA
============================================================= */

const CustomerMiniData = ({
  label,
  value,
}) => {
  return (
    <div>

      <p
        className="
          text-[9px]
          uppercase
          tracking-[0.15em]
          opacity-40
          mb-2
        "
      >
        {label}
      </p>


      <p className="text-sm wrap-break-words">
        {value}
      </p>

    </div>
  );
};


/* =============================================================
   CUSTOMER DRAWER
============================================================= */

const CustomerDrawer = ({
  customer,
  onClose,
  onEdit,
  onDelete,
}) => {
  const location =
    customer.city ||
    customer.state
      ? `${customer.city}${
          customer.city &&
          customer.state
            ? ", "
            : ""
        }${customer.state}`
      : customer.address ||
        "Not available";


  return (
    <div className="fixed inset-0 z-100">

      <button
        type="button"
        aria-label="Close customer details"
        onClick={onClose}
        className="
          absolute
          inset-0
          bg-[#411900]/35
        "
      />


      <aside
        className="
          absolute
          right-0
          top-0
          h-full
          w-full
          max-w-xl
          bg-[#f0ddbc]
          text-[#411900]
          overflow-y-auto
          shadow-2xl
        "
      >

        <div className="p-6 md:p-8">

          {/* HEADER */}

          <div
            className="
              flex
              justify-between
              items-start
              gap-5
            "
          >

            <div>

              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.2em]
                  opacity-45
                "
              >
                Customer details
              </p>


              <h2
                className="
                  text-3xl
                  md:text-4xl
                  font-light
                  mt-3
                "
              >
                {customer.name}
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


          {/* ID / STATUS */}

          <div
            className="
              mt-8
              flex
              items-center
              gap-4
            "
          >

            <Avatar
              name={
                customer.name
              }
            />

            <div>

              <p className="text-sm">
                Customer #
                {customer.id
                  ? customer.id.slice(
                      -6
                    )
                  : "—"}
              </p>


              <div className="mt-2">

                <CustomerStatus
                  status={
                    customer.status
                  }
                />

              </div>

            </div>

          </div>


          {/* DETAILS */}

          <div
            className="
              mt-10
              border-t
              border-[#411900]/15
            "
          >

            <DetailRow
              icon={Mail}
              label="Email"
              value={
                customer.email
              }
            />

            <DetailRow
              icon={Phone}
              label="Phone"
              value={
                customer.phone
              }
            />

            <DetailRow
              icon={MapPin}
              label="Location"
              value={
                location
              }
            />

            <DetailRow
              icon={CalendarDays}
              label="Joined"
              value={
                customer.joined
              }
            />

            <DetailRow
              icon={ShoppingBag}
              label="Orders"
              value={
                customer.orders
              }
            />

            <DetailRow
              icon={IndianRupee}
              label="Total spent"
              value={formatCurrency(
                customer.spent
              )}
            />

          </div>


          {/* ACTIONS */}

          <div
            className="
              grid
              grid-cols-2
              gap-3
              mt-10
            "
          >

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

              Edit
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


/* =============================================================
   DETAIL ROW
============================================================= */

const DetailRow = ({
  icon: Icon,
  label,
  value,
}) => {
  return (
    <div
      className="
        grid
        grid-cols-[32px_100px_1fr]
        gap-3
        items-start
        py-5
        border-b
        border-[#411900]/10
      "
    >

      <Icon
        size={17}
        strokeWidth={1.2}
        className="opacity-50"
      />


      <span
        className="
          text-[10px]
          uppercase
          tracking-[0.15em]
          opacity-45
        "
      >
        {label}
      </span>


      <span className="text-sm wrap-break-words">
        {value}
      </span>

    </div>
  );
};


/* =============================================================
   EDIT MODAL
============================================================= */

const EditCustomerModal = ({
  customer,
  onClose,
  onSave,
}) => {
  const [form, setForm] =
    useState({
      name:
        customer.name ||
        "",

      email:
        customer.email ||
        "",

      phone:
        customer.phone ===
        "No phone"
          ? ""
          : customer.phone,

      address:
        customer.address ||
        "",

      city:
        customer.city ||
        "",

      state:
        customer.state ||
        "",

      pincode:
        customer.pincode ||
        "",

      status:
        customer.status ||
        "Active",
    });


  const [saving, setSaving] =
    useState(false);


  const [formError, setFormError] =
    useState("");


  const updateField = (
    field,
    value
  ) => {
    setForm(
      (current) => ({
        ...current,
        [field]: value,
      })
    );

    setFormError("");
  };


  const handleSubmit = async (
    e
  ) => {
    e.preventDefault();


    if (!form.name.trim()) {
      setFormError(
        "Name is required."
      );

      return;
    }


    if (!form.email.trim()) {
      setFormError(
        "Email is required."
      );

      return;
    }


    try {
      setSaving(true);


      const success =
        await onSave({
          ...customer,
          ...form,
        });


      if (!success) {
        return;
      }

    } finally {
      setSaving(false);
    }
  };


  return (
    <div
      className="
        fixed
        inset-0
        z-110
        flex
        items-center
        justify-center
        px-5
      "
    >

      <button
        type="button"
        aria-label="Close edit modal"
        onClick={onClose}
        className="
          absolute
          inset-0
          bg-[#411900]/40
        "
      />


      <div
        className="
          relative
          w-full
          max-w-2xl
          max-h-[90vh]
          overflow-y-auto
          bg-[#f0ddbc]
          border
          border-[#411900]/15
          shadow-2xl
        "
      >

        {/* HEADER */}

        <div
          className="
            sticky
            top-0
            z-10
            flex
            items-start
            justify-between
            p-6
            md:p-8
            bg-[#f0ddbc]
            border-b
            border-[#411900]/15
          "
        >

          <div>

            <p
              className="
                text-[10px]
                uppercase
                tracking-[0.2em]
                opacity-45
              "
            >
              Customer management
            </p>


            <h2
              className="
                text-3xl
                font-light
                mt-2
              "
            >
              Edit customer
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


        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="
            p-6
            md:p-8
            space-y-6
          "
        >

          {formError && (
            <div
              className="
                border
                border-red-900/20
                bg-red-900/5
                px-4
                py-3
                text-sm
                text-red-900
              "
            >
              {formError}
            </div>
          )}


          <AdminInput
            label="Full name"
            value={form.name}
            onChange={(value) =>
              updateField(
                "name",
                value
              )
            }
          />


          <AdminInput
            label="Email address"
            type="email"
            value={form.email}
            onChange={(value) =>
              updateField(
                "email",
                value
              )
            }
          />


          <AdminInput
            label="Phone number"
            value={form.phone}
            onChange={(value) =>
              updateField(
                "phone",
                value
              )
            }
          />


          <AdminInput
            label="Address"
            value={form.address}
            onChange={(value) =>
              updateField(
                "address",
                value
              )
            }
          />


          <div
            className="
              grid
              md:grid-cols-3
              gap-5
            "
          >

            <AdminInput
              label="City"
              value={form.city}
              onChange={(value) =>
                updateField(
                  "city",
                  value
                )
              }
            />


            <AdminInput
              label="State"
              value={form.state}
              onChange={(value) =>
                updateField(
                  "state",
                  value
                )
              }
            />


            <AdminInput
              label="PIN code"
              value={
                form.pincode
              }
              onChange={(value) =>
                updateField(
                  "pincode",
                  value
                )
              }
            />

          </div>


          <div>

            <label
              className="
                block
                text-[10px]
                uppercase
                tracking-[0.18em]
                opacity-45
                mb-3
              "
            >
              Account status
            </label>


            <select
              value={
                form.status
              }
              onChange={(e) =>
                updateField(
                  "status",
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

              <option value="Active">
                Active
              </option>

              <option value="Inactive">
                Inactive
              </option>

            </select>

          </div>


          <div
            className="
              flex
              justify-end
              gap-3
              pt-4
            "
          >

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


/* =============================================================
   ADMIN INPUT
============================================================= */

const AdminInput = ({
  label,
  value,
  onChange,
  type = "text",
}) => {
  return (
    <div>

      <label
        className="
          block
          text-[10px]
          uppercase
          tracking-[0.18em]
          opacity-45
          mb-3
        "
      >
        {label}
      </label>


      <input
        type={type}
        value={value}
        onChange={(e) =>
          onChange(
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
          text-sm
          focus:border-[#411900]
        "
      />

    </div>
  );
};


export default AdminCustomers;