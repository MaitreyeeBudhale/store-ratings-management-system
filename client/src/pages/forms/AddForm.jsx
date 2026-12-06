import { useEffect, useState } from "react";
import {
  validateName,
  validateEmail,
  validateAddress,
  validatePassword,
} from "../../utils/validators.js";
import {
  createAdminStoreApi,
  createAdminUserApi,
  getAdminUsersApi,
  ROLE_LABELS,
} from "../../utils/api.js";

const base =
  "w-full rounded-md border bg-white/60 px-3.5 py-2.5 text-ink placeholder:text-ink/40 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold";

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-danger">
      {message}
    </p>
  );
}

export default function AddForm() {
  const [kind, setKind] = useState("user"); // "user" | "store"
  const [owners, setOwners] = useState([]);
  const [v, setV] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
    role: "NORMAL_USER",
    ownerId: "",
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const loadOwners = async () => {
      try {
        const data = await getAdminUsersApi();
        setOwners(data.users || []);
      } catch {
        // Ignore owner preload error; user can retry or see form feedback
      }
    };
    loadOwners();
  }, [msg]);

  const errors = {
    name: validateName(v.name),
    email: validateEmail(v.email),
    address: validateAddress(v.address),
    ...(kind === "user"
      ? { password: validatePassword(v.password) }
      : { ownerId: v.ownerId ? "" : "Select a store owner." }),
  };
  const shown = (k) => (touched[k] || submitted ? errors[k] : "");
  const cls = (k) => `${base} ${shown(k) ? "border-danger" : "border-sand"}`;

  const change = (e) => {
    setApiError("");
    setMsg("");
    setV((x) => ({ ...x, [e.target.name]: e.target.value }));
  };
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const switchKind = (k) => {
    setKind(k);
    setTouched({});
    setSubmitted(false);
    setApiError("");
    setMsg("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setApiError("");
    setMsg("");
    if (Object.values(errors).some(Boolean)) return;

    setLoading(true);
    try {
      if (kind === "user") {
        await createAdminUserApi({
          name: v.name.trim(),
          email: v.email.trim(),
          password: v.password,
          address: v.address.trim(),
          role: v.role,
        });
        setMsg(`${ROLE_LABELS[v.role] || v.role} added.`);
      } else {
        await createAdminStoreApi({
          name: v.name.trim(),
          email: v.email.trim(),
          address: v.address.trim(),
          ownerId: v.ownerId,
        });
        setMsg("Store added.");
      }
      setV({
        name: "",
        email: "",
        address: "",
        password: "",
        role: "NORMAL_USER",
        ownerId: "",
      });
      setTouched({});
      setSubmitted(false);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-3xl font-bold">Add {kind}</h1>

      <div
        role="tablist"
        className="mt-6 inline-flex rounded-md border border-sand p-1"
      >
        {[
          ["user", "User"],
          ["store", "Store"],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={kind === k}
            onClick={() => switchKind(k)}
            className={`rounded px-4 py-1.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-gold ${kind === k ? "bg-ink text-stone" : "hover:bg-sand/40"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} noValidate className="mt-6 space-y-5">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">
            Name
          </label>
          <input
            id="name"
            name="name"
            value={v.name}
            onChange={change}
            onBlur={blur}
            aria-invalid={!!shown("name")}
            aria-describedby="name-msg"
            placeholder={
              kind === "user"
                ? "Full name (20–60 characters)"
                : "Store name (20–60 characters)"
            }
            className={cls("name")}
          />
          <FieldError id="name-msg" message={shown("name")} />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={v.email}
            onChange={change}
            onBlur={blur}
            aria-invalid={!!shown("email")}
            aria-describedby="email-msg"
            placeholder="name@example.com"
            className={cls("email")}
          />
          <FieldError id="email-msg" message={shown("email")} />
        </div>

        {kind === "user" && (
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
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                value={v.password}
                onChange={change}
                onBlur={blur}
                aria-invalid={!!shown("password")}
                aria-describedby="password-msg"
                className={`${cls("password")} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-pressed={showPw}
                className="absolute inset-y-0 right-2 my-1.5 rounded px-2 text-sm font-semibold text-bronze hover:text-ink focus:outline-none focus:ring-2 focus:ring-gold"
              >
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
            {shown("password") ? (
              <FieldError id="password-msg" message={shown("password")} />
            ) : (
              <p id="password-msg" className="mt-1.5 text-sm text-ink/60">
                8–16 characters, with one uppercase letter and one special
                character.
              </p>
            )}
          </div>
        )}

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
            value={v.address}
            onChange={change}
            onBlur={blur}
            aria-invalid={!!shown("address")}
            aria-describedby="address-msg"
            placeholder="Street, city, postal code"
            className={`${cls("address")} resize-y`}
          />
          {shown("address") ? (
            <FieldError id="address-msg" message={shown("address")} />
          ) : (
            <p id="address-msg" className="mt-1.5 text-sm text-ink/60">
              {v.address.length}/400
            </p>
          )}
        </div>

        {kind === "user" ? (
          <div>
            <label
              htmlFor="role"
              className="mb-1.5 block text-sm font-semibold"
            >
              Role
            </label>
            <select
              id="role"
              name="role"
              value={v.role}
              onChange={change}
              className={`${base} border-sand`}
            >
              <option value="NORMAL_USER">Normal User</option>
              <option value="SYSTEM_ADMIN">Admin</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
          </div>
        ) : (
          <div>
            <label
              htmlFor="ownerId"
              className="mb-1.5 block text-sm font-semibold"
            >
              Store Owner
            </label>
            <select
              id="ownerId"
              name="ownerId"
              value={v.ownerId}
              onChange={change}
              onBlur={blur}
              aria-invalid={!!shown("ownerId")}
              aria-describedby="ownerId-msg"
              className={cls("ownerId")}
            >
              <option value="">Select owner</option>
              {owners.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email}) — {ROLE_LABELS[u.role] || u.role}
                </option>
              ))}
            </select>
            <FieldError id="ownerId-msg" message={shown("ownerId")} />
          </div>
        )}

        {apiError && (
          <p
            role="alert"
            className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger"
          >
            {apiError}
          </p>
        )}

        {msg && (
          <p role="status" className="rounded-md bg-gold/30 px-3 py-2 text-sm">
            {msg}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-gold px-4 py-3 font-semibold text-ink hover:bg-[#cfab4e] focus:outline-none focus:ring-2 focus:ring-bronze focus:ring-offset-2 focus:ring-offset-stone disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? `Adding ${kind}...` : `Add ${kind}`}
        </button>
      </form>
    </div>
  );
}
