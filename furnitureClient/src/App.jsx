// import Home from "./pages/Home.jsx"
// function App() {
//   return (
//     <Home />
//   )
// }

// export default App
import { gsap } from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Loader from "./components/Loader/Loader.jsx";

import { AnimatePresence, motion as Motion } from "motion/react";
import { lenisRef } from "./utils/lenisRef";
import { markAppReady } from "./utils/appReady.js";
import hero1 from "./assets/images/Herochair.png"
import hero2 from "./assets/images/HeroBack.png"

import "./index.css";
import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import Craftsmanship from "./pages/Craftsmanship.jsx";
import AboutUs from "./pages/AboutUs.jsx";
import Cart from "./pages/Cart.jsx";
import ContactUs from "./pages/ContactUs.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Profile from "./pages/Profile.jsx";
import Auth from "./pages/Auth.jsx";
import UserLayout from "./pages/UserLayout.jsx";

import AdminRoute from "./components/AdminRoute.jsx";
import AdminProducts from "./pages/admin/AdminaddProducts.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminCategories from "./pages/admin/AdminCategories.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import AdminCustomers from "./pages/admin/AdminCustomers.jsx";
import AdminOrders from "./pages/admin/AdminOrders.jsx";
import AdminEnquiries from "./pages/admin/AdminEnquiries.jsx";


import ConfiguratorPage from "./components/configurator/ConfiguratorPage.jsx"
import ProductDetails from "./pages/ProductDetails.jsx";
import Orders from "./pages/Orders.jsx";
import Checkout from "./pages/Checkout.jsx"
import RouteAccessGuard from "./components/RouteAccessGuard.jsx";

gsap.registerPlugin(ScrollTrigger);

/*
  Hoisted to module scope (not recreated on every render) so the
  Loader's useEffect dependency array stays stable and doesn't
  re-fire its preload logic unnecessarily.
*/
const CRITICAL_ASSETS = [hero1, hero2];


// /* =========================================================
//    PAGE TRANSITION STYLES
// ========================================================= */

const transitionStyles = `
.transition-container {
  height: 100vh;
  width: 100vw;
  position: fixed;
  top: 0;
  left: 0;
  display: flex;
  pointer-events: none;
  z-index: 100;
}

.transition-container div {
  position: relative;
  height: 100%;
  width: 100%;
  background: #F8FAFC;
}

.background-overlay {
  height: 100%;
  width: 100vw;
  position: fixed;
  top: 0;
  left: 0;
  pointer-events: none;
  background: black;
  z-index: 99;
}
`;

const noOfColumns = 5;


/* =========================================================
   OVERLAY TRANSITION
========================================================= */

const overlayVariants = {
  initial: {
    opacity: 0.5,
  },

  enter: {
    opacity: 0,
  },

  exit: {
    opacity: 0.5,
  },
};


/* =========================================================
   ANIMATED ROUTES
========================================================= */

