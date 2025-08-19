import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import logo from "../components/logo.png"
import {
  Menu,
  X,
  Calendar,
  Sparkles,
  User,
  Home,
  CalendarDays,
  Info,
  LogIn,
  Rocket,
  Zap,
  ChevronDown,
  Bell,
  Search,
  Settings,
  Crown,
  GraduationCap,
  Loader2,
  Plus,
  LayoutDashboard,
} from "lucide-react";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const location = useLocation();

  const { user, profile, loading, signOut, isAuthenticated } = useAuth();

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showProfileMenu && !event.target.closest("[data-profile-menu]")) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showProfileMenu]);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const handleLogout = async () => {
    setShowProfileMenu(false);
    setIsMenuOpen(false);
    await signOut();
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "admin":
        return <Crown className="h-4 w-4" />;
      case "organizer":
        return <Settings className="h-4 w-4" />;
      default:
        return <GraduationCap className="h-4 w-4" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "from-indigo-500 to-indigo-700";
      case "organizer":
        return "from-purple-500 to-purple-700";
      default:
        return "from-blue-500 to-indigo-500";
    }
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

  if (loading) {
    return (
      <nav className="bg-white shadow-xl sticky top-0 z-50 backdrop-blur-lg border-b border-gray-100">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            <div className="flex items-center space-x-2">
              <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 animate-spin" />
              <span className="text-xs sm:text-sm text-gray-600">Loading...</span>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-white shadow-xl sticky top-0 z-50 backdrop-blur-lg border-b border-gray-100">
  

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          
          <Link to="/" className="flex items-center space-x-2 sm:space-x-3 group flex-shrink-0">
            {/* <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl sm:rounded-2xl blur-lg sm:blur-xl opacity-20 group-hover:opacity-40 transition-all duration-500 scale-110"></div>
              <div className="relative bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600 p-2 sm:p-3 rounded-xl sm:rounded-2xl shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all duration-300">
                <Calendar className="h-5 w-5 sm:h-7 sm:w-7 text-white" />
                <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-400 animate-pulse" />
                </div>
              </div>
            </div> */}

            <div className="flex flex-col">
              <span className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 bg-clip-text text-transparent group-hover:from-indigo-500 group-hover:to-purple-500 transition-all duration-300">
                Festee
              </span>
              <span className="text-xs text-gray-500 font-medium -mt-1 group-hover:text-gray-600 transition-colors hidden sm:block">
                Smart Campus Events
              </span>
            </div>
          </Link>



          <div className="hidden md:flex items-center space-x-1">
            <Link
              to="/"
              className={`group relative px-4 lg:px-6 py-2 lg:py-3 text-sm font-semibold transition-all duration-300 rounded-xl lg:rounded-2xl flex items-center ${
                isActive("/")
                  ? "bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-600 shadow-lg border border-indigo-100"
                  : "text-gray-700 hover:text-indigo-600 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50"
              }`}
            >
              <Home
                className={`h-4 w-4 mr-2 transition-all duration-300 ${
                  isActive("/") ? "scale-110" : "group-hover:scale-110"
                }`}
              />
              Home
              {isActive("/") && (
                <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                  <div className="w-2 h-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-pulse"></div>
                </div>
              )}
            </Link>

            {isAuthenticated && (
              <Link
                to="/dashboard"
                className={`group relative px-4 lg:px-6 py-2 lg:py-3 text-sm font-semibold transition-all duration-300 rounded-xl lg:rounded-2xl flex items-center ${
                  isActive("/dashboard") ||
                  location.pathname.startsWith("/dashboard")
                    ? "bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-600 shadow-lg border border-indigo-100"
                    : "text-gray-700 hover:text-indigo-600 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50"
                }`}
              >
                <LayoutDashboard
                  className={`h-4 w-4 mr-2 transition-all duration-300 ${
                    isActive("/dashboard") ||
                    location.pathname.startsWith("/dashboard")
                      ? "scale-110"
                      : "group-hover:scale-110"
                  }`}
                />
                Dashboard
                {(isActive("/dashboard") ||
                  location.pathname.startsWith("/dashboard")) && (
                  <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                    <div className="w-2 h-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-pulse"></div>
                  </div>
                )}
              </Link>
            )}

            <Link
              to="/about"
              className={`group relative px-4 lg:px-6 py-2 lg:py-3 text-sm font-semibold transition-all duration-300 rounded-xl lg:rounded-2xl flex items-center ${
                isActive("/about")
                  ? "bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-600 shadow-lg border border-indigo-100"
                  : "text-gray-700 hover:text-indigo-600 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50"
              }`}
            >
              <Info
                className={`h-4 w-4 mr-2 transition-all duration-300 ${
                  isActive("/about") ? "scale-110" : "group-hover:scale-110"
                }`}
              />
              About
              {isActive("/about") && (
                <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                  <div className="w-2 h-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-pulse"></div>
                </div>
              )}
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-3 lg:space-x-4">
            <button className="group p-2 lg:p-3 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl lg:rounded-2xl transition-all duration-300">
              <Search className="h-4 w-4 lg:h-5 lg:w-5 group-hover:scale-110 transition-transform" />
            </button>

            <button className="group relative p-2 lg:p-3 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl lg:rounded-2xl transition-all duration-300">
              <Bell className="h-4 w-4 lg:h-5 lg:w-5 group-hover:scale-110 transition-transform" />
              <div className="absolute top-1 lg:top-2 right-1 lg:right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            </button>

            {isAuthenticated ? (
              <div className="relative" data-profile-menu>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="group flex items-center space-x-2 lg:space-x-3 p-1 lg:p-2 hover:bg-indigo-50 rounded-xl lg:rounded-2xl transition-all duration-300"
                >
                  <div className="relative">
                    <div
                      className={`w-8 h-8 lg:w-10 lg:h-10 rounded-xl lg:rounded-2xl bg-gradient-to-r ${
                        profile
                          ? getRoleColor(profile.role)
                          : "from-gray-500 to-gray-600"
                      } flex items-center justify-center text-white font-bold text-xs lg:text-sm shadow-lg group-hover:scale-105 transition-transform`}
                    >
                      {profile
                        ? getInitials(profile.full_name)
                        : getInitials(user.email)}
                    </div>
      
                  </div>

                  <div className="hidden xl:block text-left">
                    <div className="text-sm font-semibold text-gray-900 truncate max-w-32">
                      {profile?.full_name || user.email}
                    </div>
                    <div className="text-xs text-gray-500 capitalize">
                      {profile?.role || "user"}
                    </div>
                  </div>

                  <ChevronDown
                    className={`h-3 w-3 lg:h-4 lg:w-4 text-gray-400 transition-transform duration-200 ${
                      showProfileMenu ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-64 sm:w-72 bg-white rounded-xl sm:rounded-2xl shadow-2xl border border-gray-100 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-r ${
                            profile
                              ? getRoleColor(profile.role)
                              : "from-gray-500 to-gray-600"
                          } flex items-center justify-center text-white font-bold shadow-lg flex-shrink-0`}
                        >
                          {profile
                            ? getInitials(profile.full_name)
                            : getInitials(user.email)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-gray-900 text-sm sm:text-base truncate">
                            {profile?.full_name || "User"}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500 truncate">
                            {user.email}
                          </div>
                          {profile && (
                            <div className="flex items-center mt-1">
                              <div
                                className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-semibold text-white bg-gradient-to-r ${getRoleColor(
                                  profile.role
                                )}`}
                              >
                                {getRoleIcon(profile.role)}
                                <span className="ml-1 capitalize">
                                  {profile.role}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="py-2">
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors text-sm sm:text-base"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        <User className="h-4 w-4 sm:h-5 sm:w-5 mr-3 flex-shrink-0" />
                        View Profile
                      </Link>
                    </div>

                    <div className="border-t border-gray-100 py-2">
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-3 text-red-600 hover:bg-red-50 transition-colors text-sm sm:text-base"
                      >
                        <LogIn className="h-4 w-4 sm:h-5 sm:w-5 mr-3 rotate-180 flex-shrink-0" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Link
                  to="/login"
                  className="group text-gray-700 hover:text-indigo-600 px-3 sm:px-4 lg:px-6 py-2 lg:py-3 text-xs sm:text-sm font-semibold transition-all duration-300 rounded-xl lg:rounded-2xl flex items-center hover:bg-gray-50"
                >
                  <LogIn className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 group-hover:scale-110 transition-transform flex-shrink-0" />
                  <span className="hidden sm:inline">Sign In</span>
                  <span className="sm:hidden">Login</span>
                </Link>

                <Link
                  to="/register"
                  className="group relative bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-4 sm:px-6 lg:px-8 py-2 lg:py-3 rounded-xl lg:rounded-2xl text-xs sm:text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-xl lg:rounded-2xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity -z-10"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

                  <div className="relative flex items-center">
                    <Rocket className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 group-hover:translate-x-1 transition-transform flex-shrink-0" />
                    <span className="hidden sm:inline">Launch Events</span>
                    <span className="sm:hidden">Start</span>
                    <Sparkles className="h-2 w-2 sm:h-3 sm:w-3 ml-1 sm:ml-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                  </div>
                </Link>
              </div>
            )}
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="group p-2 sm:p-3 text-gray-700 hover:text-indigo-600 focus:outline-none transition-all duration-300 rounded-xl sm:rounded-2xl hover:bg-indigo-50 flex-shrink-0"
            >
              {isMenuOpen ? (
                <X className="h-5 w-5 sm:h-6 sm:w-6 group-hover:rotate-90 transition-transform duration-300" />
              ) : (
                <Menu className="h-5 w-5 sm:h-6 sm:w-6 group-hover:scale-110 transition-transform" />
              )}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <>
            <div 
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setIsMenuOpen(false)}
            ></div>
            
            <div className="md:hidden border-t border-gray-100 bg-white relative z-50 max-h-screen overflow-y-auto">
              <div className="px-4 pt-4 pb-6 space-y-1">
                
                <Link
                  to="/"
                  className={`flex items-center px-4 py-3 text-sm sm:text-base font-medium rounded-xl transition-all duration-300 ${
                    isActive("/")
                      ? "bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-600 border border-indigo-100"
                      : "text-gray-700 hover:bg-gray-50 hover:text-indigo-600"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Home className="h-4 w-4 sm:h-5 sm:w-5 mr-3 flex-shrink-0" />
                  Home
                </Link>

                <Link
                  to="/events"
                  className={`flex items-center px-4 py-3 text-sm sm:text-base font-medium rounded-xl transition-all duration-300 ${
                    isActive("/events")
                      ? "bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-600 border border-indigo-100"
                      : "text-gray-700 hover:bg-gray-50 hover:text-indigo-600"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <CalendarDays className="h-4 w-4 sm:h-5 sm:w-5 mr-3 flex-shrink-0" />
                  Events
                </Link>

                {isAuthenticated && (
                  <Link
                    to="/dashboard"
                    className={`flex items-center px-4 py-3 text-sm sm:text-base font-medium rounded-xl transition-all duration-300 ${
                      isActive("/dashboard") || location.pathname.startsWith("/dashboard")
                        ? "bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-600 border border-indigo-100"
                        : "text-gray-700 hover:bg-gray-50 hover:text-indigo-600"
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LayoutDashboard className="h-4 w-4 sm:h-5 sm:w-5 mr-3 flex-shrink-0" />
                    Dashboard
                  </Link>
                )}

                <Link
                  to="/about"
                  className={`flex items-center px-4 py-3 text-sm sm:text-base font-medium rounded-xl transition-all duration-300 ${
                    isActive("/about")
                      ? "bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-600 border border-indigo-100"
                      : "text-gray-700 hover:bg-gray-50 hover:text-indigo-600"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Info className="h-4 w-4 sm:h-5 sm:w-5 mr-3 flex-shrink-0" />
                  About
                </Link>

                <div className="border-t border-gray-200 pt-4 mt-4">
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl mb-3 border border-indigo-100">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-10 h-10 rounded-xl bg-gradient-to-r ${
                              profile
                                ? getRoleColor(profile.role)
                                : "from-gray-500 to-gray-600"
                            } flex items-center justify-center text-white font-bold text-sm shadow-lg flex-shrink-0`}
                          >
                            {profile
                              ? getInitials(profile.full_name)
                              : getInitials(user.email)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-sm sm:text-base text-gray-900 truncate">
                              {profile?.full_name || user.email}
                            </div>
                            <div className="text-xs sm:text-sm text-gray-500 capitalize">
                              {profile?.role || "user"}
                            </div>
                          </div>
                        </div>
                      </div>

                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-3 text-sm sm:text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-indigo-600 rounded-xl transition-all duration-300 mb-2"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <User className="h-4 w-4 sm:h-5 sm:w-5 mr-3 flex-shrink-0" />
                        View Profile
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-3 text-sm sm:text-base font-medium text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300"
                      >
                        <LogIn className="h-4 w-4 sm:h-5 sm:w-5 mr-3 rotate-180 flex-shrink-0" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="flex items-center px-4 py-3 text-sm sm:text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-indigo-600 rounded-xl transition-all duration-300 mb-2"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <LogIn className="h-4 w-4 sm:h-5 sm:w-5 mr-3 flex-shrink-0" />
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        className="flex items-center px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-semibold text-sm sm:text-base transition-all duration-300 shadow-lg"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Rocket className="h-4 w-4 sm:h-5 sm:w-5 mr-3 flex-shrink-0" />
                        Get Started
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;