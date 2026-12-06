import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminStoresApi } from "../../utils/api.js";

const input =
  "w-full rounded-md border border-sand bg-white/60 px-3 py-2 text-sm placeholder:text-ink/40 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold";

export default function Stores({ stores: initialStores }) {
  const [fetchedStores, setFetchedStores] = useState([]);
  const [fetching, setFetching] = useState(() => !initialStores);
  const [error, setError] = useState("");
  const [f, setF] = useState({ name: "", email: "", address: "" });
  const [sort, setSort] = useState({ key: "name", dir: 1 });

  useEffect(() => {
    if (initialStores) return;

    const loadStores = async () => {
      try {
        setError("");
        const data = await getAdminStoresApi();
        setFetchedStores(data.stores || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setFetching(false);
      }
    };
    loadStores();
  }, [initialStores]);

  const stores = initialStores || fetchedStores;
  const loading = !initialStores && fetching;

  const rows = stores
    .map((s) => ({
      ...s,
      rating: Number(s.ratingCount || 0) > 0 ? Number(s.averageRating) : null,
    }))
    .filter((s) =>
      Object.keys(f).every((k) =>
        (s[k] || "").toLowerCase().includes(f[k].trim().toLowerCase()),
      ),
    )
    .sort((a, b) => {
      const x = a[sort.key] ?? -1;
      const y = b[sort.key] ?? -1;
      return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
    });

  const toggle = (key) =>
    setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }));
  const cols = [
    ["name", "Name"],
    ["email", "Email"],
    ["address", "Address"],
    ["rating", "Rating"],
  ];

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Stores</h1>
        <Link
          to="/admin/add"
          className="rounded-md bg-gold px-4 py-2 text-sm font-semibold hover:bg-[#cfab4e] focus:outline-none focus:ring-2 focus:ring-bronze"
        >
          Add store
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {["name", "email", "address"].map((k) => (
          <input
            key={k}
            aria-label={`Filter by ${k}`}
            placeholder={`Filter by ${k}`}
            value={f[k]}
            onChange={(e) => setF({ ...f, [k]: e.target.value })}
            className={input}
          />
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-5 text-sm text-ink/70">Loading stores...</p>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-lg border border-sand bg-white/50">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-ink text-stone">
              <tr>
                {cols.map(([k, label]) => (
                  <th
                    key={k}
                    className="px-4 py-3"
                    aria-sort={
                      sort.key === k
                        ? sort.dir === 1
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                  >
                    <button
                      onClick={() => toggle(k)}
                      className="font-semibold focus:outline-none focus:ring-2 focus:ring-gold"
                    >
                      {label} {sort.key === k ? (sort.dir === 1 ? "▲" : "▼") : ""}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-t border-sand">
                  <td className="px-4 py-3 font-semibold">{s.name}</td>
                  <td className="px-4 py-3">{s.email}</td>
                  <td className="px-4 py-3">{s.address}</td>
                  <td className="px-4 py-3">
                    {s.rating === null
                      ? "No ratings"
                      : `${s.rating.toFixed(1)} / 5`}
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-ink/60">
                    No stores match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
