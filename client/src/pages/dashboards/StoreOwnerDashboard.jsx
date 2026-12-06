import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { validatePassword } from "../../utils/validators.js";
import {
  getOwnerDashboardApi,
  getStoredUser,
  logoutApi,
  updatePasswordApi,
} from "../../utils/api.js";

const field =
  "w-full rounded-md border bg-white/60 px-3.5 py-2.5 text-ink focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold";

export default function StoreOwnerDashboard() {
  const navigate = useNavigate();
  const owner = getStoredUser();
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [average, setAverage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState("");

  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState({});
  const [pwApiErr, setPwApiErr] = useState("");
  const [pwDone, setPwDone] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoadErr("");
        const data = await getOwnerDashboardApi();
        setStores(data.stores || []);
        setRatings(data.ratings || []);
        setAverage(Number(data.averageRating || 0));
      } catch (err) {
        setLoadErr(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const primaryStore = stores[0] || null;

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
    <div className="min-h-screen">
      <header className="bg-ink text-stone">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-8">
          <span className="font-display text-2xl font-bold text-gold">
            Store Management
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-sm text-sand">{owner?.name}</span>
            <button
              onClick={() => {
                setPwOpen((o) => !o);
                setPwDone(false);
                setPwApiErr("");
              }}
              aria-expanded={pwOpen}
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

      <main className="mx-auto max-w-5xl px-5 py-8 md:px-8 md:py-10">
        {pwOpen && (
          <section className="mb-10 max-w-md rounded-lg border border-sand bg-white/50 p-6">
            <h2 className="font-display text-xl font-bold">Change password</h2>
            <form
              onSubmit={submitPassword}
              noValidate
              className="mt-5 space-y-4"
            >
              {[
                ["current", "Current password", "current-password"],
                ["next", "New password", "new-password"],
                ["confirm", "Confirm new password", "new-password"],
              ].map(([k, label, ac]) => (
                <div key={k}>
                  <label
                    htmlFor={`pw-${k}`}
                    className="mb-1.5 block text-sm font-semibold"
                  >
                    {label}
                  </label>
                  <input
                    id={`pw-${k}`}
                    type={showPw ? "text" : "password"}
                    autoComplete={ac}
                    value={pw[k]}
                    onChange={(e) => setPw({ ...pw, [k]: e.target.value })}
                    aria-invalid={!!pwErr[k]}
                    aria-describedby={`pw-${k}-msg`}
                    className={`${field} ${pwErr[k] ? "border-danger" : "border-sand"}`}
                  />
                  {pwErr[k] ? (
                    <p
                      id={`pw-${k}-msg`}
                      role="alert"
                      className="mt-1.5 text-sm text-danger"
                    >
                      {pwErr[k]}
                    </p>
                  ) : k === "next" ? (
                    <p
                      id={`pw-${k}-msg`}
                      className="mt-1.5 text-sm text-ink/60"
                    >
                      8–16 characters, with one uppercase letter and one special
                      character.
                    </p>
                  ) : null}
                </div>
              ))}
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={showPw}
                  onChange={(e) => setShowPw(e.target.checked)}
                  className="accent-bronze"
                />
                Show passwords
              </label>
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
                className="rounded-md bg-gold px-4 py-2.5 font-semibold text-ink hover:bg-[#cfab4e] focus:outline-none focus:ring-2 focus:ring-bronze focus:ring-offset-2 focus:ring-offset-stone disabled:opacity-60"
              >
                {pwLoading ? "Updating..." : "Update password"}
              </button>
            </form>
          </section>
        )}

        {loadErr && (
          <p role="alert" className="mb-6 text-sm text-danger">
            {loadErr}
          </p>
        )}

        {loading ? (
          <p className="text-sm text-ink/70">Loading dashboard...</p>
        ) : (
          <>
            <h1 className="font-display text-3xl font-bold">
              {primaryStore ? primaryStore.name : "Your Store"}
            </h1>
            <p className="mt-2 text-ink/70">
              {primaryStore
                ? primaryStore.address
                : "No store assigned to your account yet."}
            </p>

            <section className="mt-8 inline-block min-w-[14rem] rounded-lg border border-sand bg-white/50 p-6">
              <p className="font-display text-5xl font-bold text-bronze">
                {ratings.length === 0 ? "–" : average.toFixed(1)}
                <span className="text-2xl text-ink/50"> / 5</span>
              </p>
              <p className="mt-2 text-sm font-semibold">Average rating</p>
              <p className="text-sm text-ink/60">
                {ratings.length} {ratings.length === 1 ? "rating" : "ratings"}
              </p>
            </section>

            <h2 className="mt-10 font-display text-2xl font-bold">
              Customers who rated your store
            </h2>
            <div className="mt-4 overflow-x-auto rounded-lg border border-sand bg-white/50">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="bg-ink text-stone">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {ratings.map((u) => (
                    <tr key={u.id} className="border-t border-sand">
                      <td className="px-4 py-3 font-semibold">{u.userName}</td>
                      <td className="px-4 py-3">{u.userEmail}</td>
                      <td className="px-4 py-3">{u.rating} / 5</td>
                    </tr>
                  ))}
                  {!ratings.length && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-10 text-center text-ink/60"
                      >
                        No one has rated your store yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
