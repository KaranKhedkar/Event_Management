// import React, { useState, useEffect } from 'react';
// import { useAuth } from '../../contexts/AuthContext';
// import { supabase } from '../../supabase';
// import { Navigate, useNavigate } from 'react-router-dom';
// import { 
//   Plus, Calendar, MapPin, Users, Search, Filter, X, 
//   CheckCircle, XCircle, Clock, Trash2, 
//   ArrowLeft, BarChart3, RefreshCw, Sparkles,
//   AlertCircle, Eye, ExternalLink
// } from 'lucide-react';

// const OrganizerEventsPage = () => {
//   const { user, profile, loading } = useAuth();
//   const navigate = useNavigate();

//   const [events, setEvents] = useState([]);
//   const [filteredEvents, setFilteredEvents] = useState([]);
//   const [loadingEvents, setLoadingEvents] = useState(true);
//   const [deletingEventId, setDeletingEventId] = useState(null);
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState('');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedStatus, setSelectedStatus] = useState('');
//   const [selectedCategory, setSelectedCategory] = useState('');
//   const [categories, setCategories] = useState([]);
//   const [showFilters, setShowFilters] = useState(false);
//   const [stats, setStats] = useState({
//     total: 0,
//     pending: 0,
//     approved: 0,
//     rejected: 0
//   });

//   useEffect(() => {
//     if (!loading) fetchMyEvents();
//   }, [loading]);

//   useEffect(() => {
//     filterEvents();
//     calculateStats();
//   }, [events, searchTerm, selectedStatus, selectedCategory]);

//   const fetchMyEvents = async () => {
//     setLoadingEvents(true);
//     try {
//       let { data, error } = await supabase
//         .from('events')
//         .select('*')
//         .eq('organizer_id', user.id)
//         .order('created_at', { ascending: false });
      
//       if (error) throw error;
//       setEvents(data || []);
      
//       // Extract unique categories
//       const uniqueCategories = [...new Set(data?.map(event => event.category).filter(Boolean))];
//       setCategories(uniqueCategories.sort());
//     } catch (err) {
//       setError('Failed to load events');
//     } finally {
//       setLoadingEvents(false);
//     }
//   };

//   const filterEvents = () => {
//     let filtered = events;

//     if (searchTerm) {
//       filtered = filtered.filter(event =>
//         event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         event.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         event.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         event.description?.toLowerCase().includes(searchTerm.toLowerCase())
//       );
//     }

//     if (selectedStatus) {
//       filtered = filtered.filter(event => event.status === selectedStatus);
//     }

//     if (selectedCategory) {
//       filtered = filtered.filter(event => event.category === selectedCategory);
//     }

//     setFilteredEvents(filtered);
//   };

//   const calculateStats = () => {
//     const newStats = {
//       total: events.length,
//       pending: events.filter(e => e.status === 'pending').length,
//       approved: events.filter(e => e.status === 'approved').length,
//       rejected: events.filter(e => e.status === 'rejected').length
//     };
//     setStats(newStats);
//   };

//   const clearFilters = () => {
//     setSearchTerm('');
//     setSelectedStatus('');
//     setSelectedCategory('');
//     setShowFilters(false);
//   };

//   const deleteEvent = async (eventId) => {
//     if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
//       return;
//     }

//     setDeletingEventId(eventId);
//     setError('');
//     try {
//       const { error } = await supabase
//         .from('events')
//         .delete()
//         .eq('id', eventId)
//         .eq('organizer_id', user.id);

//       if (error) throw error;
      
//       setSuccess('Event deleted successfully!');
//       setEvents(events.filter(event => event.id !== eventId));
//     } catch (err) {
//       setError('Failed to delete event');
//     } finally {
//       setDeletingEventId(null);
//       setTimeout(() => setSuccess(''), 3000);
//     }
//   };

//   const handleViewDetails = (eventId) => {
//     navigate(`/events/${eventId}`);
//   };