function AnimatedRoutes() {
  const location = useLocation();
  const isFirstRender = useRef(true);

  // Persistent refs to the 5 column divs. Unlike the old
  // framer-motion version, these nodes are never unmounted/
  // remounted on route change — we just animate them in place,
  // so there's no AnimatePresence involved here anymore.
  const columnRefs = useRef([]);

  /*
    Grows each column back to full height (top stays put) so it
    covers the screen again — the GSAP equivalent of the old
    framer-motion "exit" variant. Delay math is unchanged:
    0.05 * (noOfColumns - i), which is why the stagger runs
    right-to-left (last column goes first).
  */
  const closeColumns = () => {
    const tl = gsap.timeline();

    columnRefs.current.forEach((el, i) => {
      if (!el) return;

      const delay = 0.05 * (noOfColumns - i);

      tl.to(
        el,
        {
          height: "100%",
          duration: 0.4,
        },
        delay
      );
    });

    return tl;
  };

  /*
    Slides each column down out of view (top 0% -> 100%), same
    right-to-left stagger as closeColumns. Equivalent of the old
    "enter" variant, including its transitionEnd: once the slide
    finishes, height is snapped back to 0 so the columns sit
    invisible and ready to close again on the next route change.
  */
  const openColumns = () => {
    const tl = gsap.timeline();

    columnRefs.current.forEach((el, i) => {
      if (!el) return;

      const delay = 0.05 * (noOfColumns - i);

      tl.to(
        el,
        {
          top: "100%",
          duration: 0.4,
        },
        delay
      );
    });

    tl.eventCallback("onComplete", () => {
      gsap.set(columnRefs.current, {
        height: 0,
        top: 0,
      });
    });

    return tl;
  };

  useEffect(() => {
    /*
      Skip the Lenis/scroll-reset logic on the very first mount —
      the initial loader + the isLoading effect in SmoothedLayout
      already own scroll-locking for the first paint, and running
      this too would race with them.

      The column reveal itself doesn't touch scroll though, so it
      still plays here on mount: columns start covering the screen
      (matches the default CSS: full height, top 0) and then open
      once, revealing the page underneath.
    */
    if (isFirstRender.current) {
      isFirstRender.current = false;

      gsap.set(columnRefs.current, {
        top: 0,
        height: "100%",
      });

      const mountTl = openColumns();

      return () => mountTl.kill();
    }

    /*
      Real route change: close the columns (re-cover the screen),
      reset scroll while hidden, then reopen to reveal the new
      page. All driven by one GSAP timeline instead of framer-
      motion's AnimatePresence exit/enter pair.
    */

    if (lenisRef.current) {
      lenisRef.current.stop();

      lenisRef.current.scrollTo(0, {
        immediate: true,
      });
    }

    window.scrollTo(0, 0);

    const tl = gsap.timeline();

    tl.add(closeColumns());
    tl.add(openColumns());

    const timer = setTimeout(() => {
      if (lenisRef.current) {
        lenisRef.current.start();
      }

      ScrollTrigger.refresh();
    }, 1200);

    return () => {
      clearTimeout(timer);
      tl.kill();
    };
  }, [location.pathname]);


  return (
    <>
      {/* ================================================
          DARK OVERLAY
      ================================================= */}

      <AnimatePresence mode="wait">
        <Motion.div
          key={location.pathname}
          initial="initial"
          animate="enter"
          exit="exit"
          variants={overlayVariants}
          className="background-overlay"
        />
      </AnimatePresence>


      {/* ================================================
          COLUMN TRANSITION — GSAP-driven.

          Nodes are permanent (keyed by index, not pathname), so
          no AnimatePresence wrapper is needed here anymore. The
          useEffect above owns all of their animation.
      ================================================= */}

      <div className="transition-container">
        {Array.from(
          { length: noOfColumns },
          (_, i) => (
            <div
              key={`col-${i}`}
              ref={(el) => {
                columnRefs.current[i] = el;
              }}
            />
          )
        )}
      </div>


      {/* ================================================
          PAGE CONTENT
      ================================================= */}

      <AnimatePresence mode="wait">
        <Motion.div
          key={location.pathname}
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
            transition: {
              duration: 0.3,
              delay: 0.35,
            },
          }}
          exit={{
            opacity: 0,
            transition: {
              duration: 0.2,
            },
          }}
        >
          <RouteAccessGuard>

            <Routes location={location}>

              <Route element={<UserLayout />}>

                <Route
                  path="/"
                  element={<Home />}
                />

                <Route
                  path="/Shop"
                  element={<Shop />}
                />

                <Route
                  path="/Craftsmanship"
                  element={<Craftsmanship />}
                />

                <Route
                  path="/AboutUs"
                  element={<AboutUs />}
                />

                <Route
                  path="/Cart"
                  element={<ProtectedRoute><Cart /></ProtectedRoute>}
                />

                <Route
                  path="/ContactUs"
                  element={<ContactUs />}
                />
                <Route
                  path="/Profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/login"
                  element={<Auth />}
                />

                <Route
                  path="/signup"
                  element={<Auth />}
                />

                <Route
                  path="/configurator"
                  element={<ConfiguratorPage />}
                />

                <Route
                  path="/Shop/:id"
                  element={<ProductDetails />}
                />

                <Route
                  path="/orders"
                  element={<ProtectedRoute><Orders /></ProtectedRoute>}
                />

                <Route
                  path="/checkout"
                  element={<ProtectedRoute><Checkout /></ProtectedRoute>}
                />

              </Route>


              <Route path="/admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route index
                  element={
                    <AdminDashboard />
                  }
                />

                <Route
                  path="products/add"
                  element={
                    <AdminProducts />
                  }
                />

                <Route
                  path="categories"
                  element={
                    <AdminCategories />
                  }
                />

                <Route
                  path="customers"
                  element={
                    <AdminCustomers />
                  }
                />

                <Route
                  path="orders"
                  element={
                    <AdminOrders />
                  }
                />

                <Route
                  path="enquiries"
                  element={
                    <AdminEnquiries />
                  }
                />
              </Route>

            </Routes>

          </RouteAccessGuard>
        </Motion.div>
      </AnimatePresence >
    </>
  );
}


