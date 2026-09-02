import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const RouteAccessGuard = ({ children }) => {
  const location = useLocation();

  const {
    user,
    loading,
  } = useAuth();

  // Do not make routing decisions until
  // authentication restoration is complete.
  if (loading) {
    return null;
  }

  const isAdmin = user?.role === "admin";
  const isAdminRoute =
    location.pathname === "/admin" ||
    location.pathname.startsWith("/admin/");

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/signup";

  // ==========================================
  // ADMIN USER
  // ==========================================

  if (isAdmin) {
    // Admin should never remain on the customer website.
    if (!isAdminRoute && !isAuthPage) {
      return (
        <Navigate
          to="/admin"
          replace
        />
      );
    }

    return children;
  }

  // ==========================================
  // NORMAL USER / GUEST
  // ==========================================

  // Nobody except admins should enter /admin.
  if (isAdminRoute) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  return children;
};

export default RouteAccessGuard;