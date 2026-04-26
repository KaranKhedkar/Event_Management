import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  Calendar,
  CalendarDays,
  LayoutDashboard,
  User,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Crown,
  GraduationCap,
  Settings,
  Loader2,
} from "lucide-react";

/* ─── Role badge config ─────────────────────────────────────────────────────── */
const ROLE_CONFIG = {
  admin: {
    label: "Admin",
    icon: Crown,
    className: "bg-violet-100 text-violet-700",
  },
  organizer: {
    label: "Organizer",
    icon: Settings,
    className: "bg-amber-100 text-amber-700",
  },
  student: {
    label: "Student",
    icon: GraduationCap,
    className: "bg-sky-100 text-sky-700",
  },
};

/* ─── Helpers ───────────────────────────────────────────────────────────────── */
const getInitials = (name) => {
  if (!name) return "U";
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

/* ─── Sub-components ────────────────────────────────────────────────────────── */
const Avatar = ({ name, size = "sm" }) => {
  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
  };
  return (
    <div
      className={`${sizes[size]} rounded-full bg-violet-700 flex items-center justify-center text-white font-semibold flex-shrink-0 select-none`}
    >
      {getInitials(name)}
    </div>
  );
};

const RoleBadge = ({ role }) => {
  const config = ROLE_CONFIG[role] || {
    label: role,
    icon: User,
    className: "bg-stone-100 text-stone-600",
  };
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${config.className}`}
    >
      <Icon className="h-3 w-3" />
      <span className="capitalize">{config.label}</span>
    </span>
  );
};

/* ─── NavLink ────────────────────────────────────────────────────────────────── */
const NavLink = ({ to, label, active, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? "bg-violet-50 text-violet-700 font-semibold"
        : "text-stone-500 hover:text-stone-900 hover:bg-stone-50"
    }`}
  >
    {label}
  </Link>
);

