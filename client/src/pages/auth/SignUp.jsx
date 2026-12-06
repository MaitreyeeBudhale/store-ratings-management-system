import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  validateName,
  validateEmail,
  validateAddress,
  validatePassword,
} from "../../utils/validators.js";
import { registerApi, roleHomeRoute, saveAuth } from "../../utils/api.js";

export default function Signup() {
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  // Current validation state for every field
  const errors = {
    name: validateName(values.name),
    email: validateEmail(values.email),
    address: validateAddress(values.address),
    password: validatePassword(values.password),
  };
  // Only show an error after the field was touched or the form was submitted
  const shown = (k) => (touched[k] || submitted ? errors[k] : "");

  const handleChange = (e) => {
    setApiError("");
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  };
  const handleBlur = (e) =>
    setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setApiError("");
    setDone(false);
    if (Object.values(errors).some(Boolean)) return;

    setLoading(true);
    try {
      const data = await registerApi({
        name: values.name.trim(),
        email: values.email.trim(),
        address: values.address.trim(),
        password: values.password,
      });
      saveAuth(data.user, data.token);
      setDone(true);
      navigate(roleHomeRoute(data.user?.role), { replace: true });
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
            Create your account
          </h1>
          <div className="mt-6 h-1 w-16 bg-bronze" />
          <p className="mt-6 max-w-sm leading-relaxed text-sand">
            It takes a minute. Fill in your details and you're in.
          </p>
        </div>
      </aside>

      {/* Form */}
      <section className="flex items-center justify-center px-6 py-12 md:px-14">
        <div className="w-full max-w-md">
          <h2 className="font-display text-2xl font-bold">Sign up</h2>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-sm font-semibold"
              >
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={!!shown("name")}
                aria-describedby="name-msg"
                className={`w-full rounded-md border bg-white/60 px-3.5 py-2.5 text-ink placeholder:text-ink/40 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold ${
                  shown("name") ? "border-danger" : "border-sand"
                }`}
              />
              {shown("name") ? (
                <p
                  id="name-msg"
                  role="alert"
                  className="mt-1.5 text-sm text-danger"
                >
                  {shown("name")}
                </p>
              ) : (
                <p id="name-msg" className="mt-1.5 text-sm text-ink/60">
                  {values.name.trim().length}/60 · 20–60 characters
                </p>
              )}
            </div>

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
                onBlur={handleBlur}
                aria-invalid={!!shown("email")}
                aria-describedby="email-msg"
                className={`w-full rounded-md border bg-white/60 px-3.5 py-2.5 text-ink placeholder:text-ink/40 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold ${
                  shown("email") ? "border-danger" : "border-sand"
                }`}
              />
              {shown("email") && (
                <p
                  id="email-msg"
                  role="alert"
                  className="mt-1.5 text-sm text-danger"
                >
                  {shown("email")}
                </p>
              )}
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="address"
                className="mb-1.5 block text-sm font-semibold"
              >
                Address
              </label>
              <textarea
                id="address"
                name="address"
                rows={3}
                autoComplete="street-address"
                placeholder="Street, city, postal code"
                value={values.address}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={!!shown("address")}
                aria-describedby="address-msg"
                className={`w-full resize-y rounded-md border bg-white/60 px-3.5 py-2.5 text-ink placeholder:text-ink/40 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold ${
                  shown("address") ? "border-danger" : "border-sand"
                }`}
              />
              {shown("address") ? (
                <p
                  id="address-msg"
                  role="alert"
                  className="mt-1.5 text-sm text-danger"
                >
                  {shown("address")}
                </p>
              ) : (
                <p id="address-msg" className="mt-1.5 text-sm text-ink/60">
                  {values.address.length}/400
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
                  autoComplete="new-password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={!!shown("password")}
                  aria-describedby="password-msg"
                  className={`w-full rounded-md border bg-white/60 py-2.5 pl-3.5 pr-16 text-ink focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold ${
                    shown("password") ? "border-danger" : "border-sand"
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
              {shown("password") ? (
                <p
                  id="password-msg"
                  role="alert"
                  className="mt-1.5 text-sm text-danger"
                >
                  {shown("password")}
                </p>
              ) : (
                <p id="password-msg" className="mt-1.5 text-sm text-ink/60">
                  8–16 characters, with one uppercase letter and one special
                  character.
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
                Account created.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-gold px-4 py-3 font-semibold text-ink transition-colors hover:bg-[#cfab4e] focus:outline-none focus:ring-2 focus:ring-bronze focus:ring-offset-2 focus:ring-offset-stone disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold underline decoration-gold decoration-2 underline-offset-4 hover:decoration-bronze"
            >
              Log in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
