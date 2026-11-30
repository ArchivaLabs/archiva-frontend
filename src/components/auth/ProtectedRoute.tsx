import { useAuth } from "@/hooks/useAuth";
import { Navigate, Outlet } from "react-router";

export default function ProtectedRoute() {
  const { isAuthenticated, status } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (status === "new") {
    return <Navigate to="/onboarding" replace />;
  }

  if (status === "invitationReview") {
    return <Navigate to="/login?auth=invitation" replace />;
  }

  return <Outlet />;
}
