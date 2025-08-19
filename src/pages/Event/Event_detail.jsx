// import React, { useState, useEffect } from 'react';
// import { useParams, useNavigate, Navigate } from 'react-router-dom';
// import { useAuth } from '../../contexts/AuthContext';
// import { supabase } from '../../supabase';
// import Navbar from '../../components/Navbar';
// import EventChat from './Event_chat';
// import EventPhotos from './Event_photo';
// import {
//   Calendar,
//   Clock,
//   MapPin,
//   Users,
//   Building,
//   ArrowLeft,
//   Heart,
//   Share2,
//   CheckCircle2,
//   AlertCircle,
//   Trophy,
//   Zap,
//   QrCode,
//   MessageSquare,
//   Camera,
//   User,
//   Mail,
//   Phone,
//   RefreshCw,
//   Sparkles,
//   Star,
//   ExternalLink,
//   Activity,
//   Target,
//   Award
// } from 'lucide-react';

// const EventDetailPage = () => {
//   // All hooks at the top
//   const { eventId } = useParams();
//   const navigate = useNavigate();
//   const { user, profile, loading: authLoading } = useAuth(); // ✅ Get profile from useAuth

//   const [event, setEvent] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [isRegistered, setIsRegistered] = useState(false);
//   const [registrationData, setRegistrationData] = useState(null);
//   const [registrationCount, setRegistrationCount] = useState(0);
//   const [registering, setRegistering] = useState(false);
//   const [activeTab, setActiveTab] = useState('details');

//   // Fetch event data
//   useEffect(() => {
//     if (!authLoading && user && eventId) {
//       fetchEventDetails();
//     }
//   }, [authLoading, user, eventId]);

//   const fetchEventDetails = async () => {
//     setLoading(true);
//     setError('');

//     try {
//       // Fetch event details with organizer info
//       const { data: eventData, error: eventError } = await supabase
//         .from('events')
//         .select(`
//           *,
//           profiles!organizer_id(id, full_name, email, role, department, phone)
//         `)
//         .eq('id', eventId)
//         .eq('status', 'approved')
//         .single();

//       if (eventError) {
//         setError('Event not found or not approved');
//         return;
//       }

//       setEvent(eventData);

//       // Check if user is already registered
//       const { data: registration } = await supabase
//         .from('event_registrations')
//         .select('*')
//         .eq('event_id', eventId)
//         .eq('user_id', user.id)
//         .single();

//       setIsRegistered(!!registration);
//       setRegistrationData(registration);

//       // Get total registration count
//       const { count } = await supabase
//         .from('event_registrations')
//         .select('id', { count: 'exact' })
//         .eq('event_id', eventId);

//       setRegistrationCount(count || 0);

//     } catch (err) {
//       console.error('Error fetching event:', err);
//       setError('Failed to load event details');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleRegistration = async () => {
//     // ✅ Fixed: Use profile?.role instead of user.profile?.role
//     if (!user || profile?.role !== 'student') {
//       setError(`Only students can register for events. Your role: ${profile?.role || 'unknown'}`);
//       return;
//     }

//     setRegistering(true);
//     setError('');

//     try {
//       const qrCode = `event_${eventId}_user_${user.id}_${Date.now()}`;

//       // ✅ Added debug logging
//       console.log('🔍 Registration attempt:', {
//         userId: user.id,
//         userRole: profile?.role,
//         eventId: eventId,
//         canRegister: canRegister()
//       });

//       const { data, error } = await supabase
//         .from('event_registrations')
//         .insert([{
//           event_id: eventId,
//           user_id: user.id,
//           qr_code: qrCode
//         }])
//         .select()
//         .single();

//       if (error) {
//         console.error('Supabase registration error:', error);
//         throw error;
//       }

//       console.log('✅ Registration successful:', data);
//       setIsRegistered(true);
//       setRegistrationData(data);
//       setRegistrationCount(prev => prev + 1);

//     } catch (err) {
//       console.error('Registration error:', err);
//       setError(`Failed to register for event: ${err.message}`);
//     } finally {
//       setRegistering(false);
//     }
//   };

//   const formatDateTime = (dateTime) => {
//     if (!dateTime) return { date: 'TBD', time: 'TBD', full: 'TBD' };

