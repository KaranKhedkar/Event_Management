import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../supabase";
import {
  Calendar,
  Users,
  Shield,
  Search,
  MessageSquare,
  Camera,
  QrCode,
  Mail,
  UserCheck,
  Filter,
  ArrowRight,
  CheckCircle,
  Star,
  Clock,
  MapPin,
  Building,
  Zap,
  Play,
  Sparkles,
  Trophy,
  Target,
  Rocket,
  GraduationCap,
  Settings,
  Eye,
  User,
} from "lucide-react";
import { useState, useEffect } from "react";

const Home = () => {
  const { isAuthenticated, user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState("students");
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const [liveEvents, setLiveEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    const fetchLiveEvents = async () => {
      try {
        setLoadingEvents(true);
        
        const { data, error } = await supabase
          .from('events')
          .select(`
            id,
            title,
            date_time,
            venue,
            category,
            status,
            profiles:organizer_id (
              full_name
            )
          `)
          .eq('status', 'approved')
          .gte('date_time', new Date().toISOString())
          .order('date_time', { ascending: true })
          .limit(3);

        if (error) {
          console.error('Error fetching events:', error);
          return;
        }

        const transformedEvents = data?.map(event => {
          const eventDate = new Date(event.date_time);
          const now = new Date();
          const timeDiff = eventDate.getTime() - now.getTime();
          const hoursDiff = Math.ceil(timeDiff / (1000 * 3600));
          
          let timeLabel;
          let status;
          
          if (hoursDiff <= 0) {
            timeLabel = "Now";
            status = "live";
          } else if (hoursDiff <= 24) {
            timeLabel = `${hoursDiff} hours`;
            status = "upcoming";
          } else {
            const daysDiff = Math.ceil(hoursDiff / 24);
            timeLabel = daysDiff === 1 ? "Tomorrow" : `${daysDiff} days`;
            status = "upcoming";
          }

          return {
            id: event.id,
            title: event.title,
            time: timeLabel,
            attendees: Math.floor(Math.random() * 500) + 50,
            status: status,
            category: event.category || 'General',
            venue: event.venue
          };
        }) || [];

        setLiveEvents(transformedEvents);
      } catch (error) {
        console.error('Error in fetchLiveEvents:', error);
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchLiveEvents();

    const eventsSubscription = supabase
      .channel('events_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'events' },
        () => {
          fetchLiveEvents();
        }
      )
      .subscribe();

    return () => {
      eventsSubscription.unsubscribe();
    };
  }, []);

  const interactiveFeatures = [
    {
      id: "feed",
      icon: <Calendar className="h-6 w-6 sm:h-8 sm:w-8" />,
      title: "Event Feed",
      subtitle: "Centralized Discovery",
      description:
        "Browse all campus events in one smart feed with advanced filtering",
      demo: "Real-time event updates with department & category filters",
    },
    {
      id: "register",
      icon: <UserCheck className="h-6 w-6 sm:h-8 sm:w-8" />,
      title: "Smart Registration",
      subtitle: "One-Click Sign Up",
      description:
        "Instant registration with profile sync and confirmation emails",
      demo: "Register → Confirm → QR Code → Event Ready!",
    },
    {
      id: "qr",
      icon: <QrCode className="h-6 w-6 sm:h-8 sm:w-8" />,
      title: "QR Check-In",
      subtitle: "Modern Entry System",
      description:
        "Unique QR codes for each registration with instant verification",
      demo: "Scan QR → Instant Check-in → Welcome to Event!",
    },
    {
      id: "discuss",
      icon: <MessageSquare className="h-6 w-6 sm:h-8 sm:w-8" />,
      title: "Event Discussions",
      subtitle: "Community Engagement",
      description:
        "Interactive forums for each event with real-time notifications",
      demo: "Ask questions, get updates, connect with attendees",
    },
  ];

  const roleFeatures = {
    students: {
      title: "Student Experience",
      icon: <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8" />,
      features: [
        {
          name: "Discover Events",
          desc: "Browse centralized event feed with smart filters",
          active: true,
        },
        {
          name: "One-Click Registration",
          desc: "Instant sign-up with profile integration",
          active: true,
        },
        {
          name: "QR Code Entry",
          desc: "Get unique QR codes for quick event check-ins",
          active: true,
        },
        {
          name: "Join Discussions",
          desc: "Participate in event forums and Q&A",
          active: true,
        },
        {
          name: "View Galleries",
          desc: "Browse post-event photos and highlights",
          active: true,
        },
      ],
    },
    faculty: {
      title: "Faculty & Organizers",
      icon: <Settings className="h-6 w-6 sm:h-8 sm:w-8" />,
      features: [
        {
          name: "Create Events",
          desc: "Easy event creation with rich details",
          active: true,
        },
        {
          name: "Manage Registrations",
          desc: "View and manage event participants",
          active: true,
        },
        {
          name: "QR Generation",
          desc: "Automatic QR code creation for attendees",
          active: true,
        },
        {
          name: "Gallery Management",
          desc: "Upload and organize event photos",
          active: true,
        },
      ],
    },
    admin: {
      title: "Admin Controls",
      icon: <Shield className="h-6 w-6 sm:h-8 sm:w-8" />,
      features: [
        {
          name: "Event Approval",
          desc: "Review and approve submitted events",
          active: true,
        },
        {
          name: "User Management",
          desc: "Manage user accounts and roles",
          active: true,
        },
        {
          name: "Content Moderation",
          desc: "Monitor discussions and gallery uploads",
          active: true,
        },
        {
          name: "Bulk Operations",
          desc: "Mass actions for events and users",
          active: true,
        },
      ],
    },
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />


      <section className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 text-white overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-10 left-5 sm:top-20 sm:left-20 w-32 h-32 sm:w-64 sm:h-64 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full blur-2xl sm:blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 right-5 sm:bottom-20 sm:right-20 w-48 h-48 sm:w-96 sm:h-96 bg-gradient-to-r from-purple-400/20 to-indigo-400/20 rounded-full blur-2xl sm:blur-3xl animate-pulse"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 sm:w-128 sm:h-128 bg-gradient-to-r from-purple-400/10 to-indigo-400/10 rounded-full blur-2xl sm:blur-3xl animate-spin-slow"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center bg-gradient-to-r from-indigo-400/20 to-purple-400/20 backdrop-blur-sm rounded-full px-4 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-medium text-indigo-200 mb-6 sm:mb-8 border border-indigo-300/20">
                <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
                <span className="truncate">
                  {isAuthenticated ? `Welcome back, ${profile?.full_name || user?.email}!` : "Next-Gen Event Management"}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold mb-4 sm:mb-6 leading-tight">
                <span className="bg-gradient-to-r from-white via-purple-200 to-indigo-200 bg-clip-text text-transparent block">
                  Smart Events
                </span>
                <span className="text-white block">Smart Campus</span>
              </h1>

              <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-6 sm:mb-8 text-purple-100 leading-relaxed px-2 sm:px-0">
                {isAuthenticated 
                  ? "Manage your campus events with QR codes, live discussions, photo galleries, and intelligent management tools."
                  : "Experience the future of college events with QR codes, live discussions, photo galleries, and intelligent management tools."
                }
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8 sm:mb-12 px-2 sm:px-0">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/events"
                      className="group bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl flex items-center justify-center"
                    >
                      <Calendar className="mr-2 h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform flex-shrink-0" />
                      <span>View Events</span>
                    </Link>
                    <Link
                      to="/dashboard"
                      className="group bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg transition-all duration-300 border border-white/20 flex items-center justify-center"
                    >
                      <Settings className="mr-2 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                      <span>Dashboard</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="group bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl flex items-center justify-center"
                    >
                      <Rocket className="mr-2 h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform flex-shrink-0" />
                      <span className="whitespace-nowrap">Launch Your Events</span>
                    </Link>
                  </>
                )}
              </div>


              <div className="bg-white/10 backdrop-blur-lg rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/20 mx-2 sm:mx-0">
                <h3 className="font-semibold mb-3 sm:mb-4 flex items-center text-sm sm:text-base">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full mr-2 animate-pulse flex-shrink-0"></div>
                  Live Campus Activity
                </h3>
                <div className="space-y-2 sm:space-y-3">
                  {loadingEvents ? (
                    Array(3).fill(0).map((_, index) => (
                      <div key={index} className="animate-pulse">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="h-3 sm:h-4 bg-white/20 rounded mb-1 sm:mb-2"></div>
                            <div className="h-2 sm:h-3 bg-white/10 rounded w-2/3"></div>
                          </div>
                          <div className="h-2 sm:h-3 bg-white/10 rounded w-8 sm:w-12 ml-2 sm:ml-4 flex-shrink-0"></div>
                        </div>
                      </div>
                    ))
                  ) : liveEvents.length > 0 ? (
                    liveEvents.map((event, index) => (
                      <div
                        key={event.id || index}
                        className="flex items-center justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-xs sm:text-sm truncate">{event.title}</div>
                          <div className="text-purple-200 text-xs truncate">
                            {event.category} • {event.time}
                          </div>
                        </div>
                        <div className="flex items-center text-xs text-purple-200 ml-2 flex-shrink-0">
                          <Users className="h-3 w-3 mr-1" />
                          {event.attendees}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-purple-200 text-xs sm:text-sm text-center py-4">
                      No upcoming events found
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="relative mt-8 lg:mt-0">
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 border border-white/20 mx-2 sm:mx-0">
                <div
                  className="relative"
                  onMouseLeave={() => setHoveredFeature(null)}
                  onTouchEnd={() => setHoveredFeature(null)}
                >

                  <div className="grid grid-cols-2 gap-2 sm:gap-4">
                    {interactiveFeatures.map((feature, index) => (
                      <div
                        key={feature.id}
                        className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl cursor-pointer transition-all duration-300 ease-out ${
                          hoveredFeature === feature.id
                            ? "bg-white/20 scale-105 shadow-lg"
                            : "bg-white/5 hover:bg-white/10 active:bg-white/15"
                        }`}
                        onMouseEnter={() => setHoveredFeature(feature.id)}
                        onTouchStart={() => setHoveredFeature(feature.id)}
                      >
                        <div
                          className={`text-white mb-2 transition-transform duration-300 ease-out ${
                            hoveredFeature === feature.id
                              ? "scale-110"
                              : "scale-100"
                          }`}
                        >
                          {feature.icon}
                        </div>
                        <div className="text-white font-medium text-xs sm:text-sm mb-1">
                          {feature.title}
                        </div>
                        <div className="text-purple-200 text-xs">
                          {feature.subtitle}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 sm:mt-6 min-h-[80px] sm:min-h-[100px]">
                    <div
                      className={`transition-all duration-300 ease-out ${
                        hoveredFeature
                          ? "opacity-100 transform translate-y-0"
                          : "opacity-0 transform translate-y-2"
                      }`}
                    >
                      {hoveredFeature && (
                        <div className="p-3 sm:p-4 bg-white/20 rounded-xl">
                          <div className="text-white font-medium mb-2 text-sm sm:text-base">
                            {
                              interactiveFeatures.find(
                                (f) => f.id === hoveredFeature
                              )?.description
                            }
                          </div>
                          <div className="text-purple-200 text-xs sm:text-sm">
                            {
                              interactiveFeatures.find(
                                (f) => f.id === hoveredFeature
                              )?.demo
                            }
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 px-2">
              Built for Every Campus Role
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto px-4">
              Tailored experiences that make event management effortless for
              students, faculty, and administrators.
            </p>
          </div>


          <div className="flex justify-center mb-8 sm:mb-12">
            <div className="bg-white rounded-xl sm:rounded-2xl p-1 sm:p-2 shadow-lg border border-gray-200 max-w-full overflow-x-auto">
              <div className="flex gap-1 sm:gap-2 min-w-max px-1">
                {Object.keys(roleFeatures).map((role) => (
                  <button
                    key={role}
                    onClick={() => setActiveTab(role)}
                    className={`px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold transition-all duration-300 flex items-center whitespace-nowrap text-sm sm:text-base ${
                      activeTab === role
                        ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                    }`}
                  >
                    <span className="mr-1 sm:mr-2 flex-shrink-0">{roleFeatures[role].icon}</span>
                    <span className="hidden sm:inline">{roleFeatures[role].title}</span>
                    <span className="sm:hidden">
                      {role === 'students' ? 'Students' : role === 'faculty' ? 'Faculty' : 'Admin'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>


          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-6 lg:p-8 border border-gray-100">
            <div className="text-center mb-6 sm:mb-8 p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-gradient-to-r from-indigo-900 via-purple-700 to-indigo-800 text-white">
              <div className="flex justify-center mb-2">
                {roleFeatures[activeTab].icon}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold">
                {roleFeatures[activeTab].title}
              </h3>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {roleFeatures[activeTab].features.map((feature, index) => (
                <div
                  key={index}
                  className="p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-100 hover:shadow-lg transition-all duration-300 group hover:border-indigo-200"
                >
                  <div className="flex items-start justify-between mb-2 sm:mb-3">
                    <h4 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors text-sm sm:text-base flex-1 min-w-0 pr-2">
                      {feature.name}
                    </h4>
                    <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-500 flex-shrink-0" />
                  </div>
                  <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 px-2">
              Every Feature You Need
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 px-4">
              Comprehensive tools for complete event management
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {interactiveFeatures.map((feature, index) => (
              <div
                key={feature.id}
                className="group relative bg-gradient-to-br from-white to-gray-50 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-indigo-200 transform hover:scale-105"
              >
                <div className="inline-flex p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white mb-4 sm:mb-6 shadow-lg group-hover:scale-100 transition-transform">
                  {feature.icon}
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>

                <p className="text-indigo-600 font-medium mb-3 text-sm sm:text-base">
                  {feature.subtitle}
                </p>

                <p className="text-gray-600 mb-4 leading-relaxed text-sm sm:text-base">
                  {feature.description}
                </p>

                <div className="bg-indigo-50 rounded-lg sm:rounded-xl p-3 text-xs sm:text-sm text-indigo-700">
                  {feature.demo}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 lg:py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden">
            <div className="grid lg:grid-cols-2 gap-0">
              <div className="p-8 sm:p-10 lg:p-12 xl:p-16">
                <div className="flex items-center mb-4 sm:mb-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center mr-3 sm:mr-4 flex-shrink-0">
                    <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <span className="text-indigo-600 font-semibold text-sm sm:text-base">
                    {isAuthenticated ? "Your Dashboard Awaits" : "Get Started Today"}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
                  {isAuthenticated 
                    ? `Ready to manage your events, ${profile?.full_name?.split(' ')[0] || 'there'}?`
                    : "Ready to revolutionize your campus events?"
                  }
                </h2>

                <p className="text-base sm:text-lg text-gray-600 mb-6 sm:mb-8 leading-relaxed">
                  {isAuthenticated 
                    ? "Access your dashboard to create events, manage registrations, and engage with your campus community."
                    : "Join the growing community of colleges creating exceptional event experiences with our comprehensive management platform."
                  }
                </p>

    
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 sm:mb-8">
                  {isAuthenticated ? (
                    <>
                      <Link
                        to="/dashboard"
                        className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center text-sm sm:text-base"
                      >
                        <Settings className="mr-2 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                        Go to Dashboard
                      </Link>
                      <Link
                        to="/profile"
                        className="border-2 border-gray-200 hover:border-indigo-500 hover:text-indigo-600 text-gray-700 px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold transition-all duration-300 flex items-center justify-center text-sm sm:text-base"
                      >
                        <User className="mr-2 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                        View Profile
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/register"
                        className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center text-sm sm:text-base"
                      >
                        <Trophy className="mr-2 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                        Register
                      </Link>
                      <Link
                        to="/events"
                        className="border-2 border-gray-200 hover:border-indigo-500 hover:text-indigo-600 text-gray-700 px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold transition-all duration-300 flex items-center justify-center text-sm sm:text-base"
                      >
                        <Eye className="mr-2 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                        See It in Action
                      </Link>
                    </>
                  )}
                </div>

                <div className="text-xs sm:text-sm text-gray-500">
                  {isAuthenticated 
                    ? `Logged in as ${user?.email} • ${profile?.role || 'User'} access`
                    : ""
                  }
                </div>
              </div>


              <div className="bg-gradient-to-br from-indigo-800 via-purple-800 to-indigo-800 p-8 sm:p-10 lg:p-12 xl:p-16 text-white">
                <h3 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8">
                  {isAuthenticated ? "Your Benefits:" : "What you get:"}
                </h3>
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-200 mr-3 sm:mr-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold mb-1 text-sm sm:text-base">
                        Complete Event Management
                      </div>
                      <div className="text-indigo-100 text-xs sm:text-sm">
                        From creation to analytics, everything in one place
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-200 mr-3 sm:mr-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold mb-1 text-sm sm:text-base">
                        QR Code Check-ins
                      </div>
                      <div className="text-indigo-100 text-xs sm:text-sm">
                        Modern, contactless entry system
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-200 mr-3 sm:mr-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold mb-1 text-sm sm:text-base">
                        Live Discussions & Galleries
                      </div>
                      <div className="text-indigo-100 text-xs sm:text-sm">
                        Engage with other participants
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-200 mr-3 sm:mr-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold mb-1 text-sm sm:text-base">
                        Role-Based Access Control
                      </div>
                      <div className="text-indigo-100 text-xs sm:text-sm">
                        Specified permissions for students, faculty, and admins
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;