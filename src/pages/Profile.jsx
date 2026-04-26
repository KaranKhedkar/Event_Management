import { useState, useEffect } from "react";
import { 
  ArrowLeft, User, Mail, Phone, Building, Shield, Key, 
  Trash2, Save, Edit, Eye, EyeOff, AlertTriangle, CheckCircle, X, Loader2
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabase"; 

const ProfilePage = () => {
  const { user, profile, updateProfile } = useAuth();
  const navigate = useNavigate(); 
  const [activeTab, setActiveTab] = useState("personal");
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [personalInfo, setPersonalInfo] = useState({ full_name: '', email: '', phone: '', department: '', role: 'student' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [deleteForm, setDeleteForm] = useState({ confirmText: '', password: '' });

  useEffect(() => {
    if (profile && user) {
      setPersonalInfo({
        full_name: profile.full_name || '',
        email: profile.email || user.email || '',
        phone: profile.phone || '',
        department: profile.department || '',
        role: profile.role || 'student'
      });
    }
  }, [profile, user]);

  const handlePersonalInfoSubmit = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.from('profiles').update({ full_name: personalInfo.full_name, phone: personalInfo.phone, department: personalInfo.department }).eq('id', user.id);
      if (error) throw error;
      if (updateProfile) updateProfile(personalInfo);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) return setMessage({ type: 'error', text: 'New passwords do not match!' });
    if (passwordForm.newPassword.length < 6) return setMessage({ type: 'error', text: 'Password must be at least 6 characters long!' });
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: passwordForm.newPassword });
      if (error) throw error;
      setMessage({ type: 'success', text: 'Password changed successfully!' });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to change password. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteForm.confirmText !== 'DELETE MY ACCOUNT') return setMessage({ type: 'error', text: 'Please type "DELETE MY ACCOUNT" to confirm.' });
    if (!deleteForm.password) return setMessage({ type: 'error', text: 'Please enter your password to confirm.' });
    setLoading(true);
    try {
      const { error: profileError } = await supabase.from('profiles').delete().eq('id', user.id);
      if (profileError) throw profileError;
      setMessage({ type: 'success', text: 'Account deletion initiated. You will be logged out shortly.' });
      setTimeout(() => { supabase.auth.signOut(); navigate('/'); }, 2000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to delete account. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-700';
      case 'organizer': return 'bg-amber-100 text-amber-700';
      default: return 'bg-sky-100 text-sky-700';
    }
  };

  const tabs = [
    { id: 'personal', name: 'Personal Info', icon: User },
    { id: 'password', name: 'Password', icon: Key },
    { id: 'danger', name: 'Danger Zone', icon: AlertTriangle }
  ];

  if (!profile || !user) return <div className="min-h-screen bg-stone-50 flex items-center justify-center"><Loader2 className="h-7 w-7 text-violet-700 animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-6 lg:px-8 py-4 flex items-center gap-3">
          <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 font-medium transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
          </Link>
          <span className="text-stone-300">/</span>
          <h1 className="text-sm font-semibold text-stone-900">Profile Settings</h1>
        </div>
      </div>

      {/* Messages */}
      {message.text && (
        <div className="max-w-5xl mx-auto px-6 lg:px-8 mt-4">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${message.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            {message.type === 'success' ? <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" /> : <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />}
            <span className={`text-sm flex-1 ${message.type === 'success' ? 'text-green-700' : 'text-red-600'}`}>{message.text}</span>
            <button onClick={() => setMessage({ type: '', text: '' })} className={message.type === 'success' ? 'text-green-500' : 'text-red-400'}>✕</button>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8 items-start">
          
          {/* Left Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-stone-200 rounded-xl p-6 text-center">
              <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center text-violet-700 text-2xl font-bold mx-auto mb-4 relative">
                {personalInfo.full_name?.charAt(0)?.toUpperCase() || 'U'}
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full border border-stone-200 flex items-center justify-center">
                  <User className="h-3.5 w-3.5 text-stone-400" />
                </div>
              </div>
              <h2 className="text-base font-bold text-stone-900 truncate">{personalInfo.full_name || 'Your Name'}</h2>
              <p className="text-xs text-stone-400 truncate mt-0.5 mb-3">{personalInfo.email}</p>
              <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${getRoleBadgeColor(personalInfo.role)}`}>
                <Shield className="h-3.5 w-3.5" />
                <span className="capitalize">{personalInfo.role}</span>
              </div>
            </div>

            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-colors ${
                    activeTab === tab.id ? 'bg-violet-50 text-violet-700' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}>
                  <tab.icon className="h-4 w-4" /> {tab.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-3">
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              
              {/* Personal Info Tab */}
              {activeTab === 'personal' && (
                <div className="p-6 sm:p-8">
                  <div className="flex items-start justify-between mb-8">
                    <div>
                      <h3 className="text-base font-bold text-stone-900">Personal Information</h3>
                      <p className="text-sm text-stone-400 mt-0.5">Update your personal details.</p>
                    </div>
                    <button onClick={() => setIsEditing(!isEditing)}
                      className={`flex items-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
                        isEditing ? 'bg-stone-100 text-stone-600' : 'bg-violet-50 text-violet-700 hover:bg-violet-100'
                      }`}>
                      {isEditing ? <><X className="h-4 w-4" /> Cancel</> : <><Edit className="h-4 w-4" /> Edit</>}
                    </button>
                  </div>

                  <div className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Full Name</label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                          <input type="text" value={personalInfo.full_name} onChange={(e) => setPersonalInfo({...personalInfo, full_name: e.target.value})} disabled={!isEditing}
                            className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors disabled:opacity-60" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Email Address</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                          <input type="email" value={personalInfo.email} disabled className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-100 text-stone-500 cursor-not-allowed" />
                        </div>
                        <p className="text-[10px] text-stone-400 mt-1">Email cannot be changed.</p>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Phone Number</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                          <input type="tel" value={personalInfo.phone} onChange={(e) => setPersonalInfo({...personalInfo, phone: e.target.value})} disabled={!isEditing}
                            className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors disabled:opacity-60" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Department</label>
                        <div className="relative">
                          <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                          <input type="text" value={personalInfo.department} onChange={(e) => setPersonalInfo({...personalInfo, department: e.target.value})} disabled={!isEditing}
                            className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors disabled:opacity-60" />
                        </div>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="flex justify-end pt-4 border-t border-stone-100">
                        <button onClick={handlePersonalInfoSubmit} disabled={loading}
                          className="flex items-center gap-1.5 bg-violet-700 hover:bg-violet-800 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50">
                          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Changes
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Password Tab */}
              {activeTab === 'password' && (
                <div className="p-6 sm:p-8">
                  <div className="mb-8">
                    <h3 className="text-base font-bold text-stone-900">Change Password</h3>
                    <p className="text-sm text-stone-400 mt-0.5">Keep your account secure.</p>
                  </div>
                  <div className="space-y-5 max-w-sm">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">New Password</label>
                      <div className="relative">
                        <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                        <input type={showPassword ? "text" : "password"} value={passwordForm.newPassword} onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})} placeholder="Min 6 characters"
                          className="w-full pl-9 pr-10 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Confirm New Password</label>
                      <div className="relative">
                        <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                        <input type={showConfirmPassword ? "text" : "password"} value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} placeholder="Repeat password"
                          className="w-full pl-9 pr-10 py-2.5 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 focus:bg-white transition-colors" />
                        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <button onClick={handlePasswordSubmit} disabled={loading}
                      className="flex items-center justify-center gap-1.5 w-full bg-violet-700 hover:bg-violet-800 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50">
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Key className="h-4 w-4" />} Update Password
                    </button>
                  </div>
                </div>
              )}

              {/* Danger Zone Tab */}
              {activeTab === 'danger' && (
                <div className="p-6 sm:p-8">
                  <div className="mb-6">
                    <h3 className="text-base font-bold text-red-600 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5" /> Danger Zone
                    </h3>
                    <p className="text-sm text-stone-500 mt-1">Irreversible and destructive actions.</p>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-xl p-5">
                    <h4 className="text-sm font-bold text-red-800 mb-2">Delete Account</h4>
                    <p className="text-xs text-red-700 mb-5 leading-relaxed max-w-xl">
                      Once you delete your account, there is no going back. This action cannot be undone. All your data, including events, registrations, and discussions will be permanently deleted.
                    </p>
                    <button onClick={() => setShowDeleteModal(true)}
                      className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                      <Trash2 className="h-4 w-4" /> Delete My Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-base font-bold text-stone-900">Delete Account?</h3>
              <p className="text-sm text-stone-500 mt-1">This action cannot be undone. All your data will be permanently deleted.</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Type "DELETE MY ACCOUNT"</label>
                <input type="text" value={deleteForm.confirmText} onChange={(e) => setDeleteForm({...deleteForm, confirmText: e.target.value})} placeholder="DELETE MY ACCOUNT"
                  className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide mb-1.5">Enter Password</label>
                <input type="password" value={deleteForm.password} onChange={(e) => setDeleteForm({...deleteForm, password: e.target.value})} placeholder="Confirm with password"
                  className="w-full px-3.5 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowDeleteModal(false)} className="flex-1 px-4 py-2 text-sm font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors">Cancel</button>
                <button onClick={handleDeleteAccount} disabled={loading} className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
