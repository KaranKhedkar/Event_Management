import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../supabase";
import {
  Calendar,
  Shield,
  MessageSquare,
  QrCode,
  UserCheck,
  ArrowRight,
  CheckCircle,
  GraduationCap,
  Settings,
  MapPin,
} from "lucide-react";
import { useState, useEffect } from "react";

/* ─── Static data ────────────────────────────────────────────────────────────── */
const platformFeatures = [
  {
    id: "feed",
    icon: Calendar,
    title: "Event Discovery",
    description:
      "Browse all campus events in one feed. Filter by department, category, or date to find what matters to you.",
  },
  {
    id: "register",
    icon: UserCheck,
    title: "Smart Registration",
    description:
      "One-click sign-up synced to your profile. Confirmation is instant — no forms to refill.",
  },
  {
    id: "qr",
    icon: QrCode,
    title: "QR Check-In",
    description:
      "Each registration generates a unique QR code. Show it at the door for instant, contactless entry.",
  },
  {
    id: "discuss",
    icon: MessageSquare,
    title: "Event Discussions",
    description:
      "Ask questions, share updates, and connect with other attendees before and after the event.",
  },
];

const roleFeatures = {
  students: {
    title: "Students",
    icon: GraduationCap,
    features: [
      { name: "Discover Events", desc: "Browse the centralized event feed with smart filters." },
      { name: "One-Click Registration", desc: "Instant sign-up with profile integration." },
      { name: "QR Code Entry", desc: "Get unique QR codes for quick event check-ins." },
      { name: "Join Discussions", desc: "Participate in event forums and Q&A." },
      { name: "View Galleries", desc: "Browse post-event photos and highlights." },
    ],
  },
  faculty: {
    title: "Organizers",
    icon: Settings,
    features: [
      { name: "Create Events", desc: "Easy event creation with rich details and categories." },
      { name: "Manage Registrations", desc: "View and manage event participants." },
      { name: "QR Generation", desc: "Automatic QR code creation for attendees." },
      { name: "Gallery Management", desc: "Upload and organize event photos." },
    ],
  },
  admin: {
    title: "Admins",
    icon: Shield,
    features: [
      { name: "Event Approval", desc: "Review and approve submitted events." },
      { name: "User Management", desc: "Manage accounts and assign roles." },
      { name: "Content Moderation", desc: "Monitor discussions and gallery uploads." },
      { name: "Bulk Operations", desc: "Mass actions for events and users." },
    ],
  },
};

