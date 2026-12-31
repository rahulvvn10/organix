
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

export default function ProtectedRoute() {
  const { authenticated, loading } = useSelector(
    (state) => state.auth
  );

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader" />
        <p>Loading your workspace...</p>
      </div>
    );
  }

  return authenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
