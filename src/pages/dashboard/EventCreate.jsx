import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import { Link, useNavigate } from 'react-router-dom';
import {
  Upload, X, Calendar, MapPin, Users, Tag, ChevronRight, ChevronLeft,
  CheckCircle, FileImage, AlertCircle, ArrowLeft, Loader2,
} from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Event Details', desc: 'Basic information' },
  { id: 2, title: 'Poster', desc: 'Upload artwork' },
  { id: 3, title: 'Review', desc: 'Confirm & create' },
];

const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Academic', 'Workshop', 'Seminar', 'Competition', 'Other'];

const EventCreate = () => {
  const { user, profile, isOrganizer, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({ title: '', description: '', date_time: '', venue: '', department: '', category: '', max_participants: '' });
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please select an image file.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('File must be under 5 MB.'); return; }
    setPosterFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setPosterPreview(e.target.result);
    reader.readAsDataURL(file);
    setError('');
  };

  const removePoster = () => { setPosterFile(null); setPosterPreview(null); };

  const uploadPoster = async () => {
    if (!posterFile) return null;
    const ext = posterFile.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(7)}.${ext}`;
    const { error } = await supabase.storage.from('posters').upload(fileName, posterFile);
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage.from('posters').getPublicUrl(fileName);
    return publicUrl;
  };

  const handleSubmit = async () => {
    if (currentStep !== 3) return;
    setLoading(true); setError(''); setSuccess('');
    try {
      if (!formData.title || !formData.date_time || !formData.venue) throw new Error('Please fill in all required fields.');
      const poster_url = posterFile ? await uploadPoster() : null;
      const { error } = await supabase.from('events').insert([{
        ...formData, organizer_id: user.id, poster_url,
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
        department: formData.department || null, category: formData.category || null, description: formData.description || null,
      }]).select();
      if (error) throw error;
      setSuccess('Event submitted! It will go live once approved by admin.');
      setFormData({ title: '', description: '', date_time: '', venue: '', department: '', category: '', max_participants: '' });
      setPosterFile(null); setPosterPreview(null); setCurrentStep(1);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  const canProceed = () => currentStep === 1 ? (formData.title && formData.date_time && formData.venue) : true;

  if (authLoading) return <div className="min-h-screen bg-stone-50 flex items-center justify-center"><Loader2 className="h-7 w-7 text-violet-700 animate-spin" /></div>;

  if (!isOrganizer) return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
      <div className="bg-white border border-stone-200 rounded-xl p-8 text-center max-w-sm">
        <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4"><AlertCircle className="h-6 w-6 text-red-500" /></div>
        <h2 className="text-lg font-bold text-stone-900 mb-2">Access Denied</h2>
        <p className="text-sm text-stone-500 mb-1">Only organizers can create events.</p>
        <p className="text-xs text-stone-400 mb-5">Your role: <span className="font-semibold text-stone-600">{profile?.role || '—'}</span></p>
        <button onClick={() => navigate('/dashboard')} className="px-4 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors">Go to Dashboard</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-6 lg:px-8 py-4 flex items-center gap-3">
          <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 font-medium transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
          </Link>
          <span className="text-stone-300">/</span>
          <h1 className="text-sm font-semibold text-stone-900">Create Event</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 lg:px-8 py-8">
        {/* Step indicator */}
        <div className="flex items-center mb-8">
          {STEPS.map((step, idx) => (
            <React.Fragment key={step.id}>
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  currentStep > step.id ? 'bg-violet-700 text-white' : currentStep === step.id ? 'bg-violet-700 text-white ring-4 ring-violet-100' : 'bg-stone-100 text-stone-400'}`}>
                  {currentStep > step.id ? <CheckCircle className="h-4 w-4" /> : step.id}
                </div>
                <div className="hidden sm:block">
                  <p className={`text-xs font-semibold ${currentStep >= step.id ? 'text-stone-900' : 'text-stone-400'}`}>{step.title}</p>
                  <p className="text-[10px] text-stone-400">{step.desc}</p>
                </div>
              </div>
              {idx < STEPS.length - 1 && <div className={`flex-1 h-px mx-3 transition-colors ${currentStep > step.id ? 'bg-violet-700' : 'bg-stone-200'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Alerts */}
        {error && (
          <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-lg mb-5">
            <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-600 flex-1">{error}</span>
            <button onClick={() => setError('')} className="text-red-400 text-xs">✕</button>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-lg mb-5">
            <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
            <span className="text-sm text-green-700">{success}</span>
          </div>
        )}

        {/* Card */}
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="p-6 sm:p-8">

            {/* ── Step 1: Details ── */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-base font-bold text-stone-900">Event Details</h2>
                  <p className="text-sm text-stone-400 mt-0.5">Fill in the key information about your event.</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Event Title <span className="text-red-500">*</span></label>
                  <input type="text" name="title" value={formData.title} onChange={handleChange} placeholder="Enter event title"
                    className="w-full px-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} rows={3} placeholder="Tell attendees what to expect…"
                    className="w-full px-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors resize-none" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Date & Time <span className="text-red-500">*</span></label>
                    <input type="datetime-local" name="date_time" value={formData.date_time} onChange={handleChange}
                      className="w-full px-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Venue <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                      <input type="text" name="venue" value={formData.venue} onChange={handleChange} placeholder="Where will it happen?"
                        className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Department</label>
                    <input type="text" name="department" value={formData.department} onChange={handleChange} placeholder="e.g. Computer Science"
                      className="w-full px-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Category</label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                      <select name="category" value={formData.category} onChange={handleChange}
                        className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors appearance-none">
                        <option value="">Select</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Max Participants</label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                      <input type="number" name="max_participants" value={formData.max_participants} onChange={handleChange} min="1" placeholder="Unlimited"
                        className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 2: Poster ── */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-base font-bold text-stone-900">Event Poster</h2>
                  <p className="text-sm text-stone-400 mt-0.5">Optional — add a visual to attract more attendees.</p>
                </div>
                {!posterPreview ? (
                  <label htmlFor="poster-upload" className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-stone-200 rounded-xl p-10 cursor-pointer hover:border-violet-400 hover:bg-violet-50/30 transition-colors">
                    <div className="w-12 h-12 bg-violet-50 rounded-full flex items-center justify-center"><Upload className="h-5 w-5 text-violet-700" /></div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-stone-700">Click to upload poster</p>
                      <p className="text-xs text-stone-400 mt-0.5">PNG, JPG up to 5 MB · Recommended 1080×1080 px</p>
                    </div>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="poster-upload" />
                  </label>
                ) : (
                  <div className="relative rounded-xl overflow-hidden">
                    <img src={posterPreview} alt="Poster preview" className="w-full h-72 object-cover" />
                    <button type="button" onClick={removePoster}
                      className="absolute top-3 right-3 w-8 h-8 bg-red-500/90 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                    <div className="absolute bottom-3 left-3 bg-black/60 text-white text-xs rounded-lg px-3 py-1.5">
                      {posterFile?.name} · {(posterFile?.size / 1024 / 1024).toFixed(2)} MB
                    </div>
                  </div>
                )}
                <div className="bg-stone-50 border border-stone-200 rounded-lg p-4">
                  <p className="text-xs font-semibold text-stone-600 mb-2">Poster tips</p>
                  <ul className="space-y-1 text-xs text-stone-500">
                    <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-green-500 flex-shrink-0" /> Use high-quality images for better engagement</li>
                    <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-green-500 flex-shrink-0" /> Include event date, time, and key details in the artwork</li>
                    <li className="flex items-center gap-2"><CheckCircle className="h-3.5 w-3.5 text-green-500 flex-shrink-0" /> Square format (1080×1080 px) works best for sharing</li>
                  </ul>
                </div>
              </div>
            )}

            {/* ── Step 3: Review ── */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-base font-bold text-stone-900">Review & Create</h2>
                  <p className="text-sm text-stone-400 mt-0.5">Check everything before submitting.</p>
                </div>
                <div className="grid lg:grid-cols-2 gap-5">
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wide border-b border-stone-100 pb-2">Event Details</h3>
                    {[
                      ['Title', formData.title],
                      ['Date & Time', formData.date_time ? new Date(formData.date_time).toLocaleString() : '—'],
                      ['Venue', formData.venue],
                      formData.department && ['Department', formData.department],
                      formData.category && ['Category', formData.category],
                      formData.max_participants && ['Max Participants', formData.max_participants],
                    ].filter(Boolean).map(([label, val]) => (
                      <div key={label}>
                        <p className="text-[10px] font-semibold text-stone-400 uppercase tracking-wide">{label}</p>
                        <p className="text-sm text-stone-800 font-medium mt-0.5">{val}</p>
                      </div>
                    ))}
                    {formData.description && (
                      <div>
                        <p className="text-[10px] font-semibold text-stone-400 uppercase tracking-wide">Description</p>
                        <p className="text-sm text-stone-600 mt-0.5 leading-relaxed">{formData.description}</p>
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wide border-b border-stone-100 pb-2 mb-3">Poster</h3>
                    {posterPreview
                      ? <img src={posterPreview} alt="Poster" className="w-full h-52 object-cover rounded-lg border border-stone-200" />
                      : <div className="w-full h-52 bg-stone-50 border border-stone-200 rounded-lg flex items-center justify-center"><FileImage className="h-10 w-10 text-stone-300" /></div>
                    }
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-violet-50 border border-violet-200 rounded-lg p-4">
                  <CheckCircle className="h-4 w-4 text-violet-700 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-violet-800">Your event will be reviewed by an admin before going live. This usually takes 24–48 hours.</p>
                </div>
              </div>
            )}
          </div>

          {/* Navigation footer */}
          <div className="px-6 sm:px-8 py-4 border-t border-stone-100 bg-stone-50 flex items-center justify-between">
            <button type="button" onClick={() => setCurrentStep(s => s - 1)} disabled={currentStep === 1}
              className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:text-stone-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>

            {currentStep < 3 ? (
              <button type="button" onClick={() => setCurrentStep(s => s + 1)} disabled={!canProceed()}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                Next <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" onClick={handleSubmit} disabled={loading}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating…</> : <><CheckCircle className="h-4 w-4" /> Create Event</>}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventCreate;