//     const date = new Date(dateTime);
//     return {
//       date: date.toLocaleDateString('en-US', {
//         weekday: 'long',
//         year: 'numeric',
//         month: 'long',
//         day: 'numeric'
//       }),
//       time: date.toLocaleTimeString('en-US', {
//         hour: 'numeric',
//         minute: '2-digit',
//         hour12: true
//       }),
//       full: date.toLocaleDateString('en-US', {
//         weekday: 'long',
//         year: 'numeric',
//         month: 'long',
//         day: 'numeric',
//         hour: 'numeric',
//         minute: '2-digit',
//         hour12: true
//       })
//     };
//   };

//   const isEventSoon = (dateTime) => {
//     if (!dateTime) return false;
//     const eventDate = new Date(dateTime);
//     const now = new Date();
//     const diffHours = (eventDate - now) / (1000 * 60 * 60);
//     return diffHours <= 24 && diffHours > 0;
//   };

//   const canRegister = () => {
//     if (!user || !event) return false;
//     if (profile?.role !== 'student') return false; // ✅ Fixed: Use profile?.role
//     if (isRegistered) return false;
//     if (event.max_participants && registrationCount >= event.max_participants) return false;
//     if (new Date() > new Date(event.date_time)) return false;
//     return true;
//   };

//   // Authentication check
//   if (authLoading) {
//     return (
//       <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-white mx-auto mb-4"></div>
//           <p className="text-lg text-white font-semibold">Loading...</p>
//         </div>
//       </div>
//     );
//   }

//   if (!user) {
//     return <Navigate to="/login" replace />;
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800">
//         <div className="flex items-center justify-center min-h-screen">
//           <div className="text-center">
//             <div className="w-16 h-16 border-4 border-purple-200 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
//             <p className="text-white font-medium text-lg">Loading event details...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (error && !event) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 flex items-center justify-center">
//         <div className="text-center">
//           <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
//           <h2 className="text-2xl font-bold text-white mb-2">Event Not Found</h2>
//           <p className="text-purple-200 mb-6">{error}</p>
//           <button
//             onClick={() => navigate('/events')}
//             className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 shadow-lg"
//           >
//             Back to Events
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const eventDateTime = formatDateTime(event?.date_time);
//   const isSoon = isEventSoon(event?.date_time);
//   const isPopular = registrationCount > 50;

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-100">
//       {/* Hero Section with Event Header */}
//       <section className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 text-white overflow-hidden">
//         {/* Animated Background */}
//         <div className="absolute inset-0 pointer-events-none">
//           <div className="absolute top-20 left-20 w-64 h-64 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
//           <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r from-purple-400/20 to-indigo-400/20 rounded-full blur-3xl animate-pulse"></div>
//           <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-128 h-128 bg-gradient-to-r from-purple-400/10 to-indigo-400/10 rounded-full blur-3xl"></div>
//         </div>

//         {/* Back Button - Positioned at top left */}
//         <div className="absolute top-6 left-6 z-50">
//           <button
//             onClick={() => navigate('/events')}
//             className="inline-flex items-center bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-medium px-4 py-2 rounded-xl transition-all duration-300 border border-white/20 hover:border-white/30 shadow-lg"
//           >
//             <ArrowLeft className="w-4 h-4 mr-2" />
//             Back to Events
//           </button>
//         </div>

//         {/* Error Alert */}
//         {error && (
//           <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50">
//             <div className="bg-red-500/90 backdrop-blur-sm border border-red-400/50 rounded-xl p-4 shadow-lg">
//               <div className="flex items-center text-white">
//                 <AlertCircle className="h-5 w-5 mr-2" />
//                 <span>{error}</span>
//               </div>
//             </div>
//           </div>
//         )}

//         <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
//           <div className="grid lg:grid-cols-5 gap-12 items-center">
//             {/* Event Poster */}
//             <div className="lg:col-span-2">
//               <div className="relative rounded-3xl overflow-hidden shadow-2xl">
//                 {event?.poster_url ? (
//                   <img
//                     src={event.poster_url}
//                     alt={event.title}
//                     className="w-full h-96 object-cover"
//                   />
//                 ) : (
//                   <div className="w-full h-96 bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
//                     <Calendar className="h-24 w-24 text-white opacity-80" />
//                   </div>
//                 )}

