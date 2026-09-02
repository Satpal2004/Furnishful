import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const AuthRedirect = () => {
  const {
    loading,
    isAuthenticated,
    isAdmin,
  } = useAuth();

  // Wait until AuthProvider finishes restoring the session
  if (loading) {
    return null;
  }

  // Admin users should go to admin panel
  if (isAuthenticated && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  // Normal users / guests stay on home
  return <Navigate to="/home" replace />;
};

export default AuthRedirect;