
import React, { useState, useEffect } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../supabase";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Building,
  ArrowRight,
  Search,
  Filter,
  Sparkles,
  Trophy,
  Star,
  ChevronDown,
  X,
  Eye,
  Heart,
  Share2,
  Zap,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Activity,
  Target,
  Award,
  ArrowLeft,
  QrCode,
  Download,
  CalendarCheck,
  UserCheck,
  BookmarkCheck,
} from "lucide-react";

const MyEventsPage = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [registrationCounts, setRegistrationCounts] = useState({});
  const [error, setError] = useState("");

  const categories = [
    "all",
    ...new Set(
      registeredEvents.map((event) => event.events?.category).filter(Boolean)
    ),
  ];

  const now = new Date();
  const upcomingEvents = registeredEvents.filter(
    (regEvent) => new Date(regEvent.events?.date_time) > now
  );
  const pastEvents = registeredEvents.filter(
    (regEvent) => new Date(regEvent.events?.date_time) <= now
  );
  const totalRegistered = registeredEvents.length;

  useEffect(() => {
    if (!authLoading && user) {
      fetchMyRegisteredEvents();
    }
  }, [authLoading, user]);

  useEffect(() => {
    filterEvents();
  }, [registeredEvents, searchQuery, selectedCategory, selectedStatus]);

  const fetchMyRegisteredEvents = async () => {
    setLoading(true);
    setError("");

    try {
      let { data, error: registrationsError } = await supabase
        .from("event_registrations")
        .select(
          `
          *,
          events!inner(
            *,
            profiles!organizer_id(id, full_name, email, role, department, phone)
          )
        `
        )
        .eq("user_id", user.id)
        .eq("events.status", "approved")
        .order("registered_at", { ascending: false });

      if (registrationsError) {
        setError(
          `Failed to load your registered events: ${registrationsError.message}`
        );
        return;
      }

      const validRegistrations = data || [];

      const sortedRegistrations = validRegistrations.sort((a, b) => {
        const dateA = new Date(a.events?.date_time || 0);
        const dateB = new Date(b.events?.date_time || 0);
        return dateA - dateB;
      });

      setRegisteredEvents(sortedRegistrations);

      if (sortedRegistrations.length > 0) {
        await fetchRegistrationCounts(
          sortedRegistrations.map((reg) => reg.events)
        );
      }
    } catch (err) {
      setError(`An unexpected error occurred: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrationCounts = async (eventsList) => {
    try {
      const eventIds = eventsList.map((event) => event.id);

      if (eventIds.length === 0) {
        setRegistrationCounts({});
        return;
      }

      const { data: counts, error: rpcError } = await supabase.rpc(
        "get_event_registration_counts",
        { event_ids: eventIds }
      );

      if (rpcError) {
        setRegistrationCounts({});
        return;
      }

      if (counts) {
        const countsObject = {};
        eventIds.forEach((id) => {
          countsObject[id] = 0;
        });

        counts.forEach((item) => {
          countsObject[item.event_id] = parseInt(item.count) || 0;
        });

        setRegistrationCounts(countsObject);
      }
    } catch (err) {
      setRegistrationCounts({});
    }
  };

  const filterEvents = () => {
    let filtered = registeredEvents;

    if (searchQuery) {
      filtered = filtered.filter(
        (regEvent) =>
          regEvent.events?.title
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          regEvent.events?.description
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          regEvent.events?.venue
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (regEvent) => regEvent.events?.category === selectedCategory
      );
    }

    if (selectedStatus !== "all") {
      const now = new Date();
      if (selectedStatus === "upcoming") {
        filtered = filtered.filter(
          (regEvent) => new Date(regEvent.events?.date_time) > now
        );
      } else if (selectedStatus === "past") {
        filtered = filtered.filter(
          (regEvent) => new Date(regEvent.events?.date_time) <= now
        );
      }
    }

    setFilteredEvents(filtered);
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return { date: "TBD", time: "TBD" };

    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
    };
  };

  const isEventSoon = (dateTime) => {
    if (!dateTime) return false;
    const eventDate = new Date(dateTime);
    const now = new Date();
    const diffHours = (eventDate - now) / (1000 * 60 * 60);
    return diffHours <= 24 && diffHours > 0;
  };

  const isEventPast = (dateTime) => {
    if (!dateTime) return false;
    return new Date(dateTime) <= new Date();
  };

  const MyEventCard = ({ registration }) => {
    const event = registration.events;
    const registrationCount = registrationCounts[event.id] || 0;
    const isSoon = isEventSoon(event.date_time);
    const isPast = isEventPast(event.date_time);
    const dateTime = formatDateTime(event.date_time);
    const isPopular = registrationCount > 50;

    return (
      <div className="group relative bg-white rounded-2xl lg:rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 lg:duration-500 border border-gray-100 hover:border-indigo-200 overflow-hidden">
        
        <div className="absolute top-3 left-3 lg:top-4 lg:left-4 z-10 bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-2 py-1 lg:px-3 lg:py-1 rounded-full text-xs font-semibold flex items-center shadow-lg">
          <UserCheck className="h-3 w-3 mr-1" />
          <span className="hidden sm:inline">Registered</span>
          <span className="sm:hidden">✓</span>
        </div>

        {isPast ? (
          <div className="absolute top-3 right-3 lg:top-4 lg:right-4 z-10 bg-gradient-to-r from-gray-500 to-gray-600 text-white px-2 py-1 lg:px-3 lg:py-1 rounded-full text-xs font-semibold flex items-center shadow-lg">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            <span className="hidden sm:inline">Completed</span>
            <span className="sm:hidden">Done</span>
          </div>
        ) : isSoon ? (
          <div className="absolute top-3 right-3 lg:top-4 lg:right-4 z-10 bg-gradient-to-r from-red-500 to-pink-500 text-white px-2 py-1 lg:px-3 lg:py-1 rounded-full text-xs font-semibold flex items-center shadow-lg animate-pulse">
            <Zap className="h-3 w-3 mr-1" />
            <span className="hidden sm:inline">Starting Soon</span>
            <span className="sm:hidden">Soon</span>
          </div>
        ) : isPopular ? (
          <div className="absolute top-3 right-3 lg:top-4 lg:right-4 z-10 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-2 py-1 lg:px-3 lg:py-1 rounded-full text-xs font-semibold flex items-center shadow-lg">
            <Trophy className="h-3 w-3 mr-1" />
            <span className="hidden sm:inline">Popular</span>
            <span className="sm:hidden">Hot</span>
          </div>
        ) : null}

        <div className="h-40 lg:h-48 bg-gradient-to-br from-indigo-400 to-purple-500 relative overflow-hidden">
          {event.poster_url ? (
            <img
              src={event.poster_url}
              alt={event.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 lg:duration-500"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <Calendar className="h-12 w-12 lg:h-16 lg:w-16 text-white opacity-80" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />

          <div className="absolute bottom-3 left-3 lg:bottom-4 lg:left-4 bg-white/20 backdrop-blur-sm rounded-lg lg:rounded-xl px-2 py-1 lg:px-3 lg:py-1 text-white text-xs lg:text-sm font-semibold border border-white/30">
            {event.category || "General"}
          </div>
        </div>

        <div className="p-4 lg:p-6">
          <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors leading-tight line-clamp-2">
            {event.title}
          </h3>

          <div className="space-y-2 mb-4">
            <div className="flex items-center text-gray-600 text-sm">
              <Clock className="h-4 w-4 mr-2 lg:mr-3 text-indigo-500 flex-shrink-0" />
              <div className="flex flex-col sm:flex-row sm:items-center min-w-0">
                <span className="font-medium truncate">{dateTime.date}</span>
                <span className="hidden sm:inline sm:mx-2">•</span>
                <span className="text-xs sm:text-sm">{dateTime.time}</span>
              </div>
            </div>
            <div className="flex items-center text-gray-600 text-sm">
              <MapPin className="h-4 w-4 mr-2 lg:mr-3 text-indigo-500 flex-shrink-0" />
              <span className="truncate">{event.venue || "Venue TBD"}</span>
            </div>
            {event.department && (
              <div className="flex items-center text-gray-600 text-sm">
                <Building className="h-4 w-4 mr-2 lg:mr-3 text-indigo-500 flex-shrink-0" />
                <span className="truncate">{event.department}</span>
              </div>
            )}
            <div className="flex items-center text-gray-600 text-sm">
              <CalendarCheck className="h-4 w-4 mr-2 lg:mr-3 text-indigo-500 flex-shrink-0" />
              <span className="text-xs sm:text-sm">
                Registered on{" "}
                {new Date(registration.registered_at).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric',
                  year: window.innerWidth > 640 ? 'numeric' : '2-digit'
                })}
              </span>
            </div>
          </div>

          <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
            {event.description || "Join us for an amazing event experience!"}
          </p>

          <div className="flex items-center mb-4 p-3 bg-gray-50 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm mr-3 flex-shrink-0">
              {event.profiles?.full_name?.charAt(0)?.toUpperCase() || "O"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-gray-900 truncate">
                {event.profiles?.full_name || "Event Organizer"}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {event.profiles?.department
                  ? `${event.profiles.department} • ${
                      event.profiles.role || "Organizer"
                    }`
                  : "Organizer"}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center space-x-2 lg:space-x-4 min-w-0">
              <div className="flex items-center text-sm text-gray-500">
                <Users className="h-4 w-4 mr-1 flex-shrink-0" />
                <span className="font-medium">{registrationCount}</span>
                {event.max_participants && (
                  <span className="text-gray-400">
                    /{event.max_participants}
                  </span>
                )}
              </div>

              {registration.qr_code && !isPast && (
                <div className="flex items-center text-sm text-indigo-500">
                  <QrCode className="h-4 w-4 mr-1" />
                  <span className="font-medium hidden sm:inline">QR Ready</span>
                  <span className="font-medium sm:hidden">QR</span>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2 flex-shrink-0">
              {registration.qr_code && !isPast && (
                <button
                  className="bg-indigo-100 hover:bg-purple-200 active:bg-purple-300 text-indigo-500 px-2 lg:px-3 py-2 rounded-lg lg:rounded-xl font-medium transition-all duration-300 flex items-center text-xs touch-manipulation"
                  title="View QR Code"
                >
                  <QrCode className="h-3 w-3" />
                </button>
              )}

              <Link
                to={`/events/${event.id}`}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:from-indigo-700 active:to-purple-800 text-white px-3 lg:px-4 py-2 rounded-lg lg:rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center text-xs transform hover:scale-105 touch-manipulation"
              >
                <span className="hidden sm:inline">View Details</span>
                <span className="sm:hidden">View</span>
                <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const FilterButton = ({ active, children, onClick }) => (
    <button
      onClick={onClick}
      className={`px-3 lg:px-4 py-2 rounded-lg lg:rounded-xl font-medium transition-all duration-300 text-sm touch-manipulation ${
        active
          ? "bg-white text-indigo-600 shadow-lg border border-indigo-200"
          : "bg-white/20 text-white hover:bg-white/30 active:bg-white/40 border border-white/30"
      }`}
    >
      {children}
    </button>
  );

  if (authLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-slate-50 via-white to-gray-100 px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-700 font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-100">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 m-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center min-w-0 flex-1">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0" />
              <span className="text-red-700 text-sm break-words">{error}</span>
            </div>
            <button
              onClick={fetchMyRegisteredEvents}
              className="flex items-center text-red-600 hover:text-red-800 font-medium bg-white px-3 py-2 rounded border border-red-200 hover:border-red-300 text-sm touch-manipulation flex-shrink-0"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Try Again
            </button>
          </div>
        </div>
      )}

      <section className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 text-white overflow-hidden pb-16 lg:pb-20 pt-16 lg:pt-20">
        <div className="absolute top-4 left-4 z-50">
          <button
            onClick={() => navigate("/dashboard")}
            className="inline-flex items-center bg-white/10 hover:bg-white/20 active:bg-white/30 backdrop-blur-sm text-white font-medium px-3 py-2 rounded-lg transition-all duration-300 border border-white/20 hover:border-white/30 shadow-lg hover:shadow-xl text-sm touch-manipulation"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Dashboard</span>
            <span className="sm:hidden">Back</span>
          </button>
        </div>

        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 right-10 w-32 lg:w-40 h-32 lg:h-40 bg-gradient-to-r from-indigo-400/15 to-purple-400/15 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 left-10 w-40 lg:w-48 h-40 lg:h-48 bg-gradient-to-r from-purple-400/15 to-indigo-400/15 rounded-full blur-3xl animate-pulse"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 mt-8 lg:mt-0">
          <div className="text-center mb-8 lg:mb-12">
            <div className="inline-flex items-center bg-gradient-to-r from-white/20 to-white/20 backdrop-blur-sm rounded-full px-4 lg:px-5 py-2 lg:py-3 text-sm font-medium text-white mb-4 border border-green-300/20">
              <BookmarkCheck className="h-4 w-4 mr-2" />
              Your Event Journey
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold mb-4 lg:mb-6 leading-tight">
              <span className="bg-gradient-to-r from-white via-purple-200 to-purple-400 bg-clip-text text-transparent">
                My Events
              </span>
            </h1>

            <p className="text-base lg:text-xl text-purple-100 leading-relaxed max-w-2xl mx-auto mb-6 lg:mb-8 px-4">
              Track your registered events and stay connected with campus activities
            </p>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-3 gap-3 lg:gap-3 mb-8 lg:mb-10">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 lg:p-6 border border-white/20 text-center">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-lg flex items-center justify-center mx-auto mb-2 lg:mb-3">
                <CalendarCheck className="h-4 w-4 lg:h-5 lg:w-5 text-white" />
              </div>
              <div className="text-xl lg:text-2xl font-bold text-white mb-1">
                {totalRegistered}
              </div>
              <div className="text-xs lg:text-sm text-blue-200">Total Registered</div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 lg:p-6 border border-white/20 text-center">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-lg flex items-center justify-center mx-auto mb-2 lg:mb-3">
                <Clock className="h-4 w-4 lg:h-5 lg:w-5 text-white" />
              </div>
              <div className="text-xl lg:text-2xl font-bold text-white mb-1">
                {upcomingEvents.length}
              </div>
              <div className="text-xs lg:text-sm text-green-200">Upcoming Events</div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 lg:p-6 border border-white/20 text-center">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-purple-600 to-indigo-500 rounded-lg flex items-center justify-center mx-auto mb-2 lg:mb-3">
                <Award className="h-4 w-4 lg:h-5 lg:w-5 text-white" />
              </div>
              <div className="text-xl lg:text-2xl font-bold text-white mb-1">
                {pastEvents.length}
              </div>
              <div className="text-xs lg:text-sm text-purple-200">Events Attended</div>
            </div>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 lg:p-6 border border-white/20">
              <div className="relative mb-4">
                <Search className="absolute left-3 lg:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 lg:h-5 lg:w-5" />
                <input
                  type="text"
                  placeholder="Search your registered events..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 lg:pl-12 pr-4 py-3 lg:py-4 rounded-xl border-0 bg-white/90 backdrop-blur-sm text-gray-900 placeholder-gray-500 font-medium shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm lg:text-base"
                />
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center mx-auto bg-white/20 hover:bg-white/30 active:bg-white/40 backdrop-blur-sm text-white px-4 lg:px-5 py-3 rounded-lg font-medium transition-all duration-300 border border-white/30 text-sm lg:text-base touch-manipulation"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
                <ChevronDown
                  className={`h-4 w-4 ml-2 transition-transform ${
                    showFilters ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showFilters && (
                <div className="mt-4 p-4 bg-white/20 backdrop-blur-sm rounded-xl border border-white/30">
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">
                        Category
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {categories.map((category) => (
                          <FilterButton
                            key={category}
                            active={selectedCategory === category}
                            onClick={() => setSelectedCategory(category)}
                          >
                            {category === "all" ? "All Categories" : category}
                          </FilterButton>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">
                        Event Status
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <FilterButton
                          active={selectedStatus === "all"}
                          onClick={() => setSelectedStatus("all")}
                        >
                          All Events
                        </FilterButton>
                        <FilterButton
                          active={selectedStatus === "upcoming"}
                          onClick={() => setSelectedStatus("upcoming")}
                        >
                          Upcoming
                        </FilterButton>
                        <FilterButton
                          active={selectedStatus === "past"}
                          onClick={() => setSelectedStatus("past")}
                        >
                          Past Events
                        </FilterButton>
                      </div>
                    </div>
                  </div>

                  {(selectedCategory !== "all" ||
                    selectedStatus !== "all" ||
                    searchQuery) && (
                    <button
                      onClick={() => {
                        setSelectedCategory("all");
                        setSelectedStatus("all");
                        setSearchQuery("");
                      }}
                      className="mt-3 flex items-center text-white hover:text-indigo-200 transition-colors text-sm font-medium touch-manipulation"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Clear all filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 lg:mb-12 gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                {searchQuery ||
                selectedCategory !== "all" ||
                selectedStatus !== "all"
                  ? "Filtered Events"
                  : "Your Registered Events"}
              </h2>
              <p className="text-gray-600 text-sm lg:text-base">
                {filteredEvents.length} event
                {filteredEvents.length !== 1 ? "s" : ""} found
              </p>
            </div>

            <div className="hidden md:flex items-center">
              <div className="bg-gradient-to-r from-purple-50 to-purple-50 rounded-xl px-4 lg:px-6 py-3 border border-purple-100">
                <div className="flex items-center space-x-3">
                  <UserCheck className="h-4 lg:h-5 w-4 lg:w-5 text-purple-600" />
                  <span className="text-sm font-medium text-purple-600">
                    {filteredEvents.length} registrations
                  </span>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 lg:py-20">
              <div className="w-12 h-12 lg:w-16 lg:h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">
                Loading your registered events...
              </p>
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="grid gap-6 lg:gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((registration) => (
                <MyEventCard
                  key={registration.id}
                  registration={registration}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 lg:py-20">
              <div className="w-20 h-20 lg:w-24 lg:h-24 mx-auto mb-6 lg:mb-8 bg-gradient-to-r from-green-100 to-emerald-100 rounded-full flex items-center justify-center">
                <CalendarCheck className="h-10 w-10 lg:h-12 lg:w-12 text-green-500" />
              </div>
              <h3 className="text-xl lg:text-2xl font-bold text-gray-900 mb-4">
                {registeredEvents.length === 0
                  ? "No events registered yet"
                  : "No events found"}
              </h3>
              <p className="text-gray-600 mb-6 lg:mb-8 max-w-md mx-auto px-4 text-sm lg:text-base">
                {registeredEvents.length === 0
                  ? "You haven't registered for any events yet. Browse available events to get started!"
                  : "We couldn't find any events matching your criteria. Try adjusting your search or filters."}
              </p>
              {registeredEvents.length === 0 ? (
                <Link
                  to="/events"
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:from-indigo-700 active:to-purple-800 text-white px-6 lg:px-8 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl touch-manipulation"
                >
                  Browse Events
                </Link>
              ) : (
                (selectedCategory !== "all" ||
                  selectedStatus !== "all" ||
                  searchQuery) && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("all");
                      setSelectedStatus("all");
                    }}
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:from-indigo-700 active:to-purple-800 text-white px-6 lg:px-8 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl touch-manipulation"
                  >
                    Clear Filters
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default MyEventsPage;