/* ─── Component ──────────────────────────────────────────────────────────────── */
const Home = () => {
  const { isAuthenticated, user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState("students");
  const [liveEvents, setLiveEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  /* Fetch upcoming approved events — logic unchanged */
  useEffect(() => {
    const fetchLiveEvents = async () => {
      try {
        setLoadingEvents(true);

        const { data, error } = await supabase
          .from("events")
          .select(
            `id, title, date_time, venue, category, status,
             profiles:organizer_id ( full_name )`
          )
          .eq("status", "approved")
          .gte("date_time", new Date().toISOString())
          .order("date_time", { ascending: true })
          .limit(3);

        if (error) { console.error("Error fetching events:", error); return; }

        const transformed = (data || []).map((event) => {
          const eventDate = new Date(event.date_time);
          const now = new Date();
          const hoursDiff = Math.ceil((eventDate - now) / (1000 * 3600));

          let timeLabel, status;
          if (hoursDiff <= 0)       { timeLabel = "Now";                                              status = "live"; }
          else if (hoursDiff <= 24) { timeLabel = `${hoursDiff}h`;                                    status = "soon"; }
          else {
            const days = Math.ceil(hoursDiff / 24);
            timeLabel = days === 1 ? "Tomorrow" : `${days} days`;
            status = "upcoming";
          }

          return {
            id: event.id,
            title: event.title,
            time: timeLabel,
            status,
            category: event.category || "General",
            venue: event.venue,
          };
        });

        setLiveEvents(transformed);
      } catch (err) {
        console.error("fetchLiveEvents error:", err);
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchLiveEvents();

    const sub = supabase
      .channel("events_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "events" }, fetchLiveEvents)
      .subscribe();

    return () => sub.unsubscribe();
  }, []);

  const firstName = profile?.full_name?.split(" ")[0] || "there";

  /* ── Time badge color ───────────────────────────────────────────────────────── */
  const timeBadgeClass = (status) => {
    if (status === "live") return "bg-green-100 text-green-700";
    if (status === "soon") return "bg-amber-100 text-amber-700";
    return "bg-stone-100 text-stone-600";
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-stone-100 pt-16 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-[1fr_400px] gap-14 items-center">

            {/* Left: editorial text */}
            <div>
              {/* Pill badge */}
              <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-200 rounded-full px-3 py-1.5 mb-7">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 inline-block" />
                <span className="text-xs font-semibold text-violet-700 tracking-wide">
                  Campus Event Platform
                </span>
              </div>

              <h1 className="text-5xl lg:text-[3.75rem] font-bold text-stone-900 tracking-tight leading-[1.08]">
                {isAuthenticated
                  ? <>Welcome back,<br /><span className="text-violet-700">{firstName}.</span></>
                  : <>Every campus event,<br /><span className="text-violet-700">one place.</span></>
                }
              </h1>

              <p className="mt-5 text-lg text-stone-500 max-w-lg leading-relaxed">
                {isAuthenticated
                  ? "Browse upcoming events, manage your registrations, and stay connected with everything happening on campus."
                  : "Festee connects students, organizers, and admins around the events that make campus life worth it."
                }
              </p>

              {/* CTA buttons */}
              <div className="mt-8 flex flex-wrap gap-3">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/events"
                      className="inline-flex items-center px-6 py-3 bg-violet-700 hover:bg-violet-800 text-white font-semibold rounded-lg text-sm transition-colors"
                    >
                      Browse Events <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center px-6 py-3 border border-stone-300 hover:border-stone-400 text-stone-700 hover:text-stone-900 font-semibold rounded-lg text-sm transition-colors"
                    >
                      Go to Dashboard
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center px-6 py-3 bg-violet-700 hover:bg-violet-800 text-white font-semibold rounded-lg text-sm transition-colors"
                    >
                      Get Started <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                    <Link
                      to="/events"
                      className="inline-flex items-center px-6 py-3 border border-stone-300 hover:border-stone-400 text-stone-700 hover:text-stone-900 font-semibold rounded-lg text-sm transition-colors"
                    >
                      Browse Events
                    </Link>
                  </>
                )}
              </div>

              {/* Trust strip */}
              <div className="mt-8 flex flex-wrap gap-5">
                {["QR code check-ins", "Live discussions", "Role-based access"].map((item) => (
                  <div key={item} className="flex items-center gap-1.5 text-sm text-stone-400">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: live events preview card */}
            <div className="bg-white border border-stone-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                  <span className="text-sm font-semibold text-stone-900">Upcoming on campus</span>
                </div>
                <Link
                  to="/events"
                  className="text-xs font-medium text-violet-700 hover:text-violet-700 transition-colors"
                >
                  View all →
                </Link>
              </div>

              <div className="divide-y divide-stone-100">
                {loadingEvents ? (
                  [0, 1, 2].map((i) => (
                    <div key={i} className="px-5 py-4 space-y-2">
                      <div className="skeleton h-3 w-16 rounded" />
                      <div className="skeleton h-4 w-3/4 rounded" />
                      <div className="skeleton h-3 w-1/2 rounded" />
                    </div>
                  ))
                ) : liveEvents.length > 0 ? (
                  liveEvents.map((event, i) => (
                    <div key={event.id || i} className="px-5 py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <span className="inline-block bg-stone-100 text-stone-500 text-xs font-medium px-2 py-0.5 rounded mb-1.5">
                            {event.category}
                          </span>
                          <div className="text-sm font-semibold text-stone-900 truncate leading-snug">
                            {event.title}
                          </div>
                          {event.venue && (
                            <div className="flex items-center gap-1 mt-1">
                              <MapPin className="h-3 w-3 text-stone-300 flex-shrink-0" />
                              <span className="text-xs text-stone-400 truncate">{event.venue}</span>
                            </div>
                          )}
                        </div>
                        <span className={`flex-shrink-0 text-xs font-medium px-2 py-1 rounded-md ${timeBadgeClass(event.status)}`}>
                          {event.time}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-5 py-12 text-center">
                    <Calendar className="h-8 w-8 text-stone-200 mx-auto mb-3" />
                    <p className="text-sm font-medium text-stone-400">No upcoming events</p>
                    <p className="text-xs text-stone-300 mt-1">Check back soon</p>
                  </div>
                )}
              </div>

              {liveEvents.length > 0 && (
                <div className="px-5 py-3.5 bg-stone-50 border-t border-stone-100">
                  <Link
                    to="/events"
                    className="flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-violet-700 transition-colors"
                  >
                    See all events <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── PLATFORM FEATURES ────────────────────────────────────────────────── */}
      <section className="bg-stone-50 border-b border-stone-100 py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-stone-900 tracking-tight">
              Everything you need
            </h2>
            <p className="mt-3 text-base text-stone-500 max-w-lg mx-auto leading-relaxed">
              A complete toolkit for campus event management — from discovery to check-in.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {platformFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.id}
                  className="bg-white border border-stone-200 rounded-xl p-6 hover:shadow-md hover:border-stone-300 transition-all"
                >
                  <div className="w-10 h-10 bg-violet-50 rounded-lg flex items-center justify-center mb-4 flex-shrink-0">
                    <Icon className="h-5 w-5 text-violet-700" />
                  </div>
                  <h3 className="text-sm font-semibold text-stone-900 mb-1.5">{feature.title}</h3>
                  <p className="text-sm text-stone-500 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── ROLE TABS ────────────────────────────────────────────────────────── */}
      <section className="bg-white py-20">
        <div className="max-w-5xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-stone-900 tracking-tight">
              Built for every role
            </h2>
            <p className="mt-3 text-base text-stone-500 max-w-lg mx-auto leading-relaxed">
              Tailored experiences for students, organizers, and administrators.
            </p>
          </div>

          {/* Underline tab bar */}
          <div className="border-b border-stone-200 mb-10 overflow-x-auto">
            <div className="flex gap-0 min-w-max">
              {Object.keys(roleFeatures).map((role) => {
                const TabIcon = roleFeatures[role].icon;
                const active = activeTab === role;
                return (
                  <button
                    key={role}
                    onClick={() => setActiveTab(role)}
                    className={`flex items-center gap-2 px-6 py-3.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                      active
                        ? "border-violet-700 text-violet-700"
                        : "border-transparent text-stone-500 hover:text-stone-900 hover:border-stone-300"
                    }`}
                  >
                    <TabIcon className="h-4 w-4 flex-shrink-0" />
                    {roleFeatures[role].title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Features grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {roleFeatures[activeTab].features.map((feature, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-4 bg-stone-50 border border-stone-100 rounded-lg"
              >
                <CheckCircle className="h-4 w-4 text-violet-600 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-stone-900">{feature.name}</div>
                  <div className="text-xs text-stone-500 mt-0.5 leading-relaxed">{feature.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────────── */}
      <section className="bg-violet-700 py-20">
        <div className="max-w-2xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white tracking-tight leading-snug">
            {isAuthenticated
              ? `Manage your events, ${firstName}.`
              : "The smarter way to run campus events."
            }
          </h2>
          <p className="mt-4 text-base text-violet-200 leading-relaxed">
            {isAuthenticated
              ? "Access your dashboard to create events, manage registrations, and stay connected with your campus."
              : "Join students and organizers who use Festee to create and discover the best campus experiences."
            }
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center px-6 py-3 bg-white hover:bg-violet-50 text-violet-700 font-semibold rounded-lg text-sm transition-colors"
                >
                  Go to Dashboard
                </Link>
                <Link
                  to="/profile"
                  className="inline-flex items-center justify-center px-6 py-3 border border-violet-500 hover:border-white text-white hover:bg-violet-800 font-semibold rounded-lg text-sm transition-colors"
                >
                  View Profile
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-6 py-3 bg-white hover:bg-violet-50 text-violet-700 font-semibold rounded-lg text-sm transition-colors"
                >
                  Create an Account <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link
                  to="/events"
                  className="inline-flex items-center justify-center px-6 py-3 border border-violet-500 hover:border-white text-white hover:bg-violet-800 font-semibold rounded-lg text-sm transition-colors"
                >
                  Browse Events
                </Link>
              </>
            )}
          </div>

          {isAuthenticated && (
            <p className="mt-6 text-xs text-violet-300">
              Signed in as {user?.email} ·{" "}
              <span className="capitalize">{profile?.role || "user"}</span> access
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;