/* ─── Mobile NavLink ─────────────────────────────────────────────────────────── */
const MobileNavLink = ({ to, label, active, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
      active
        ? "bg-violet-50 text-violet-700"
        : "text-stone-700 hover:bg-stone-50 hover:text-stone-900"
    }`}
  >
    {label}
  </Link>
);

/* ─── Main Navbar ────────────────────────────────────────────────────────────── */
const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);
  const location = useLocation();

  const { user, profile, loading, signOut, isAuthenticated } = useAuth();

  const isActive = (path) => location.pathname === path;

  /* Close dropdown on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* Lock body scroll when mobile menu is open */
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  /* Close menus on route change */
  useEffect(() => {
    setIsMenuOpen(false);
    setShowProfileMenu(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    setShowProfileMenu(false);
    setIsMenuOpen(false);
    await signOut();
  };

  /* Build nav links based on auth state */
  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/events", label: "Events" },
    ...(isAuthenticated ? [{ to: "/dashboard", label: "Dashboard" }] : []),
  ];

  const displayName = profile?.full_name || user?.email || "";

  /* ── Loading skeleton ─────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <nav className="bg-white border-b border-stone-200 sticky top-0 z-50 h-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-full flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-700 flex items-center justify-center flex-shrink-0">
            <Calendar className="h-4 w-4 text-white" />
          </div>
          <span className="text-stone-900 font-bold text-lg tracking-tight">Festee</span>
          <div className="ml-auto flex items-center gap-2">
            <Loader2 className="h-4 w-4 text-violet-700 animate-spin" />
            <span className="text-sm text-stone-400">Loading…</span>
          </div>
        </div>
      </nav>
    );
  }

  /* ── Main render ──────────────────────────────────────────────────────────── */
  return (
    <>
      {/* ── Desktop / tablet navbar ─────────────────────────────────────────── */}
      <nav className="bg-white border-b border-stone-200 sticky top-0 z-50 h-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-full flex items-center justify-between gap-6">

          {/* Brand mark */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-8 h-8 bg-violet-700 rounded-lg flex items-center justify-center transition-colors group-hover:bg-violet-800">
              <Calendar className="h-4 w-4 text-white" />
            </div>
            <span className="text-stone-900 font-bold text-lg tracking-tight leading-none">
              Festee
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1 flex-1">
            {navLinks.map(({ to, label }) => (
              <NavLink key={to} to={to} label={label} active={isActive(to)} />
            ))}
          </div>

          {/* Desktop right side */}
          <div className="hidden md:flex items-center gap-2 flex-shrink-0">
            {isAuthenticated ? (
              /* ── Profile menu ─────────────────────────────────────────────── */
              <div className="relative" ref={profileMenuRef}>
                <button
                  onClick={() => setShowProfileMenu((v) => !v)}
                  aria-expanded={showProfileMenu}
                  aria-haspopup="true"
                  className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-stone-50 transition-colors"
                >
                  <Avatar name={displayName} size="sm" />

                  {/* Name + role — visible on lg+ */}
                  <div className="hidden lg:block text-left min-w-0">
                    <div className="text-sm font-semibold text-stone-900 max-w-[128px] truncate leading-snug">
                      {profile?.full_name || user?.email}
                    </div>
                    <div className="text-xs text-stone-400 capitalize leading-snug">
                      {profile?.role || "user"}
                    </div>
                  </div>

                  <ChevronDown
                    className={`h-4 w-4 text-stone-400 flex-shrink-0 transition-transform duration-200 ${
                      showProfileMenu ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Dropdown */}
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-stone-200 rounded-xl shadow-lg overflow-hidden">
                    {/* User info */}
                    <div className="px-4 py-3 border-b border-stone-100">
                      <div className="flex items-center gap-3">
                        <Avatar name={displayName} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-stone-900 truncate">
                            {profile?.full_name || "User"}
                          </div>
                          <div className="text-xs text-stone-500 truncate">{user?.email}</div>
                          {profile?.role && (
                            <div className="mt-1.5">
                              <RoleBadge role={profile.role} />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Menu items */}
                    <div className="py-1">
                      <Link
                        to="/profile"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50 hover:text-stone-900 transition-colors"
                      >
                        <User className="h-4 w-4 text-stone-400 flex-shrink-0" />
                        View Profile
                      </Link>
                    </div>

                    <div className="py-1 border-t border-stone-100">
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
                      >
                        <LogOut className="h-4 w-4 flex-shrink-0" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* ── Unauthenticated CTA buttons ─────────────────────────────── */
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-50 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setIsMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-50 rounded-lg transition-colors flex-shrink-0"
          >
            {isMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </nav>

      {/* ── Mobile drawer ───────────────────────────────────────────────────── */}
      {isMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="md:hidden fixed inset-0 bg-black/25 z-40"
            onClick={() => setIsMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer panel */}
          <div className="md:hidden fixed top-16 left-0 right-0 bg-white border-b border-stone-200 z-50 shadow-lg">
            <div className="px-4 py-3 space-y-0.5">
              {/* Nav links */}
              {navLinks.map(({ to, label }) => (
                <MobileNavLink
                  key={to}
                  to={to}
                  label={label}
                  active={isActive(to)}
                  onClick={() => setIsMenuOpen(false)}
                />
              ))}

              {/* Divider */}
              <div className="border-t border-stone-100 pt-3 mt-3 space-y-0.5">
                {isAuthenticated ? (
                  <>
                    {/* User info card */}
                    <div className="flex items-center gap-3 px-4 py-3 mb-1 bg-stone-50 rounded-xl">
                      <Avatar name={displayName} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-stone-900 truncate">
                          {profile?.full_name || user?.email}
                        </div>
                        {profile?.role && (
                          <div className="mt-1">
                            <RoleBadge role={profile.role} />
                          </div>
                        )}
                      </div>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-stone-700 hover:bg-stone-50 rounded-lg transition-colors"
                    >
                      <User className="h-4 w-4 text-stone-400 flex-shrink-0" />
                      View Profile
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors text-left"
                    >
                      <LogOut className="h-4 w-4 flex-shrink-0" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center px-4 py-3 text-sm font-medium text-stone-700 hover:bg-stone-50 rounded-lg transition-colors"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-center px-4 py-3 mt-1 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Navbar;







