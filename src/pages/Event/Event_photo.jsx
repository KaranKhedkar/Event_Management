import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import {
  Camera,
  Upload,
  Trash2,
  X,
  Plus,
  Image,
  RefreshCw,
  AlertCircle,
  Eye,
  Sparkles,
  Users,
  Clock,
  Heart,
  Download,
  ZoomIn
} from 'lucide-react';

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
      setLoading(true);
      setError('');

      const { data, error } = await supabase
        .from('event_photos')
        .select(`
          *,
          profiles:uploaded_by(full_name, role, department)
        `)
        .eq('event_id', eventId)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setPhotos(data || []);
    } catch (err) {
      setError(`Failed to load photos: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const subscription = supabase
      .channel(`event_photos_${eventId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'event_photos',
          filter: `event_id=eq.${eventId}`,
        },
        (payload) => {
          fetchPhotos();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    
    if (file && file.type.startsWith('image/')) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      
      setSelectedFile(file);
      setError('');
    } else {
      setError('Please select a valid image file (JPG, PNG, GIF, etc.)');
    }
  };

  const uploadPhoto = async () => {
    if (!selectedFile || !isOrganizer) {
      return;
    }

    setUploading(true);
    setError('');

    try {
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${eventId}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('Event_Photo')
        .upload(fileName, selectedFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw new Error(`Upload failed: ${uploadError.message}`);
      }

      const { data: urlData } = supabase.storage
        .from('Event_Photo')
        .getPublicUrl(fileName);

      const publicUrl = urlData.publicUrl;

      if (!publicUrl) {
        throw new Error('Failed to get public URL for uploaded file');
      }

      const photoData = {
        event_id: eventId,
        photo_url: publicUrl,
        caption: caption.trim() || null,
        uploaded_by: user.id
      };

      const { data: insertData, error: insertError } = await supabase
        .from('event_photos')
        .insert([photoData])
        .select(`
          *,
          profiles:uploaded_by(full_name, role, department)
        `)
        .single();

      if (insertError) {
        await supabase.storage.from('Event_Photo').remove([fileName]);
        throw new Error(`Database error: ${insertError.message}`);
      }

      setPhotos(prev => [insertData, ...prev]);

      setSelectedFile(null);
      setCaption('');
      document.getElementById('photo-input').value = '';
      
    } catch (err) {
      setError(`Failed to upload photo: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const deletePhoto = async (photoId) => {
    if (!window.confirm('Are you sure you want to delete this photo?')) return;

    try {
      const photoToDelete = photos.find(p => p.id === photoId);
      
      setPhotos(prev => prev.filter(photo => photo.id !== photoId));
      
      const { error } = await supabase
        .from('event_photos')
        .delete()
        .eq('id', photoId)
        .eq('uploaded_by', user.id);

      if (error) {
        fetchPhotos();
        throw error;
      }

      if (photoToDelete?.photo_url) {
        const filePath = photoToDelete.photo_url.split('/').slice(-2).join('/');
        await supabase.storage.from('Event_Photo').remove([filePath]);
      }
      
    } catch (err) {
      setError('Failed to delete photo');
    }
  };

  const PhotoImage = ({ photo, onClick }) => {
    const [imageLoading, setImageLoading] = useState(true);
    const [imageError, setImageError] = useState(false);
    const [imageSrc, setImageSrc] = useState(null);

    useEffect(() => {
      setImageLoading(true);
      setImageError(false);
      setImageSrc(photo.photo_url);
    }, [photo.photo_url]);

    const handleImageError = () => {
      setImageLoading(false);
      setImageError(true);
      
      if (!imageSrc.includes('?')) {
        const altUrl = `${photo.photo_url}?t=${Date.now()}`;
        setImageSrc(altUrl);
        setImageLoading(true);
        setImageError(false);
      }
    };

    return (
      <div className="aspect-square overflow-hidden rounded-xl lg:rounded-2xl shadow-lg bg-gradient-to-br from-gray-100 to-gray-200 relative group">
        
        {imageLoading && !imageError && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 backdrop-blur-sm">
            <div className="flex flex-col items-center space-y-2">
              <RefreshCw className="h-5 w-5 lg:h-6 lg:w-6 animate-spin text-indigo-500" />
              <span className="text-xs text-indigo-600 font-medium">Loading...</span>
            </div>
          </div>
        )}
        
        {imageError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-red-50 to-pink-50">
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-r from-red-400/20 to-pink-400/20 rounded-full flex items-center justify-center mb-2 lg:mb-3 backdrop-blur-sm border border-red-200/30">
              <Image className="h-6 w-6 lg:h-8 lg:w-8 text-red-400" />
            </div>
            <span className="text-xs text-red-500 font-medium">Failed to load</span>
            <button 
              onClick={() => {
                setImageError(false);
                setImageLoading(true);
                setImageSrc(`${photo.photo_url}?retry=${Date.now()}`);
              }}
              className="text-xs text-red-600 underline mt-1 hover:text-red-700 touch-manipulation"
            >
              Retry
            </button>
          </div>
        )}

        {!imageError && (
          <img
            src={imageSrc}
            alt={photo.caption || 'Event photo'}
            className={`w-full h-full object-cover cursor-pointer transition-all duration-300 lg:duration-500 group-hover:scale-105 ${
              imageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            onClick={onClick}
            loading="lazy"
            onLoad={() => {
              setImageLoading(false);
              setImageError(false);
            }}
            onError={handleImageError}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-xl lg:rounded-2xl" />
      </div>
    );
  };

  const PhotoModal = ({ photo, onClose }) => (
    <div 
      className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="relative max-w-full max-h-full bg-white/5 backdrop-blur-lg rounded-2xl lg:rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent p-4 lg:p-6 z-10">
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 backdrop-blur-sm rounded-lg lg:rounded-xl flex items-center justify-center border border-white/30 flex-shrink-0">
                <Camera className="h-4 w-4 lg:h-5 lg:w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-sm lg:text-base truncate">Event Photo</h3>
                <p className="text-xs lg:text-sm text-white/70 truncate">
                  By {photo.profiles?.full_name || 'Unknown'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 backdrop-blur-sm rounded-lg lg:rounded-xl flex items-center justify-center border border-white/30 hover:bg-white/30 active:bg-white/40 transition-colors flex-shrink-0 ml-3 touch-manipulation"
            >
              <X className="h-4 w-4 lg:h-5 lg:w-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center min-h-[50vh] max-h-[85vh]">
          <img
            src={photo.photo_url}
            alt={photo.caption || 'Event photo'}
            className="max-w-full max-h-full object-contain rounded-2xl lg:rounded-3xl"
            style={{ maxWidth: '90vw', maxHeight: '80vh' }}
          />
        </div>
        
        {photo.caption && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 lg:p-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl lg:rounded-2xl p-3 lg:p-4 border border-white/20">
              <p className="text-white font-medium text-sm lg:text-base leading-relaxed">
                {photo.caption}
              </p>
              <p className="text-white/70 text-xs lg:text-sm mt-2 flex items-center">
                <Clock className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                {new Date(photo.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-white/90 to-indigo-50/50 backdrop-blur-lg rounded-2xl lg:rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
        <div className="flex items-center justify-center py-12 lg:py-16">
          <div className="text-center">
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-indigo-200/30">
              <RefreshCw className="h-6 w-6 lg:h-8 lg:w-8 animate-spin text-indigo-500" />
            </div>
            <p className="text-gray-600 font-medium text-sm lg:text-base">Loading photos...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-white/90 to-indigo-50/50 backdrop-blur-lg rounded-2xl lg:rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
      
      <div className="relative bg-gradient-to-r from-indigo-500 via-purple-600 to-indigo-600 px-4 lg:px-8 py-4 lg:py-6 text-white overflow-hidden">
        
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-20 lg:w-32 h-20 lg:h-32 bg-gradient-to-br from-white to-transparent rounded-full blur-2xl"></div>
          <div className="absolute bottom-0 right-0 w-16 lg:w-24 h-16 lg:h-24 bg-gradient-to-tl from-white to-transparent rounded-full blur-xl"></div>
        </div>
        
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-0">
          <div className="flex items-center space-x-3 lg:space-x-4">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/20 backdrop-blur-sm rounded-xl lg:rounded-2xl flex items-center justify-center border border-white/30">
              <Camera className="h-5 w-5 lg:h-6 lg:w-6" />
            </div>
            <div>
              <h2 className="text-lg lg:text-xl font-bold flex items-center">
                Event Gallery
                <Sparkles className="h-4 w-4 lg:h-5 lg:w-5 ml-2 text-yellow-300" />
              </h2>
              <p className="text-purple-100 text-xs lg:text-sm">Capture and share memories</p>
            </div>
          </div>
          
          <div className="flex justify-between lg:block lg:text-right">
            <div className="flex items-center space-x-2 lg:space-x-4 text-sm">
              <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-lg lg:rounded-xl px-2 lg:px-3 py-1 lg:py-2 border border-white/30">
                <Image className="h-3 w-3 lg:h-4 lg:w-4 mr-1 lg:mr-2" />
                <span className="font-semibold text-xs lg:text-sm">{photos.length}</span>
                <span className="text-purple-200 ml-1 text-xs hidden sm:inline">photos</span>
              </div>
              {isOrganizer && (
                <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-lg lg:rounded-xl px-2 lg:px-3 py-1 lg:py-2 border border-white/30">
                  <Upload className="h-3 w-3 lg:h-4 lg:w-4 mr-1 lg:mr-2" />
                  <span className="text-purple-200 text-xs hidden sm:inline">Upload Ready</span>
                  <span className="text-purple-200 text-xs sm:hidden">Ready</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {isOrganizer && (
        <div className="p-4 lg:p-6 border-b border-gray-200/50 bg-gradient-to-r from-white/50 to-indigo-50/30 backdrop-blur-sm">
          <div className="max-w-2xl">
            <h3 className="text-base lg:text-lg font-bold text-gray-900 mb-2 flex items-center">
              <Plus className="h-4 w-4 lg:h-5 lg:w-5 mr-2 text-indigo-600" />
              Share Event Moments
            </h3>
            <p className="text-gray-600 text-xs lg:text-sm mb-4 lg:mb-6">Upload photos to share memories with all attendees</p>
            
            {error && (
              <div className="mb-4 lg:mb-6 p-3 lg:p-4 bg-red-50/80 border border-red-200/50 rounded-xl lg:rounded-2xl flex items-center text-red-700 text-sm backdrop-blur-sm">
                <AlertCircle className="h-4 w-4 lg:h-5 lg:w-5 mr-3 flex-shrink-0" />
                <span className="flex-1 break-words">{error}</span>
                <button 
                  onClick={() => setError('')}
                  className="ml-3 text-red-500 hover:text-red-700 text-lg font-bold touch-manipulation"
                >
                  ×
                </button>
              </div>
            )}

            <div className="space-y-4">
              
              <div className="relative">
                <input
                  id="photo-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <label
                  htmlFor="photo-input"
                  className="cursor-pointer group relative overflow-hidden bg-gradient-to-r from-white/80 to-indigo-50/50 hover:from-indigo-50 hover:to-purple-50 active:from-indigo-100 active:to-purple-100 border-2 border-dashed border-indigo-300 hover:border-indigo-400 rounded-xl lg:rounded-2xl p-6 lg:p-8 transition-all duration-300 backdrop-blur-sm flex flex-col items-center justify-center min-h-[100px] lg:min-h-[120px] touch-manipulation"
                >
                  <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform border border-indigo-200/50">
                    <Upload className="h-5 w-5 lg:h-6 lg:w-6 text-indigo-500" />
                  </div>
                  <span className="font-semibold text-gray-900 mb-1 text-sm lg:text-base">
                    {selectedFile ? 'Change Photo' : 'Choose Photo'}
                  </span>
                  <span className="text-xs lg:text-sm text-gray-500">
                    JPG, PNG, GIF up to 5MB
                  </span>
                  {selectedFile && (
                    <div className="mt-3 bg-white/60 backdrop-blur-sm rounded-lg lg:rounded-xl px-3 lg:px-4 py-2 border border-indigo-200/50">
                      <span className="text-xs lg:text-sm font-medium text-indigo-700 break-all">
                        {selectedFile.name}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        ({Math.round(selectedFile.size / 1024)} KB)
                      </span>
                    </div>
                  )}
                </label>
              </div>

              {selectedFile && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Photo Caption
                  </label>
                  <textarea
                    placeholder="Describe this moment..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="w-full px-3 lg:px-4 py-2 lg:py-3 border-2 border-gray-200/50 rounded-xl lg:rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none bg-white/80 backdrop-blur-sm placeholder-gray-400 transition-all duration-300 text-sm lg:text-base"
                    rows="2"
                    maxLength={200}
                  />
                  <div className="text-xs text-gray-400 text-right">
                    {caption.length}/200 characters
                  </div>
                </div>
              )}

              {selectedFile && (
                <button
                  onClick={uploadPhoto}
                  disabled={uploading}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:from-indigo-700 active:to-purple-800 disabled:from-gray-400 disabled:to-gray-500 text-white py-3 lg:py-4 rounded-xl lg:rounded-2xl font-bold transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:transform-none text-sm lg:text-base touch-manipulation"
                >
                  {uploading ? (
                    <>
                      <RefreshCw className="h-4 w-4 lg:h-5 lg:w-5 mr-2 animate-spin" />
                      Uploading Photo...
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4 lg:h-5 lg:w-5 mr-2" />
                      Upload Photo
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="p-4 lg:p-6">
        {photos.length === 0 ? (
          <div className="text-center py-12 lg:py-16">
            <div className="w-16 h-16 lg:w-20 lg:h-20 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full flex items-center justify-center mx-auto mb-4 lg:mb-6 backdrop-blur-sm border border-indigo-200/30">
              <Image className="h-8 w-8 lg:h-10 lg:w-10 text-indigo-400" />
            </div>
            <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-2">No Photos Yet</h3>
            <p className="text-gray-500 text-sm lg:text-base px-4">
              {isOrganizer 
                ? 'Start building the event gallery by uploading the first photo!'
                : 'Photos will appear here once the organizer starts sharing them.'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-6">
            {photos.map((photo) => (
              <div key={photo.id} className="relative group">
                
                <PhotoImage 
                  photo={photo} 
                  onClick={() => setSelectedPhoto(photo)} 
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-xl lg:rounded-2xl flex flex-col justify-between p-2 lg:p-4">
                  
                  <div className="flex justify-end space-x-1 lg:space-x-2">
                    {isOrganizer && photo.uploaded_by === user?.id && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePhoto(photo.id);
                        }}
                        className="w-7 h-7 lg:w-8 lg:h-8 bg-red-500/80 backdrop-blur-sm text-white rounded-lg hover:bg-red-600 active:bg-red-700 transition-colors border border-white/20 flex items-center justify-center touch-manipulation"
                        title="Delete photo"
                      >
                        <Trash2 className="h-3 w-3 lg:h-4 lg:w-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2 lg:space-y-3">
                    {photo.caption && (
                      <p className="text-white text-xs lg:text-sm font-medium bg-black/40 backdrop-blur-sm rounded-lg px-2 lg:px-3 py-1 lg:py-2 line-clamp-2">
                        {photo.caption}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <div className="text-white/80 text-xs flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        <span className="hidden sm:inline">
                          {new Date(photo.created_at).toLocaleDateString()}
                        </span>
                        <span className="sm:hidden">
                          {new Date(photo.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      
                      <button
                        onClick={() => setSelectedPhoto(photo)}
                        className="bg-white/20 backdrop-blur-sm text-white px-2 lg:px-3 py-1 lg:py-1.5 rounded-lg hover:bg-white/30 active:bg-white/40 transition-colors border border-white/30 flex items-center text-xs font-medium touch-manipulation"
                      >
                        <ZoomIn className="h-3 w-3 mr-1" />
                        <span className="hidden sm:inline">View</span>
                      </button>
                    </div>
                  </div>
                </div>

                {photo.id && photo.id.toString().startsWith('temp-') && (
                  <div className="absolute top-2 left-2 bg-blue-500/80 backdrop-blur-sm text-white px-2 py-1 rounded-lg text-xs font-medium border border-white/20">
                    Uploading...
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedPhoto && (
        <PhotoModal
          photo={selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
        />
      )}
    </div>
  );
};

export default EventPhotos;