//                 {/* Badges */}
//                 <div className="absolute top-4 left-4 flex flex-col gap-2">
//                   {isPopular && (
//                     <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center shadow-lg">
//                       <Trophy className="h-3 w-3 mr-1" />
//                       Popular
//                     </span>
//                   )}
//                   {isSoon && (
//                     <span className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center shadow-lg animate-pulse">
//                       <Zap className="h-3 w-3 mr-1" />
//                       Starting Soon
//                     </span>
//                   )}
//                 </div>

//                 {/* Category */}
//                 <div className="absolute bottom-4 left-4">
//                   <span className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-xl text-sm font-semibold border border-white/30">
//                     {event?.category || 'General'}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             {/* Event Details */}
//             <div className="lg:col-span-3">
//               <div className="space-y-6">
//                 {/* Title and Actions */}
//                 <div>
//                   <div className="inline-flex items-center bg-gradient-to-r from-indigo-400/20 to-purple-400/20 backdrop-blur-sm rounded-full px-6 py-2 text-sm font-medium text-indigo-200 mb-4 border border-indigo-300/20">
//                     <Sparkles className="h-4 w-4 mr-2" />
//                     Live Event Experience
//                   </div>

//                   <h1 className="text-4xl lg:text-6xl font-bold mb-4 leading-tight">
//                     <span className="bg-gradient-to-r from-white via-purple-200 to-indigo-200 bg-clip-text text-transparent">
//                       {event?.title}
//                     </span>
//                   </h1>

//                   <div className="flex items-center gap-6">
//                     <button className="flex items-center text-purple-200 hover:text-red-400 transition-colors">
//                       <Heart className="h-5 w-5 mr-1" />
//                       Save Event
//                     </button>
//                     <button className="flex items-center text-purple-200 hover:text-blue-400 transition-colors">
//                       <Share2 className="h-5 w-5 mr-1" />
//                       Share
//                     </button>
//                   </div>
//                 </div>

//                 {/* Event Meta Info */}
//                 <div className="grid sm:grid-cols-2 gap-6">
//                   <div className="flex items-start space-x-3">
//                     <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 border border-white/20">
//                       <Clock className="h-6 w-6 text-indigo-300" />
//                     </div>
//                     <div>
//                       <div className="font-semibold text-white text-lg">Date & Time</div>
//                       <div className="text-purple-200">{eventDateTime.full}</div>
//                     </div>
//                   </div>

//                   <div className="flex items-start space-x-3">
//                     <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 border border-white/20">
//                       <MapPin className="h-6 w-6 text-purple-300" />
//                     </div>
//                     <div>
//                       <div className="font-semibold text-white text-lg">Venue</div>
//                       <div className="text-purple-200">{event?.venue}</div>
//                     </div>
//                   </div>

//                   {event?.department && (
//                     <div className="flex items-start space-x-3">
//                       <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 border border-white/20">
//                         <Building className="h-6 w-6 text-green-300" />
//                       </div>
//                       <div>
//                         <div className="font-semibold text-white text-lg">Department</div>
//                         <div className="text-purple-200">{event.department}</div>
//                       </div>
//                     </div>
//                   )}

