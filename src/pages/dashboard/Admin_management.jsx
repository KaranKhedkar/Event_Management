import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../supabase";
import { Link } from "react-router-dom";
import {
  Users,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Crown,
  Settings,
  GraduationCap,
  AlertTriangle,
  CheckCircle,
  X,
  User,
  Mail,
  Calendar,
  Shield,
  Eye,
  UserX,
  UserCheck,
  Download,
  RefreshCw,
  Plus,
  Loader2,
  ChevronDown,
  SlidersHorizontal,
  Clock,
  ArrowLeft,
} from "lucide-react";

const UserManagement = () => {
  const { user: currentUser, profile: currentProfile } = useAuth();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [newRole, setNewRole] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    students: 0,
    organizers: 0,
    activeToday: 0,
  });

  // ✅ Check if current user is admin
  const isAdmin = currentProfile?.role === "admin";

  // Check if user is admin
  useEffect(() => {
    if (!isAdmin) {
      setError("Access denied. Admin privileges required.");
      setLoading(false);
    }
  }, [isAdmin]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("🔄 Fetching users from Supabase...");

      const { data, error } = await supabase
        .from("profiles")
        .select(
          `
          id,
          email,
          full_name,
          role,
          department,
          phone,
          created_at
        `
        )
        .neq("role", "admin") // ✅ Exclude admin accounts
        .order(sortBy, { ascending: sortOrder === "asc" });

      if (error) {
        console.error("❌ Error fetching users:", error);
        throw error;
      }

      console.log("✅ Users fetched successfully:", data.length);

      // ✅ Simple user data (no auth API calls)
      const enrichedUsers = data.map((profile) => ({
        ...profile,
        last_sign_in_at: null, // Can't access without admin API
        email_confirmed_at: profile.created_at, // Assume confirmed if profile exists
        status: "active", // Default status
      }));

      setUsers(enrichedUsers);

      // ✅ Calculate stats (excluding admins)
      setStats({
        total: enrichedUsers.length,
        students: enrichedUsers.filter((u) => u.role === "student").length,
        organizers: enrichedUsers.filter((u) => u.role === "organizer").length,
        activeToday: 0, // Can't calculate without last_sign_in_at
      });
    } catch (error) {
      console.error("❌ Error in fetchUsers:", error);
      setError(error.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin, sortBy, sortOrder]);

  // ✅ Filter and search logic (admins already excluded from users array)
  useEffect(() => {
    let filtered = users;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (user) =>
          user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.department?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Role filter
    if (selectedRole !== "all") {
      filtered = filtered.filter((user) => user.role === selectedRole);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === "created_at" || sortBy === "last_sign_in_at") {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredUsers(filtered);
  }, [users, searchQuery, selectedRole, sortBy, sortOrder]);

  const handleDeleteUser = async (userId) => {
    try {
      setActionLoading(true);
      console.log("🔄 Deleting user:", userId);

      const userToDelete = users.find((u) => u.id === userId);

      if (userToDelete?.role === "organizer") {
        const { data: userEvents, error: eventsError } = await supabase
          .from("events")
          .select("id, title, status")
          .eq("organizer_id", userId);

        if (eventsError) {
          console.error("❌ Error checking events:", eventsError);
          throw new Error("Failed to check user events");
        }

        if (userEvents && userEvents.length > 0) {
          const eventMessage = `This organizer has ${userEvents.length} event(s) that will be DELETED along with their account.\n\nContinue with deletion?`;

          if (!window.confirm(eventMessage)) {
            setActionLoading(false);
            return;
          }
        }
      }

      const { error } = await supabase
        .from("profiles")
        .delete()
        .eq("id", userId);

      if (error) {
        console.error("❌ Error deleting user:", error);
        throw error;
      }

      console.log("✅ User and associated events deleted successfully");

      setUsers((prev) => prev.filter((user) => user.id !== userId));

      s;
      const deletedUser = users.find((u) => u.id === userId);
      if (deletedUser) {
        setStats((prev) => ({
          ...prev,
          total: prev.total - 1,
          students: prev.students - (deletedUser.role === "student" ? 1 : 0),
          organizers:
            prev.organizers - (deletedUser.role === "organizer" ? 1 : 0),
        }));
      }

      setShowDeleteModal(false);
      setUserToDelete(null);
    } catch (error) {
      console.error("❌ Error in handleDeleteUser:", error);
      setError(`Failed to delete user: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      setActionLoading(true);
      console.log("🔄 Updating user role:", userId, "to", newRole);

      const { error } = await supabase
        .from("profiles")
        .update({ role: newRole })
        .eq("id", userId);

      if (error) {
        console.error("❌ Error updating user role:", error);
        throw error;
      }

      console.log("✅ User role updated successfully");

      // Update local state
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, role: newRole } : user
        )
      );

      const oldUser = users.find((u) => u.id === userId);
      if (oldUser) {
        setStats((prev) => ({
          ...prev,
          students:
            prev.students +
            (newRole === "student" ? 1 : 0) -
            (oldUser.role === "student" ? 1 : 0),
          organizers:
            prev.organizers +
            (newRole === "organizer" ? 1 : 0) -
            (oldUser.role === "organizer" ? 1 : 0),
        }));
      }

      setShowRoleModal(false);
      setUserToEdit(null);
      setNewRole("");
    } catch (error) {
      console.error("❌ Error in handleRoleChange:", error);
      setError(error.message || "Failed to update user role");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedUsers.length === 0) return;

    try {
      setActionLoading(true);
      console.log(`🔄 Bulk ${action} for users:`, selectedUsers);

      if (action === "delete") {
        const { error } = await supabase
          .from("profiles")
          .delete()
          .in("id", selectedUsers);

        if (error) {
          console.error("❌ Bulk delete failed:", error);
          setError("Failed to delete selected users");
        } else {
          setUsers((prev) =>
            prev.filter((user) => !selectedUsers.includes(user.id))
          );
          setStats((prev) => ({
            ...prev,
            total: prev.total - selectedUsers.length,
          }));
          console.log("✅ Bulk delete completed");
        }
      }

      setSelectedUsers([]);
    } catch (error) {
      console.error("❌ Error in handleBulkAction:", error);
      setError(error.message || `Failed to ${action} users`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportUsers = () => {
    try {
      const csvContent = [
        ["Name", "Email", "Role", "Department", "Phone", "Created At"].join(
          ","
        ),
        ...filteredUsers.map((user) =>
          [
            `"${user.full_name || ""}"`,
            `"${user.email || ""}"`,
            `"${user.role || ""}"`,
            `"${user.department || ""}"`,
            `"${user.phone || ""}"`,
            `"${formatDate(user.created_at)}"`,
          ].join(",")
        ),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `users_export_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      console.log("✅ Users exported successfully");
    } catch (error) {
      console.error("❌ Error exporting users:", error);
      setError("Failed to export users");
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "organizer":
        return <Settings className="h-4 w-4" />;
      default:
        return <GraduationCap className="h-4 w-4" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "organizer":
        return "from-blue-500 to-indigo-700";
      default:
        return "from-purple-500 to-purple-700";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading && users.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading user data...</p>
        </div>
      </div>
    );
  }

  // Show error if not admin or other errors
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="p-4 bg-red-100 rounded-2xl mb-4 mx-auto w-fit">
            <AlertTriangle className="h-12 w-12 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Access Error
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.history.back()}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-300"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center text-indigo-600 hover:text-indigo-800 font-medium transition-colors duration-200 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-lg border border-indigo-200 hover:border-indigo-300"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl mr-4">
                  <Users className="h-8 w-8 text-white" />
                </div>
                User Management
              </h1>
              <p className="text-gray-600 mt-2">
                Manage user accounts, roles, and permissions
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleExportUsers}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 flex items-center shadow-lg"
                disabled={actionLoading || filteredUsers.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </button>
              <button
                onClick={fetchUsers}
                className="bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300 flex items-center"
                disabled={loading}
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ Stats Cards (removed admin count) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.total}
                </p>
              </div>
              <div className="p-3 bg-gradient-to-r from-indigo-500 to-indigo-700 rounded-xl">
                <Users className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Students</p>
                <p className="text-3xl font-bold text-black">
                  {stats.students}
                </p>
              </div>
              <div className="p-3 bg-gradient-to-r from-indigo-500 to-indigo-700 rounded-xl">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Organizers</p>
                <p className="text-3xl font-bold text-black">
                  {stats.organizers}
                </p>
              </div>
              <div className="p-3 bg-gradient-to-r from-indigo-500 to-indigo-700 rounded-xl">
                <Settings className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between mb-6">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users by name, email, or department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* ✅ Updated role filter (removed admin option) */}
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Roles</option>
                <option value="student">Students</option>
                <option value="organizer">Organizers</option>
              </select>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-3 border rounded-xl transition-all duration-300 flex items-center ${
                  showFilters
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filters
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="border-t border-gray-200 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="created_at">Join Date</option>
                    <option value="full_name">Name</option>
                    <option value="email">Email</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Order
                  </label>
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="desc">Newest First</option>
                    <option value="asc">Oldest First</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bulk Actions */}
        {selectedUsers.length > 0 && (
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-4 mb-6 shadow-lg">
            <div className="flex items-center justify-between text-white">
              <span className="font-semibold">
                {selectedUsers.length} user
                {selectedUsers.length !== 1 ? "s" : ""} selected
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleBulkAction("delete")}
                  className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors flex items-center text-sm"
                  disabled={actionLoading}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </button>
                <button
                  onClick={() => handleBulkAction("export")}
                  className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors flex items-center text-sm"
                >
                  <Download className="h-4 w-4 mr-1" />
                  Export
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Users Table */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers(filteredUsers.map((u) => u.id));
                        } else {
                          setSelectedUsers([]);
                        }
                      }}
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Activity
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedUsers((prev) => [...prev, user.id]);
                          } else {
                            setSelectedUsers((prev) =>
                              prev.filter((id) => id !== user.id)
                            );
                          }
                        }}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div
                          className={`w-12 h-12 rounded-xl bg-gradient-to-r ${getRoleColor(
                            user.role
                          )} flex items-center justify-center text-white font-bold text-sm mr-4`}
                        >
                          {getInitials(user.full_name)}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">
                            {user.full_name || "No name"}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white bg-gradient-to-r ${getRoleColor(
                          user.role
                        )}`}
                      >
                        {getRoleIcon(user.role)}
                        <span className="ml-1 capitalize">{user.role}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {user.department || "Not specified"}
                      </div>
                      <div className="text-xs text-gray-500">
                        Joined {formatDate(user.created_at).split(",")[0]}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        Recently Active
                      </div>
                      <div className="text-xs text-gray-500">
                        Profile: {user.phone ? "Complete" : "Incomplete"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          user.status === "active"
                            ? "bg-green-100 text-green-800"
                            : user.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {user.status === "active" && (
                          <CheckCircle className="h-3 w-3 mr-1" />
                        )}
                        {user.status === "pending" && (
                          <Clock className="h-3 w-3 mr-1" />
                        )}
                        {user.status === "suspended" && (
                          <X className="h-3 w-3 mr-1" />
                        )}
                        {user.status}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setUserToEdit(user);
                            setNewRole(user.role);
                            setShowRoleModal(true);
                          }}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit Role"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            setUserToDelete(user);
                            setShowDeleteModal(true);
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete User"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                No users found matching your criteria
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ✅ Simplified Delete Modal */}
      {showDeleteModal && userToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-red-100 rounded-full mr-4">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                Delete User Account
              </h3>
            </div>

            <p className="text-gray-600 mb-4">
              Are you sure you want to delete{" "}
              <strong>{userToDelete.full_name}</strong>?
            </p>

            {/* ✅ Show consequences */}
            {userToDelete.role === "organizer" ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <div className="flex">
                  <Crown className="h-5 w-5 text-red-600 mr-2 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-800">
                    <strong>Organizer Account:</strong>
                    <ul className="mt-2 list-disc list-inside space-y-1 text-red-700">
                      <li>
                        All events created by this organizer will be{" "}
                        <strong>permanently deleted</strong>
                      </li>
                      <li>All event registrations will be cancelled</li>
                      <li>This action cannot be undone</li>
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <div className="flex">
                  <GraduationCap className="h-5 w-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <strong>Student Account:</strong>
                    <p className="mt-1 text-blue-700">
                      Event registrations will be cancelled and profile will be
                      removed.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6">
              <div className="flex">
                <AlertTriangle className="h-4 w-4 text-amber-600 mr-2 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-700">
                  <strong>Warning:</strong> This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setUserToDelete(null);
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteUser(userToDelete.id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center"
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Trash2 className="h-4 w-4 mr-2" />
                )}
                Delete User & Events
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Role Change Modal (removed admin option) */}
      {showRoleModal && userToEdit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-indigo-100 rounded-full mr-4">
                <Settings className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                Change User Role
              </h3>
            </div>

            <p className="text-gray-600 mb-4">
              Change the role for <strong>{userToEdit.full_name}</strong>:
            </p>

            <div className="space-y-3 mb-6">
              {["student", "organizer"].map((role) => (
                <label key={role} className="flex items-center">
                  <input
                    type="radio"
                    name="role"
                    value={role}
                    checked={newRole === role}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="mr-3 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div className="flex items-center">
                    <div
                      className={`p-2 bg-gradient-to-r ${getRoleColor(
                        role
                      )} rounded-lg mr-3 text-white`}
                    >
                      {getRoleIcon(role)}
                    </div>
                    <span className="capitalize font-medium">{role}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setUserToEdit(null);
                  setNewRole("");
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                onClick={() => handleRoleChange(userToEdit.id, newRole)}
                className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-colors flex items-center"
                disabled={actionLoading || newRole === userToEdit.role}
              >
                {actionLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                Update Role
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
