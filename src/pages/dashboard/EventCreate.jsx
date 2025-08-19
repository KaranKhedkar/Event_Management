import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import { useNavigate } from 'react-router-dom';
import { Upload, X, Calendar, MapPin, Users, Tag, ChevronRight, ChevronLeft, CheckCircle, FileImage, Sparkles, AlertCircle, Home } from 'lucide-react';

const EventCreate = () => {
  const { user, profile, isOrganizer, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date_time: '',
    venue: '',
    department: '',
    category: '',
    max_participants: ''
  });

  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const steps = [
    { id: 1, title: 'Event Details', icon: Calendar, description: 'Basic information about your event' },
    { id: 2, title: 'Event Poster', icon: FileImage, description: 'Upload visual content for your event' },
    { id: 3, title: 'Review & Create', icon: CheckCircle, description: 'Review and submit your event' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file for the poster.');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        setError('Poster file size should be less than 5MB.');
        return;
      }

      setPosterFile(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setPosterPreview(e.target.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const removePoster = () => {
    setPosterFile(null);
    setPosterPreview(null);
  };

  const uploadPoster = async () => {
    if (!posterFile) return null;

    const fileExt = posterFile.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('posters')
      .upload(fileName, posterFile);

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from('posters')
      .getPublicUrl(fileName);

    return publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Only proceed if we're actually on step 3 and user clicks submit
    if (currentStep !== 3) return;
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!formData.title || !formData.date_time || !formData.venue) {
        throw new Error('Please fill in all required fields');
      }

      let poster_url = null;
      if (posterFile) {
        poster_url = await uploadPoster();
      }

      const eventData = {
        ...formData,
        organizer_id: user.id,
        poster_url,
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
        department: formData.department || null,
        category: formData.category || null,
        description: formData.description || null
      };

      const { data, error } = await supabase
        .from('events')
        .insert([eventData])
        .select();

      if (error) throw error;

      setSuccess('Event created successfully! It will be reviewed by admin.');
      
      // Reset form and go back to step 1
      setFormData({
        title: '',
        description: '',
        date_time: '',
        venue: '',
        department: '',
        category: '',
        max_participants: ''
      });
      setPosterFile(null);
      setPosterPreview(null);
      setCurrentStep(1);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const canProceed = () => {
    if (currentStep === 1) {
      return formData.title && formData.date_time && formData.venue;
    }
    return true;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/50">
          <div className="animate-spin rounded-full h-12 w-12 border-3 border-indigo-200 border-t-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-700 font-semibold">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (!isOrganizer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-indigo-100 flex items-center justify-center px-4">
        <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl shadow-xl text-center max-w-md border border-white/50">
          <div className="w-16 h-16 bg-gradient-to-r from-red-100 to-red-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Access Denied</h2>
          <p className="text-gray-600 mb-2">Only organizers can create events.</p>
          <p className="text-sm text-gray-500 mb-6">
            Current role: <span className="font-semibold bg-gray-100 px-2 py-1 rounded">{profile?.role || 'Loading...'}</span>
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-indigo-100 py-6 sm:py-8 lg:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Home Button - Top Left Corner */}
        <div className="absolute top-4 left-4 z-10">
          <button
            onClick={() => navigate('/')}
            className="flex items-center bg-white/90 backdrop-blur-sm text-gray-700 px-4 py-2 rounded-xl hover:bg-white hover:text-indigo-600 transition-all duration-300 shadow-lg hover:shadow-xl border border-white/50 group"
          >
            <Home className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Home</span>
          </button>
        </div>

        {/* Header */}
        <div className="text-center mb-8 lg:mb-12">
          <div className="inline-flex items-center bg-gradient-to-r from-indigo-100 to-purple-100 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-semibold text-indigo-700 mb-4 border border-indigo-200 shadow-md">
            <Sparkles className="h-4 w-4 mr-2 animate-pulse" />
            Event Creation Studio
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-4xl font-extrabold text-gray-900 mb-3">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 bg-clip-text text-transparent">
              Create Your Event
            </span>
          </h1>
          <p className="text-lg text-gray-600 max-w-xl mx-auto leading-relaxed">Follow the guided steps to create an amazing campus event</p>
        </div>

        {/* Step Indicator */}
        <div className="mb-8 lg:mb-12">
          <div className="flex items-center justify-between relative">
            {/* Progress Line Background */}
            <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-200 rounded-full"></div>
            <div 
              className="absolute top-5 left-5 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500"
              style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            ></div>
            
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              
              return (
                <div key={step.id} className="relative flex flex-col items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-3 transition-all duration-300 bg-white shadow-md ${
                    isActive 
                      ? 'border-indigo-500 text-indigo-600 scale-110' 
                      : isCompleted 
                      ? 'border-green-500 bg-green-500 text-white'
                      : 'border-gray-300 text-gray-400'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <StepIcon className="w-5 h-5" />
                    )}
                  </div>
                  <div className="mt-3 text-center min-w-0 hidden sm:block">
                    <p className={`text-sm font-semibold ${isActive ? 'text-indigo-600' : isCompleted ? 'text-green-600' : 'text-gray-500'}`}>
                      {step.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 max-w-20">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/50 overflow-hidden">
          {/* Alert Messages */}
          {error && (
            <div className="p-4 bg-gradient-to-r from-red-50 to-red-100 border-b border-red-200">
              <div className="flex items-center text-red-800">
                <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-sm">Error</p>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200">
              <div className="flex items-center text-green-800">
                <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-sm">Success!</p>
                  <p className="text-sm">{success}</p>
                </div>
              </div>
            </div>
          )}

          <div className="p-6 sm:p-8">
            {/* Step 1: Event Details */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Calendar className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Event Details</h2>
                  <p className="text-gray-600">Tell us about your amazing event</p>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-base font-semibold text-gray-700 mb-3">
                    Event Title *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-indigo-400 w-5 h-5" />
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50/50"
                      placeholder="Enter your amazing event title"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-base font-semibold text-gray-700 mb-3">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 resize-none bg-gray-50/50"
                    placeholder="Tell everyone what makes your event special..."
                  />
                </div>

                {/* Date & Venue */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-base font-semibold text-gray-700 mb-3">
                      Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      name="date_time"
                      value={formData.date_time}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-base font-semibold text-gray-700 mb-3">
                      Venue *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-indigo-400 w-5 h-5" />
                      <input
                        type="text"
                        name="venue"
                        value={formData.venue}
                        onChange={handleChange}
                        required
                        className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50/50"
                        placeholder="Where will it happen?"
                      />
                    </div>
                  </div>
                </div>

                {/* Department, Category, Max Participants */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-base font-semibold text-gray-700 mb-3">
                      Department
                    </label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50/50"
                      placeholder="e.g., Computer Science"
                    />
                  </div>

                  <div>
                    <label className="block text-base font-semibold text-gray-700 mb-3">
                      Category
                    </label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-indigo-400 w-5 h-5" />
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 appearance-none bg-gray-50/50"
                      >
                        <option value="">Select category</option>
                        <option value="Technical">Technical</option>
                        <option value="Cultural">Cultural</option>
                        <option value="Sports">Sports</option>
                        <option value="Academic">Academic</option>
                        <option value="Workshop">Workshop</option>
                        <option value="Seminar">Seminar</option>
                        <option value="Competition">Competition</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-1">
                    <label className="block text-base font-semibold text-gray-700 mb-3">
                      Max Participants
                    </label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-indigo-400 w-5 h-5" />
                      <input
                        type="number"
                        name="max_participants"
                        value={formData.max_participants}
                        onChange={handleChange}
                        min="1"
                        className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-50/50"
                        placeholder="How many?"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Poster Upload */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FileImage className="w-6 h-6 text-purple-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Event Poster</h2>
                  <p className="text-gray-600">Add a visual element to attract attendees</p>
                </div>

                {!posterPreview ? (
                  <div className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 sm:p-12 text-center hover:border-indigo-400 transition-all duration-300 bg-gradient-to-br from-indigo-50/50 to-purple-50/50">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      id="poster-upload"
                    />
                    <label htmlFor="poster-upload" className="cursor-pointer">
                      <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg hover:scale-110 transition-transform duration-300">
                        <Upload className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-3">Upload Event Poster</h3>
                      <p className="text-gray-600 mb-4">Click to browse or drag and drop your poster here</p>
                      <p className="text-sm text-gray-500">PNG, JPG up to 5MB • Recommended: 1080x1080px</p>
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={posterPreview}
                      alt="Poster preview"
                      className="w-full h-64 sm:h-80 object-cover rounded-xl shadow-xl"
                    />
                    <button
                      type="button"
                      onClick={removePoster}
                      className="absolute top-3 right-3 bg-red-500/90 backdrop-blur-sm text-white p-2 rounded-full hover:bg-red-600 transition-all duration-200 shadow-lg hover:scale-110"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-lg">
                      <p className="font-semibold">{posterFile?.name}</p>
                      <p className="text-sm opacity-75">{(posterFile?.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                )}

                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6">
                  <h4 className="font-bold text-gray-900 mb-4 flex items-center">
                    <Sparkles className="w-5 h-5 mr-2 text-indigo-600" />
                    Poster Tips:
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-3 text-gray-700 text-sm">
                    <div className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                      <span>Use high-quality images for better engagement</span>
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                      <span>Include event date, time, and key details</span>
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                      <span>Keep text readable and colors vibrant</span>
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                      <span>Optimal size: 1080x1080px for social sharing</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Review & Create</h2>
                  <p className="text-gray-600">Review your event details before submitting</p>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Event Details */}
                  <div className="bg-gray-50/50 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-900 border-b-2 border-indigo-200 pb-2 mb-4">Event Details</h3>
                    
                    <div className="space-y-3">
                      <div>
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Title</span>
                        <p className="text-gray-900 font-semibold mt-1">{formData.title}</p>
                      </div>
                      
                      {formData.description && (
                        <div>
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</span>
                          <p className="text-gray-900 mt-1 leading-relaxed text-sm">{formData.description}</p>
                        </div>
                      )}
                      
                      <div>
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date & Time</span>
                        <p className="text-gray-900 font-semibold mt-1">{new Date(formData.date_time).toLocaleString()}</p>
                      </div>
                      
                      <div>
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Venue</span>
                        <p className="text-gray-900 font-semibold mt-1">{formData.venue}</p>
                      </div>
                      
                      {formData.department && (
                        <div>
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Department</span>
                          <p className="text-gray-900 mt-1">{formData.department}</p>
                        </div>
                      )}
                      
                      {formData.category && (
                        <div>
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</span>
                          <p className="text-gray-900 mt-1">{formData.category}</p>
                        </div>
                      )}
                      
                      {formData.max_participants && (
                        <div>
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Max Participants</span>
                          <p className="text-gray-900 mt-1">{formData.max_participants}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Poster Preview */}
                  <div className="bg-gray-50/50 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-900 border-b-2 border-purple-200 pb-2 mb-4">Event Poster</h3>
                    {posterPreview ? (
                      <img
                        src={posterPreview}
                        alt="Event poster"
                        className="w-full h-60 object-cover rounded-lg shadow-md"
                      />
                    ) : (
                      <div className="w-full h-60 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                          <FileImage className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-500 font-medium">No poster uploaded</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
                  <div className="flex">
                    <CheckCircle className="h-6 w-6 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                    <div className="text-blue-800">
                      <p className="font-bold mb-1">Ready to submit!</p>
                      <p className="text-blue-700 text-sm">Your event will be reviewed by admin before going live. You'll receive a confirmation email once it's approved. This usually takes 24-48 hours.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="px-6 sm:px-8 py-6 bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-200 flex justify-between">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                currentStep === 1
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:text-gray-900 hover:bg-white border-2 border-gray-300 hover:border-gray-400 shadow-md hover:shadow-lg'
              }`}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </button>

            {currentStep < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                disabled={!canProceed()}
                className={`flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                  canProceed()
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transform hover:scale-105'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl font-bold transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                    Creating Event...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Create Event
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventCreate;