//                   <div className="flex items-start space-x-3">
//                     <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 border border-white/20">
//                       <Users className="h-6 w-6 text-yellow-300" />
//                     </div>
//                     <div>
//                       <div className="font-semibold text-white text-lg">Attendees</div>
//                       <div className="text-purple-200">
//                         {registrationCount} registered
//                         {event?.max_participants && ` / ${event.max_participants} max`}
//                       </div>
//                       {event?.max_participants && (
//                         <div className="flex items-center mt-2">
//                           <div className="w-24 bg-white/20 rounded-full h-2">
//                             <div
//                               className="bg-gradient-to-r from-indigo-400 to-purple-400 h-2 rounded-full transition-all duration-300"
//                               style={{
//                                 width: `${Math.min((registrationCount / event.max_participants) * 100, 100)}%`,
//                               }}
//                             />
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Registration Section */}
//                 <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-2xl">
//                   {isRegistered ? (
//                     <div className="text-center">
//                       <CheckCircle2 className="h-12 w-12 text-green-400 mx-auto mb-4" />
//                       <h3 className="text-xl font-bold text-white mb-2">You're Registered!</h3>
//                       <p className="text-purple-200 mb-4">You're all set for this amazing event. Your QR code:</p>
//                       <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 inline-block border border-white/30">
//                         <QrCode className="h-16 w-16 text-purple-200 mx-auto mb-2" />
//                         <div className="text-xs text-purple-300 font-mono">{registrationData?.qr_code}</div>
//                       </div>
//                     </div>
//                   ) : (
//                     <div className="text-center">
//                       <Activity className="h-12 w-12 text-indigo-300 mx-auto mb-4" />
//                       <h3 className="text-xl font-bold text-white mb-2">Join This Epic Event</h3>
//                       <p className="text-purple-200 mb-6">Register now to secure your spot and join the experience!</p>

//                       {canRegister() ? (
//                         <button
//                           onClick={handleRegistration}
//                           disabled={registering}
//                           className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 disabled:from-gray-400 disabled:to-gray-500 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed"
//                         >
//                           {registering ? (
//                             <div className="flex items-center">
//                               <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
//                               Registering...
//                             </div>
//                           ) : (
//                             <div className="flex items-center">
//                               <Target className="h-5 w-5 mr-2" />
//                               Register for Event
//                             </div>
//                           )}
//                         </button>
//                       ) : (
//                         <div className="text-center">
//                           <p className="text-purple-300 mb-4">
//                             {profile?.role !== 'student'
//                               ? `Only students can register for events. Your role: ${profile?.role || 'unknown'}`
//                               : event?.max_participants && registrationCount >= event.max_participants
//                               ? 'Event is full'
//                               : new Date() > new Date(event?.date_time)
//                               ? 'Event has already started'
//                               : 'Registration not available'
//                             }
//                           </p>
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>

//                 {/* Organizer Info */}
//                 <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
//                   <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
//                     <Award className="h-5 w-5 mr-2 text-yellow-400" />
//                     Event Organizer
//                   </h3>
//                   <div className="flex items-center space-x-4">
//                     <div className="w-12 h-12 rounded-full bg-gradient-to-r from-indigo-400 to-purple-500 flex items-center justify-center text-white font-semibold border-2 border-white/20">
//                       {event?.profiles?.full_name?.charAt(0)?.toUpperCase() || 'O'}
//                     </div>
//                     <div className="flex-1">
//                       <div className="font-semibold text-white">
//                         {event?.profiles?.full_name || 'Event Organizer'}
//                       </div>
//                       <div className="text-purple-200 text-sm">
//                         {event?.profiles?.department && `${event.profiles.department} • `}
//                         {event?.profiles?.role || 'Organizer'}
//                       </div>
//                       {event?.profiles?.email && (
//                         <div className="flex items-center text-purple-300 text-sm mt-1">
//                           <Mail className="h-3 w-3 mr-1" />
//                           {event.profiles.email}
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Tab Navigation */}
//       <section className="bg-white/90 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-40 shadow-lg">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex space-x-8">
//             <button
//               onClick={() => setActiveTab('details')}
//               className={`py-4 px-2 border-b-3 font-semibold text-sm transition-all duration-300 ${
//                 activeTab === 'details'
//                   ? 'border-indigo-500 text-indigo-600 bg-gradient-to-t from-indigo-50/50 to-transparent'
//                   : 'border-transparent text-gray-500 hover:text-indigo-600 hover:border-indigo-300'
//               }`}
//             >
//               Event Details
//             </button>
//             <button
//               onClick={() => setActiveTab('chat')}
//               className={`py-4 px-2 border-b-3 font-semibold text-sm transition-all duration-300 flex items-center ${
//                 activeTab === 'chat'
//                   ? 'border-indigo-500 text-indigo-600 bg-gradient-to-t from-indigo-50/50 to-transparent'
//                   : 'border-transparent text-gray-500 hover:text-indigo-600 hover:border-indigo-300'
//               }`}
//             >
//               <MessageSquare className="h-4 w-4 mr-2" />
//               Discussion
//             </button>
//             <button
//               onClick={() => setActiveTab('photos')}
//               className={`py-4 px-2 border-b-3 font-semibold text-sm transition-all duration-300 flex items-center ${
//                 activeTab === 'photos'
//                   ? 'border-indigo-500 text-indigo-600 bg-gradient-to-t from-indigo-50/50 to-transparent'
//                   : 'border-transparent text-gray-500 hover:text-indigo-600 hover:border-indigo-300'
//               }`}
//             >
//               <Camera className="h-4 w-4 mr-2" />
//               Photos
//             </button>
//           </div>
//         </div>
//       </section>

