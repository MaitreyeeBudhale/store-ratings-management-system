import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { validateEmail } from "../../utils/validators.js";
import { loginApi, roleHomeRoute, saveAuth } from "../../utils/api.js";

export default function Login() {
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);

  const handleChange = (e) => {
    setApiError("");
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {
      email: validateEmail(values.email),
      password: values.password ? "" : "Enter your password.",
    };
    setErrors(errs);
    setApiError("");
    setDone(false);
    if (errs.email || errs.password) return;

    setLoading(true);
    try {
      const data = await loginApi({
        email: values.email.trim(),
        password: values.password,
      });
      const user = {
        id: data.id,
        name: data.name,
        email: data.email,
        address: data.address,
        role: data.role,
      };
      saveAuth(user, data.token);
      setDone(true);
      navigate(roleHomeRoute(data.role), { replace: true });
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen md:grid-cols-[5fr_6fr]">
      {/* Left brand panel */}
      <aside className="flex flex-col justify-between bg-ink px-8 py-10 text-stone md:px-14 md:py-14">
        <div className="my-12 md:my-0">
          <h1 className="font-display text-4xl font-bold leading-tight md:text-5xl">
            Welcome back
          </h1>
          <div className="mt-6 h-1 w-16 bg-bronze" />
          <p className="mt-6 max-w-sm leading-relaxed text-sand">
            Log in to pick up where you left off.
          </p>
        </div>
      </aside>

      {/* Form */}
      <section className="flex items-center justify-center px-6 py-12 md:px-14">
        <div className="w-full max-w-md">
          <h2 className="font-display text-2xl font-bold">Log in</h2>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={values.email}
                onChange={handleChange}
                aria-invalid={!!errors.email}
                aria-describedby="email-msg"
                className={`w-full rounded-md border bg-white/60 px-3.5 py-2.5 text-ink placeholder:text-ink/40 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold ${
                  errors.email ? "border-danger" : "border-sand"
                }`}
              />
              {errors.email && (
                <p
                  id="email-msg"
                  role="alert"
                  className="mt-1.5 text-sm text-danger"
                >
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={values.password}
                  onChange={handleChange}
                  aria-invalid={!!errors.password}
                  aria-describedby="password-msg"
                  className={`w-full rounded-md border bg-white/60 py-2.5 pl-3.5 pr-16 text-ink focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold ${
                    errors.password ? "border-danger" : "border-sand"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-2 my-1.5 rounded px-2 text-sm font-semibold text-bronze hover:text-ink focus:outline-none focus:ring-2 focus:ring-gold"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password && (
                <p
                  id="password-msg"
                  role="alert"
                  className="mt-1.5 text-sm text-danger"
                >
                  {errors.password}
                </p>
              )}
            </div>

            {apiError && (
              <p
                role="alert"
                className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger"
              >
                {apiError}
              </p>
            )}

            {done && (
              <p
                role="status"
                className="rounded-md bg-gold/30 px-3 py-2 text-sm"
              >
                Logged in.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-gold px-4 py-3 font-semibold text-ink transition-colors hover:bg-[#cfab4e] focus:outline-none focus:ring-2 focus:ring-bronze focus:ring-offset-2 focus:ring-offset-stone disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="mt-6 text-sm">
            New here?{" "}
            <Link
              to="/signup"
              className="font-semibold underline decoration-gold decoration-2 underline-offset-4 hover:decoration-bronze"
            >
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