//   const getStatusConfig = (status) => {
//     switch (status) {
//       case 'approved':
//         return { 
//           color: 'bg-purple-100 text-indigo-900',
//           icon: <CheckCircle className="w-3 h-3" />,
//           text: 'Approved'
//         };
//       case 'rejected':
//         return { 
//           color: 'bg-purple-100 text-indigo-900',
//           icon: <XCircle className="w-3 h-3" />,
//           text: 'Rejected'
//         };
//       default:
//         return { 
//           color: 'bg-purple-100 text-indigo-900',
//           icon: <Clock className="w-3 h-3" />,
//           text: 'Pending'
//         };
//     }
//   };

//   const formatDate = (dateString) => {
//     const date = new Date(dateString);
//     const now = new Date();
//     const isPast = date < now;
    
//     return {
//       formatted: date.toLocaleDateString('en-US', {
//         month: 'short',
//         day: 'numeric',
//         year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
//         hour: '2-digit',
//         minute: '2-digit'
//       }),
//       isPast
//     };
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-white mx-auto mb-4"></div>
//           <p className="text-lg text-white font-semibold">Loading...</p>
//         </div>
//       </div>
//     );
//   }

//   if (!user || profile?.role !== 'organizer') {
//     return <Navigate to="/dashboard" replace />;
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Hero Section - Matching Approval Page */}
//       <section className="bg-gradient-to-r from-indigo-900 via-purple-700 to-indigo-800 text-white">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
//             <div className="flex items-center space-x-4">
//               <button 
//                 onClick={() => navigate('/dashboard')} 
//                 className="inline-flex items-center text-white hover:text-purple-200 font-medium transition-colors duration-200 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/20"
//               >
//                 <ArrowLeft className="w-4 h-4 mr-1" /> 
//                 Dashboard
//               </button>

//               <div className="flex items-center space-x-3">
//                 <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
//                   <BarChart3 className="h-4 w-4 text-white" />
//                 </div>
//                 <div>
//                   <h1 className="text-xl sm:text-2xl font-bold">My Events</h1>
//                   <p className="text-purple-100 text-sm hidden sm:block">Organizer Dashboard</p>
//                 </div>
//               </div>
//             </div>

//             <div className="flex items-center space-x-4 mt-3 sm:mt-0">
//               <button
//                 onClick={fetchMyEvents}
//                 className="p-2 bg-white/10 backdrop-blur-sm rounded-lg hover:bg-white/20 transition-all duration-200 border border-white/20"
//                 title="Refresh events"
//               >
//                 <RefreshCw className="h-4 w-4" />
//               </button>
              
//               <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 border border-white/20">
//                 <div className="flex items-center space-x-2">
//                   <Eye className="h-4 w-4 text-white" />
//                   <div>
//                     <div className="text-lg font-bold text-white">{filteredEvents.length}</div>
//                     <div className="text-purple-200 text-xs">Showing</div>
//                   </div>
//                 </div>
//               </div>

//               <button
//                 onClick={() => navigate('/create-event')}
//                 className="inline-flex items-center bg-white/20 hover:bg-white/30 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 border border-white/20"
//               >
//                 <Plus className="w-4 h-4 mr-2" />
//                 <span className="hidden sm:inline">New Event</span>
//                 <span className="sm:hidden">New</span>
//               </button>
//             </div>
//           </div>

//           {/* Stats Cards - Matching Approval Page Style */}
//           <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
//             <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <div className="text-2xl font-bold text-white">{stats.total}</div>
//                   <div className="text-purple-200 text-sm">Total</div>
//                 </div>
//                 <BarChart3 className="h-8 w-8 text-white/70" />
//               </div>
//             </div>
            
//             <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <div className="text-2xl font-bold text-white">{stats.approved}</div>
//                   <div className="text-purple-200 text-sm">Approved</div>
//                 </div>
//                 <CheckCircle className="h-8 w-8 text-white/70" />
//               </div>
//             </div>
            
