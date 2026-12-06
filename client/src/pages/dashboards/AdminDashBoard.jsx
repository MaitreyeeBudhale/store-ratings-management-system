import { useEffect, useState } from "react";
import Stores from "../listings/Stores";
import { getAdminDashboardApi, getAdminStoresApi } from "../../utils/api.js";

export default function AdminDashBoard() {
  const [counts, setCounts] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setError("");
        const [dashData, storesData] = await Promise.all([
          getAdminDashboardApi(),
          getAdminStoresApi(),
        ]);
        setCounts({
          totalUsers: dashData.totalUsers ?? 0,
          totalStores: dashData.totalStores ?? 0,
          totalRatings: dashData.totalRatings ?? 0,
        });
        setStores(storesData.stores || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const cards = [
    { label: "Total users", value: counts.totalUsers },
    { label: "Total stores", value: counts.totalStores },
    { label: "Submitted ratings", value: counts.totalRatings },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Dashboard</h1>

      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink/70">Loading dashboard...</p>
      ) : (
        <>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {cards.map((c) => (
              <section
                key={c.label}
                className="rounded-lg border border-sand bg-white/50 p-6"
              >
                <p className="font-display text-5xl font-bold text-bronze">
                  {c.value}
                </p>
                <p className="mt-2 text-sm font-semibold">{c.label}</p>
              </section>
            ))}
          </div>

          <div className="mt-10">
            <Stores stores={stores} />
          </div>
        </>
      )}
    </div>
  );
}
