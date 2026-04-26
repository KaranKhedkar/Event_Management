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
  ArrowLeft,
  Search,
  X,
  AlertCircle,
  RefreshCw,
  Loader2,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";

/* ─── Helpers ────────────────────────────────────────────────────────────────── */
const formatDateTime = (dateTime) => {
  if (!dateTime) return { date: "TBD", time: "TBD" };
  const d = new Date(dateTime);
  return {
    date: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
    time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
  };
};

const isEventSoon = (dateTime) => {
  if (!dateTime) return false;
  const diff = (new Date(dateTime) - new Date()) / (1000 * 60 * 60);
  return diff <= 24 && diff > 0;
};

const getCapacityInfo = (registrationCount, maxParticipants) => {
  if (!maxParticipants) return null;
  const pct = Math.min((registrationCount / maxParticipants) * 100, 100);
  const isFull = registrationCount >= maxParticipants;
  const isAlmostFull = pct >= 80 && !isFull;
  return { pct, isFull, isAlmostFull };
};

/* ─── EventCard ──────────────────────────────────────────────────────────────── */
const EventCard = ({ event, registrationCount = 0 }) => {
  const soon = isEventSoon(event.date_time);
  const { date, time } = formatDateTime(event.date_time);
  const capacity = getCapacityInfo(registrationCount, event.max_participants);
  const isPopular = registrationCount > 50;

  return (
    <div className="bg-white border border-stone-200 rounded-xl overflow-hidden hover:shadow-md hover:border-stone-300 transition-all flex flex-col">

      {/* Poster / placeholder */}
      <div className="relative h-44 bg-stone-100 flex-shrink-0 overflow-hidden">
        {event.poster_url ? (
          <img
            src={event.poster_url}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Calendar className="h-10 w-10 text-stone-300" />
          </div>
        )}

        {/* Category badge — bottom left */}
        <span className="absolute bottom-3 left-3 bg-white/95 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-md border border-stone-200">
          {event.category || "General"}
        </span>

        {/* Status badges — top right */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
          {soon && (
            <span className="bg-amber-500 text-white text-xs font-semibold px-2 py-0.5 rounded-md">
              Starting soon
            </span>
          )}
          {isPopular && (
            <span className="bg-violet-700 text-white text-xs font-semibold px-2 py-0.5 rounded-md">
              Popular
            </span>
          )}
          {capacity?.isFull && (
            <span className="bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-md">
              Full
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-base font-bold text-stone-900 leading-snug line-clamp-2 mb-3">
          {event.title}
        </h3>

        {/* Meta */}
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center gap-2 text-sm text-stone-500">
            <Clock className="h-3.5 w-3.5 text-stone-400 flex-shrink-0" />
            <span className="font-medium text-stone-700">{date}</span>
            <span className="text-stone-300">·</span>
            <span>{time}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-stone-500">
            <MapPin className="h-3.5 w-3.5 text-stone-400 flex-shrink-0" />
            <span className="truncate">{event.venue || "Venue TBD"}</span>
          </div>
          {event.department && (
            <div className="flex items-center gap-2 text-sm text-stone-500">
              <Building className="h-3.5 w-3.5 text-stone-400 flex-shrink-0" />
              <span className="truncate">{event.department}</span>
            </div>
          )}
        </div>

        {/* Description */}
        {event.description && (
          <p className="text-sm text-stone-500 line-clamp-2 leading-relaxed mb-3">
            {event.description}
          </p>
        )}

        {/* Capacity bar */}
        {capacity && (
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs text-stone-400 mb-1">
              <div className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                <span>{registrationCount} registered</span>
              </div>
              <span>{event.max_participants} max</span>
            </div>
            <div className="h-1 bg-stone-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  capacity.isFull
                    ? "bg-red-500"
                    : capacity.isAlmostFull
                    ? "bg-amber-500"
                    : "bg-violet-700"
                }`}
                style={{ width: `${capacity.pct}%` }}
              />
            </div>
          </div>
        )}

        {/* Organizer + CTA */}
        <div className="flex items-center justify-between gap-3 mt-auto pt-3 border-t border-stone-100">
          {/* Organizer */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-6 h-6 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
              {event.profiles?.full_name?.charAt(0)?.toUpperCase() || "O"}
            </div>
            <span className="text-xs text-stone-500 truncate">
              {event.profiles?.full_name || "Organizer"}
            </span>
          </div>

          <Link
            to={`/events/${event.id}`}
            className="flex items-center gap-1.5 px-4 py-2 bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold rounded-lg transition-colors flex-shrink-0"
          >
            View <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

/* ─── Skeleton card ──────────────────────────────────────────────────────────── */
const SkeletonCard = () => (
  <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
    <div className="h-44 skeleton" />
    <div className="p-5 space-y-3">
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-3 w-1/2 rounded" />
      <div className="skeleton h-3 w-2/3 rounded" />
      <div className="skeleton h-3 w-full rounded" />
      <div className="skeleton h-3 w-5/6 rounded" />
    </div>
  </div>
);

/* ─── Main component ─────────────────────────────────────────────────────────── */
const EventsPage = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedTime, setSelectedTime] = useState("upcoming");
  const [showFilters, setShowFilters] = useState(false);
  const [registrationCounts, setRegistrationCounts] = useState({});
  const [error, setError] = useState("");

  /* Derived filter options */
  const categories = ["all", ...new Set(events.map((e) => e.category).filter(Boolean))];
  const departments = ["all", ...new Set(events.map((e) => e.department).filter(Boolean))];

  const hasActiveFilter =
    selectedCategory !== "all" || selectedDepartment !== "all" || selectedTime !== "upcoming" || searchQuery;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedDepartment("all");
    setSelectedTime("upcoming");
  };

  /* ── Data fetching — all logic unchanged ─────────────────────────────────── */
  useEffect(() => {
    if (!authLoading && user) fetchEvents();
  }, [authLoading, user]);

  useEffect(() => {
    filterEvents();
  }, [events, searchQuery, selectedCategory, selectedDepartment, selectedTime]);

  const fetchEvents = async () => {
    setLoading(true);
    setError("");
    try {
      const { data, error: eventsError } = await supabase
        .from("events")
        .select(`*, profiles!organizer_id(id, full_name, email, role, department, phone)`)
        .eq("status", "approved")
        .order("date_time", { ascending: true });

      if (eventsError) { setError(`Failed to load events: ${eventsError.message}`); return; }

      const validEvents = data || [];
      setEvents(validEvents);
      if (validEvents.length > 0) await fetchRegistrationCounts(validEvents);
    } catch (err) {
      setError(`An unexpected error occurred: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrationCounts = async (eventsList) => {
    try {
      const eventIds = eventsList.map((e) => e.id);
      if (eventIds.length === 0) { setRegistrationCounts({}); return; }

      const { data: counts, error: rpcError } = await supabase
        .rpc("get_event_registration_counts", { event_ids: eventIds });

      if (rpcError) { await fetchRegistrationCountsFallback(eventIds); return; }

      if (counts) {
        const obj = {};
        eventIds.forEach((id) => (obj[id] = 0));
        counts.forEach((item) => (obj[item.event_id] = parseInt(item.count) || 0));
        setRegistrationCounts(obj);
      } else {
        const zeros = {};
        eventIds.forEach((id) => (zeros[id] = 0));
        setRegistrationCounts(zeros);
      }
    } catch {
      await fetchRegistrationCountsFallback(eventsList.map((e) => e.id));
    }
  };

  const fetchRegistrationCountsFallback = async (eventIds) => {
    try {
      const counts = {};
      for (const eventId of eventIds) {
        try {
          const { count, error: countError } = await supabase
            .from("event_registrations")
            .select("*", { count: "exact", head: true })
            .eq("event_id", eventId);
          counts[eventId] = countError ? 0 : (count || 0);
        } catch {
          counts[eventId] = 0;
        }
        await new Promise((r) => setTimeout(r, 50));
      }
      setRegistrationCounts(counts);
    } catch {
      const zeros = {};
      eventIds.forEach((id) => (zeros[id] = 0));
      setRegistrationCounts(zeros);
    }
  };

  const filterEvents = () => {
    let filtered = events;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.title?.toLowerCase().includes(q) ||
          e.description?.toLowerCase().includes(q) ||
          e.venue?.toLowerCase().includes(q)
      );
    }
    if (selectedCategory !== "all") filtered = filtered.filter((e) => e.category === selectedCategory);
    if (selectedDepartment !== "all") filtered = filtered.filter((e) => e.department === selectedDepartment);
    
    const now = new Date();
    if (selectedTime === "upcoming") {
      filtered = filtered.filter((e) => new Date(e.date_time) >= now);
    } else if (selectedTime === "past") {
      filtered = filtered.filter((e) => new Date(e.date_time) < now);
    }
    
    setFilteredEvents(filtered);
  };

  /* ── Auth guards ─────────────────────────────────────────────────────────── */
  if (authLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 bg-violet-700 rounded-xl flex items-center justify-center">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <Loader2 className="h-5 w-5 text-violet-700 animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  /* ── Render ──────────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-stone-50">

      {/* ── Page header ───────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-5 pb-8">

          {/* Back to Dashboard */}
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 font-medium transition-colors mb-5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </button>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-violet-700 uppercase tracking-widest mb-1">
                Events
              </p>
              <h1 className="text-3xl font-bold text-stone-900 tracking-tight">
                Discover what's on
              </h1>
              <p className="mt-1.5 text-sm text-stone-500">
                Browse and register for upcoming campus events
              </p>
            </div>

            {/* Quick stats */}
            {!loading && events.length > 0 && (
              <div className="flex items-center gap-4 flex-shrink-0">
                <div className="text-right">
                  <div className="text-2xl font-bold text-stone-900">{events.length}</div>
                  <div className="text-xs text-stone-400">events</div>
                </div>
                <div className="w-px h-8 bg-stone-200" />
                <div className="text-right">
                  <div className="text-2xl font-bold text-stone-900">
                    {events.filter((e) => new Date(e.date_time) > new Date()).length}
                  </div>
                  <div className="text-xs text-stone-400">upcoming</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Search + filter bar ───────────────────────────────────────────── */}
      <div className="bg-white border-b border-stone-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3">
          <div className="flex items-center gap-3">

            {/* Search input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search events, venues…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm border border-stone-300 rounded-lg focus:border-violet-700 focus:ring-2 focus:ring-violet-700/10 outline-none transition-all w-full bg-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Filters toggle */}
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors ${
                showFilters || hasActiveFilter
                  ? "border-violet-700 bg-violet-50 text-violet-700"
                  : "border-stone-300 text-stone-600 hover:border-stone-400 hover:bg-stone-50"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {hasActiveFilter && (
                <span className="w-1.5 h-1.5 rounded-full bg-violet-700 flex-shrink-0" />
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${showFilters ? "rotate-180" : ""}`}
              />
            </button>

            {/* Clear all */}
            {hasActiveFilter && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            )}

            {/* Result count */}
            <span className="text-sm text-stone-400 ml-auto flex-shrink-0 hidden sm:block">
              {filteredEvents.length} result{filteredEvents.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Expanded filter panel */}
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-stone-100 grid sm:grid-cols-3 gap-4">
              {/* Time chips */}
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                  Time
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {["upcoming", "past", "all"].map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors capitalize ${
                        selectedTime === time
                          ? "bg-violet-700 border-violet-700 text-white"
                          : "border-stone-300 text-stone-600 hover:border-stone-400 hover:bg-stone-50"
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
              {/* Category chips */}
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                  Category
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors ${
                        selectedCategory === cat
                          ? "bg-violet-700 border-violet-700 text-white"
                          : "border-stone-300 text-stone-600 hover:border-stone-400 hover:bg-stone-50"
                      }`}
                    >
                      {cat === "all" ? "All" : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Department chips */}
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                  Department
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {departments.map((dept) => (
                    <button
                      key={dept}
                      onClick={() => setSelectedDepartment(dept)}
                      className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors ${
                        selectedDepartment === dept
                          ? "bg-violet-700 border-violet-700 text-white"
                          : "border-stone-300 text-stone-600 hover:border-stone-400 hover:bg-stone-50"
                      }`}
                    >
                      {dept === "all" ? "All" : dept}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Error banner ──────────────────────────────────────────────────── */}
      {error && (
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-4">
          <div className="flex items-center justify-between gap-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
              <span className="text-sm text-red-600">{error}</span>
            </div>
            <button
              onClick={fetchEvents}
              className="flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-800 px-3 py-1.5 border border-red-200 hover:border-red-300 bg-white rounded-lg transition-colors flex-shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* ── Events grid ───────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-8">

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredEvents.length > 0 ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  registrationCount={registrationCounts[event.id] || 0}
                />
              ))}
            </div>

            {/* Footer count */}
            <p className="text-center text-sm text-stone-400 mt-10">
              Showing {filteredEvents.length} of {events.length} events
            </p>
          </>
        ) : (
          /* Empty state */
          <div className="text-center py-20">
            <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-7 w-7 text-stone-400" />
            </div>
            <h3 className="text-lg font-semibold text-stone-900 mb-1.5">
              {events.length === 0 ? "No events yet" : "No matching events"}
            </h3>
            <p className="text-sm text-stone-400 max-w-sm mx-auto leading-relaxed mb-5">
              {events.length === 0
                ? "There are no approved events right now. Check back later."
                : "Try adjusting your search or clearing the filters."}
            </p>
            {hasActiveFilter && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-2 px-4 py-2 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <X className="h-4 w-4" />
                Clear Filters
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default EventsPage;
