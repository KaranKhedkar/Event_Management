import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../supabase";
import { Link } from "react-router-dom";
import {
  Users, Search, Edit, Trash2, Crown, Settings, GraduationCap,
  AlertTriangle, CheckCircle, X, ArrowLeft, Shield, Download,
  RefreshCw, Loader2, SlidersHorizontal,
} from "lucide-react";

const ROLE_BADGES = {
  organizer: { label: "Organizer", cls: "bg-amber-100 text-amber-700", Icon: Settings },
  student: { label: "Student", cls: "bg-sky-100 text-sky-700", Icon: GraduationCap },
};

const getInitials = (name) => (name ? name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) : "U");

const UserManagement = () => {
  const { profile: currentProfile } = useAuth();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [newRole, setNewRole] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({ total: 0, students: 0, organizers: 0 });

  const isAdmin = currentProfile?.role === "admin";

  const fetchUsers = async () => {
    try {
      setLoading(true); setError(null);
      const { data, error } = await supabase.from("profiles")
        .select("id, email, full_name, role, department, phone, created_at")
        .neq("role", "admin").order(sortBy, { ascending: sortOrder === "asc" });
      if (error) throw error;
      const enriched = data.map((p) => ({ ...p, status: "active" }));
      setUsers(enriched);
      setStats({ total: enriched.length, students: enriched.filter((u) => u.role === "student").length, organizers: enriched.filter((u) => u.role === "organizer").length });
    } catch (e) { setError(e.message || "Failed to fetch users"); } finally { setLoading(false); }
  };

  useEffect(() => { if (isAdmin) fetchUsers(); else { setError("Access denied. Admin privileges required."); setLoading(false); } }, [isAdmin]);
  useEffect(() => { if (isAdmin) fetchUsers(); }, [sortBy, sortOrder]);

  useEffect(() => {
    let f = [...users];
    if (searchQuery) { const t = searchQuery.toLowerCase(); f = f.filter((u) => u.full_name?.toLowerCase().includes(t) || u.email?.toLowerCase().includes(t) || u.department?.toLowerCase().includes(t)); }
    if (selectedRole !== "all") f = f.filter((u) => u.role === selectedRole);
    f.sort((a, b) => {
      let av = a[sortBy], bv = b[sortBy];
      if (sortBy === "created_at") { av = new Date(av); bv = new Date(bv); }
      return sortOrder === "asc" ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
    setFilteredUsers(f);
  }, [users, searchQuery, selectedRole, sortBy, sortOrder]);

  const handleDeleteUser = async (userId) => {
    try {
      setActionLoading(true);
      const target = users.find((u) => u.id === userId);
      if (target?.role === "organizer") {
        const { data: evts } = await supabase.from("events").select("id").eq("organizer_id", userId);
        if (evts?.length && !window.confirm(`This organizer has ${evts.length} event(s) that will be deleted. Continue?`)) { setActionLoading(false); return; }
      }
      const { error } = await supabase.from("profiles").delete().eq("id", userId);
      if (error) throw error;
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setStats((prev) => ({ ...prev, total: prev.total - 1, students: prev.students - (target?.role === "student" ? 1 : 0), organizers: prev.organizers - (target?.role === "organizer" ? 1 : 0) }));
      setShowDeleteModal(false); setUserToDelete(null);
    } catch (e) { setError(`Failed to delete: ${e.message}`); } finally { setActionLoading(false); }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      setActionLoading(true);
      const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
      if (error) throw error;
      const old = users.find((u) => u.id === userId);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
      setStats((prev) => ({ ...prev, students: prev.students + (role === "student" ? 1 : 0) - (old?.role === "student" ? 1 : 0), organizers: prev.organizers + (role === "organizer" ? 1 : 0) - (old?.role === "organizer" ? 1 : 0) }));
      setShowRoleModal(false); setUserToEdit(null); setNewRole("");
    } catch (e) { setError(e.message || "Failed to update role"); } finally { setActionLoading(false); }
  };

  const handleBulkDelete = async () => {
    if (!selectedUsers.length) return;
    try {
      setActionLoading(true);
      const { error } = await supabase.from("profiles").delete().in("id", selectedUsers);
      if (error) throw error;
      setUsers((prev) => prev.filter((u) => !selectedUsers.includes(u.id)));
      setSelectedUsers([]);
    } catch (e) { setError(e.message); } finally { setActionLoading(false); }
  };

  const handleExportUsers = () => {
    const csv = [["Name", "Email", "Role", "Department", "Phone", "Joined"].join(","), ...filteredUsers.map((u) => [`"${u.full_name || ""}"`, `"${u.email || ""}"`, `"${u.role || ""}"`, `"${u.department || ""}"`, `"${u.phone || ""}"`, `"${new Date(u.created_at).toLocaleDateString()}"`].join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `users_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
  };

  const formatDate = (d) => !d ? "—" : new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  if (loading && !users.length) return <div className="min-h-screen bg-stone-50 flex items-center justify-center"><Loader2 className="h-7 w-7 text-violet-700 animate-spin" /></div>;

  if (error && !users.length) return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center">
      <div className="text-center max-w-sm px-4">
        <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4"><AlertTriangle className="h-7 w-7 text-red-500" /></div>
        <h2 className="text-lg font-bold text-stone-900 mb-2">Access Error</h2>
        <p className="text-sm text-stone-500 mb-5">{error}</p>
        <button onClick={() => window.history.back()} className="px-4 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors">Go Back</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 font-medium transition-colors"><ArrowLeft className="h-3.5 w-3.5" /> Dashboard</Link>
            <span className="text-stone-300">/</span>
            <div className="flex items-center gap-2"><Shield className="h-4 w-4 text-violet-700" /><h1 className="text-sm font-semibold text-stone-900">User Management</h1></div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchUsers} disabled={loading} className="p-2 text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /></button>
            <button onClick={handleExportUsers} disabled={filteredUsers.length === 0} className="flex items-center gap-1.5 px-3 py-2 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-40"><Download className="h-4 w-4" /> Export</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
        {error && (
          <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-lg mb-4">
            <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" /><span className="text-sm text-red-600 flex-1">{error}</span>
            <button onClick={() => setError(null)} className="text-red-400 text-xs">✕</button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[["Total Users", stats.total, Users], ["Students", stats.students, GraduationCap], ["Organizers", stats.organizers, Settings]].map(([label, val, Icon]) => (
            <div key={label} className="bg-white border border-stone-200 rounded-xl p-4 flex items-center gap-3">
              <div className="w-9 h-9 bg-violet-50 rounded-lg flex items-center justify-center flex-shrink-0"><Icon className="h-4 w-4 text-violet-700" /></div>
              <div><p className="text-xl font-bold text-stone-900">{val}</p><p className="text-xs text-stone-400">{label}</p></div>
            </div>
          ))}
        </div>

        {/* Search + filters */}
        <div className="bg-white border border-stone-200 rounded-xl p-4 mb-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input type="text" placeholder="Search by name, email, department…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors" />
            </div>
            <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)} className="px-3 py-2 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:border-violet-700">
              <option value="all">All Roles</option><option value="student">Students</option><option value="organizer">Organizers</option>
            </select>
            <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-1.5 px-3 py-2 text-sm border rounded-lg transition-colors ${showFilters ? "border-violet-300 bg-violet-50 text-violet-700" : "border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-300"}`}>
              <SlidersHorizontal className="h-4 w-4" /> Sort
            </button>
            {(searchQuery || selectedRole !== "all") && (
              <button onClick={() => { setSearchQuery(""); setSelectedRole("all"); }} className="flex items-center gap-1.5 px-3 py-2 text-sm text-stone-500 hover:text-red-600 transition-colors"><X className="h-4 w-4" /> Clear</button>
            )}
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-stone-100 grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Sort By</label>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:border-violet-700">
                  <option value="created_at">Join Date</option><option value="full_name">Name</option><option value="email">Email</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">Order</label>
                <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:border-violet-700">
                  <option value="desc">Newest First</option><option value="asc">Oldest First</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Bulk actions */}
        {selectedUsers.length > 0 && (
          <div className="flex items-center justify-between bg-violet-700 text-white px-4 py-3 rounded-xl mb-4">
            <span className="text-sm font-semibold">{selectedUsers.length} user{selectedUsers.length !== 1 ? "s" : ""} selected</span>
            <div className="flex gap-2">
              <button onClick={handleBulkDelete} disabled={actionLoading} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm transition-colors">
                <Trash2 className="h-4 w-4" /> Delete
              </button>
              <button onClick={handleExportUsers} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm transition-colors">
                <Download className="h-4 w-4" /> Export
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="bg-stone-50 border-b border-stone-200">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input type="checkbox" className="rounded border-stone-300 text-violet-700 focus:ring-violet-700"
                      onChange={(e) => setSelectedUsers(e.target.checked ? filteredUsers.map((u) => u.id) : [])} />
                  </th>
                  {["User", "Role", "Department", "Joined", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredUsers.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-sm text-stone-400">No users found</td></tr>
                ) : filteredUsers.map((user) => {
                  const badge = ROLE_BADGES[user.role] || { label: user.role, cls: "bg-stone-100 text-stone-600", Icon: Users };
                  const BadgeIcon = badge.Icon;
                  return (
                    <tr key={user.id} className={`hover:bg-stone-50 transition-colors ${selectedUsers.includes(user.id) ? "bg-violet-50/40" : ""}`}>
                      <td className="px-4 py-3.5">
                        <input type="checkbox" checked={selectedUsers.includes(user.id)}
                          onChange={(e) => setSelectedUsers((prev) => e.target.checked ? [...prev, user.id] : prev.filter((id) => id !== user.id))}
                          className="rounded border-stone-300 text-violet-700 focus:ring-violet-700" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-xs flex-shrink-0">{getInitials(user.full_name)}</div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-stone-900 truncate max-w-40">{user.full_name || "—"}</p>
                            <p className="text-xs text-stone-400 truncate max-w-44">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-md ${badge.cls}`}>
                          <BadgeIcon className="h-3 w-3" />{badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-stone-600">{user.department || <span className="text-stone-300">—</span>}</td>
                      <td className="px-4 py-3.5 text-xs text-stone-400">{formatDate(user.created_at)}</td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold bg-green-100 text-green-700 rounded-md"><CheckCircle className="h-3 w-3" /> Active</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => { setUserToEdit(user); setNewRole(user.role); setShowRoleModal(true); }}
                            className="p-2 text-stone-400 hover:text-violet-700 hover:bg-violet-50 rounded-lg transition-colors" title="Change role">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button onClick={() => { setUserToDelete(user); setShowDeleteModal(true); }}
                            className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete user">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Delete modal */}
      {showDeleteModal && userToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center flex-shrink-0"><AlertTriangle className="h-5 w-5 text-red-500" /></div>
              <h3 className="text-base font-bold text-stone-900">Delete User Account</h3>
            </div>
            <p className="text-sm text-stone-600 mb-4">Are you sure you want to delete <strong>{userToDelete.full_name}</strong>?</p>
            {userToDelete.role === "organizer" && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-xs text-red-700">
                <strong>Organizer account:</strong> All events created by this user will be permanently deleted along with their registrations.
              </div>
            )}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-5 text-xs text-amber-700">
              <strong>Warning:</strong> This action cannot be undone.
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => { setShowDeleteModal(false); setUserToDelete(null); }} disabled={actionLoading} className="px-4 py-2 text-sm border border-stone-200 text-stone-700 rounded-lg hover:bg-stone-50 transition-colors">Cancel</button>
              <button onClick={() => handleDeleteUser(userToDelete.id)} disabled={actionLoading} className="flex items-center gap-1.5 px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50">
                {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Role modal */}
      {showRoleModal && userToEdit && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-violet-50 rounded-full flex items-center justify-center flex-shrink-0"><Settings className="h-5 w-5 text-violet-700" /></div>
              <h3 className="text-base font-bold text-stone-900">Change User Role</h3>
            </div>
            <p className="text-sm text-stone-600 mb-4">Select a new role for <strong>{userToEdit.full_name}</strong>:</p>
            <div className="space-y-2 mb-6">
              {["student", "organizer"].map((role) => {
                const b = ROLE_BADGES[role]; const BIcon = b.Icon;
                return (
                  <label key={role} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${newRole === role ? "border-violet-300 bg-violet-50" : "border-stone-200 hover:bg-stone-50"}`}>
                    <input type="radio" name="role" value={role} checked={newRole === role} onChange={(e) => setNewRole(e.target.value)} className="text-violet-700 focus:ring-violet-700" />
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold rounded-md ${b.cls}`}><BIcon className="h-3.5 w-3.5" />{b.label}</span>
                  </label>
                );
              })}
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => { setShowRoleModal(false); setUserToEdit(null); setNewRole(""); }} disabled={actionLoading} className="px-4 py-2 text-sm border border-stone-200 text-stone-700 rounded-lg hover:bg-stone-50 transition-colors">Cancel</button>
              <button onClick={() => handleRoleChange(userToEdit.id, newRole)} disabled={actionLoading || newRole === userToEdit.role}
                className="flex items-center gap-1.5 px-4 py-2 text-sm bg-violet-700 hover:bg-violet-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-40">
                {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />} Update Role
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