//             <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <div className="text-2xl font-bold text-white">{stats.pending}</div>
//                   <div className="text-purple-200 text-sm">Pending</div>
//                 </div>
//                 <Clock className="h-8 w-8 text-white/70" />
//               </div>
//             </div>
            
//             <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <div className="text-2xl font-bold text-white">{stats.rejected}</div>
//                   <div className="text-purple-200 text-sm">Rejected</div>
//                 </div>
//                 <XCircle className="h-8 w-8 text-white/70" />
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Search and Filter Section - Matching Approval Page */}
//       <section className="bg-white shadow-sm border-b border-gray-200">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
//           <div className="flex flex-col sm:flex-row gap-4">
//             {/* Search Bar */}
//             <div className="flex-1 relative">
//               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//               <input
//                 type="text"
//                 placeholder="Search your events..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
//               />
//             </div>

//             {/* Status Filter Pills */}
//             <div className="flex items-center space-x-2 overflow-x-auto">
//               <button
//                 onClick={() => setSelectedStatus(selectedStatus === 'pending' ? '' : 'pending')}
//                 className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
//                   selectedStatus === 'pending'
//                     ? 'bg-yellow-100 text-yellow-700 border border-yellow-200'
//                     : 'bg-gray-100 text-gray-600 hover:bg-yellow-50 border border-gray-200'
//                 }`}
//               >
//                 Pending ({stats.pending})
//               </button>
              
//               <button
//                 onClick={() => setSelectedStatus(selectedStatus === 'approved' ? '' : 'approved')}
//                 className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
//                   selectedStatus === 'approved'
//                     ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
//                     : 'bg-gray-100 text-gray-600 hover:bg-emerald-50 border border-gray-200'
//                 }`}
//               >
//                 Approved ({stats.approved})
//               </button>
//             </div>

//             {/* Filter Toggle */}
//             <button
//               onClick={() => setShowFilters(!showFilters)}
//               className={`inline-flex items-center px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${
//                 showFilters || selectedCategory
//                   ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
//                   : 'border-gray-300 text-gray-700 hover:bg-gray-50'
//               }`}
//             >
//               <Filter className="w-4 h-4 mr-2" />
//               Filters
//               {selectedCategory && (
//                 <span className="ml-2 bg-indigo-100 text-indigo-800 rounded-full px-2 py-1 text-xs">1</span>
//               )}
//             </button>

//             {/* Clear Filters */}
//             {(searchTerm || selectedStatus || selectedCategory) && (
//               <button
//                 onClick={clearFilters}
//                 className="inline-flex items-center px-4 py-2 text-gray-600 hover:text-red-600 text-sm font-medium transition-colors"
//               >
//                 <X className="w-4 h-4 mr-1" />
//                 Clear
//               </button>
//             )}
//           </div>

//           {/* Filter Panel */}
//           {showFilters && (
//             <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
//                   <select
//                     value={selectedCategory}
//                     onChange={(e) => setSelectedCategory(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
//                   >
//                     <option value="">All Categories</option>
//                     {categories.map(category => (
//                       <option key={category} value={category}>{category}</option>
//                     ))}
//                   </select>
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
//                   <select
//                     value={selectedStatus}
//                     onChange={(e) => setSelectedStatus(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
//                   >
//                     <option value="">All Statuses</option>
//                     <option value="pending">Pending</option>
//                     <option value="approved">Approved</option>
//                     <option value="rejected">Rejected</option>
//                   </select>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </section>

//       {/* Main Content */}
//       <section className="py-6 sm:py-8">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           {/* Alerts */}
//           {error && (
//             <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-400 rounded-r-xl">
//               <div className="flex items-center">
//                 <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
//                 <p className="text-red-700 font-medium">{error}</p>
//               </div>
//             </div>
//           )}
          
