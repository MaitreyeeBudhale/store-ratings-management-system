import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getAdminStoresApi,
  getAdminUserByIdApi,
  ROLE_LABELS,
} from "../../utils/api.js";

export default function UserDetails() {
  const { id: userId } = useParams();
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(userId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;

    const loadDetails = async () => {
      try {
        setError("");
        const [userData, storesData] = await Promise.all([
          getAdminUserByIdApi(userId),
          getAdminStoresApi(),
        ]);
        const fetchedUser = userData.user || null;
        setUser(fetchedUser);
        if (fetchedUser && fetchedUser.role === "STORE_OWNER") {
          const owned = (storesData.stores || []).find(
            (s) => s.ownerId === fetchedUser.id,
          );
          setStore(owned || null);
        } else {
          setStore(null);
        }
      } catch (err) {
        setError(err.message);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadDetails();
  }, [userId]);

  if (loading) {
    return <p className="text-sm text-ink/70">Loading user details...</p>;
  }

  if (error || !user) {
    return (
      <div>
        <h1 className="font-display text-3xl font-bold">
          {error || "User not found"}
        </h1>
        <Link
          to="/admin/users"
          className="mt-4 inline-block underline decoration-gold decoration-2 underline-offset-4"
        >
          Back to users
        </Link>
      </div>
    );
  }

  const rating =
    store && Number(store.ratingCount || 0) > 0
      ? Number(store.averageRating)
      : null;

  const rows = [
    ["Name", user.name],
    ["Email", user.email],
    ["Address", user.address],
    ["Role", ROLE_LABELS[user.role] || user.role],
  ];
  if (user.role === "STORE_OWNER") {
    rows.push(["Store", store ? store.name : "No store assigned"]);
    rows.push([
      "Rating",
      rating === null ? "No ratings yet" : `${rating.toFixed(1)} / 5`,
    ]);
  }

  return (
    <div className="max-w-2xl">
      <Link
        to="/admin/users"
        className="text-sm underline decoration-gold decoration-2 underline-offset-4"
      >
        Back to users
      </Link>
      <h1 className="mt-4 font-display text-3xl font-bold">{user.name}</h1>
      <dl className="mt-8 divide-y divide-sand rounded-lg border border-sand bg-white/50">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 px-5 py-4 sm:grid-cols-[8rem_1fr]">
            <dt className="text-sm font-semibold text-bronze">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
