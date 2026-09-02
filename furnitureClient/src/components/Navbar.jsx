// Navbar.jsx

import { useEffect, useState } from "react";
import Navlogo from "../assets/icons/furniturelogo.png";
import OdometerText from "./OdometerText";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Menu,
  X,
  LogOut,
  UserRound,
} from "lucide-react";
import { useAuth } from "../context/useAuth";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    user,
    isAuthenticated,
    logout,
  } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const navItems = [
    {
      name: "Home",
      path: "/",
    },
    {
      name: "Shop",
      path: "/Shop",
    },
    {
      name: "Craftsmanship",
      path: "/Craftsmanship",
    },
    {
      name: "Configurator",
      path: "/Configurator",
    },
    {
      name: "Cart",
      path: "/Cart",
    },
    {
      name: "Orders",
      path: "/orders",
    },
    {
      name: "About Us",
      path: "/AboutUs",
    },
    {
      name: "Contact",
      path: "/ContactUs",
    },
  ];

  // --------------------------------------------------
  // ACTIVE ROUTE
  // --------------------------------------------------

  const isActive = (path) => {
    return location.pathname === path;
  };

  const isAuthPageActive = (path) => {
    return location.pathname === path;
  };

  // --------------------------------------------------
  // MOBILE SCROLL LOCK
  // --------------------------------------------------

  useEffect(() => {
    document.body.style.overflow = menuOpen
      ? "hidden"
      : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // --------------------------------------------------
  // CLICK HANDLERS
  // --------------------------------------------------

  const handleLinkClick = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  const handleLogout = () => {
    logout();

    setMenuOpen(false);
    setAccountOpen(false);

    navigate("/");
  };

  return (
    <>
      <header className="fixed top-0 left-0 z-999 w-full">

        {/* =====================================================
            MAIN NAVBAR
        ===================================================== */}

        <nav className="w-full bg-[#f0ddcb]/5 backdrop-blur-md border-b border-[#411900]/10">

          <div className="mx-auto flex h-10 md:h-12 lg:h-15 w-full max-w-375 items-center justify-between px-5 md:px-8 lg:px-10">

            {/* LOGO */}

            <Link
              to="/"
              onClick={handleLinkClick}
              className="relative z-1001 flex w-9 md:w-10 lg:w-11 shrink-0"
              aria-label="Furniture home"
            >
              <img
                src={Navlogo}
                alt="Furniture home"
                className="w-full h-auto object-contain"
              />
            </Link>


            {/* =================================================
                DESKTOP NAVIGATION
            ================================================= */}

            <div className="hidden md:flex items-center gap-5 lg:gap-7 xl:gap-9">

              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    nav-links
                    relative
                    text-[#411900]
                    text-sm
                    lg:text-[15px]
                    whitespace-nowrap
                    transition-opacity
                    duration-300
                    ${
                      isActive(item.path)
                        ? "opacity-100 active"
                        : "opacity-80 hover:opacity-100"
                    }
                  `}
                >
                  <OdometerText>
                    {item.name}
                  </OdometerText>
                </Link>
              ))}

            </div>


            {/* =================================================
                DESKTOP ACCOUNT
            ================================================= */}

            <div className="hidden md:block relative">

              {isAuthenticated ? (

                <>
                  <button
                    type="button"
                    onClick={() =>
                      setAccountOpen((prev) => !prev)
                    }
                    className="
                      flex
                      items-center
                      gap-2
                      text-[#411900]
                      text-sm
                      opacity-85
                      hover:opacity-100
                      transition-opacity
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
                      <UserRound
                        size={15}
                        strokeWidth={1.3}
                      />
                    </span>

                    <span className="max-w-25 truncate">
                      {user?.name || "Account"}
                    </span>

                  </button>


                  {/* ACCOUNT DROPDOWN */}

                  {accountOpen && (
                    <div
                      className="
                        absolute
                        right-0
                        top-12
                        w-48
                        bg-[#f0ddbc]
                        border
                        border-[#411900]/15
                        shadow-xl
                        p-2
                      "
                    >

                      <div className="px-3 py-3 border-b border-[#411900]/10">

                        <p className="text-[10px] uppercase tracking-[0.15em] opacity-45">
                          Signed in as
                        </p>

                        <p className="text-sm mt-1 truncate">
                          {user?.email}
                        </p>

                      </div>


                      <Link
                        to="/profile"
                        onClick={() =>
                          setAccountOpen(false)
                        }
                        className="
                          flex
                          items-center
                          gap-3
                          px-3
                          py-3
                          text-sm
                          hover:bg-[#411900]
                          hover:text-[#f0ddbc]
                          transition-colors
                        "
                      >
                        <UserRound
                          size={15}
                          strokeWidth={1.3}
                        />

                        My Profile
                      </Link>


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
                          transition-colors
                        "
                      >
                        <LogOut
                          size={15}
                          strokeWidth={1.3}
                        />

                        Logout
                      </button>

                    </div>
                  )}

                </>

              ) : (

                /* =================================================
                   LOGIN / SIGNUP
                ================================================= */

                <div className="flex items-center gap-4">

                  <Link
                    to="/login"
                    className={`
                      auth-link
                      ${
                        isAuthPageActive("/login")
                          ? "active"
                          : ""
                      }
                    `}
                  >
                    Login
                  </Link>

                  <Link
                    to="/signup"
                    className={`
                      auth-link
                      ${
                        isAuthPageActive("/signup")
                          ? "active"
                          : ""
                      }
                    `}
                  >
                    Sign up
                  </Link>

                </div>

              )}

            </div>


            {/* =================================================
                MOBILE MENU BUTTON
            ================================================= */}

            <button
              type="button"
              onClick={() =>
                setMenuOpen((prev) => !prev)
              }
              className="
                md:hidden
                relative
                z-1001
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-full
                border
                border-[#411900]/20
                text-[#411900]
                transition-colors
                duration-300
                hover:bg-[#411900]
                hover:text-[#f0ddbc]
              "
              aria-label={
                menuOpen
                  ? "Close menu"
                  : "Open menu"
              }
              aria-expanded={menuOpen}
            >

              {menuOpen ? (
                <X
                  size={21}
                  strokeWidth={1.4}
                />
              ) : (
                <Menu
                  size={21}
                  strokeWidth={1.4}
                />
              )}

            </button>

          </div>
        </nav>


        {/* =====================================================
            MOBILE MENU
        ===================================================== */}

        <div
          className={`
            fixed
            inset-0
            z-1000
            md:hidden
            bg-[#f0ddcb]
            text-[#411900]
            transition-all
            duration-500
            ease-[cubic-bezier(.76,0,.24,1)]
            ${
              menuOpen
                ? "translate-y-0 opacity-100"
                : "-translate-y-full opacity-0 pointer-events-none"
            }
          `}
        >

          <div className="h-full overflow-y-auto px-6 pt-28 pb-10">

            <div className="mb-10">

              <p className="text-[10px] uppercase tracking-[0.3em] opacity-50">
                Navigation
              </p>

              <div className="mt-4 h-px w-full bg-[#411900]/15" />

            </div>


            {/* NAV LINKS */}

            <nav className="flex flex-col">

              {navItems.map((item, index) => (

                <Link
                  key={item.path}
                  to={item.path}
                  onClick={handleLinkClick}
                  className={`
                    group
                    flex
                    items-center
                    justify-between
                    border-b
                    border-[#411900]/15
                    py-5
                    text-3xl
                    sm:text-4xl
                    font-light
                    tracking-[-0.03em]
                    transition-opacity
                    duration-300
                    ${
                      isActive(item.path)
                        ? "opacity-100"
                        : "opacity-65 hover:opacity-100"
                    }
                  `}
                >

                  <div className="flex items-center gap-4">

                    <span className="text-[10px] tracking-[0.2em] opacity-40">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <OdometerText>
                      {item.name}
                    </OdometerText>

                  </div>

                  <span
                    className={`
                      text-lg
                      transition-transform
                      duration-300
                      ${
                        isActive(item.path)
                          ? "rotate-45"
                          : "group-hover:rotate-45"
                      }
                    `}
                  >
                    ↗
                  </span>

                </Link>

              ))}

            </nav>


            {/* MOBILE ACCOUNT */}

            <div className="mt-10 border-t border-[#411900]/15 pt-6">

              {isAuthenticated ? (

                <div>

                  <div className="flex items-center gap-3 mb-5">

                    <span
                      className="
                        flex
                        items-center
                        justify-center
                        w-10
                        h-10
                        rounded-full
                        bg-[#411900]
                        text-[#f0ddbc]
                      "
                    >
                      <UserRound
                        size={17}
                        strokeWidth={1.3}
                      />
                    </span>

                    <div>

                      <p className="text-xs uppercase tracking-[0.15em] opacity-45">
                        Welcome
                      </p>

                      <p className="text-base mt-1">
                        {user?.name || "User"}
                      </p>

                    </div>

                  </div>


                  <div className="flex flex-col gap-4">

                    <Link
                      to="/profile"
                      onClick={handleLinkClick}
                      className="flex items-center gap-3 text-sm"
                    >
                      <UserRound
                        size={16}
                        strokeWidth={1.3}
                      />

                      My Profile
                    </Link>


                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-3 text-sm text-left"
                    >
                      <LogOut
                        size={16}
                        strokeWidth={1.3}
                      />

                      Logout
                    </button>

                  </div>

                </div>

              ) : (

                <div>

                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-4">
                    Account
                  </p>

                  <div className="flex gap-3">

                    <Link
                      to="/login"
                      onClick={handleLinkClick}
                      className={`
                        flex-1
                        border
                        py-3
                        text-center
                        text-sm
                        ${
                          isAuthPageActive("/login")
                            ? "border-[#411900] bg-[#411900] text-[#f0ddcb]"
                            : "border-[#411900]/25"
                        }
                      `}
                    >
                      Login
                    </Link>

                    <Link
                      to="/signup"
                      onClick={handleLinkClick}
                      className={`
                        flex-1
                        py-3
                        text-center
                        text-sm
                        ${
                          isAuthPageActive("/signup")
                            ? "bg-[#411900] text-[#f0ddcb]"
                            : "border border-[#411900]/25"
                        }
                      `}
                    >
                      Sign up
                    </Link>

                  </div>

                </div>

              )}

            </div>


            {/* MOBILE DETAILS */}

            <div className="mt-10 grid grid-cols-2 gap-8 border-t border-[#411900]/15 pt-7">

              <div>

                <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">
                  Studio
                </p>

                <p className="mt-2 text-sm leading-relaxed">
                  New Delhi
                  <br />
                  India
                </p>

              </div>

              <div>

                <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">
                  Contact
                </p>

                <a
                  href="mailto:hello@yourfurniture.com"
                  className="mt-2 block text-sm break-all"
                >
                  hello@yourfurniture.com
                </a>

              </div>

            </div>

          </div>
        </div>
      </header>


      <style>{`
        .nav-links {
          position: relative;
          text-decoration: none;
          color: #411900;
        }

        .nav-links::after,
        .auth-link::after {
          content: "";
          position: absolute;
          bottom: -6px;
          left: 50%;
          width: 0;
          height: 1px;
          background: #411900;
          transform: translateX(-50%);
          transition: width 0.35s ease;
        }

        .nav-links:hover::after,
        .nav-links.active::after,
        .auth-link:hover::after,
        .auth-link.active::after {
          width: 100%;
        }

        .auth-link {
          position: relative;
          text-decoration: none;
          color: #411900;
          font-size: 0.875rem;
          opacity: 0.8;
          transition: opacity 0.3s ease;
        }

        .auth-link:hover,
        .auth-link.active {
          opacity: 1;
        }
      `}</style>
    </>
  );
};

export default Navbar;