//       {/* Tab Content */}
//       <section className="py-12">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           {activeTab === 'details' && (
//             <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-gray-100">
//               <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center">
//                 <Sparkles className="h-8 w-8 mr-3 text-indigo-500" />
//                 About This Event
//               </h2>
//               <div className="prose max-w-none">
//                 <p className="text-gray-700 text-lg leading-relaxed">
//                   {event?.description || 'No description available for this event.'}
//                 </p>
//               </div>
//             </div>
//           )}

//           {activeTab === 'chat' && (
//             <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
//               <EventChat
//                 eventId={eventId}
//                 user={user}
//                 profile={profile}
//                 isRegistered={isRegistered}
//               />
//             </div>
//           )}

//           {activeTab === 'photos' && (
//             <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
//               <EventPhotos
//                 eventId={eventId}
//                 user={user}
//                 isOrganizer={user?.id === event?.organizer_id}
//               />
//             </div>
//           )}
//         </div>
//       </section>
//     </div>
//   );
// };

// export default EventDetailPage;

import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../supabase";
import Navbar from "../../components/Navbar";
import EventChat from "./Event_chat";
import EventPhotos from "./Event_photo";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Building,
  ArrowLeft,
  Heart,
  Share2,
  CheckCircle2,
  AlertCircle,
  Trophy,
  Zap,
  QrCode,
  MessageSquare,
  Camera,
  User,
  Mail,
  Phone,
  RefreshCw,
  Sparkles,
  Star,
  ExternalLink,
  Activity,
  Target,
  Award,
} from "lucide-react";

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

  useEffect(() => {
    if (!authLoading && user && eventId) {
      fetchEventDetails();
    }
  }, [authLoading, user, eventId]);

  const fetchEventDetails = async () => {
    setLoading(true);
    setError("");

    try {
      const { data: eventData, error: eventError } = await supabase
        .from("events")
        .select(
          `
          *,
          profiles!organizer_id(id, full_name, email, role, department, phone)
        `
        )
        .eq("id", eventId)
        .eq("status", "approved")
        .single();

      if (eventError) {
        setError("Event not found or not approved");
        return;
      }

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
    } catch (err) {
      setError("Failed to load event details");
    } finally {
      setLoading(false);
    }
  };

  const handleRegistration = async () => {
    if (!user || profile?.role !== "student") {
      setError(
        `Only students can register for events. Your role: ${
          profile?.role || "unknown"
        }`
      );
      return;
    }

    setRegistering(true);
    setError("");

    try {
      const qrCode = `event_${eventId}_user_${user.id}_${Date.now()}`;

      const { data, error } = await supabase
        .from("event_registrations")
        .insert([
          {
            event_id: eventId,
            user_id: user.id,
            qr_code: qrCode,
          },
        ])
        .select()
        .single();

      if (error) {
        throw error;
      }

      setIsRegistered(true);
      setRegistrationData(data);
      setRegistrationCount((prev) => prev + 1);
    } catch (err) {
      setError(`Failed to register for event: ${err.message}`);
    } finally {
      setRegistering(false);
    }
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return { date: "TBD", time: "TBD", full: "TBD" };

    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      full: date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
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

  const canRegister = () => {
    if (!user || !event) return false;
    if (profile?.role !== "student") return false;
    if (isRegistered) return false;
    if (event.max_participants && registrationCount >= event.max_participants)
      return false;
    if (new Date() > new Date(event.date_time)) return false;
    return true;
  };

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-100">
        <div className="flex items-center justify-center min-h-screen px-4">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium text-lg">
              Loading event details...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-100 flex items-center justify-center px-4">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Event Not Found
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate("/events")}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 shadow-lg touch-manipulation"
          >
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  const eventDateTime = formatDateTime(event?.date_time);
  const isSoon = isEventSoon(event?.date_time);
  const isPopular = registrationCount > 50;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-100">
      <section className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 text-white overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 lg:top-20 left-10 lg:left-20 w-32 lg:w-64 h-32 lg:h-64 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 lg:bottom-20 right-10 lg:right-20 w-48 lg:w-96 h-48 lg:h-96 bg-gradient-to-r from-purple-400/20 to-indigo-400/20 rounded-full blur-3xl animate-pulse"></div>
        </div>

        <div className="absolute top-4 lg:top-6 left-4 lg:left-6 z-50">
          <button
            onClick={() => navigate("/events")}
            className="inline-flex items-center bg-white/10 hover:bg-white/20 active:bg-white/30 backdrop-blur-sm text-white font-medium px-3 lg:px-4 py-2 rounded-lg lg:rounded-xl transition-all duration-300 border border-white/20 hover:border-white/30 shadow-lg text-sm touch-manipulation"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Back to Events</span>
            <span className="sm:hidden">Back</span>
          </button>
        </div>

        {error && (
          <div className="absolute top-16 lg:top-20 left-1/2 transform -translate-x-1/2 z-50 mx-4 max-w-sm lg:max-w-none">
            <div className="bg-red-500/90 backdrop-blur-sm border border-red-400/50 rounded-xl p-4 shadow-lg">
              <div className="flex items-center text-white text-sm lg:text-base">
                <AlertCircle className="h-4 w-4 lg:h-5 lg:w-5 mr-2 flex-shrink-0" />
                <span className="break-words">{error}</span>
              </div>
            </div>
          </div>
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 mt-8 lg:mt-0">
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start lg:items-center">
            <div className="lg:col-span-2 order-1 lg:order-1">
              <div className="relative rounded-2xl lg:rounded-3xl overflow-hidden shadow-2xl">
                {event?.poster_url ? (
                  <img
                    src={event.poster_url}
                    alt={event.title}
                    className="w-full h-64 lg:h-96 object-cover"
                  />
                ) : (
                  <div className="w-full h-64 lg:h-96 bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
                    <Calendar className="h-16 lg:h-24 w-16 lg:w-24 text-white opacity-80" />
                  </div>
                )}

                <div className="absolute top-3 lg:top-4 left-3 lg:left-4 flex flex-col gap-2">
                  {isPopular && (
                    <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-2 lg:px-3 py-1 rounded-full text-xs font-semibold flex items-center shadow-lg">
                      <Trophy className="h-3 w-3 mr-1" />
                      <span className="hidden sm:inline">Popular</span>
                      <span className="sm:hidden">Hot</span>
                    </span>
                  )}
                  {isSoon && (
                    <span className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-2 lg:px-3 py-1 rounded-full text-xs font-semibold flex items-center shadow-lg animate-pulse">
                      <Zap className="h-3 w-3 mr-1" />
                      <span className="hidden sm:inline">Starting Soon</span>
                      <span className="sm:hidden">Soon</span>
                    </span>
                  )}
                </div>

                <div className="absolute bottom-3 lg:bottom-4 left-3 lg:left-4">
                  <span className="bg-white/20 backdrop-blur-sm text-white px-3 lg:px-4 py-1.5 lg:py-2 rounded-lg lg:rounded-xl text-sm font-semibold border border-white/30">
                    {event?.category || "General"}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 order-2 lg:order-2">
              <div className="space-y-4 lg:space-y-6">
                <div>
                  <div className="inline-flex items-center bg-gradient-to-r from-indigo-400/20 to-purple-400/20 backdrop-blur-sm rounded-full px-4 lg:px-6 py-2 text-sm font-medium text-indigo-200 mb-4 border border-indigo-300/20">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Live Event Experience
                  </div>

                  <h1 className="text-2xl sm:text-3xl lg:text-6xl font-bold mb-4 leading-tight">
                    <span className="bg-gradient-to-r from-white via-purple-200 to-indigo-200 bg-clip-text text-transparent">
                      {event?.title}
                    </span>
                  </h1>

                  <div className="flex items-center gap-4 lg:gap-6"></div>
                </div>

                <div className="grid gap-4 lg:gap-6 sm:grid-cols-2">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/10 backdrop-blur-sm rounded-lg lg:rounded-xl flex items-center justify-center flex-shrink-0 border border-white/20">
                      <Clock className="h-5 w-5 lg:h-6 lg:w-6 text-indigo-300" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-white text-base lg:text-lg">
                        Date & Time
                      </div>
                      <div className="text-purple-200 text-sm lg:text-base break-words">
                        {eventDateTime.full}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/10 backdrop-blur-sm rounded-lg lg:rounded-xl flex items-center justify-center flex-shrink-0 border border-white/20">
                      <MapPin className="h-5 w-5 lg:h-6 lg:w-6 text-indigo-300" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-white text-base lg:text-lg">
                        Venue
                      </div>
                      <div className="text-purple-200 text-sm lg:text-base break-words">
                        {event?.venue}
                      </div>
                    </div>
                  </div>

                  {event?.department && (
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/10 backdrop-blur-sm rounded-lg lg:rounded-xl flex items-center justify-center flex-shrink-0 border border-white/20">
                        <Building className="h-5 w-5 lg:h-6 lg:w-6 text-indigo-300" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-white text-base lg:text-lg">
                          Department
                        </div>
                        <div className="text-purple-200 text-sm lg:text-base break-words">
                          {event.department}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/10 backdrop-blur-sm rounded-lg lg:rounded-xl flex items-center justify-center flex-shrink-0 border border-white/20">
                      <Users className="h-5 w-5 lg:h-6 lg:w-6 text-indigo-300" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-white text-base lg:text-lg">
                        Attendees
                      </div>
                      <div className="text-purple-200 text-sm lg:text-base">
                        {registrationCount} registered
                        {event?.max_participants &&
                          ` / ${event.max_participants} max`}
                      </div>
                      {event?.max_participants && (
                        <div className="flex items-center mt-2">
                          <div className="w-20 lg:w-24 bg-white/20 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-indigo-400 to-purple-400 h-2 rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(
                                  (registrationCount / event.max_participants) *
                                    100,
                                  100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-xl lg:rounded-2xl p-4 lg:p-6 border border-white/20 shadow-2xl">
                  {isRegistered ? (
                    <div className="text-center">
                      <CheckCircle2 className="h-10 w-10 lg:h-12 lg:w-12 text-indigo-400 mx-auto mb-4" />
                      <h3 className="text-lg lg:text-xl font-bold text-white mb-2">
                        You're Registered!
                      </h3>
                      <p className="text-purple-200 mb-4 text-sm lg:text-base">
                        You're all set for this amazing event. Your QR code:
                      </p>
                      <div className="bg-white/20 backdrop-blur-sm rounded-lg lg:rounded-xl p-3 lg:p-4 inline-block border border-white/30">
                        <QrCode className="h-12 w-12 lg:h-16 lg:w-16 text-purple-200 mx-auto mb-2" />
                        <div className="text-xs text-purple-300 font-mono break-all">
                          {registrationData?.qr_code}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <h3 className="text-lg lg:text-xl font-bold text-white mb-2">
                        Join This Epic Event
                      </h3>
                      <p className="text-purple-200 mb-4 lg:mb-6 text-sm lg:text-base">
                        Register now to secure your spot and join the
                        experience!
                      </p>

                      {canRegister() ? (
                        <button
                          onClick={handleRegistration}
                          disabled={registering}
                          className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 active:from-indigo-600 active:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-6 lg:px-8 py-3 lg:py-4 rounded-lg lg:rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed text-sm lg:text-base touch-manipulation min-h-[48px]"
                        >
                          {registering ? (
                            <div className="flex items-center">
                              <RefreshCw className="h-4 w-4 lg:h-5 lg:w-5 mr-2 animate-spin" />
                              Registering...
                            </div>
                          ) : (
                            <div className="flex items-center">
                              <Target className="h-4 w-4 lg:h-5 lg:w-5 mr-2" />
                              Register for Event
                            </div>
                          )}
                        </button>
                      ) : (
                        <div className="text-center">
                          <p className="text-purple-300 mb-4 text-sm lg:text-base">
                            {profile?.role !== "student"
                              ? `Only students can register for events. Your role: ${
                                  profile?.role || "unknown"
                                }`
                              : event?.max_participants &&
                                registrationCount >= event.max_participants
                              ? "Event is full"
                              : new Date() > new Date(event?.date_time)
                              ? "Event has already started"
                              : "Registration not available"}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-xl lg:rounded-2xl p-4 lg:p-6 border border-white/20">
                  <h3 className="text-base lg:text-lg font-semibold text-white mb-4 flex items-center">
                    <Award className="h-4 w-4 lg:h-5 lg:w-5 mr-2 text-yellow-400" />
                    Event Organizer
                  </h3>
                  <div className="flex items-center space-x-3 lg:space-x-4">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-gradient-to-r from-indigo-400 to-purple-500 flex items-center justify-center text-white font-semibold border-2 border-white/20 text-sm lg:text-base flex-shrink-0">
                      {event?.profiles?.full_name?.charAt(0)?.toUpperCase() ||
                        "O"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-white text-sm lg:text-base truncate">
                        {event?.profiles?.full_name || "Event Organizer"}
                      </div>
                      <div className="text-purple-200 text-xs lg:text-sm truncate">
                        {event?.profiles?.department &&
                          `${event.profiles.department} • `}
                        {event?.profiles?.role || "Organizer"}
                      </div>
                      {event?.profiles?.email && (
                        <div className="flex items-center text-purple-300 text-xs lg:text-sm mt-1">
                          <Mail className="h-3 w-3 mr-1 flex-shrink-0" />
                          <span className="truncate">
                            {event.profiles.email}
                          </span>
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

      <section className="bg-white/90 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-4 lg:space-x-8 overflow-x-auto">
            <button
              onClick={() => setActiveTab("details")}
              className={`py-3 lg:py-4 px-2 border-b-3 font-semibold text-sm transition-all duration-300 whitespace-nowrap touch-manipulation ${
                activeTab === "details"
                  ? "border-indigo-500 text-indigo-600 bg-gradient-to-t from-indigo-50/50 to-transparent"
                  : "border-transparent text-gray-500 hover:text-indigo-600 hover:border-indigo-300"
              }`}
            >
              Event Details
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`py-3 lg:py-4 px-2 border-b-3 font-semibold text-sm transition-all duration-300 flex items-center whitespace-nowrap touch-manipulation ${
                activeTab === "chat"
                  ? "border-indigo-500 text-indigo-600 bg-gradient-to-t from-indigo-50/50 to-transparent"
                  : "border-transparent text-gray-500 hover:text-indigo-600 hover:border-indigo-300"
              }`}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Discussion
            </button>
            <button
              onClick={() => setActiveTab("photos")}
              className={`py-3 lg:py-4 px-2 border-b-3 font-semibold text-sm transition-all duration-300 flex items-center whitespace-nowrap touch-manipulation ${
                activeTab === "photos"
                  ? "border-indigo-500 text-indigo-600 bg-gradient-to-t from-indigo-50/50 to-transparent"
                  : "border-transparent text-gray-500 hover:text-indigo-600 hover:border-indigo-300"
              }`}
            >
              <Camera className="h-4 w-4 mr-2" />
              Photos
            </button>
          </div>
        </div>
      </section>

      <section className="py-8 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeTab === "details" && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl lg:rounded-3xl p-6 lg:p-12 shadow-2xl border border-gray-100">
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-6 lg:mb-8 flex items-center">
                <Sparkles className="h-6 w-6 lg:h-8 lg:w-8 mr-3 text-indigo-500" />
                About This Event
              </h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 text-base lg:text-lg leading-relaxed">
                  {event?.description ||
                    "No description available for this event."}
                </p>
              </div>
            </div>
          )}

          {activeTab === "chat" && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl lg:rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
              <EventChat
                eventId={eventId}
                user={user}
                profile={profile}
                isRegistered={isRegistered}
              />
            </div>
          )}

          {activeTab === "photos" && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl lg:rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
              <EventPhotos
                eventId={eventId}
                user={user}
                isOrganizer={user?.id === event?.organizer_id}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default EventDetailPage;
