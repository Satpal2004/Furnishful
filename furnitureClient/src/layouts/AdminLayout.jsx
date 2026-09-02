// layouts/AdminLayout.jsx

import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getContactEnquiries } from "../services/api";

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  MessageSquare,
  Users,
  Boxes,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Bell,
  UserRound,
} from "lucide-react";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const { token, user, logout } = useAuth();

  const [newEnquiryCount, setNewEnquiryCount] = useState(0);

  const navigation = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      route: "/admin",
    },
    {
      name: "Orders",
      icon: ShoppingBag,
      route: "/admin/orders",
    },
    {
      name: "Products",
      icon: Package,
      route: "/admin/products/add",
    },
    {
      name: "Categories",
      icon: Boxes,
      route: "/admin/categories",
    },
    {
      name: "Customers",
      icon: Users,
      route: "/admin/customers",
    },
    {
      name: "Enquiries",
      icon: MessageSquare,
      route: "/admin/enquiries",
    },
    {
      name: "Settings",
      icon: Settings,
      route: "/admin/settings",
    },
  ];

  const activePage =
    navigation.find((item) => {
      if (item.route === "/admin") {
        return location.pathname === "/admin";
      }

      return location.pathname.startsWith(item.route);
    })?.name || "Dashboard";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    let isMounted = true;

    const checkNewEnquiries = async () => {
      if (!token) return;

      try {
        const data = await getContactEnquiries(token);

        const enquiries = Array.isArray(data)
          ? data
          : Array.isArray(data?.enquiries)
            ? data.enquiries
            : Array.isArray(data?.data)
              ? data.data
              : [];

        const pendingCount = enquiries.filter(
          (enquiry) =>
            (enquiry?.status || "pending").toLowerCase() === "pending"
        ).length;

        if (isMounted) {
          setNewEnquiryCount(pendingCount);
        }
      } catch (error) {
        console.error("Failed to check enquiries:", error);
      }
    };

    checkNewEnquiries();

    const interval = setInterval(checkNewEnquiries, 30000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [token]);

  return (
    <div className="min-h-screen bg-[#f0ddbc] text-[#411900]">

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#411900]/40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`
          fixed
          left-0
          top-0
          z-50
          h-screen
          w-72
          bg-[#411900]
          text-[#f0ddbc]
          transition-transform
          duration-300
          lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >

        <div className="flex h-full flex-col">

          {/* Logo */}

          <div className="flex items-center justify-between px-7 py-7">

            <div>
              <p className="text-xl font-light tracking-[-0.03em]">
                furniture.
              </p>

              <p className="mt-1 text-[9px] uppercase tracking-[0.25em] text-[#f0ddbc]/45">
                Admin Studio
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden"
            >
              <X size={20} strokeWidth={1.4} />
            </button>

          </div>

          {/* Navigation */}

          <nav className="px-4 mt-7">

            <p className="px-3 mb-4 text-[9px] uppercase tracking-[0.25em] text-[#f0ddbc]/35">
              Workspace
            </p>

            <div className="space-y-1">

              {navigation.map((item) => {

                const Icon = item.icon;

                const active =
                  item.route === "/admin"
                    ? location.pathname === "/admin"
                    : location.pathname.startsWith(item.route);

                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      setSidebarOpen(false);
                      navigate(item.route);
                    }}
                    className={`
                      w-full
                      flex
                      items-center
                      gap-3
                      px-4
                      py-3
                      text-left
                      text-sm
                      transition-all
                      duration-300
                      ${active
                        ? "bg-[#f0ddbc] text-[#411900]"
                        : "text-[#f0ddbc]/65 hover:bg-[#f0ddbc]/10 hover:text-[#f0ddbc]"
                      }
                    `}
                  >
                    <Icon size={17} strokeWidth={1.3} />

                    <span>{item.name}</span>
                  </button>
                );
              })}

            </div>

          </nav>

          {/* Bottom */}

          <div className="mt-auto border-t border-[#f0ddbc]/10 p-4">

            <div className="mb-4 bg-[#f0ddbc]/5 p-4">

              <p className="text-[9px] uppercase tracking-[0.2em] text-[#f0ddbc]/35">
                Store
              </p>

              <p className="mt-2 text-sm">
                Furniture Studio
              </p>

              <div className="mt-3 flex items-center gap-2 text-xs text-[#f0ddbc]/55">
                <span className="w-2 h-2 rounded-full bg-green-400" />
                Store is live
              </div>

            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="
                w-full
                flex
                items-center
                gap-3
                px-4
                py-3
                text-sm
                text-[#f0ddbc]/60
                hover:text-[#f0ddbc]
                transition-colors
              "
            >
              <LogOut size={17} strokeWidth={1.3} />
              Logout
            </button>

          </div>

        </div>

      </aside>

      {/* MAIN */}

      <main className="lg:ml-72 min-h-screen">

        {/* HEADER */}

        <header className="sticky top-0 z-30 bg-[#f0ddbc]/85 backdrop-blur-md border-b border-[#411900]/10">

          <div className="flex h-20 items-center justify-between px-5 md:px-8 xl:px-10">

            <div className="flex items-center gap-4">

              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="
                  lg:hidden
                  w-10
                  h-10
                  flex
                  items-center
                  justify-center
                  border
                  border-[#411900]/20
                "
              >
                <Menu size={19} strokeWidth={1.3} />
              </button>

              <div>

                <p className="text-[9px] uppercase tracking-[0.25em] opacity-40">
                  Admin / {activePage}
                </p>

                <h1 className="mt-1 text-xl md:text-2xl font-light">
                  {activePage}
                </h1>

              </div>

            </div>

            <div className="flex items-center gap-4">

              <button
                type="button"
                onClick={() => {
                  navigate("/admin/enquiries");
                }}
                className="
                  relative
                  w-10
                  h-10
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
                <Bell size={17} strokeWidth={1.3} />

                {newEnquiryCount > 0 && (
                  <span className="
                          absolute
                          -right-1
                          -top-1
                          min-w-4
                          h-4
                          px-1
                          flex
                          items-center
                          justify-center
                          rounded-full
                          bg-red-700
                          text-white
                          text-[9px]
                          font-bold
                          leading-none
                        ">
                    {newEnquiryCount > 99 ? "99+" : newEnquiryCount}
                  </span>
                )}
              </button>

              <div className="hidden sm:block relative">

                <button
                  type="button"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  className="
                    flex
                    items-center
                    gap-2
                    text-[#411900]
                    text-sm
                  "
                >

                  <span
                    className="
                      flex
                      items-center
                      justify-center
                      w-8
                      h-8
                      rounded-full
                      border
                      border-[#411900]/25
                    "
                  >
                    <UserRound size={16} strokeWidth={1.3} />
                  </span>

                  <span className="max-w-25 truncate">
                    {user?.name || "Account"}
                  </span>

                  <ChevronDown
                    size={15}
                    strokeWidth={1.3}
                  />

                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-12 w-48 bg-[#f0ddbc] border border-[#411900]/15 shadow-xl p-2">

                    <div className="px-3 py-3 border-b border-[#411900]/10">

                      <p className="text-[10px] uppercase tracking-[0.15em] opacity-45">
                        Signed in as
                      </p>

                      <p className="text-sm mt-1 truncate">
                        {user?.email}
                      </p>

                    </div>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="
                        w-full
                        flex
                        items-center
                        gap-3
                        px-3
                        py-3
                        text-sm
                        text-left
                        hover:bg-[#411900]
                        hover:text-[#f0ddbc]
                      "
                    >
                      <LogOut size={15} strokeWidth={1.3} />
                      Logout
                    </button>

                  </div>
                )}

              </div>

            </div>

          </div>

        </header>

        {/* THIS IS WHERE PAGE CONTENT CHANGES */}

        <Outlet />

      </main>

    </div>
  );
};

export default AdminLayout;