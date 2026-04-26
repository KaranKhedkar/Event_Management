import { useState } from "react";
import { Navigate, useLocation, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  Calendar, Ticket, Plus, CheckSquare, Users, LayoutGrid,
  ChevronRight, LogOut, Menu, X, ArrowUpRight,
} from "lucide-react";

/* ─── Role config ─────────────────────────────────────────────────────────── */
const ROLE_CONFIG = {
  admin: {
    label: "Admin",
    color: "bg-red-100 text-red-700",
    actions: [
      {
        title: "Pending Approvals",
        description: "Review and approve event submissions from organizers.",
        icon: CheckSquare,
        path: "/approvals",
        accent: "violet",
      },
      {
        title: "All Events",
        description: "Browse and monitor every approved event on the platform.",
        icon: Calendar,
        path: "/events",
        accent: "stone",
      },
      {
        title: "User Management",
        description: "Manage user roles, access levels, and account status.",
        icon: Users,
        path: "/users",
        accent: "stone",
      },
    ],
  },
  organizer: {
    label: "Organizer",
    color: "bg-amber-100 text-amber-700",
    actions: [
      {
        title: "Create Event",
        description: "Submit a new event proposal for admin review and approval.",
        icon: Plus,
        path: "/create-event",
        accent: "violet",
      },
      {
        title: "My Events",
        description: "Track status, registrations, and details of your submitted events.",
        icon: LayoutGrid,
        path: "/my-events",
        accent: "stone",
      },
      {
        title: "Browse Events",
        description: "Explore all approved events happening on campus.",
        icon: Calendar,
        path: "/events",
        accent: "stone",
      },
    ],
  },
  student: {
    label: "Student",
    color: "bg-violet-100 text-violet-700",
    actions: [
      {
        title: "Browse Events",
        description: "Discover and register for upcoming campus events.",
        icon: Calendar,
        path: "/events",
        accent: "violet",
      },
      {
        title: "My Registrations",
        description: "View your registered events and access your QR check-in codes.",
        icon: Ticket,
        path: "/my-registrations",
        accent: "stone",
      },
    ],
  },
};

/* ─── Action card ─────────────────────────────────────────────────────────── */
const ActionCard = ({ action }) => {
  const Icon = action.icon;
  const isPrimary = action.accent === "violet";

  return (
    <Link
      to={action.path}
      className={`group flex flex-col p-6 rounded-xl border transition-all hover:shadow-md ${
        isPrimary
          ? "border-violet-200 bg-violet-50 hover:border-violet-300"
          : "border-stone-200 bg-white hover:border-stone-300"
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            isPrimary ? "bg-violet-700" : "bg-stone-100"
          }`}
        >
          <Icon
            className={`h-5 w-5 ${isPrimary ? "text-white" : "text-stone-600"}`}
          />
        </div>
        <ArrowUpRight
          className={`h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity ${
            isPrimary ? "text-violet-700" : "text-stone-400"
          }`}
        />
      </div>

      <h3
        className={`text-base font-bold mb-1.5 ${
          isPrimary ? "text-violet-900" : "text-stone-900"
        }`}
      >
        {action.title}
      </h3>
      <p className="text-sm text-stone-500 leading-relaxed flex-1">
        {action.description}
      </p>

      <div
        className={`mt-4 text-xs font-semibold flex items-center gap-1 ${
          isPrimary ? "text-violet-700" : "text-stone-400 group-hover:text-stone-700"
        } transition-colors`}
      >
        Go to {action.title}
        <ChevronRight className="h-3.5 w-3.5" />
      </div>
    </Link>
  );
};

/* ─── Main component ─────────────────────────────────────────────────────── */
export default function Dashboard() {
  const { loading, isAuthenticated, profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) return null;
  if (!isAuthenticated)
    return <Navigate to="/login" state={{ from: location }} replace />;

  const role = profile?.role || "student";
  const roleConfig = ROLE_CONFIG[role] || ROLE_CONFIG.student;
  const initials = profile?.full_name?.charAt(0)?.toUpperCase() || "U";

  /* Sidebar nav links match role actions */
  const navLinks = [
    { label: "Dashboard", path: "/dashboard", Icon: LayoutGrid },
    ...roleConfig.actions.map((a) => ({ label: a.title, path: a.path, Icon: a.icon })),
  ];

  return (
    <div className="min-h-screen bg-stone-50 flex">

      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
      <aside
        className={`${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } fixed lg:sticky top-0 left-0 h-screen w-64 flex-shrink-0 bg-white border-r border-stone-200 flex flex-col z-50 transition-transform duration-200`}
      >
        {/* Brand */}
        <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-violet-700 rounded-lg flex items-center justify-center">
              <Calendar className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-stone-900 text-base tracking-tight">Festee</span>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-stone-400 hover:text-stone-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User info */}
        <div className="px-4 py-4 border-b border-stone-100">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-violet-100 text-violet-700 font-bold text-sm flex items-center justify-center flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-stone-900 truncate">
                {profile?.full_name || "User"}
              </p>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide ${roleConfig.color}`}
              >
                {roleConfig.label}
              </span>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <p className="text-[10px] font-semibold text-stone-400 uppercase tracking-widest px-3 mb-2">
            Navigation
          </p>
          <div className="space-y-0.5">
            {navLinks.map(({ label, path, Icon }) => {
              const isActive = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-violet-50 text-violet-700"
                      : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"
                  }`}
                >
                  <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? "text-violet-700" : "text-stone-400"}`} />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Sign out */}
        <div className="px-3 py-4 border-t border-stone-100">
          <button
            onClick={() => { signOut?.(); navigate("/"); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-stone-500 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="h-4 w-4 flex-shrink-0" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/20 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <div className="flex-1 min-w-0">
        {/* Top bar (mobile) */}
        <div className="lg:hidden bg-white border-b border-stone-200 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="text-stone-600 hover:text-stone-900"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-violet-700 rounded-md flex items-center justify-center">
              <Calendar className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-bold text-stone-900 text-sm">Festee</span>
          </div>
        </div>

        <main className="max-w-5xl mx-auto px-6 lg:px-10 py-10">

          {/* Welcome */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
              Welcome back, {profile?.full_name?.split(" ")[0] || "there"} 👋
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Here's your {roleConfig.label} dashboard. What would you like to do today?
            </p>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <p className="text-xs font-semibold text-stone-400 uppercase tracking-widest whitespace-nowrap">
              Quick Actions
            </p>
            <div className="flex-1 h-px bg-stone-200" />
          </div>

          {/* Action cards grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {roleConfig.actions.map((action) => (
              <ActionCard key={action.path} action={action} />
            ))}
          </div>

          {/* Profile info strip */}
          <div className="mt-10 bg-white border border-stone-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-violet-100 text-violet-700 font-bold text-lg flex items-center justify-center flex-shrink-0">
                {initials}
              </div>
              <div>
                <p className="font-semibold text-stone-900">{profile?.full_name || "User"}</p>
                <p className="text-sm text-stone-500">
                  {profile?.department ? `${profile.department} · ` : ""}
                  {profile?.email}
                </p>
              </div>
            </div>
            <Link
              to="/profile"
              className="text-sm font-semibold text-violet-700 hover:text-violet-800 flex items-center gap-1.5 transition-colors"
            >
              View Profile <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
