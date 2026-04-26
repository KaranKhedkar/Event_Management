import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import { Camera, Upload, Trash2, X, Image as ImageIcon, RefreshCw, AlertCircle, ZoomIn, Clock } from 'lucide-react';

const EventPhotos = ({ eventId, user, isOrganizer }) => {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    fetchPhotos();
    const cleanup = setupRealtimeSubscription();
    return cleanup;
  }, [eventId]);

  const fetchPhotos = async () => {
    try {
      setLoading(true); setError('');
      const { data, error } = await supabase.from('event_photos').select(`*, profiles:uploaded_by(full_name, role, department)`).eq('event_id', eventId).order('created_at', { ascending: false });
      if (error) throw error;
      setPhotos(data || []);
    } catch (err) { setError(`Failed to load photos: ${err.message}`); } finally { setLoading(false); }
  };

  const setupRealtimeSubscription = () => {
    const subscription = supabase.channel(`event_photos_${eventId}`).on('postgres_changes', { event: '*', schema: 'public', table: 'event_photos', filter: `event_id=eq.${eventId}` }, () => fetchPhotos()).subscribe();
    return () => subscription.unsubscribe();
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      if (file.size > 5 * 1024 * 1024) return setError('File size must be less than 5MB');
      setSelectedFile(file); setError('');
    } else setError('Please select a valid image file (JPG, PNG, GIF, etc.)');
  };

  const uploadPhoto = async () => {
    if (!selectedFile || !isOrganizer) return;
    setUploading(true); setError('');
    try {
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${eventId}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('Event_Photo').upload(fileName, selectedFile, { cacheControl: '3600', upsert: false });
      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);
      const { data: urlData } = supabase.storage.from('Event_Photo').getPublicUrl(fileName);
      if (!urlData.publicUrl) throw new Error('Failed to get public URL');
      const { data: insertData, error: insertError } = await supabase.from('event_photos').insert([{ event_id: eventId, photo_url: urlData.publicUrl, caption: caption.trim() || null, uploaded_by: user.id }]).select(`*, profiles:uploaded_by(full_name, role, department)`).single();
      if (insertError) { await supabase.storage.from('Event_Photo').remove([fileName]); throw new Error(`Database error: ${insertError.message}`); }
      setPhotos(prev => [insertData, ...prev]);
      setSelectedFile(null); setCaption(''); document.getElementById('photo-input').value = '';
    } catch (err) { setError(`Failed to upload photo: ${err.message}`); } finally { setUploading(false); }
  };

  const deletePhoto = async (photoId) => {
    if (!window.confirm('Are you sure you want to delete this photo?')) return;
    try {
      const photoToDelete = photos.find(p => p.id === photoId);
      setPhotos(prev => prev.filter(photo => photo.id !== photoId));
      const { error } = await supabase.from('event_photos').delete().eq('id', photoId).eq('uploaded_by', user.id);
      if (error) { fetchPhotos(); throw error; }
      if (photoToDelete?.photo_url) {
        const filePath = photoToDelete.photo_url.split('/').slice(-2).join('/');
        await supabase.storage.from('Event_Photo').remove([filePath]);
      }
    } catch (err) { setError('Failed to delete photo'); }
  };

  const PhotoImage = ({ photo, onClick }) => {
    const [imageLoading, setImageLoading] = useState(true);
    const [imageError, setImageError] = useState(false);
    return (
      <div className="aspect-[4/3] overflow-hidden rounded-lg bg-stone-100 relative group border border-stone-200">
        {imageLoading && !imageError && (
          <div className="absolute inset-0 flex items-center justify-center bg-stone-50"><RefreshCw className="h-5 w-5 animate-spin text-stone-400" /></div>
        )}
        {imageError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-50 text-red-400">
            <ImageIcon className="h-6 w-6 mb-1" />
            <span className="text-[10px] font-medium">Failed to load</span>
          </div>
        )}
        {!imageError && (
          <img src={photo.photo_url} alt={photo.caption || 'Event photo'} loading="lazy"
            className={`w-full h-full object-cover transition-all duration-300 ${imageLoading ? 'opacity-0' : 'opacity-100'}`}
            onClick={onClick} onLoad={() => { setImageLoading(false); setImageError(false); }} onError={() => { setImageLoading(false); setImageError(true); }}
          />
        )}
      </div>
    );
  };

  const PhotoModal = ({ photo, onClose }) => (
    <div className="fixed inset-0 bg-stone-900/95 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="relative max-w-4xl w-full bg-stone-900 rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="text-white">
            <h3 className="font-semibold text-sm">By {photo.profiles?.full_name || 'Unknown'}</h3>
            <p className="text-xs text-stone-400">{new Date(photo.created_at).toLocaleDateString()}</p>
          </div>
          <button onClick={onClose} className="p-2 bg-white/10 rounded-lg text-stone-300 hover:text-white hover:bg-white/20 transition-colors"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 min-h-0 bg-black/50 p-4 flex items-center justify-center">
          <img src={photo.photo_url} alt={photo.caption || 'Event photo'} className="max-w-full max-h-full object-contain rounded-lg" />
        </div>
        {photo.caption && (
          <div className="p-4 border-t border-white/10 bg-stone-900/80">
            <p className="text-sm text-stone-300">{photo.caption}</p>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) return <div className="bg-white rounded-xl border border-stone-200 p-8 flex items-center justify-center"><RefreshCw className="h-6 w-6 text-violet-700 animate-spin" /></div>;

  return (
    <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center text-violet-700">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900">Event Gallery</h2>
            <p className="text-xs text-stone-500">{photos.length} photos captured</p>
          </div>
        </div>
      </div>

      {/* Upload Section for Organizers */}
      {isOrganizer && (
        <div className="p-6 border-b border-stone-200 bg-stone-50/30">
          <div className="max-w-2xl">
            {error && <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-xs text-red-600"><AlertCircle className="h-4 w-4" />{error}</div>}
            
            <div className="flex items-start gap-4">
              <div className="w-32 flex-shrink-0">
                <input id="photo-input" type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
                <label htmlFor="photo-input" className="cursor-pointer flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed border-stone-300 hover:border-violet-400 bg-white hover:bg-violet-50 transition-colors text-center p-2">
                  <Upload className="h-5 w-5 text-stone-400 mb-1" />
                  <span className="text-[10px] font-semibold text-stone-600 leading-tight">Choose Photo</span>
                </label>
              </div>
              <div className="flex-1 space-y-3">
                <textarea placeholder="Write a caption..." value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-violet-700 focus:ring-1 focus:ring-violet-700 resize-none h-[72px]" />
                <div className="flex items-center justify-between">
                  <div className="text-xs text-stone-500 truncate max-w-[200px]">{selectedFile?.name || 'No file selected'}</div>
                  <button onClick={uploadPhoto} disabled={uploading || !selectedFile} className="bg-violet-700 hover:bg-violet-800 disabled:bg-stone-300 text-white px-4 py-1.5 rounded-md text-sm font-semibold flex items-center gap-1.5 transition-colors">
                    {uploading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />} Upload
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Grid */}
      <div className="p-6">
        {photos.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <ImageIcon className="h-6 w-6 text-stone-400" />
            </div>
            <h3 className="text-sm font-bold text-stone-900 mb-1">No Photos Yet</h3>
            <p className="text-xs text-stone-500">{isOrganizer ? 'Upload the first photo to start the gallery.' : 'Check back later for event photos.'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <div key={photo.id} className="relative group cursor-pointer" onClick={() => setSelectedPhoto(photo)}>
                <PhotoImage photo={photo} />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-stone-900/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex flex-col justify-between p-2.5">
                  <div className="flex justify-end">
                    {isOrganizer && photo.uploaded_by === user?.id && (
                      <button onClick={(e) => { e.stopPropagation(); deletePhoto(photo.id); }} className="p-1.5 bg-red-500/90 text-white rounded hover:bg-red-600 transition-colors">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="text-white flex items-center justify-center h-full">
                    <ZoomIn className="h-6 w-6 opacity-75 group-hover:scale-110 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedPhoto && <PhotoModal photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />}
    </div>
  );
};

export default EventPhotos;
