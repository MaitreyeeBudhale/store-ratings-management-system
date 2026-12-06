import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import Login from "./pages/auth/Login.jsx";
import Signup from "./pages/auth/SignUp.jsx";
import AdminDashBoard from "./pages/dashboards/AdminDashBoard.jsx";
import StoreOwnerDashboard from "./pages/dashboards/StoreOwnerDashboard.jsx";
import UserDashboard from "./pages/dashboards/UserDashboard.jsx";
import AddForm from "./pages/forms/AddForm.jsx";
import UserDetails from "./pages/forms/UserDetails.jsx";
import Stores from "./pages/listings/Stores.jsx";
import Users from "./pages/listings/Users.jsx";
import {
  getStoredUser,
  getToken,
  logoutApi,
  roleHomeRoute,
  updatePasswordApi,
} from "./utils/api.js";
import { validatePassword } from "./utils/validators.js";

function ProtectedRoute({ allowedRole, user, token, children }) {
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={roleHomeRoute(user.role)} replace />;
  }
  return children;
}

function AdminLayout({ user }) {
  const navigate = useNavigate();
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState({});
  const [pwApiErr, setPwApiErr] = useState("");
  const [pwDone, setPwDone] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const navItems = [
    ["/admin", "Dashboard", true],
    ["/admin/stores", "Stores", false],
    ["/admin/users", "Users", false],
    ["/admin/add", "Add", false],
  ];

  const submitPassword = async (e) => {
    e.preventDefault();
    const errs = {
      current: pw.current ? "" : "Enter your current password.",
      next:
        validatePassword(pw.next) ||
        (pw.next === pw.current
          ? "Choose a password different from your current one."
          : ""),
      confirm: pw.confirm === pw.next ? "" : "Passwords don't match.",
    };
    setPwErr(errs);
    setPwApiErr("");
    setPwDone(false);
    if (Object.values(errs).some(Boolean)) return;

    setPwLoading(true);
    try {
      await updatePasswordApi({
        currentPassword: pw.current,
        newPassword: pw.next,
      });
      setPw({ current: "", next: "", confirm: "" });
      setPwDone(true);
    } catch (err) {
      setPwApiErr(err.message);
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone text-ink">
      <header className="bg-ink text-stone">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-8">
          <div className="flex flex-wrap items-center gap-6">
            <Link
              to="/admin"
              className="font-display text-2xl font-bold text-gold"
            >
              Store Management
            </Link>
            <nav className="flex flex-wrap gap-2">
              {navItems.map(([to, label, end]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
                      isActive ? "bg-bronze/50 text-gold" : "hover:bg-bronze/30"
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-sm text-sand">{user?.name}</span>
            <button
              type="button"
              onClick={() => {
                setPwOpen((o) => !o);
                setPwDone(false);
                setPwApiErr("");
              }}
              className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-bronze/40 focus:outline-none focus:ring-2 focus:ring-gold"
            >
              Change password
            </button>
            <button
              type="button"
              onClick={async () => {
                await logoutApi();
                navigate("/login", { replace: true });
              }}
              className="rounded-md bg-gold px-3 py-2 text-sm font-semibold text-ink hover:bg-[#cfab4e] focus:outline-none focus:ring-2 focus:ring-stone"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">
        {pwOpen && (
          <section className="mb-8 max-w-md rounded-lg border border-sand bg-white/50 p-6">
            <h2 className="font-display text-xl font-bold">Change password</h2>
            <form
              onSubmit={submitPassword}
              noValidate
              className="mt-4 space-y-4"
            >
              {[
                ["current", "Current password", "current-password"],
                ["next", "New password", "new-password"],
                ["confirm", "Confirm new password", "new-password"],
              ].map(([k, label, ac]) => (
                <div key={k}>
                  <label
                    htmlFor={`admin-pw-${k}`}
                    className="mb-1 block text-sm font-semibold"
                  >
                    {label}
                  </label>
                  <input
                    id={`admin-pw-${k}`}
                    type="password"
                    autoComplete={ac}
                    value={pw[k]}
                    onChange={(e) => setPw({ ...pw, [k]: e.target.value })}
                    className={`w-full rounded-md border bg-white/60 px-3.5 py-2 text-ink focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold ${
                      pwErr[k] ? "border-danger" : "border-sand"
                    }`}
                  />
                  {pwErr[k] && (
                    <p role="alert" className="mt-1 text-sm text-danger">
                      {pwErr[k]}
                    </p>
                  )}
                </div>
              ))}
              {pwApiErr && (
                <p role="alert" className="text-sm text-danger">
                  {pwApiErr}
                </p>
              )}
              {pwDone && (
                <p
                  role="status"
                  className="rounded-md bg-gold/30 px-3 py-2 text-sm"
                >
                  Password updated.
                </p>
              )}
              <button
                type="submit"
                disabled={pwLoading}
                className="rounded-md bg-gold px-4 py-2 font-semibold text-ink hover:bg-[#cfab4e] disabled:opacity-60"
              >
                {pwLoading ? "Updating..." : "Update password"}
              </button>
            </form>
          </section>
        )}
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  const [auth, setAuth] = useState(() => ({
    token: getToken(),
    user: getStoredUser(),
  }));

  console.log(auth.token);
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
