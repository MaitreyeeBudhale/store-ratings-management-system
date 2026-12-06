import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/auth/Login.jsx";
import Signup from "./pages/auth/SignUp.jsx";
import AdminDashBoard from "./pages/dashboards/AdminDashBoard.jsx";
import StoreOwnerDashboard from "./pages/dashboards/StoreOwnerDashboard.jsx";
import UserDashboard from "./pages/dashboards/UserDashboard.jsx";
import AddForm from "./pages/forms/AddForm.jsx";
import UserDetails from "./pages/forms/UserDetails.jsx";
import Stores from "./pages/listings/Stores.jsx";
import Users from "./pages/listings/Users.jsx";
import { getStoredUser, getToken, roleHomeRoute } from "./utils/api.js";
import AdminLayout from "./AdminLayout.jsx";
function ProtectedRoute({ allowedRole, user, token, children }) {
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={roleHomeRoute(user.role)} replace />;
  }
  return children;
}

export default function App() {
  const [auth, setAuth] = useState(() => ({
    token: getToken(),
    user: getStoredUser(),
  }));

  useEffect(() => {
    const syncAuth = () =>
      setAuth({ token: getToken(), user: getStoredUser() });
    window.addEventListener("auth-change", syncAuth);
    return () => window.removeEventListener("auth-change", syncAuth);
  }, []);

  const homePath =
    auth.token && auth.user ? roleHomeRoute(auth.user.role) : "/login";

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/user"
          element={
            <ProtectedRoute
              allowedRole="NORMAL_USER"
              user={auth.user}
              token={auth.token}
            >
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/owner"
          element={
            <ProtectedRoute
              allowedRole="STORE_OWNER"
              user={auth.user}
              token={auth.token}
            >
              <StoreOwnerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute
              allowedRole="SYSTEM_ADMIN"
              user={auth.user}
              token={auth.token}
            >
              <AdminLayout user={auth.user} />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashBoard />} />
          <Route path="stores" element={<Stores />} />
          <Route path="users" element={<Users />} />
          <Route path="users/:id" element={<UserDetails />} />
          <Route path="add" element={<AddForm />} />
        </Route>

        <Route path="*" element={<Navigate to={homePath} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
