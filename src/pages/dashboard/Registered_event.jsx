import React, { useState, useEffect } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../supabase";
import {
  Calendar, Clock, MapPin, Users, ArrowLeft, Search, X,
  AlertCircle, CheckCircle2, RefreshCw, Award, CalendarCheck,
  UserCheck, QrCode, ArrowRight, Zap, Loader2, Ticket,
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
  const [registrationCounts, setRegistrationCounts] = useState({});
  const [error, setError] = useState("");

  const categories = ["all", ...new Set(registeredEvents.map((r) => r.events?.category).filter(Boolean))];
  const now = new Date();
  const upcomingEvents = registeredEvents.filter((r) => new Date(r.events?.date_time) > now);
  const pastEvents = registeredEvents.filter((r) => new Date(r.events?.date_time) <= now);

  useEffect(() => { if (!authLoading && user) fetchMyRegisteredEvents(); }, [authLoading, user]);
  useEffect(() => { filterEvents(); }, [registeredEvents, searchQuery, selectedCategory, selectedStatus]);

  const fetchMyRegisteredEvents = async () => {
    setLoading(true); setError("");
    try {
      const { data, error: err } = await supabase
        .from("event_registrations")
        .select(`*, events!inner(*, profiles!organizer_id(id, full_name, email, role, department, phone))`)
        .eq("user_id", user.id).eq("events.status", "approved")
        .order("registered_at", { ascending: false });
      if (err) { setError(`Failed to load: ${err.message}`); return; }
      const sorted = (data || []).sort((a, b) => new Date(a.events?.date_time) - new Date(b.events?.date_time));
      setRegisteredEvents(sorted);
      if (sorted.length > 0) await fetchRegistrationCounts(sorted.map((r) => r.events));
    } catch (e) { setError(`Unexpected error: ${e.message}`); } finally { setLoading(false); }
  };

  const fetchRegistrationCounts = async (eventsList) => {
    try {
      const ids = eventsList.map((e) => e.id);
      if (!ids.length) return;
      const { data } = await supabase.rpc("get_event_registration_counts", { event_ids: ids });
      if (data) {
        const obj = {};
        ids.forEach((id) => (obj[id] = 0));
        data.forEach((item) => (obj[item.event_id] = parseInt(item.count) || 0));
        setRegistrationCounts(obj);
      }
    } catch { setRegistrationCounts({}); }
  };

  const filterEvents = () => {
    let f = registeredEvents;
    if (searchQuery) { const t = searchQuery.toLowerCase(); f = f.filter((r) => r.events?.title?.toLowerCase().includes(t) || r.events?.venue?.toLowerCase().includes(t)); }
    if (selectedCategory !== "all") f = f.filter((r) => r.events?.category === selectedCategory);
    if (selectedStatus === "upcoming") f = f.filter((r) => new Date(r.events?.date_time) > now);
    else if (selectedStatus === "past") f = f.filter((r) => new Date(r.events?.date_time) <= now);
    setFilteredEvents(f);
  };

  const formatDateTime = (dt) => {
    if (!dt) return { date: "TBD", time: "TBD" };
    const d = new Date(dt);
    return {
      date: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
    };
  };

  const isEventSoon = (dt) => { if (!dt) return false; const diff = (new Date(dt) - now) / 3600000; return diff <= 24 && diff > 0; };
  const isEventPast = (dt) => dt && new Date(dt) <= now;

  if (authLoading) return <div className="min-h-screen bg-stone-50 flex items-center justify-center"><Loader2 className="h-7 w-7 text-violet-700 animate-spin" /></div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Page header */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 font-medium transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
            </Link>
            <span className="text-stone-300">/</span>
            <div className="flex items-center gap-2">
              <Ticket className="h-4 w-4 text-violet-700" />
              <h1 className="text-sm font-semibold text-stone-900">My Registrations</h1>
            </div>
          </div>
          <button onClick={fetchMyRegisteredEvents} className="p-2 text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors" title="Refresh">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-4">
          <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-600 flex-1">{error}</span>
            <button onClick={fetchMyRegisteredEvents} className="text-xs text-red-600 font-medium hover:underline">Retry</button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Total Registered", val: registeredEvents.length, Icon: CalendarCheck },
            { label: "Upcoming", val: upcomingEvents.length, Icon: Clock },
            { label: "Attended", val: pastEvents.length, Icon: Award },
          ].map(({ label, val, Icon }) => (
            <div key={label} className="bg-white border border-stone-200 rounded-xl p-4 flex items-center gap-3">
              <div className="w-9 h-9 bg-violet-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon className="h-4 w-4 text-violet-700" />
              </div>
              <div>
                <p className="text-xl font-bold text-stone-900">{val}</p>
                <p className="text-xs text-stone-400">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Search + filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input type="text" placeholder="Search events, venues…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700" />
          </div>
          {["all", "upcoming", "past"].map((s) => (
            <button key={s} onClick={() => setSelectedStatus(s)}
              className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors capitalize ${selectedStatus === s ? "bg-violet-50 border-violet-300 text-violet-700" : "bg-white border-stone-200 text-stone-600 hover:border-stone-300"}`}>
              {s === "all" ? "All Events" : s}
            </button>
          ))}
          {categories.length > 1 && (
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-violet-700">
              {categories.map((c) => <option key={c} value={c}>{c === "all" ? "All Categories" : c}</option>)}
            </select>
          )}
          {(searchQuery || selectedCategory !== "all" || selectedStatus !== "all") && (
            <button onClick={() => { setSearchQuery(""); setSelectedCategory("all"); setSelectedStatus("all"); }}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-stone-500 hover:text-red-600 transition-colors">
              <X className="h-4 w-4" /> Clear
            </button>
          )}
        </div>

        {/* Event cards */}
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-7 w-7 text-violet-700 animate-spin" /></div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarCheck className="h-7 w-7 text-stone-400" />
            </div>
            <p className="text-base font-semibold text-stone-700">
              {registeredEvents.length === 0 ? "No registrations yet" : "No results"}
            </p>
            <p className="text-sm text-stone-400 mt-1 mb-5">
              {registeredEvents.length === 0 ? "Browse events and register to see them here." : "Try adjusting your search or filters."}
            </p>
            {registeredEvents.length === 0 && (
              <Link to="/events" className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors">Browse Events</Link>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredEvents.map((registration) => {
              const event = registration.events;
              const dt = formatDateTime(event.date_time);
              const past = isEventPast(event.date_time);
              const soon = isEventSoon(event.date_time);
              const count = registrationCounts[event.id] || 0;

              return (
                <div key={registration.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col">
                  {/* Poster */}
                  <div className="relative h-40 bg-stone-100">
                    {event.poster_url
                      ? <img src={event.poster_url} alt={event.title} className="w-full h-full object-cover" loading="lazy" />
                      : <div className="w-full h-full flex items-center justify-center"><Calendar className="h-10 w-10 text-stone-300" /></div>
                    }
                    {/* Registered badge */}
                    <span className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-violet-700 text-white text-xs font-semibold px-2 py-0.5 rounded-md">
                      <UserCheck className="h-3 w-3" /> Registered
                    </span>
                    {/* Right badge */}
                    {past
                      ? <span className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-stone-600 text-white text-xs font-semibold px-2 py-0.5 rounded-md"><CheckCircle2 className="h-3 w-3" /> Done</span>
                      : soon
                        ? <span className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-md animate-pulse"><Zap className="h-3 w-3" /> Soon</span>
                        : event.category
                          ? <span className="absolute top-2.5 right-2.5 bg-white/90 text-stone-700 text-xs font-semibold px-2 py-0.5 rounded-md border border-stone-200">{event.category}</span>
                          : null
                    }
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="text-sm font-bold text-stone-900 mb-2 line-clamp-2">{event.title}</h3>

                    <div className="space-y-1.5 text-xs text-stone-500 mb-3">
                      <div className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 flex-shrink-0" /><span className="font-medium text-stone-700">{dt.date}</span><span>{dt.time}</span></div>
                      <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 flex-shrink-0" /><span className="truncate">{event.venue || "Venue TBD"}</span></div>
                      <div className="flex items-center gap-2"><CalendarCheck className="h-3.5 w-3.5 flex-shrink-0" /><span>Registered {new Date(registration.registered_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span></div>
                    </div>

                    {/* Organizer strip */}
                    {event.profiles?.full_name && (
                      <div className="flex items-center gap-2 bg-stone-50 rounded-lg px-3 py-2 mb-3">
                        <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-semibold text-xs flex-shrink-0">
                          {event.profiles.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-stone-900 truncate">{event.profiles.full_name}</p>
                          <p className="text-[10px] text-stone-400 truncate">{event.profiles.department || "Organizer"}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-3 text-xs text-stone-400">
                        <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{count}{event.max_participants ? `/${event.max_participants}` : ""}</span>
                        {registration.qr_code && !past && (
                          <span className="flex items-center gap-1 text-violet-700 font-medium"><QrCode className="h-3.5 w-3.5" />QR Ready</span>
                        )}
                      </div>
                      <Link to={`/events/${event.id}`}
                        className="flex items-center gap-1.5 px-3 py-2 bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold rounded-lg transition-colors">
                        View <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEventsPage;
