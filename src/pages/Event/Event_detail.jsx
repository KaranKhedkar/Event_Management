import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Navigate, Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../supabase";
import EventChat from "./Event_chat";
import EventPhotos from "./Event_photo";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Building,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  QrCode,
  MessageSquare,
  Camera,
  Mail,
  Loader2,
  RefreshCw,
  Info,
} from "lucide-react";

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const formatDateTime = (dt) => {
  if (!dt) return { date: "TBD", time: "TBD", full: "TBD" };
  const d = new Date(dt);
  return {
    date: d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
    time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
    full: d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true }),
  };
};

const isEventSoon = (dt) => {
  if (!dt) return false;
  const diff = (new Date(dt) - new Date()) / (1000 * 60 * 60);
  return diff <= 24 && diff > 0;
};

/* ─── Tab constants ───────────────────────────────────────────────────────── */
const TABS = [
  { id: "details",  label: "Details",    Icon: Info        },
  { id: "chat",     label: "Discussion", Icon: MessageSquare },
  { id: "photos",   label: "Photos",     Icon: Camera      },
];

/* ─── Meta row ─────────────────────────────────────────────────────────────── */
const MetaRow = ({ Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center flex-shrink-0 mt-0.5">
      <Icon className="h-4 w-4 text-stone-500" />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide">{label}</p>
      <p className="text-sm font-medium text-stone-900 leading-snug mt-0.5">{value}</p>
    </div>
  </div>
);

/* ─── Main component ─────────────────────────────────────────────────────── */
const EventDetailPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [registrationData, setRegistrationData] = useState(null);
  const [registrationCount, setRegistrationCount] = useState(0);
  const [registering, setRegistering] = useState(false);
  const [activeTab, setActiveTab] = useState("details");

  /* ── Data fetching — all logic unchanged ─────────────────────────────── */
  useEffect(() => {
    if (!authLoading && user && eventId) fetchEventDetails();
  }, [authLoading, user, eventId]);

  const fetchEventDetails = async () => {
    setLoading(true);
    setError("");
    try {
      const { data: eventData, error: eventError } = await supabase
        .from("events")
        .select(`*, profiles!organizer_id(id, full_name, email, role, department, phone)`)
        .eq("id", eventId)
        .eq("status", "approved")
        .single();

      if (eventError) { setError("Event not found or not approved"); return; }
      setEvent(eventData);

      const { data: registration } = await supabase
        .from("event_registrations")
        .select("*")
        .eq("event_id", eventId)
        .eq("user_id", user.id)
        .single();

      setIsRegistered(!!registration);
      setRegistrationData(registration);

      const { count } = await supabase
        .from("event_registrations")
        .select("id", { count: "exact" })
        .eq("event_id", eventId);

      setRegistrationCount(count || 0);
    } catch {
      setError("Failed to load event details");
    } finally {
      setLoading(false);
    }
  };

  const handleRegistration = async () => {
    if (!user || profile?.role !== "student") {
      setError(`Only students can register. Your role: ${profile?.role || "unknown"}`);
      return;
    }
    setRegistering(true);
    setError("");
    try {
      const qrCode = `event_${eventId}_user_${user.id}_${Date.now()}`;
      const { data, error } = await supabase
        .from("event_registrations")
        .insert([{ event_id: eventId, user_id: user.id, qr_code: qrCode }])
        .select()
        .single();
      if (error) throw error;
      setIsRegistered(true);
      setRegistrationData(data);
      setRegistrationCount((p) => p + 1);
    } catch (err) {
      setError(`Failed to register: ${err.message}`);
    } finally {
      setRegistering(false);
    }
  };

  const canRegister = () => {
    if (!user || !event) return false;
    if (profile?.role !== "student") return false;
    if (isRegistered) return false;
    if (event.max_participants && registrationCount >= event.max_participants) return false;
    if (new Date() > new Date(event.date_time)) return false;
    return true;
  };

  const getBlockedReason = () => {
    if (!event) return "";
    if (profile?.role !== "student") return `Only students can register (your role: ${profile?.role || "unknown"})`;
    if (event.max_participants && registrationCount >= event.max_participants) return "This event is full";
    if (new Date() > new Date(event.date_time)) return "This event has already started";
    return "Registration not available";
  };

  /* ── Guards ──────────────────────────────────────────────────────────── */
  if (authLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 bg-violet-700 rounded-xl flex items-center justify-center">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <Loader2 className="h-5 w-5 text-violet-700 animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-stone-500">
          <Loader2 className="h-8 w-8 text-violet-700 animate-spin" />
          <p className="text-sm font-medium">Loading event…</p>
        </div>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="h-7 w-7 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-stone-900 mb-1.5">Event not found</h2>
          <p className="text-sm text-stone-500 mb-5">{error}</p>
          <button
            onClick={() => navigate("/events")}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Events
          </button>
        </div>
      </div>
    );
  }

  const dt = formatDateTime(event?.date_time);
  const soon = isEventSoon(event?.date_time);
  const isPopular = registrationCount > 50;
  const capacityPct = event?.max_participants
    ? Math.min((registrationCount / event.max_participants) * 100, 100)
    : null;
  const isFull = event?.max_participants && registrationCount >= event.max_participants;
  const isPast = event?.date_time && new Date() > new Date(event.date_time);

  return (
    <div className="min-h-screen bg-stone-50">

      {/* ── Breadcrumb / back nav ──────────────────────────────────────── */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3 flex items-center gap-2 text-sm">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-stone-500 hover:text-stone-900 transition-colors font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </button>
          <span className="text-stone-300">/</span>
          <button
            onClick={() => navigate("/events")}
            className="text-stone-500 hover:text-stone-900 transition-colors font-medium"
          >
            Events
          </button>
          <span className="text-stone-300">/</span>
          <span className="text-stone-900 font-medium truncate max-w-xs">{event?.title}</span>
        </div>
      </div>

      {/* ── Error banner ───────────────────────────────────────────────── */}
      {error && (
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-4">
          <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-600 flex-1">{error}</span>
            <button onClick={() => setError("")} className="text-red-400 hover:text-red-600 text-xs">✕</button>
          </div>
        </div>
      )}

      {/* ── Main two-column layout ─────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8 items-start">

          {/* ── LEFT: poster + registration card ────────────────────────── */}
          <div className="lg:col-span-1 space-y-4">

            {/* Poster */}
            <div className="relative rounded-xl overflow-hidden bg-stone-100 aspect-[4/3]">
              {event?.poster_url ? (
                <img
                  src={event.poster_url}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Calendar className="h-12 w-12 text-stone-300" />
                </div>
              )}

              {/* Category */}
              <span className="absolute bottom-3 left-3 bg-white/95 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-md border border-stone-200">
                {event?.category || "General"}
              </span>

              {/* Status badges */}
              <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
                {soon && <span className="bg-amber-500 text-white text-xs font-semibold px-2 py-0.5 rounded-md">Starting soon</span>}
                {isPopular && <span className="bg-violet-700 text-white text-xs font-semibold px-2 py-0.5 rounded-md">Popular</span>}
                {isFull && <span className="bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-md">Full</span>}
                {isPast && <span className="bg-stone-500 text-white text-xs font-semibold px-2 py-0.5 rounded-md">Ended</span>}
              </div>
            </div>

            {/* Registration card */}
            <div className="bg-white border border-stone-200 rounded-xl p-5">
              {isRegistered ? (
                /* ── Already registered ─────────────────────────────── */
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="text-base font-bold text-stone-900 mb-1">You're registered!</h3>
                  <p className="text-sm text-stone-500 mb-4 leading-relaxed">
                    Show this QR code at the event entrance for check-in.
                  </p>

                  {/* QR code display */}
                  <div className="bg-stone-50 border border-stone-200 rounded-lg p-4 inline-block w-full">
                    <QrCode className="h-12 w-12 text-stone-400 mx-auto mb-2" />
                    <p className="text-[10px] text-stone-400 font-mono break-all leading-relaxed">
                      {registrationData?.qr_code}
                    </p>
                  </div>
                </div>
              ) : canRegister() ? (
                /* ── Can register ─────────────────────────────────────── */
                <div>
                  <h3 className="text-base font-bold text-stone-900 mb-1">Register for this event</h3>
                  <p className="text-sm text-stone-500 mb-4">
                    Secure your spot. You'll get a QR code for check-in.
                  </p>
                  {capacityPct !== null && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-stone-400 mb-1">
                        <span>{registrationCount} registered</span>
                        <span>{event.max_participants} max</span>
                      </div>
                      <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${capacityPct >= 80 ? "bg-amber-500" : "bg-violet-700"}`}
                          style={{ width: `${capacityPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <button
                    onClick={handleRegistration}
                    disabled={registering}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-violet-700 hover:bg-violet-800 text-white font-semibold text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {registering ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Registering…</>
                    ) : (
                      "Register Now"
                    )}
                  </button>
                </div>
              ) : (
                /* ── Cannot register ──────────────────────────────────── */
                <div className="text-center">
                  <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <AlertCircle className="h-5 w-5 text-stone-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-stone-700 mb-1">Registration unavailable</h3>
                  <p className="text-xs text-stone-400 leading-relaxed">{getBlockedReason()}</p>
                </div>
              )}
            </div>

            {/* Organizer card */}
            <div className="bg-white border border-stone-200 rounded-xl p-5">
              <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-3">Organizer</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {event?.profiles?.full_name?.charAt(0)?.toUpperCase() || "O"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-stone-900 truncate">
                    {event?.profiles?.full_name || "Event Organizer"}
                  </p>
                  <p className="text-xs text-stone-500 truncate">
                    {event?.profiles?.department
                      ? `${event.profiles.department} · ${event.profiles.role || "Organizer"}`
                      : event?.profiles?.role || "Organizer"
                    }
                  </p>
                  {event?.profiles?.email && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <Mail className="h-3 w-3 text-stone-400" />
                      <span className="text-xs text-stone-400 truncate">{event.profiles.email}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT: title, meta, tabs, tab content ─────────────────── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Title block */}
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-stone-900 tracking-tight leading-snug">
                {event?.title}
              </h1>
            </div>

            {/* Meta grid */}
            <div className="grid sm:grid-cols-2 gap-4 bg-white border border-stone-200 rounded-xl p-5">
              <MetaRow Icon={Clock}    label="Date & Time"  value={dt.full} />
              <MetaRow Icon={MapPin}   label="Venue"        value={event?.venue || "TBD"} />
              {event?.department && (
                <MetaRow Icon={Building} label="Department"  value={event.department} />
              )}
              <MetaRow
                Icon={Users}
                label="Attendees"
                value={`${registrationCount} registered${event?.max_participants ? ` / ${event.max_participants} max` : ""}`}
              />
            </div>

            {/* Tabs */}
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              {/* Tab nav */}
              <div className="flex border-b border-stone-200">
                {TABS.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-colors flex-1 justify-center ${
                      activeTab === id
                        ? "border-violet-700 text-violet-700 bg-violet-50/50"
                        : "border-transparent text-stone-500 hover:text-stone-800 hover:bg-stone-50"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              <div className="p-6">
                {activeTab === "details" && (
                  <div>
                    <h2 className="text-base font-bold text-stone-900 mb-3">About this event</h2>
                    <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                      {event?.description || "No description available for this event."}
                    </p>
                  </div>
                )}

                {activeTab === "chat" && (
                  <EventChat
                    eventId={eventId}
                    user={user}
                    profile={profile}
                    isRegistered={isRegistered}
                  />
                )}

                {activeTab === "photos" && (
                  <EventPhotos
                    eventId={eventId}
                    user={user}
                    isOrganizer={user?.id === event?.organizer_id}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;