//           {success && (
//             <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-indigo-400 rounded-r-xl">
//               <div className="flex items-center">
//                 <CheckCircle className="w-5 h-5 text-indigo-400 mr-2" />
//                 <p className="text-indigo-700 font-medium">{success}</p>
//               </div>
//             </div>
//           )}

//           {/* Events Grid */}
//           <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
//             {loadingEvents ? (
//               <div className="col-span-full text-center py-16">
//                 <div className="animate-pulse">
//                   <div className="w-12 h-12 bg-gradient-to-r from-indigo-200 to-purple-200 rounded-full mx-auto mb-4"></div>
//                   <div className="text-indigo-600 font-semibold">Loading your events...</div>
//                 </div>
//               </div>
//             ) : filteredEvents.length === 0 ? (
//               <div className="col-span-full text-center py-16">
//                 <div className="w-16 h-16 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                   {events.length === 0 ? (
//                     <Plus className="h-8 w-8 text-indigo-500" />
//                   ) : (
//                     <Search className="h-8 w-8 text-indigo-500" />
//                   )}
//                 </div>
//                 <div className="text-indigo-600 text-xl font-bold mb-2">
//                   {events.length === 0 ? "Ready to Create Your First Event?" : "No Results Found"}
//                 </div>
//                 <p className="text-indigo-500 mb-6">
//                   {events.length === 0 
//                     ? "Start your journey by creating your first event." 
//                     : "Try adjusting your search or filters."
//                   }
//                 </p>
//                 {events.length === 0 && (
//                   <button
//                     onClick={() => navigate('/create-event')}
//                     className="inline-flex items-center bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
//                   >
//                     <Plus className="w-4 h-4 mr-2" />
//                     Create Your First Event
//                   </button>
//                 )}
//               </div>
//             ) : (
//               filteredEvents.map(event => {
//                 const dateInfo = formatDate(event.date_time);
//                 const statusConfig = getStatusConfig(event.status);
                
//                 return (
//                   <div 
//                     key={event.id} 
//                     className={`bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group hover:-translate-y-1 border border-gray-100 ${
//                       dateInfo.isPast ? 'opacity-100' : ''
//                     }`}
//                   >
//                     {/* Poster */}
//                     <div className="relative h-40 sm:h-48 overflow-hidden">
//                       {event.poster_url ? (
//                         <img 
//                           src={event.poster_url} 
//                           alt={event.title} 
//                           className="w-full h-full object-cover group-hover:scale-100 transition-transform duration-300" 
//                         />
//                       ) : (
//                         <div className="w-full h-full bg-gradient-to-br from-indigo-100 via-purple-100 to-indigo-50 flex items-center justify-center">
//                           <div className="text-indigo-400 text-center">
//                             <div className="text-3xl mb-2">📅</div>
//                             <p className="font-medium text-sm">No Poster</p>
//                           </div>
//                         </div>
//                       )}
                      
//                       {/* Category Badge */}
//                       {event.category && (
//                         <div className="absolute top-2 right-2">
//                           <span className="bg-white text-black px-2 py-1 rounded-full text-xs font-medium shadow-lg">
//                             {event.category}
//                           </span>
//                         </div>
//                       )}

//                       {/* Status Badge */}
//                       <div className="absolute top-2 left-2">
//                         <span className={`${statusConfig.color} px-2 py-1 rounded-full text-xs font-medium shadow-lg flex items-center`}>
//                           {statusConfig.icon}
//                           <span className="ml-1">{statusConfig.text}</span>
//                         </span>
//                       </div>

//                       {/* Past Event Overlay */}
//                       {dateInfo.isPast && (
//                         <div className="absolute bottom-2 left-2">
//                           <span className="bg-gray-800 text-white px-2 py-1 rounded-full text-xs font-medium">
//                             Past Event
//                           </span>
//                         </div>
//                       )}
//                     </div>