/* =========================================================
   LENIS
========================================================= */

function SmoothedLayout({ isLoading }) {

  /*
    Create Lenis ONCE on mount — not on every isLoading change.

    useLayoutEffect (not useEffect) so lenisRef.current is
    guaranteed to be set before AnimatedRoutes' effect runs.
    React fires a child's passive effects before its parent's,
    so a plain useEffect here would let AnimatedRoutes read
    lenisRef.current while it's still null. useLayoutEffect runs
    in the earlier "layout" phase, which completes for the whole
    tree before any passive effects fire — so this always wins
    the race.
  */
  useLayoutEffect(() => {

    const lenis = new Lenis({
      duration: 1.2,

      easing: (t) =>
        Math.min(
          1,
          1.001 - Math.pow(2, -10 * t)
        ),

      orientation: "vertical",
      gestureOrientation: "vertical",

      smoothWheel: true,

      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenisRef.current = lenis;

    // Start paused — the isLoading effect below is the single
    // source of truth for when scrolling is actually allowed.
    lenis.stop();

    lenis.on(
      "scroll",
      ScrollTrigger.update
    );

    const tickerFn = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenisRef.current = null;
      lenis.destroy();
    };

  }, []);


  /*
    Toggle start/stop as loading state changes, without tearing
    down and recreating the whole Lenis instance each time.
  */
  useEffect(() => {
    if (!lenisRef.current) return;

    if (isLoading) {
      lenisRef.current.stop();
      return;
    }

    lenisRef.current.start();

    /*
      Give the browser one frame to render the actual page
      before refresh.
    */
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => cancelAnimationFrame(raf);
  }, [isLoading]);


  return (
    <>
      {/* <NavBar /> */}

      <style>
        {transitionStyles}
      </style>

      <AnimatedRoutes />

      {/* <Footer /> */}
    </>
  );
}


/* =========================================================
   APP
========================================================= */

export default function App() {

  const [isLoading, setIsLoading] = useState(true);


  const handleLoaderComplete = () => {
    setIsLoading(false);

    // Lets any component (Hero, later sections, etc.) know the
    // loader has actually finished sliding up, so their entrance
    // animations can play in sync instead of firing on mount while
    // still hidden behind the loader.
    markAppReady();
  };


  return (
    <BrowserRouter>

      {/* ================================================
          INITIAL LOADER

          Mounted alongside SmoothedLayout (not instead of it)
          so Home's real <img> tags are already in the DOM when
          Loader scans document.images — see includeDomImages
          in Loader.jsx.
      ================================================= */}

      {isLoading && (
        <Loader
          assets={CRITICAL_ASSETS}
          onComplete={handleLoaderComplete}
        />
      )}


      {/* ================================================
          WEBSITE
      ================================================= */}

      <SmoothedLayout
        isLoading={isLoading}
      />

    </BrowserRouter>
  );
}