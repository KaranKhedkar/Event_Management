import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import { Navigate, Link } from 'react-router-dom';
import { User, Calendar, MapPin, ArrowLeft, AlertCircle, CheckCircle, Shield, Search, X, Loader2, CheckSquare, Ban } from 'lucide-react';

const ModernApprovalPage = () => {
  const { user, profile, loading } = useAuth();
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

  useEffect(() => { if (!loading) fetchPendingEvents(); }, [loading]);
  useEffect(() => { filterEvents(); }, [events, searchTerm, selectedDepartment, selectedCategory]);

  const fetchPendingEvents = async () => {
    setLoadingEvents(true);
    try {
      const { data, error } = await supabase
        .from('events').select(`*, organizer:organizer_id (full_name, email, department)`)
        .eq('status', 'pending').order('created_at', { ascending: false });
      if (error) throw error;
      setEvents(data || []);
      setDepartments([...new Set(data?.map(e => e.organizer?.department).filter(Boolean))].sort());
      setCategories([...new Set(data?.map(e => e.category).filter(Boolean))].sort());
    } catch { setError('Failed to load events'); } finally { setLoadingEvents(false); }
  };

  const filterEvents = () => {
    let f = events;
    if (searchTerm) { const t = searchTerm.toLowerCase(); f = f.filter(e => e.title?.toLowerCase().includes(t) || e.organizer?.full_name?.toLowerCase().includes(t) || e.venue?.toLowerCase().includes(t)); }
    if (selectedDepartment) f = f.filter(e => e.organizer?.department === selectedDepartment);
    if (selectedCategory) f = f.filter(e => e.category === selectedCategory);
    setFilteredEvents(f);
  };

  const approve = async (id) => {
    setProcessingEventId(id); setError('');
    try {
      const { error } = await supabase.from('events').update({ status: 'approved' }).eq('id', id);
      if (error) throw error;
      setSuccess('Event approved!'); setEvents(prev => prev.filter(e => e.id !== id));
    } catch { setError('Approval failed'); } finally { setProcessingEventId(null); setTimeout(() => setSuccess(''), 3000); }
  };

  const reject = async (id) => {
    setProcessingEventId(id); setError('');
    try {
      const { error } = await supabase.from('events').update({ status: 'rejected' }).eq('id', id);
      if (error) throw error;
      setSuccess('Event rejected.'); setEvents(prev => prev.filter(e => e.id !== id));
    } catch { setError('Rejection failed'); } finally { setProcessingEventId(null); setTimeout(() => setSuccess(''), 3000); }
  };

  if (loading) return <div className="min-h-screen bg-stone-50 flex items-center justify-center"><Loader2 className="h-7 w-7 text-violet-700 animate-spin" /></div>;
  if (!user || profile?.role !== 'admin') return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 font-medium transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
            </Link>
            <span className="text-stone-300">/</span>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-violet-700" />
              <h1 className="text-sm font-semibold text-stone-900">Pending Approvals</h1>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-amber-100 text-amber-700 rounded-md">{filteredEvents.length} pending</span>
        </div>
      </div>

      {(error || success) && (
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-4 space-y-2">
          {error && <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-lg"><AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" /><span className="text-sm text-red-600 flex-1">{error}</span><button onClick={() => setError('')} className="text-red-400 text-xs">✕</button></div>}
          {success && <div className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-lg"><CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" /><span className="text-sm text-green-700">{success}</span></div>}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input type="text" placeholder="Search events, organizers…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700" />
          </div>
          <select value={selectedDepartment} onChange={e => setSelectedDepartment(e.target.value)} className="px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-violet-700">
            <option value="">All Departments</option>{departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className="px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-violet-700">
            <option value="">All Categories</option>{categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {(searchTerm || selectedDepartment || selectedCategory) && (
            <button onClick={() => { setSearchTerm(''); setSelectedDepartment(''); setSelectedCategory(''); }} className="flex items-center gap-1.5 px-3 py-2 text-sm text-stone-500 hover:text-red-600 transition-colors">
              <X className="h-4 w-4" /> Clear
            </button>
          )}
        </div>

        {loadingEvents ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-7 w-7 text-violet-700 animate-spin" /></div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4"><CheckSquare className="h-7 w-7 text-stone-400" /></div>
            <p className="text-base font-semibold text-stone-700">{events.length === 0 ? 'All caught up!' : 'No results'}</p>
            <p className="text-sm text-stone-400 mt-1">{events.length === 0 ? 'No pending events to review.' : 'Try adjusting your filters.'}</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredEvents.map(event => (
              <div key={event.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col">
                <div className="relative h-44 bg-stone-100">
                  {event.poster_url ? <img src={event.poster_url} alt={event.title} className="w-full h-full object-cover" loading="lazy" /> : <div className="w-full h-full flex items-center justify-center"><Calendar className="h-10 w-10 text-stone-300" /></div>}
                  <span className="absolute top-2.5 left-2.5 bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-md">Pending</span>
                  {event.category && <span className="absolute top-2.5 right-2.5 bg-white/90 text-stone-700 text-xs font-semibold px-2 py-0.5 rounded-md border border-stone-200">{event.category}</span>}
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h2 className="text-sm font-bold text-stone-900 mb-3 line-clamp-2">{event.title}</h2>
                  <div className="space-y-1.5 mb-3 text-xs text-stone-500">
                    <div className="flex items-center gap-2"><User className="h-3.5 w-3.5 flex-shrink-0" /><span className="font-medium text-stone-700">{event.organizer?.full_name}</span>{event.organizer?.department && <span>· {event.organizer.department}</span>}</div>
                    <div className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 flex-shrink-0" /><span>{new Date(event.date_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span></div>
                    <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 flex-shrink-0" /><span className="truncate">{event.venue}</span></div>
                  </div>
                  {event.description && <p className="text-xs text-stone-500 leading-relaxed mb-3 line-clamp-2">{event.description}</p>}
                  <p className="text-[10px] text-stone-400 mb-4 mt-auto">Submitted {new Date(event.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                  <div className="flex gap-2">
                    <button onClick={() => approve(event.id)} disabled={processingEventId === event.id}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50">
                      {processingEventId === event.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><CheckCircle className="h-3.5 w-3.5" /> Approve</>}
                    </button>
                    <button onClick={() => reject(event.id)} disabled={processingEventId === event.id}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 bg-white border border-stone-200 hover:border-red-300 hover:bg-red-50 hover:text-red-600 text-stone-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50">
                      <Ban className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ModernApprovalPage;
