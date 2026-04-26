import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import { Plus, Calendar, MapPin, Users, Search, X, CheckCircle, XCircle, Clock, Trash2, ArrowLeft, Loader2, ExternalLink, AlertCircle, RefreshCw } from 'lucide-react';

const STATUS = {
  approved: { color: 'bg-green-100 text-green-700', Icon: CheckCircle, text: 'Approved' },
  rejected: { color: 'bg-red-100 text-red-700', Icon: XCircle, text: 'Rejected' },
  pending: { color: 'bg-amber-100 text-amber-700', Icon: Clock, text: 'Pending' },
};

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
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });

  useEffect(() => { if (!loading) fetchMyEvents(); }, [loading]);
  useEffect(() => { filterEvents(); calculateStats(); }, [events, searchTerm, selectedStatus]);

  const fetchMyEvents = async () => {
    setLoadingEvents(true);
    try {
      const { data, error } = await supabase.from('events').select('*').eq('organizer_id', user.id).order('created_at', { ascending: false });
      if (error) throw error;
      setEvents(data || []);
    } catch { setError('Failed to load events'); } finally { setLoadingEvents(false); }
  };

  const filterEvents = () => {
    let f = events;
    if (searchTerm) { const t = searchTerm.toLowerCase(); f = f.filter(e => e.title?.toLowerCase().includes(t) || e.venue?.toLowerCase().includes(t)); }
    if (selectedStatus) f = f.filter(e => e.status === selectedStatus);
    setFilteredEvents(f);
  };

  const calculateStats = () => setStats({
    total: events.length,
    pending: events.filter(e => e.status === 'pending').length,
    approved: events.filter(e => e.status === 'approved').length,
    rejected: events.filter(e => e.status === 'rejected').length,
  });

  const deleteEvent = async (eventId) => {
    if (!window.confirm('Delete this event? This cannot be undone.')) return;
    setDeletingEventId(eventId); setError('');
    try {
      const { error } = await supabase.from('events').delete().eq('id', eventId).eq('organizer_id', user.id);
      if (error) throw error;
      setSuccess('Event deleted.'); setEvents(prev => prev.filter(e => e.id !== eventId));
    } catch { setError('Failed to delete event'); } finally { setDeletingEventId(null); setTimeout(() => setSuccess(''), 3000); }
  };

  if (loading) return <div className="min-h-screen bg-stone-50 flex items-center justify-center"><Loader2 className="h-7 w-7 text-violet-700 animate-spin" /></div>;
  if (!user || profile?.role !== 'organizer') return <Navigate to="/dashboard" replace />;

  const isPast = (dt) => dt && new Date(dt) < new Date();

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 font-medium transition-colors"><ArrowLeft className="h-3.5 w-3.5" /> Dashboard</Link>
            <span className="text-stone-300">/</span>
            <h1 className="text-sm font-semibold text-stone-900">My Events</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchMyEvents} className="p-2 text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors" title="Refresh"><RefreshCw className="h-4 w-4" /></button>
            <button onClick={() => navigate('/create-event')} className="flex items-center gap-1.5 px-3 py-2 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors"><Plus className="h-4 w-4" /> New Event</button>
          </div>
        </div>
      </div>

      {(error || success) && (
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-4 space-y-2">
          {error && <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-lg"><AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" /><span className="text-sm text-red-600 flex-1">{error}</span><button onClick={() => setError('')} className="text-red-400 text-xs">✕</button></div>}
          {success && <div className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-lg"><CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" /><span className="text-sm text-green-700">{success}</span></div>}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[['Total', stats.total, ''], ['Approved', stats.approved, 'text-green-700'], ['Pending', stats.pending, 'text-amber-700'], ['Rejected', stats.rejected, 'text-red-600']].map(([label, val, cls]) => (
            <div key={label} className="bg-white border border-stone-200 rounded-xl p-4 text-center">
              <p className={`text-2xl font-bold ${cls || 'text-stone-900'}`}>{val}</p>
              <p className="text-xs text-stone-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Search + filter */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input type="text" placeholder="Search your events…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700" />
          </div>
          {['pending', 'approved', 'rejected'].map(s => (
            <button key={s} onClick={() => setSelectedStatus(selectedStatus === s ? '' : s)}
              className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors capitalize ${selectedStatus === s ? 'bg-violet-50 border-violet-300 text-violet-700' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'}`}>
              {s} ({stats[s]})
            </button>
          ))}
          {(searchTerm || selectedStatus) && (
            <button onClick={() => { setSearchTerm(''); setSelectedStatus(''); }} className="flex items-center gap-1.5 px-3 py-2 text-sm text-stone-500 hover:text-red-600 transition-colors"><X className="h-4 w-4" /> Clear</button>
          )}
        </div>

        {/* Cards */}
        {loadingEvents ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="h-7 w-7 text-violet-700 animate-spin" /></div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4"><Calendar className="h-7 w-7 text-stone-400" /></div>
            <p className="text-base font-semibold text-stone-700">{events.length === 0 ? 'No events yet' : 'No results'}</p>
            <p className="text-sm text-stone-400 mt-1 mb-5">{events.length === 0 ? 'Create your first event to get started.' : 'Try adjusting your filters.'}</p>
            {events.length === 0 && <button onClick={() => navigate('/create-event')} className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors"><Plus className="h-4 w-4" /> Create Event</button>}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredEvents.map(event => {
              const st = STATUS[event.status] || STATUS.pending;
              const past = isPast(event.date_time);
              return (
                <div key={event.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col">
                  <div className="relative h-40 bg-stone-100">
                    {event.poster_url ? <img src={event.poster_url} alt={event.title} className="w-full h-full object-cover" loading="lazy" /> : <div className="w-full h-full flex items-center justify-center"><Calendar className="h-10 w-10 text-stone-300" /></div>}
                    <span className={`absolute top-2.5 left-2.5 flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md ${st.color}`}><st.Icon className="h-3 w-3" />{st.text}</span>
                    {past && <span className="absolute bottom-2.5 left-2.5 bg-stone-700 text-white text-xs font-semibold px-2 py-0.5 rounded-md">Ended</span>}
                    {event.category && <span className="absolute top-2.5 right-2.5 bg-white/90 text-stone-700 text-xs font-semibold px-2 py-0.5 rounded-md border border-stone-200">{event.category}</span>}
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h2 className="text-sm font-bold text-stone-900 mb-2 line-clamp-2">{event.title}</h2>
                    <div className="space-y-1.5 text-xs text-stone-500 mb-3">
                      <div className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 flex-shrink-0" /><span>{new Date(event.date_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span></div>
                      <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 flex-shrink-0" /><span className="truncate">{event.venue}</span></div>
                      {event.max_participants && <div className="flex items-center gap-2"><Users className="h-3.5 w-3.5 flex-shrink-0" /><span>{event.max_participants} max</span></div>}
                    </div>
                    {event.status !== 'approved' && (
                      <p className="text-xs text-stone-400 bg-stone-50 rounded-lg px-3 py-2 mb-3 mt-auto">
                        {event.status === 'pending' ? 'Awaiting admin review' : 'This event was rejected'}
                      </p>
                    )}
                    <div className={`grid gap-2 mt-auto ${event.status === 'approved' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {event.status === 'approved' && (
                        <button onClick={() => navigate(`/events/${event.id}`)} className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold rounded-lg transition-colors">
                          <ExternalLink className="h-3.5 w-3.5" /> View
                        </button>
                      )}
                      <button onClick={() => deleteEvent(event.id)} disabled={deletingEventId === event.id}
                        className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-white border border-stone-200 hover:border-red-300 hover:bg-red-50 hover:text-red-600 text-stone-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50">
                        {deletingEventId === event.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Trash2 className="h-3.5 w-3.5" /> Delete</>}
                      </button>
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

export default OrganizerEventsPage;
