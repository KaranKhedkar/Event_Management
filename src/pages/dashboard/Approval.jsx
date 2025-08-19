import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import { Navigate, useNavigate } from 'react-router-dom';
import { User, Calendar, MapPin, Tag, ArrowLeft, AlertCircle, CheckCircle, Sparkles, Shield, Eye, Search, Filter, X } from 'lucide-react';

const ModernApprovalPage = () => {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [processingEventId, setProcessingEventId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (!loading) fetchPendingEvents();
  }, [loading]);

  useEffect(() => {
    filterEvents();
  }, [events, searchTerm, selectedDepartment, selectedCategory]);

  const fetchPendingEvents = async () => {
    setLoadingEvents(true);
    try {
      let { data, error } = await supabase
        .from('events')
        .select(`*, organizer:organizer_id (full_name, email, department)`)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setEvents(data || []);
      
      // Extract unique departments and categories
      const uniqueDepartments = [...new Set(data?.map(event => event.organizer?.department).filter(Boolean))];
      const uniqueCategories = [...new Set(data?.map(event => event.category).filter(Boolean))];
      setDepartments(uniqueDepartments.sort());
      setCategories(uniqueCategories.sort());
    } catch (err) {
      setError('Failed to load events');
    } finally {
      setLoadingEvents(false);
    }
  };

  const filterEvents = () => {
    let filtered = events;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.organizer?.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by department
    if (selectedDepartment) {
      filtered = filtered.filter(event => event.organizer?.department === selectedDepartment);
    }

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(event => event.category === selectedCategory);
    }

    setFilteredEvents(filtered);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedDepartment('');
    setSelectedCategory('');
    setShowFilters(false);
  };

  const approve = async (id) => {
    setProcessingEventId(id);
    setError('');
    try {
      const { error } = await supabase
        .from('events')
        .update({ status: 'approved' })
        .eq('id', id);
      if (error) throw error;
      setSuccess('Event approved successfully!');
      setEvents(events.filter(event => event.id !== id));
    } catch (e) {
      setError('Approval failed');
    } finally {
      setProcessingEventId(null);
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const reject = async (id) => {
    setProcessingEventId(id);
    setError('');
    try {
      const { error } = await supabase
        .from('events')
        .update({ status: 'rejected' })
        .eq('id', id);
      if (error) throw error;
      setSuccess('Event rejected successfully!');
      setEvents(events.filter(event => event.id !== id));
    } catch (e) {
      setError('Rejection failed');
    } finally {
      setProcessingEventId(null);
      setTimeout(() => setSuccess(''), 3000);
    }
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

  if (!user || profile?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Compact Hero Section */}
      <section className="bg-gradient-to-r from-indigo-900 via-purple-700 to-indigo-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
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
                  <Shield className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">Event Approvals</h1>
                  <p className="text-purple-100 text-sm hidden sm:block">Admin Panel</p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4 mt-3 sm:mt-0">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 border border-white/20">
                <div className="flex items-center space-x-2">
                  <Eye className="h-4 w-4 text-white" />
                  <div>
                    <div className="text-lg font-bold text-white">{filteredEvents.length}</div>
                    <div className="text-purple-200 text-xs">Showing</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search events, organizers, venues..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${
                showFilters || selectedDepartment || selectedCategory
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {(selectedDepartment || selectedCategory) && (
                <span className="ml-2 bg-indigo-100 text-indigo-800 rounded-full px-2 py-1 text-xs">
                  {(selectedDepartment ? 1 : 0) + (selectedCategory ? 1 : 0)}
                </span>
              )}
            </button>

            {/* Clear Filters */}
            {(searchTerm || selectedDepartment || selectedCategory) && (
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <select
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                  >
                    <option value="">All Departments</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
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
                  <div className="text-indigo-600 font-semibold">Loading events...</div>
                </div>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="col-span-full text-center py-16">
                <div className="w-16 h-16 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  {events.length === 0 ? (
                    <Sparkles className="h-8 w-8 text-indigo-500" />
                  ) : (
                    <Search className="h-8 w-8 text-indigo-500" />
                  )}
                </div>
                <div className="text-indigo-600 text-xl font-bold mb-2">
                  {events.length === 0 ? "All Caught Up!" : "No Results Found"}
                </div>
                <p className="text-indigo-500">
                  {events.length === 0 
                    ? "No pending events to approve." 
                    : "Try adjusting your search or filters."
                  }
                </p>
              </div>
            ) : (
              filteredEvents.map(event => (
                <div 
                  key={event.id} 
                  className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group hover:-translate-y-1 border border-gray-100"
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
                          <div className="text-3xl mb-2">📋</div>
                          <p className="font-medium text-sm">No Poster</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Category Badge */}
                    {event.category && (
                      <div className="absolute top-2 right-2">
                        <span className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-2 py-1 rounded-full text-xs font-medium shadow-lg">
                          {event.category}
                        </span>
                      </div>
                    )}

                    {/* Status Indicator */}
                    <div className="absolute top-2 left-2">
                      <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-medium shadow-lg">
                        Pending
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4 sm:p-5">
                    <h2 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors">
                      {event.title}
                    </h2>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-gray-600 text-sm">
                        <div className="w-6 h-6 bg-indigo-100 rounded-lg flex items-center justify-center mr-2">
                          <User className="w-3 h-3 text-indigo-600" />
                        </div>
                        <div className="flex-1 truncate">
                          <span className="font-medium">{event.organizer?.full_name}</span>
                          {event.organizer?.department && (
                            <span className="text-gray-500 ml-1">• {event.organizer.department}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center text-gray-600 text-sm">
                        <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center mr-2">
                          <Calendar className="w-3 h-3 text-purple-600" />
                        </div>
                        <span className="font-medium">
                          {new Date(event.date_time).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-600 text-sm">
                        <div className="w-6 h-6 bg-indigo-100 rounded-lg flex items-center justify-center mr-2">
                          <MapPin className="w-3 h-3 text-indigo-600" />
                        </div>
                        <span className="font-medium truncate">{event.venue}</span>
                      </div>
                    </div>

                    <p className="text-gray-700 text-sm mb-4 line-clamp-2 leading-relaxed">
                      {event.description}
                    </p>

                    <div className="text-xs text-indigo-500 mb-4 font-medium bg-indigo-50 rounded-lg px-2 py-1 inline-block">
                      Submitted {new Date(event.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium rounded-xl py-2.5 text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                        onClick={() => approve(event.id)}
                        disabled={processingEventId === event.id}
                      >
                        {processingEventId === event.id ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                            Processing...
                          </div>
                        ) : (
                          <div className="flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </div>
                        )}
                      </button>
                      <button
                        className="flex-1 bg-white border border-gray-200 hover:border-red-300 hover:bg-red-50 text-gray-700 hover:text-red-600 font-medium rounded-xl py-2.5 text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                        onClick={() => reject(event.id)}
                        disabled={processingEventId === event.id}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ModernApprovalPage;