//                     {/* Content */}
//                     <div className="p-4 sm:p-5">
//                       <h2 className="text-lg font-bold text-indigo-900 mb-3 line-clamp-2 leading-tight transition-colors">
//                         {event.title}
//                       </h2>

//                       <div className="space-y-2 mb-4">
//                         <div className="flex items-center text-gray-600 text-sm">
//                           <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-2">
//                             <Calendar className="w-3 h-3 text-purple-600" />
//                           </div>
//                           <span className={`font-medium ${dateInfo.isPast ? 'text-gray-500' : ''}`}>
//                             {dateInfo.formatted}
//                           </span>
//                         </div>
                        
//                         <div className="flex items-center text-gray-600 text-sm">
//                           <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-2">
//                             <MapPin className="w-3 h-3 text-purple-600" />
//                           </div>
//                           <span className="font-medium truncate">{event.venue}</span>
//                         </div>
                        
//                         {event.max_participants && (
//                           <div className="flex items-center text-gray-600 text-sm">
//                             <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-2">
//                               <Users className="w-3 h-3 text-purple-600" />
//                             </div>
//                             <span className="font-medium">{event.max_participants} max</span>
//                           </div>
//                         )}
//                       </div>

//                       {event.description && (
//                         <p className="text-gray-700 text-sm mb-4 line-clamp-2 leading-relaxed">
//                           {event.description}
//                         </p>
//                       )}

//                       <div className="text-xs text-indigo-900 mb-4 font-medium bg-indigo-50 rounded-lg px-2 py-1 inline-block">
//                         Created {new Date(event.created_at).toLocaleDateString('en-US', {
//                           month: 'short',
//                           day: 'numeric'
//                         })}
//                       </div>

//                       {/* Action Buttons */}
//                       <div className="grid grid-cols-2 gap-3">
//                         {/* More Details Button */}
//                         <button
//                           onClick={() => handleViewDetails(event.id)}
//                           className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium rounded-xl py-2.5 text-sm transition-all duration-300 shadow-sm hover:shadow-md"
//                         >
//                           <div className="flex items-center justify-center">
//                             <ExternalLink className="w-4 h-4 mr-2" />
//                             More Details
//                           </div>
//                         </button>

//                         {/* Delete Button */}
//                         <button
//                           onClick={() => deleteEvent(event.id)}
//                           disabled={deletingEventId === event.id}
//                           className="bg-white border border-red-200 hover:border-red-300 hover:bg-red-50 text-red-600 font-medium rounded-xl py-2.5 text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
//                         >
//                           {deletingEventId === event.id ? (
//                             <div className="flex items-center justify-center">
//                               <div className="animate-spin rounded-full h-4 w-4 border-2 border-red-300 border-t-transparent mr-2"></div>
//                               Deleting...
//                             </div>
//                           ) : (
//                             <div className="flex items-center justify-center">
//                               <Trash2 className="w-4 h-4 mr-2" />
//                               Delete
//                             </div>
//                           )}
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })
//             )}
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// };

// export default OrganizerEventsPage;









import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import { Navigate, useNavigate } from 'react-router-dom';
import { 
  Plus, Calendar, MapPin, Users, Search, Filter, X, 
  CheckCircle, XCircle, Clock, Trash2, 
  ArrowLeft, BarChart3, RefreshCw, Sparkles,
  AlertCircle, Eye, ExternalLink
} from 'lucide-react';

