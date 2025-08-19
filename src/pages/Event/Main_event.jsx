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
} from "lucide-react";

const EventsPage = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [registrationCounts, setRegistrationCounts] = useState({});
  const [error, setError] = useState("");

  const categories = [
    "all",
    ...new Set(events.map((event) => event.category).filter(Boolean)),
  ];
  const departments = [
    "all",
    ...new Set(events.map((event) => event.department).filter(Boolean)),
  ];

  const totalRegistrations = Object.values(registrationCounts).reduce(
    (sum, count) => sum + count,
    0
  );
  const mostPopularCount = Math.max(...Object.values(registrationCounts), 0);
  const upcomingEvents = events.filter(
    (event) => new Date(event.date_time) > new Date()
  ).length;

  useEffect(() => {
    if (!authLoading && user) {
      fetchEvents();
    }
  }, [authLoading, user]);

  useEffect(() => {
    filterEvents();
  }, [events, searchQuery, selectedCategory, selectedDepartment]);

  const fetchEvents = async () => {
    setLoading(true);
    setError("");

    try {
      let { data, error: eventsError } = await supabase
        .from("events")
        .select(
          `
          *,
          profiles!organizer_id(id, full_name, email, role, department, phone)
        `
        )
        .eq("status", "approved")
        .order("date_time", { ascending: true });

      if (eventsError) {
        setError(`Failed to load events: ${eventsError.message}`);
        return;
      }

      const validEvents = data || [];
      setEvents(validEvents);

      if (validEvents.length > 0) {
        await fetchRegistrationCounts(validEvents);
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

      const { data: counts, error: rpcError } = await supabase
        .rpc('get_event_registration_counts', { event_ids: eventIds });

      if (rpcError) {
        await fetchRegistrationCountsFallback(eventIds);
        return;
      }

      if (counts) {
        const countsObject = {};
        
        eventIds.forEach(id => {
          countsObject[id] = 0;
        });
        
        counts.forEach(item => {
          countsObject[item.event_id] = parseInt(item.count) || 0;
        });
        
        setRegistrationCounts(countsObject);
      } else {
        const zeroCounts = {};
        eventIds.forEach(id => {
          zeroCounts[id] = 0;
        });
        setRegistrationCounts(zeroCounts);
      }
    } catch (err) {
      await fetchRegistrationCountsFallback(eventsList.map(e => e.id));
    }
  };

  const fetchRegistrationCountsFallback = async (eventIds) => {
    try {
      const counts = {};
      
      for (const eventId of eventIds) {
        try {
          const { count, error: countError } = await supabase
            .from("event_registrations")
            .select("*", { count: 'exact', head: true })
            .eq("event_id", eventId);
          
          if (!countError) {
            counts[eventId] = count || 0;
          } else {
            counts[eventId] = 0;
          }
        } catch (err) {
          counts[eventId] = 0;
        }
        
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      setRegistrationCounts(counts);
    } catch (err) {
      const zeroCounts = {};
      eventIds.forEach(id => {
        zeroCounts[id] = 0;
      });
      setRegistrationCounts(zeroCounts);
    }
  };

  const filterEvents = () => {
    let filtered = events;

    if (searchQuery) {
      filtered = filtered.filter(
        (event) =>
          event.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          event.description
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          event.venue?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (event) => event.category === selectedCategory
      );
    }

    if (selectedDepartment !== "all") {
      filtered = filtered.filter(
        (event) => event.department === selectedDepartment
      );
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

  const EventCard = ({ event }) => {
    const registrationCount = registrationCounts[event.id] || 0;
    const isSoon = isEventSoon(event.date_time);
    const dateTime = formatDateTime(event.date_time);
    const isPopular = registrationCount > 50;

    return (
      <div className="group relative bg-white rounded-xl lg:rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 lg:duration-500 border border-gray-100 hover:border-indigo-200 overflow-hidden">
        
        {isPopular && (
          <div className="absolute top-3 left-3 lg:top-4 lg:left-4 z-10 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-2 py-1 lg:px-3 lg:py-1 rounded-full text-xs font-semibold flex items-center shadow-lg">
            <Trophy className="h-3 w-3 mr-1" />
            <span className="hidden sm:inline">Popular</span>
            <span className="sm:hidden">Hot</span>
          </div>
        )}

        {isSoon && (
          <div className="absolute top-3 right-3 lg:top-4 lg:right-4 z-10 bg-gradient-to-r from-red-500 to-pink-500 text-white px-2 py-1 lg:px-3 lg:py-1 rounded-full text-xs font-semibold flex items-center shadow-lg animate-pulse">
            <Zap className="h-3 w-3 mr-1" />
            <span className="hidden sm:inline">Starting Soon</span>
            <span className="sm:hidden">Soon</span>
          </div>
        )}

        <div className="h-48 lg:h-56 bg-gradient-to-br from-indigo-400 to-purple-500 relative overflow-hidden">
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
                <span className="font-medium" title={`${registrationCount} participants registered`}>
                  {registrationCount}
                </span>
                {event.max_participants && (
                  <span className="text-gray-400">
                    /{event.max_participants}
                  </span>
                )}
              </div>

              {event.max_participants && (
                <div className="hidden sm:flex items-center">
                  <div className="w-8 lg:w-12 bg-gray-200 rounded-full h-1.5">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-purple-600 h-1.5 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          (registrationCount / event.max_participants) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <Link
              to={`/events/${event.id}`}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:from-indigo-700 active:to-purple-800 text-white px-4 lg:px-6 py-2 lg:py-2 rounded-lg lg:rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center text-sm touch-manipulation min-h-[40px] flex-shrink-0"
            >
              <span className="hidden sm:inline">View Details</span>
              <span className="sm:hidden">View</span>
              <ArrowRight className="ml-1 lg:ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    );
  };

  const FilterButton = ({ active, children, onClick }) => (
    <button
      onClick={onClick}
      className={`px-3 lg:px-4 py-2 rounded-lg lg:rounded-xl font-medium transition-all duration-300 text-sm touch-manipulation min-h-[40px] ${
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
      <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-white mx-auto mb-4"></div>
          <p className="text-lg text-white font-semibold">Loading...</p>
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
              onClick={fetchEvents}
              className="flex items-center text-red-600 hover:text-red-800 font-medium bg-white px-3 py-2 rounded border border-red-200 hover:border-red-300 text-sm touch-manipulation flex-shrink-0"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Try Again
            </button>
          </div>
        </div>
      )}

      <section className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 text-white overflow-hidden pb-16 lg:pb-20 pt-12 lg:pt-16">
        
        <div className="absolute top-4 lg:top-6 left-4 lg:left-6 z-50">
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center bg-white/10 hover:bg-white/20 active:bg-white/30 backdrop-blur-sm text-white font-medium px-3 lg:px-4 py-2 rounded-lg lg:rounded-xl transition-all duration-300 border border-white/20 hover:border-white/30 shadow-lg hover:shadow-xl text-sm touch-manipulation"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Back to Dashboard</span>
            <span className="sm:hidden">Back</span>
          </button>
        </div>

        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-20 w-32 lg:w-64 h-32 lg:h-64 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-48 lg:w-96 h-48 lg:h-96 bg-gradient-to-r from-purple-400/20 to-indigo-400/20 rounded-full blur-3xl animate-pulse"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          
          <div className="text-center mb-8 lg:mb-12 mt-8 lg:mt-0">
            <div className="inline-flex items-center bg-gradient-to-r from-indigo-400/20 to-purple-400/20 backdrop-blur-sm rounded-full px-4 lg:px-6 py-2 lg:py-3 text-sm font-medium text-indigo-200 mb-6 lg:mb-8 border border-indigo-300/20">
              <Sparkles className="h-4 w-4 mr-2" />
              Next-Gen Campus Event Platform
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-7xl font-bold mb-4 lg:mb-6 leading-tight">
              <span className="bg-gradient-to-r from-white via-purple-200 to-indigo-200 bg-clip-text text-transparent">
                Discover Events
              </span>
              <br />
              <span className="text-white">Engage Instantly</span>
            </h1>

            <p className="text-base lg:text-2xl mb-8 lg:mb-12 text-purple-100 leading-relaxed max-w-3xl mx-auto px-4">
              Join exciting events, connect with peers, and make unforgettable
              memories on our smart campus platform
            </p>
          </div>

          <div className="max-w-4xl mx-auto mb-12 lg:mb-16">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl lg:rounded-3xl p-4 lg:p-8 border border-white/20">
              
              <div className="relative mb-4 lg:mb-6">
                <Search className="absolute left-3 lg:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 lg:h-5 lg:w-5" />
                <input
                  type="text"
                  placeholder="Search events, venues, or descriptions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 lg:pl-12 pr-4 py-3 lg:py-4 rounded-xl lg:rounded-2xl border-0 bg-white/90 backdrop-blur-sm text-gray-900 placeholder-gray-500 font-medium shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm lg:text-base"
                />
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center mx-auto bg-white/20 hover:bg-white/30 active:bg-white/40 backdrop-blur-sm text-white px-4 lg:px-6 py-3 rounded-lg lg:rounded-xl font-semibold transition-all duration-300 border border-white/30 text-sm touch-manipulation"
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
                <div className="mt-4 lg:mt-6 p-4 lg:p-6 bg-white/20 backdrop-blur-sm rounded-xl lg:rounded-2xl border border-white/30">
                  <div className="grid gap-4 lg:gap-6 lg:grid-cols-2">
                    
                    <div>
                      <label className="block text-sm font-semibold text-white mb-3">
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
                      <label className="block text-sm font-semibold text-white mb-3">
                        Department
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {departments.map((department) => (
                          <FilterButton
                            key={department}
                            active={selectedDepartment === department}
                            onClick={() => setSelectedDepartment(department)}
                          >
                            {department === "all"
                              ? "All Departments"
                              : department}
                          </FilterButton>
                        ))}
                      </div>
                    </div>
                  </div>

                  {(selectedCategory !== "all" ||
                    selectedDepartment !== "all" ||
                    searchQuery) && (
                    <button
                      onClick={() => {
                        setSelectedCategory("all");
                        setSelectedDepartment("all");
                        setSearchQuery("");
                      }}
                      className="mt-4 flex items-center text-white hover:text-indigo-200 transition-colors text-sm font-medium touch-manipulation"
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

      <section className="py-12 lg:py-20 pt-16 lg:pt-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 lg:mb-12 gap-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                {searchQuery ||
                selectedCategory !== "all" ||
                selectedDepartment !== "all"
                  ? "Filtered Events"
                  : "Upcoming Events"}
              </h2>
              <p className="text-gray-600 text-sm lg:text-base">
                {filteredEvents.length} event
                {filteredEvents.length !== 1 ? "s" : ""} found
              </p>
            </div>

            <div className="hidden md:flex items-center">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl px-4 lg:px-6 py-3 border border-indigo-100">
                <div className="flex items-center space-x-3">
                  <Eye className="h-4 lg:h-5 w-4 lg:w-5 text-indigo-600" />
                  <span className="text-sm font-medium text-indigo-600">
                    {filteredEvents.length} events showing
                  </span>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 lg:py-20">
              <div className="w-12 h-12 lg:w-16 lg:h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">
                Loading amazing events...
              </p>
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="grid gap-6 lg:gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 lg:py-20">
              <div className="w-20 h-20 lg:w-24 lg:h-24 mx-auto mb-6 lg:mb-8 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center">
                <AlertCircle className="h-10 w-10 lg:h-12 lg:w-12 text-indigo-500" />
              </div>
              <h3 className="text-xl lg:text-2xl font-bold text-gray-900 mb-4">
                {events.length === 0
                  ? "No events available"
                  : "No events found"}
              </h3>
              <p className="text-gray-600 mb-6 lg:mb-8 max-w-md mx-auto px-4 text-sm lg:text-base">
                {events.length === 0
                  ? "There are currently no approved events. Check back later for exciting campus activities!"
                  : "We couldn't find any events matching your criteria. Try adjusting your search or filters."}
              </p>
              {(selectedCategory !== "all" ||
                selectedDepartment !== "all" ||
                searchQuery) && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                    setSelectedDepartment("all");
                  }}
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:from-indigo-700 active:to-purple-800 text-white px-6 lg:px-8 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl touch-manipulation"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default EventsPage;
