import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminUsersApi, ROLE_LABELS } from "../../utils/api.js";

const input =
  "w-full rounded-md border border-sand bg-white/60 px-3 py-2 text-sm placeholder:text-ink/40 focus:border-bronze focus:outline-none focus:ring-2 focus:ring-gold";

export default function Users({ users: initialUsers }) {
  const [fetchedUsers, setFetchedUsers] = useState([]);
  const [fetching, setFetching] = useState(() => !initialUsers);
  const [error, setError] = useState("");
  const [f, setF] = useState({ name: "", email: "", address: "", role: "" });
  const [sort, setSort] = useState({ key: "name", dir: 1 });

  useEffect(() => {
    if (initialUsers) return;

    const loadUsers = async () => {
      try {
        setError("");
        const data = await getAdminUsersApi();
        setFetchedUsers(data.users || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setFetching(false);
      }
    };
    loadUsers();
  }, [initialUsers]);

  const users = initialUsers || fetchedUsers;
  const loading = !initialUsers && fetching;

  const rows = users
    .filter((u) => {
      const roleLabel = ROLE_LABELS[u.role] || u.role;
      return (
        ["name", "email", "address"].every((k) =>
          (u[k] || "").toLowerCase().includes(f[k].trim().toLowerCase()),
        ) &&
        (!f.role || u.role === f.role || roleLabel === f.role)
      );
    })
    .sort(
      (a, b) =>
        (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) *
        sort.dir,
    );

  const toggle = (key) =>
    setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }));
  const cols = [
    ["name", "Name"],
    ["email", "Email"],
    ["address", "Address"],
    ["role", "Role"],
  ];

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Users</h1>
        <Link
          to="/admin/add"
          className="rounded-md bg-gold px-4 py-2 text-sm font-semibold hover:bg-[#cfab4e] focus:outline-none focus:ring-2 focus:ring-bronze"
        >
          Add user
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
        <select
          aria-label="Filter by role"
          value={f.role}
          onChange={(e) => setF({ ...f, role: e.target.value })}
          className={input}
        >
          <option value="">All roles</option>
          <option value="SYSTEM_ADMIN">Admin</option>
          <option value="NORMAL_USER">Normal User</option>
          <option value="STORE_OWNER">Store Owner</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-5 text-sm text-ink/70">Loading users...</p>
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
              {rows.map((u) => (
                <tr key={u.id} className="border-t border-sand">
                  <td className="px-4 py-3 font-semibold">
                    <Link
                      to={`/admin/users/${u.id}`}
                      className="underline decoration-gold decoration-2 underline-offset-4 hover:decoration-bronze"
                    >
                      {u.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.address}</td>
                  <td className="px-4 py-3">{ROLE_LABELS[u.role] || u.role}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-ink/60">
                    No users match these filters.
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