const OrganizerEventsPage = () => {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [deletingEventId, setDeletingEventId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });

  useEffect(() => {
    if (!loading) fetchMyEvents();
  }, [loading]);

  useEffect(() => {
    filterEvents();
    calculateStats();
  }, [events, searchTerm, selectedStatus, selectedCategory]);

  const fetchMyEvents = async () => {
    setLoadingEvents(true);
    try {
      let { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('organizer_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setEvents(data || []);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(data?.map(event => event.category).filter(Boolean))];
      setCategories(uniqueCategories.sort());
    } catch (err) {
      setError('Failed to load events');
    } finally {
      setLoadingEvents(false);
    }
  };

  const filterEvents = () => {
    let filtered = events;

    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedStatus) {
      filtered = filtered.filter(event => event.status === selectedStatus);
    }

    if (selectedCategory) {
      filtered = filtered.filter(event => event.category === selectedCategory);
    }

    setFilteredEvents(filtered);
  };

  const calculateStats = () => {
    const newStats = {
      total: events.length,
      pending: events.filter(e => e.status === 'pending').length,
      approved: events.filter(e => e.status === 'approved').length,
      rejected: events.filter(e => e.status === 'rejected').length
    };
    setStats(newStats);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedStatus('');
    setSelectedCategory('');
    setShowFilters(false);
  };

  const deleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }

    setDeletingEventId(eventId);
    setError('');
    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', eventId)
        .eq('organizer_id', user.id);

      if (error) throw error;
      
      setSuccess('Event deleted successfully!');
      setEvents(events.filter(event => event.id !== eventId));
    } catch (err) {
      setError('Failed to delete event');
    } finally {
      setDeletingEventId(null);
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const handleViewDetails = (eventId) => {
    console.log('🔗 Navigating to event details:', `/events/${eventId}`);
    navigate(`/events/${eventId}`);
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'approved':
        return { 
          color: 'bg-green-100 text-green-800',
          icon: <CheckCircle className="w-3 h-3" />,
          text: 'Approved'
        };
      case 'rejected':
        return { 
          color: 'bg-red-100 text-red-800',
          icon: <XCircle className="w-3 h-3" />,
          text: 'Rejected'
        };
      default:
        return { 
          color: 'bg-yellow-100 text-yellow-800',
          icon: <Clock className="w-3 h-3" />,
          text: 'Pending'
        };
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const isPast = date < now;
    
    return {
      formatted: date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
        hour: '2-digit',
        minute: '2-digit'
      }),
      isPast
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-white mx-auto mb-4"></div>
          <p className="text-lg text-white font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || profile?.role !== 'organizer') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section - Matching Approval Page */}
      <section className="bg-gradient-to-r from-indigo-900 via-purple-700 to-indigo-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => navigate('/dashboard')} 
                className="inline-flex items-center text-white hover:text-purple-200 font-medium transition-colors duration-200 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/20"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> 
                Dashboard
              </button>

              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <BarChart3 className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">My Events</h1>
                  <p className="text-purple-100 text-sm hidden sm:block">Organizer Dashboard</p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4 mt-3 sm:mt-0">
              <button
                onClick={fetchMyEvents}
                className="p-2 bg-white/10 backdrop-blur-sm rounded-lg hover:bg-white/20 transition-all duration-200 border border-white/20"
                title="Refresh events"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 border border-white/20">
                <div className="flex items-center space-x-2">
                  <Eye className="h-4 w-4 text-white" />
                  <div>
                    <div className="text-lg font-bold text-white">{filteredEvents.length}</div>
                    <div className="text-purple-200 text-xs">Showing</div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate('/create-event')}
                className="inline-flex items-center bg-white/20 hover:bg-white/30 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 border border-white/20"
              >
                <Plus className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">New Event</span>
                <span className="sm:hidden">New</span>
              </button>
            </div>
          </div>

          {/* Stats Cards - Matching Approval Page Style */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-white">{stats.total}</div>
                  <div className="text-purple-200 text-sm">Total</div>
                </div>
                <BarChart3 className="h-8 w-8 text-white/70" />
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-white">{stats.approved}</div>
                  <div className="text-purple-200 text-sm">Approved</div>
                </div>
                <CheckCircle className="h-8 w-8 text-white/70" />
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-white">{stats.pending}</div>
                  <div className="text-purple-200 text-sm">Pending</div>
                </div>
                <Clock className="h-8 w-8 text-white/70" />
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-white">{stats.rejected}</div>
                  <div className="text-purple-200 text-sm">Rejected</div>
                </div>
                <XCircle className="h-8 w-8 text-white/70" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filter Section - Matching Approval Page */}
      <section className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search your events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
              />
            </div>

            {/* Status Filter Pills */}
            <div className="flex items-center space-x-2 overflow-x-auto">
              <button
                onClick={() => setSelectedStatus(selectedStatus === 'pending' ? '' : 'pending')}
                className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedStatus === 'pending'
                    ? 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-yellow-50 border border-gray-200'
                }`}
              >
                Pending ({stats.pending})
              </button>
              
              <button
                onClick={() => setSelectedStatus(selectedStatus === 'approved' ? '' : 'approved')}
                className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedStatus === 'approved'
                    ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-emerald-50 border border-gray-200'
                }`}
              >
                Approved ({stats.approved})
              </button>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${
                showFilters || selectedCategory
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {selectedCategory && (
                <span className="ml-2 bg-indigo-100 text-indigo-800 rounded-full px-2 py-1 text-xs">1</span>
              )}
            </button>

            {/* Clear Filters */}
            {(searchTerm || selectedStatus || selectedCategory) && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center px-4 py-2 text-gray-600 hover:text-red-600 text-sm font-medium transition-colors"
              >
                <X className="w-4 h-4 mr-1" />
                Clear
              </button>
            )}
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                  >
                    <option value="">All Categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <section className="py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Alerts */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-400 rounded-r-xl">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            </div>
          )}
          
          {success && (
            <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-indigo-400 rounded-r-xl">
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 text-indigo-400 mr-2" />
                <p className="text-indigo-700 font-medium">{success}</p>
              </div>
            </div>
          )}

          {/* Events Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {loadingEvents ? (
              <div className="col-span-full text-center py-16">
                <div className="animate-pulse">
                  <div className="w-12 h-12 bg-gradient-to-r from-indigo-200 to-purple-200 rounded-full mx-auto mb-4"></div>
                  <div className="text-indigo-600 font-semibold">Loading your events...</div>
                </div>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="col-span-full text-center py-16">
                <div className="w-16 h-16 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  {events.length === 0 ? (
                    <Plus className="h-8 w-8 text-indigo-500" />
                  ) : (
                    <Search className="h-8 w-8 text-indigo-500" />
                  )}
                </div>
                <div className="text-indigo-600 text-xl font-bold mb-2">
                  {events.length === 0 ? "Ready to Create Your First Event?" : "No Results Found"}
                </div>
                <p className="text-indigo-500 mb-6">
                  {events.length === 0 
                    ? "Start your journey by creating your first event." 
                    : "Try adjusting your search or filters."
                  }
                </p>
                {events.length === 0 && (
                  <button
                    onClick={() => navigate('/create-event')}
                    className="inline-flex items-center bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Event
                  </button>
                )}
              </div>
            ) : (
              filteredEvents.map(event => {
                const dateInfo = formatDate(event.date_time);
                const statusConfig = getStatusConfig(event.status);
                
                return (
                  <div 
                    key={event.id} 
                    className={`bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group hover:-translate-y-1 border border-gray-100 ${
                      dateInfo.isPast ? 'opacity-100' : ''
                    }`}
                  >
                    {/* Poster */}
                    <div className="relative h-40 sm:h-48 overflow-hidden">
                      {event.poster_url ? (
                        <img 
                          src={event.poster_url} 
                          alt={event.title} 
                          className="w-full h-full object-cover group-hover:scale-100 transition-transform duration-300" 
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-indigo-100 via-purple-100 to-indigo-50 flex items-center justify-center">
                          <div className="text-indigo-400 text-center">
                            <div className="text-3xl mb-2">📅</div>
                            <p className="font-medium text-sm">No Poster</p>
                          </div>
                        </div>
                      )}
                      
                      {/* Category Badge */}
                      {event.category && (
                        <div className="absolute top-2 right-2">
                          <span className="bg-white text-black px-2 py-1 rounded-full text-xs font-medium shadow-lg">
                            {event.category}
                          </span>
                        </div>
                      )}

                      {/* Status Badge */}
                      <div className="absolute top-2 left-2">
                        <span className={`${statusConfig.color} px-2 py-1 rounded-full text-xs font-medium shadow-lg flex items-center`}>
                          {statusConfig.icon}
                          <span className="ml-1">{statusConfig.text}</span>
                        </span>
                      </div>

                      {/* Past Event Overlay */}
                      {dateInfo.isPast && (
                        <div className="absolute bottom-2 left-2">
                          <span className="bg-gray-800 text-white px-2 py-1 rounded-full text-xs font-medium">
                            Past Event
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4 sm:p-5">
                      <h2 className="text-lg font-bold text-indigo-900 mb-3 line-clamp-2 leading-tight transition-colors">
                        {event.title}
                      </h2>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-gray-600 text-sm">
                          <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-2">
                            <Calendar className="w-3 h-3 text-purple-600" />
                          </div>
                          <span className={`font-medium ${dateInfo.isPast ? 'text-gray-500' : ''}`}>
                            {dateInfo.formatted}
                          </span>
                        </div>
                        
                        <div className="flex items-center text-gray-600 text-sm">
                          <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-2">
                            <MapPin className="w-3 h-3 text-purple-600" />
                          </div>
                          <span className="font-medium truncate">{event.venue}</span>
                        </div>
                        
                        {event.max_participants && (
                          <div className="flex items-center text-gray-600 text-sm">
                            <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-2">
                              <Users className="w-3 h-3 text-purple-600" />
                            </div>
                            <span className="font-medium">{event.max_participants} max</span>
                          </div>
                        )}
                      </div>

                      {event.description && (
                        <p className="text-gray-700 text-sm mb-4 line-clamp-2 leading-relaxed">
                          {event.description}
                        </p>
                      )}

                      <div className="text-xs text-indigo-900 mb-4 font-medium bg-indigo-50 rounded-lg px-2 py-1 inline-block">
                        Created {new Date(event.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>

                      {/* ✅ Action Buttons - Conditional More Details */}
                      <div className={`grid gap-3 ${event.status === 'approved' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        {/* ✅ Only show More Details for approved events */}
                        {event.status === 'approved' && (
                          <button
                            onClick={() => handleViewDetails(event.id)}
                            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium rounded-xl py-2.5 text-sm transition-all duration-300 shadow-sm hover:shadow-md"
                          >
                            <div className="flex items-center justify-center">
                              <ExternalLink className="w-4 h-4 mr-2" />
                              More Details
                            </div>
                          </button>
                        )}

                        {/* Delete Button - always show */}
                        <button
                          onClick={() => deleteEvent(event.id)}
                          disabled={deletingEventId === event.id}
                          className="bg-white border border-red-200 hover:border-red-300 hover:bg-red-50 text-red-600 font-medium rounded-xl py-2.5 text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                        >
                          {deletingEventId === event.id ? (
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-4 w-4 border-2 border-red-300 border-t-transparent mr-2"></div>
                              Deleting...
                            </div>
                          ) : (
                            <div className="flex items-center justify-center">
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </div>
                          )}
                        </button>
                      </div>

                      {/* ✅ Status message for non-approved events */}
                      {event.status !== 'approved' && (
                        <div className="mt-3 text-center p-2 bg-gray-50 rounded-lg">
                          <p className="text-xs text-gray-600">
                            {event.status === 'pending' 
                              ? 'Event details will be available after approval'
                              : event.status === 'rejected'
                              ? 'This event has been rejected'
                              : 'Event details are not available'
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default OrganizerEventsPage;
