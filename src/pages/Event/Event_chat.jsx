import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../supabase';
import {
  MessageSquare, Send, Trash2, User, AlertCircle, RefreshCw, 
  AlertTriangle, Users, Clock, Activity, Crown, Shield, BookOpen, 
  Zap, MessageCircle, Smile
} from 'lucide-react';

const EventChat = ({ eventId, user, profile, isRegistered }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (eventId) {
      fetchMessages();
      const subscription = setupRealtimeSubscription();
      return () => { if (subscription) subscription.unsubscribe(); };
    }
  }, [eventId]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const fetchMessages = async () => {
    try {
      setLoading(true); setError('');
      const { data, error } = await supabase
        .from('event_discussions')
        .select(`id, event_id, user_id, message, created_at, profiles:user_id(id, full_name, role, department)`)
        .eq('event_id', eventId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      setMessages(data || []);
    } catch (err) {
      setError(`Failed to load messages: ${err.message}`);
    } finally { setLoading(false); }
  };

  const setupRealtimeSubscription = () => {
    return supabase.channel(`event_discussions_${eventId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'event_discussions', filter: `event_id=eq.${eventId}` }, (payload) => handleRealtimeMessage(payload.new))
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'event_discussions' }, (payload) => setMessages(prev => prev.filter(msg => msg.id !== payload.old.id)))
      .subscribe();
  };

  const handleRealtimeMessage = async (newMessageData) => {
    try {
      if (messages.some(msg => msg.id === newMessageData.id)) return;
      const { data, error } = await supabase
        .from('event_discussions')
        .select(`id, event_id, user_id, message, created_at, profiles:user_id(id, full_name, role, department)`)
        .eq('id', newMessageData.id).single();
      if (!error) setMessages(prev => prev.some(msg => msg.id === data.id) ? prev : [...prev, data]);
    } catch (err) {}
  };

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  const sendMessage = async () => {
    if (!newMessage.trim() || !isRegistered || sending) return;
    setSending(true); setError('');
    const messageText = newMessage.trim();
    const optimisticMessage = {
      id: `temp-${Date.now()}`, event_id: eventId, user_id: user.id, message: messageText,
      created_at: new Date().toISOString(),
      profiles: { id: user.id, full_name: profile?.full_name || 'You', role: profile?.role, department: profile?.department },
      isOptimistic: true
    };
    setNewMessage('');
    try {
      setMessages(prev => [...prev, optimisticMessage]);
      const { data, error } = await supabase.from('event_discussions').insert([{ event_id: eventId, user_id: user.id, message: messageText }])
        .select(`id, event_id, user_id, message, created_at, profiles:user_id(id, full_name, role, department)`).single();
      if (error) { setMessages(prev => prev.filter(msg => msg.id !== optimisticMessage.id)); setNewMessage(messageText); throw error; }
      setMessages(prev => prev.map(msg => msg.id === optimisticMessage.id ? data : msg));
    } catch (err) {
      setError(`Failed to send message: ${err.message}`);
    } finally { setSending(false); }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    try {
      setMessages(prev => prev.filter(msg => msg.id !== deleteConfirm));
      const { error } = await supabase.from('event_discussions').delete().eq('id', deleteConfirm).eq('user_id', user.id);
      if (error) { await fetchMessages(); throw error; }
    } catch (err) { setError('Failed to delete message'); } finally { setDeleteConfirm(null); }
  };

  const handleKeyPress = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    if (!isTyping) setIsTyping(true);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 2000);
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return <Crown className="h-3 w-3" />;
      case 'organizer': return <Shield className="h-3 w-3" />;
      case 'student': return <BookOpen className="h-3 w-3" />;
      default: return <User className="h-3 w-3" />;
    }
  };

  const DeleteConfirmModal = ({ isOpen, onConfirm, onCancel }) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl">
          <div className="text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3"><AlertTriangle className="h-6 w-6 text-red-600" /></div>
            <h3 className="text-base font-bold text-stone-900 mb-1">Delete Message</h3>
            <p className="text-sm text-stone-500 mb-5">Are you sure you want to delete this message? This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={onCancel} className="flex-1 px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg text-sm font-semibold transition-colors">Cancel</button>
              <button onClick={onConfirm} className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition-colors">Delete</button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) return (
    <div className="bg-white rounded-xl border border-stone-200 p-8 flex items-center justify-center">
      <RefreshCw className="h-6 w-6 text-violet-700 animate-spin" />
    </div>
  );

  const uniqueParticipants = new Set(messages.map(m => m.user_id)).size;

  return (
    <div className="bg-white rounded-xl border border-stone-200 flex flex-col h-[600px]">
      
      {/* Header */}
      <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/50 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center text-violet-700">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900">Live Discussion</h2>
            <p className="text-xs text-stone-500">Connect with fellow attendees</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium text-stone-500">
          <div className="flex items-center gap-1.5"><MessageCircle className="h-4 w-4" /> {messages.length}</div>
          <div className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {uniqueParticipants}</div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-stone-50/30">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <MessageSquare className="h-6 w-6 text-stone-400" />
            </div>
            <h3 className="text-sm font-bold text-stone-900 mb-1">Start the Conversation</h3>
            <p className="text-xs text-stone-500">Be the first to share your thoughts!</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const isCurrentUser = message.user_id === user?.id;
            const showAvatar = index === 0 || messages[index - 1]?.user_id !== message.user_id;
            const isConsecutive = index > 0 && messages[index - 1]?.user_id === message.user_id;
            
            return (
              <div key={message.id} className={`flex items-end gap-3 ${isCurrentUser ? 'flex-row-reverse' : ''} ${isConsecutive ? 'mt-1' : 'mt-5'}`}>
                <div className="flex-shrink-0 w-8">
                  {showAvatar && (
                    <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-bold relative">
                      {message.profiles?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                  )}
                </div>

                <div className={`flex-1 min-w-0 max-w-[75%] ${isCurrentUser ? 'text-right' : ''}`}>
                  {showAvatar && (
                    <div className={`flex items-center gap-2 mb-1.5 ${isCurrentUser ? 'flex-row-reverse' : ''}`}>
                      <span className="text-xs font-bold text-stone-900">{isCurrentUser ? 'You' : (message.profiles?.full_name || 'Unknown')}</span>
                      {!isCurrentUser && message.profiles?.department && (
                        <span className="text-[10px] font-semibold text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded-sm">{message.profiles.department}</span>
                      )}
                      <span className="text-[10px] text-stone-400">{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  )}
                  
                  <div className={`relative group inline-block text-left ${isCurrentUser ? 'ml-auto' : 'mr-auto'}`}>
                    <div className={`px-3.5 py-2.5 text-sm rounded-2xl ${
                      isCurrentUser
                        ? message.isOptimistic ? 'bg-violet-100 text-violet-800 rounded-br-sm' : 'bg-violet-700 text-white rounded-br-sm'
                        : 'bg-white border border-stone-200 text-stone-800 rounded-bl-sm'
                    }`}>
                      <span className="break-words">{message.message}</span>
                      <div className={`absolute top-1/2 -translate-y-1/2 flex items-center gap-1 ${isCurrentUser ? '-left-8' : '-right-8'}`}>
                        {message.isOptimistic && <RefreshCw className="h-3 w-3 animate-spin text-stone-400" />}
                        {isCurrentUser && !message.isOptimistic && (
                          <button onClick={() => setDeleteConfirm(message.id)} className="p-1 text-stone-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
        {isTyping && <div className="text-xs text-stone-400 flex items-center gap-1"><Activity className="h-3 w-3 animate-pulse" /> Someone is typing...</div>}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-stone-200 bg-white rounded-b-xl">
        {error && (
          <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-xs text-red-600">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError('')} className="text-red-400 hover:text-red-600"><Trash2 className="h-3 w-3"/></button>
          </div>
        )}

        {isRegistered && profile?.role === 'student' ? (
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                value={newMessage} onChange={handleTyping} onKeyPress={handleKeyPress}
                placeholder="Share your thoughts..." disabled={sending} maxLength={500} rows="1"
                className="w-full pl-4 pr-10 py-3 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-700/20 focus:border-violet-700 resize-none bg-stone-50 focus:bg-white transition-colors min-h-[44px] max-h-32"
              />
            </div>
            <button onClick={sendMessage} disabled={!newMessage.trim() || sending}
              className="flex-shrink-0 h-[44px] px-5 bg-violet-700 hover:bg-violet-800 disabled:bg-stone-200 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2">
              {sending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        ) : (
          <div className="text-center py-3 bg-stone-50 rounded-lg border border-stone-100 text-sm text-stone-500">
            {profile?.role !== 'student' ? 'Only students can participate in discussions.' : 'Register for this event to join the conversation.'}
          </div>
        )}
      </div>

      <DeleteConfirmModal isOpen={!!deleteConfirm} onConfirm={handleDeleteConfirm} onCancel={() => setDeleteConfirm(null)} />
    </div>
  );
};

export default EventChat;
