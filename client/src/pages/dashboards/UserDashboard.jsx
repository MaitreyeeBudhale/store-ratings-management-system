import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { validatePassword } from "../../utils/validators.js";
import {
  getStoredUser,
  getStoresApi,
  logoutApi,
  submitRatingApi,
  updatePasswordApi,
  updateRatingApi,
} from "../../utils/api.js";

const field =
  "w-full rounded-md border bg-white/60 px-3.5 py-2.5 text-ink placeholder:text-ink/40 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold";

export default function UserDashboard() {
  const navigate = useNavigate();
  const me = getStoredUser();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState("");

  // search
  const [q, setQ] = useState({ name: "", address: "" });

  // rating drafts per store, and "saved" confirmations
  const [draft, setDraft] = useState({});
  const [saved, setSaved] = useState(null);
  const [ratingErr, setRatingErr] = useState("");
  const [submittingId, setSubmittingId] = useState(null);

  // password panel
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState({});
  const [pwApiErr, setPwApiErr] = useState("");
  const [pwDone, setPwDone] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const loadStores = async () => {
    try {
      setLoadErr("");
      const data = await getStoresApi();
      setStores(data.stores || []);
    } catch (err) {
      setLoadErr(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const data = await getStoresApi();
        if (active) {
          setLoadErr("");
          setStores(data.stores || []);
        }
      } catch (err) {
        if (active) setLoadErr(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const visible = stores.filter(
    (s) =>
      s.name.toLowerCase().includes(q.name.trim().toLowerCase()) &&
      s.address.toLowerCase().includes(q.address.trim().toLowerCase()),
  );

  const submitRating = async (store) => {
    const value = Number(draft[store.id]);
    if (!value) return;
    setRatingErr("");
    setSubmittingId(store.id);
    try {
      if (store.userRating) {
        await updateRatingApi(store.userRatingId || store.id, {
          rating: value,
        });
      } else {
        await submitRatingApi({ storeId: store.id, rating: value });
      }
      await loadStores();
      setSaved(store.id);
    } catch (err) {
      setRatingErr(err.message);
    } finally {
      setSubmittingId(null);
    }
  };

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
            <span className="mr-2 text-sm text-sand">{me?.name}</span>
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

        <h1 className="font-display text-3xl font-bold">Stores</h1>
        <p className="mt-2 text-ink/70">
          Rate the stores you've visited. You can change your rating at any
          time.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <input
            aria-label="Search by name"
            placeholder="Search by name"
            value={q.name}
            onChange={(e) => setQ({ ...q, name: e.target.value })}
            className="w-full rounded-md border border-sand bg-white/60 px-3.5 py-2.5 placeholder:text-ink/40 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold"
          />
          <input
            aria-label="Search by address"
            placeholder="Search by address"
            value={q.address}
            onChange={(e) => setQ({ ...q, address: e.target.value })}
            className="w-full rounded-md border border-sand bg-white/60 px-3.5 py-2.5 placeholder:text-ink/40 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold"
          />
        </div>

        {loadErr && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {loadErr}
          </p>
        )}
        {ratingErr && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {ratingErr}
          </p>
        )}

        {loading ? (
          <p className="mt-6 text-sm text-ink/70">Loading stores...</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {visible.map((s) => {
              const count = Number(s.ratingCount || 0);
              const overall = count > 0 ? Number(s.averageRating) : null;
              const my = s.userRating ? Number(s.userRating) : null;
              const chosen = draft[s.id] ?? (my ? String(my) : "");
              return (
                <li
                  key={s.id}
                  className="grid gap-5 rounded-lg border border-sand bg-white/50 p-5 md:grid-cols-[1fr_auto] md:items-center"
                >
                  <div>
                    <h2 className="font-display text-xl font-bold">{s.name}</h2>
                    <p className="mt-1 text-sm text-ink/70">{s.address}</p>
                    <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                      <div>
                        <dt className="font-semibold text-bronze">
                          Overall rating
                        </dt>
                        <dd>
                          {overall === null
                            ? "No ratings yet"
                            : `${overall.toFixed(1)} / 5 (${count} ${count === 1 ? "rating" : "ratings"})`}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-bronze">
                          Your rating
                        </dt>
                        <dd>{my ? `${my} / 5` : "Not rated yet"}</dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <label
                      htmlFor={`rate-${s.id}`}
                      className="mb-1.5 block text-sm font-semibold"
                    >
                      {my ? "Change your rating" : "Rate this store"}
                    </label>
                    <div className="flex gap-2">
                      <select
                        id={`rate-${s.id}`}
                        value={chosen}
                        onChange={(e) => {
                          setDraft({ ...draft, [s.id]: e.target.value });
                          setSaved(null);
                        }}
                        className="rounded-md border border-sand bg-white/60 px-3 py-2 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold"
                      >
                        <option value="">Select</option>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => submitRating(s)}
                        disabled={
                          submittingId === s.id ||
                          !chosen ||
                          (my && Number(chosen) === my)
                        }
                        className="rounded-md bg-gold px-4 py-2 text-sm font-semibold text-ink hover:bg-[#cfab4e] focus:outline-none focus:ring-2 focus:ring-bronze disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {submittingId === s.id
                          ? "Saving..."
                          : my
                            ? "Update rating"
                            : "Submit rating"}
                      </button>
                    </div>
                    {saved === s.id && (
                      <p role="status" className="mt-2 text-sm text-bronze">
                        Rating saved.
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
            {!visible.length && (
              <li className="rounded-lg border border-sand bg-white/50 px-5 py-10 text-center text-ink/60">
                No stores match your search. Try a different name or address.
              </li>
            )}
          </ul>
        )}
      </main>
    </div>
  );
}
