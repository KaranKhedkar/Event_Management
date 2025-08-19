

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../supabase';
import {
  MessageSquare,
  Send,
  Trash2,
  User,
  AlertCircle,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  Users,
  Clock,
  Activity,
  Crown,
  Shield,
  BookOpen,
  Zap,
  Heart,
  Eye,
  MessageCircle,
  Smile,
  Plus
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
      
      return () => {
        if (subscription) {
          subscription.unsubscribe();
        }
      };
    }
  }, [eventId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError('');

      const { data, error } = await supabase
        .from('event_discussions')
        .select(`
          id,
          event_id,
          user_id,
          message,
          created_at,
          profiles:user_id(
            id,
            full_name,
            role,
            department
          )
        `)
        .eq('event_id', eventId)
        .order('created_at', { ascending: true });

      if (error) {
        throw error;
      }

      setMessages(data || []);
    } catch (err) {
      setError(`Failed to load messages: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const subscription = supabase
      .channel(`event_discussions_${eventId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'event_discussions',
          filter: `event_id=eq.${eventId}`,
        },
        (payload) => {
          handleRealtimeMessage(payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'event_discussions',
        },
        (payload) => {
          setMessages(prev => prev.filter(msg => msg.id !== payload.old.id));
        }
      )
      .subscribe();

    return subscription;
  };

  const handleRealtimeMessage = async (newMessageData) => {
    try {
      const exists = messages.some(msg => msg.id === newMessageData.id);
      if (exists) {
        return;
      }

      const { data: completeMessage, error } = await supabase
        .from('event_discussions')
        .select(`
          id,
          event_id,
          user_id,
          message,
          created_at,
          profiles:user_id(
            id,
            full_name,
            role,
            department
          )
        `)
        .eq('id', newMessageData.id)
        .single();

      if (error) {
        return;
      }
      
      setMessages(prev => {
        const stillExists = prev.some(msg => msg.id === completeMessage.id);
        if (stillExists) {
          return prev;
        }
        
        return [...prev, completeMessage];
      });
      
    } catch (err) {
      // Handle error silently
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !isRegistered || sending) return;

    setSending(true);
    setError('');

    const optimisticMessage = {
      id: `temp-${Date.now()}`,
      event_id: eventId,
      user_id: user.id,
      message: newMessage.trim(),
      created_at: new Date().toISOString(),
      profiles: {
        id: user.id,
        full_name: profile?.full_name || 'You',
        role: profile?.role,
        department: profile?.department
      },
      isOptimistic: true
    };

    const messageText = newMessage.trim();
    setNewMessage('');

    try {
      setMessages(prev => [...prev, optimisticMessage]);

      const { data, error } = await supabase
        .from('event_discussions')
        .insert([{
          event_id: eventId,
          user_id: user.id,
          message: messageText
        }])
        .select(`
          id,
          event_id,
          user_id,
          message,
          created_at,
          profiles:user_id(
            id,
            full_name,
            role,
            department
          )
        `)
        .single();

      if (error) {
        setMessages(prev => prev.filter(msg => msg.id !== optimisticMessage.id));
        setNewMessage(messageText);
        throw error;
      }

      setMessages(prev => prev.map(msg => 
        msg.id === optimisticMessage.id ? data : msg
      ));
      
    } catch (err) {
      setError(`Failed to send message: ${err.message}`);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    
    try {
      setMessages(prev => {
        const updated = prev.filter(msg => msg.id !== deleteConfirm);
        return updated;
      });
      
      const { error } = await supabase
        .from('event_discussions')
        .delete()
        .eq('id', deleteConfirm)
        .eq('user_id', user.id);

      if (error) {
        await fetchMessages();
        throw error;
      }
      
    } catch (err) {
      setError('Failed to delete message');
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    if (!isTyping) {
      setIsTyping(true);
    }
    
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 2000);
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return <Crown className="h-3 w-3" />;
      case 'staff': return <Shield className="h-3 w-3" />;
      case 'student': return <BookOpen className="h-3 w-3" />;
      default: return <User className="h-3 w-3" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'from-amber-400 to-orange-500';
      case 'staff': return 'from-emerald-400 to-green-500';
      case 'student': return 'from-indigo-400 to-purple-500';
      default: return 'from-gray-400 to-gray-500';
    }
  };

  const DeleteConfirmModal = ({ isOpen, onConfirm, onCancel }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white/90 backdrop-blur-lg rounded-2xl lg:rounded-3xl p-6 lg:p-8 max-w-sm w-full shadow-2xl border border-white/20">
          <div className="text-center">
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-r from-red-400/20 to-pink-400/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-red-200/30">
              <AlertTriangle className="h-6 w-6 lg:h-8 lg:w-8 text-red-500" />
            </div>
            <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-2">Delete Message</h3>
            <p className="text-gray-600 mb-6 text-sm lg:text-base">
              Are you sure you want to delete this message? This action cannot be undone.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={onCancel}
                className="flex-1 px-4 lg:px-6 py-3 bg-gray-100/80 hover:bg-gray-200/80 active:bg-gray-300/80 text-gray-800 rounded-lg lg:rounded-xl font-semibold transition-all duration-300 backdrop-blur-sm text-sm lg:text-base touch-manipulation"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 px-4 lg:px-6 py-3 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 active:from-red-700 active:to-pink-800 text-white rounded-lg lg:rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl text-sm lg:text-base touch-manipulation"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl lg:rounded-3xl p-6 lg:p-8 shadow-2xl border border-gray-100">
        <div className="flex items-center justify-center py-8 lg:py-12">
          <div className="text-center">
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-indigo-200/30">
              <RefreshCw className="h-6 w-6 lg:h-8 lg:w-8 animate-spin text-indigo-500" />
            </div>
            <p className="text-gray-600 font-medium text-sm lg:text-base">Loading conversation...</p>
          </div>
        </div>
      </div>
    );
  }

  const uniqueParticipants = new Set(messages.map(m => m.user_id)).size;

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
              <MessageSquare className="h-5 w-5 lg:h-6 lg:w-6" />
            </div>
            <div>
              <h2 className="text-lg lg:text-xl font-bold flex items-center">
                Live Discussion
                
              </h2>
              <p className="text-purple-100 text-xs lg:text-sm">Connect with fellow attendees</p>
            </div>
          </div>
          
          <div className="flex justify-between lg:block lg:text-right">
            <div className="flex items-center space-x-2 lg:space-x-4 text-sm">
              <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-lg lg:rounded-xl px-2 lg:px-3 py-1 lg:py-2 border border-white/30">
                <MessageCircle className="h-3 w-3 lg:h-4 lg:w-4 mr-1 lg:mr-2" />
                <span className="font-semibold text-xs lg:text-sm">{messages.length}</span>
                <span className="text-purple-200 ml-1 text-xs hidden sm:inline">messages</span>
              </div>
              <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-lg lg:rounded-xl px-2 lg:px-3 py-1 lg:py-2 border border-white/30">
                <Users className="h-3 w-3 lg:h-4 lg:w-4 mr-1 lg:mr-2" />
                <span className="font-semibold text-xs lg:text-sm">{uniqueParticipants}</span>
                <span className="text-purple-200 ml-1 text-xs hidden sm:inline">participants</span>
              </div>
            </div>
          </div>
        </div>

        {isTyping && (
          <div className="absolute bottom-0 left-4 lg:left-8 transform translate-y-1/2">
            <div className="bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-1 rounded-full text-xs font-medium shadow-lg border border-white/30">
              <Activity className="h-3 w-3 inline mr-1 animate-pulse" />
              Someone is typing...
            </div>
          </div>
        )}
      </div>

      <div className="h-80 lg:h-96 overflow-y-auto p-4 lg:p-6 space-y-4 lg:space-y-6 bg-gradient-to-b from-transparent to-indigo-50/20">
        {messages.length === 0 ? (
          <div className="text-center py-12 lg:py-16">
            <div className="w-16 h-16 lg:w-20 lg:h-20 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full flex items-center justify-center mx-auto mb-4 lg:mb-6 backdrop-blur-sm border border-indigo-200/30">
              <MessageSquare className="h-8 w-8 lg:h-10 lg:w-10 text-indigo-400" />
            </div>
            <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-2">Start the Conversation</h3>
            <p className="text-gray-500 text-sm lg:text-base">Be the first to share your thoughts about this event!</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const isCurrentUser = message.user_id === user?.id;
            const showAvatar = index === 0 || messages[index - 1]?.user_id !== message.user_id;
            const isConsecutive = index > 0 && messages[index - 1]?.user_id === message.user_id;
            
            return (
              <div 
                key={message.id} 
                className={`flex items-end space-x-2 lg:space-x-3 group ${
                  isCurrentUser ? 'flex-row-reverse space-x-reverse' : ''
                } ${isConsecutive ? 'mt-1' : 'mt-4 lg:mt-6'}`}
              >
                
                <div className="flex-shrink-0">
                  {showAvatar ? (
                    <div className="relative">
                      <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center text-white text-xs lg:text-sm font-bold shadow-lg border-2 border-white bg-gradient-to-r ${getRoleColor(message.profiles?.role)}`}>
                        {message.profiles?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      
                      <div className={`absolute -bottom-0.5 -right-0.5 lg:-bottom-1 lg:-right-1 w-4 h-4 lg:w-5 lg:h-5 rounded-full flex items-center justify-center text-white bg-gradient-to-r ${getRoleColor(message.profiles?.role)} border border-white shadow-sm`}>
                        {getRoleIcon(message.profiles?.role)}
                      </div>
                      
                      {onlineUsers.has(message.user_id) && (
                        <div className="absolute top-0 right-0 w-2.5 h-2.5 lg:w-3 lg:h-3 bg-green-400 border border-white rounded-full"></div>
                      )}
                    </div>
                  ) : (
                    <div className="w-8 lg:w-10"></div>
                  )}
                </div>

                <div className={`flex-1 min-w-0 max-w-xs sm:max-w-sm lg:max-w-md ${isCurrentUser ? 'text-right' : ''}`}>
                  
                  {showAvatar && (
                    <div className={`flex items-center space-x-2 mb-1 lg:mb-2 ${
                      isCurrentUser ? 'flex-row-reverse space-x-reverse' : ''
                    }`}>
                      <span className="text-xs lg:text-sm font-bold text-gray-900 truncate">
                        {isCurrentUser ? 'You' : (message.profiles?.full_name || 'Unknown User')}
                      </span>
                      {!isCurrentUser && message.profiles?.department && (
                        <span className={`text-xs text-white px-2 py-0.5 rounded-full font-medium bg-gradient-to-r ${getRoleColor(message.profiles?.role)} shadow-sm hidden sm:inline-block`}>
                          {message.profiles.department}
                        </span>
                      )}
                      <span className="text-xs text-gray-400 flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  )}
                  
                  <div className="relative group">
                    <div className={`rounded-xl lg:rounded-2xl px-3 lg:px-4 py-2 lg:py-3 text-sm shadow-lg border backdrop-blur-sm transition-all duration-300 hover:shadow-xl ${
                      isCurrentUser
                        ? message.isOptimistic
                          ? 'bg-blue-100/80 border-blue-200/50 text-blue-800 ml-auto'
                          : 'bg-gradient-to-r from-indigo-400 to-indigo-600 text-white ml-auto shadow-lg border-white/20'
                        : 'bg-white/90 text-gray-800 shadow-md border-gray-200/50'
                    } ${!isConsecutive ? 'relative' : ''}`}>
                      
                      <div className="relative z-10 flex items-center justify-between">
                        <span className="flex-1 break-words">{message.message}</span>
                        
                        <div className="flex items-center ml-2 lg:ml-3 space-x-1">
                          
                          {message.isOptimistic ? (
                            <RefreshCw className="h-3 w-3 animate-spin text-blue-600 flex-shrink-0" />
                          ) : isCurrentUser && (
                            <Zap className="h-3 w-3 text-white/70 flex-shrink-0" />
                          )}
                          
                          {isCurrentUser && !message.isOptimistic && (
                            <button
                              onClick={() => setDeleteConfirm(message.id)}
                              className="p-1 rounded-full hover:bg-red-100 active:bg-red-200 text-red-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 touch-manipulation flex-shrink-0"
                              title="Delete message"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-gray-200/50 bg-gradient-to-r from-white/50 to-indigo-50/30 backdrop-blur-sm p-4 lg:p-6">
        {error && (
          <div className="mb-4 p-3 lg:p-4 bg-red-50/80 border border-red-200/50 rounded-xl lg:rounded-2xl flex items-center text-red-700 text-sm backdrop-blur-sm">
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

        {isRegistered && profile?.role === 'student' ? (
          <div className="space-y-3 lg:space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 lg:gap-4">
              <div className="flex-1 relative">
                <textarea
                  value={newMessage}
                  onChange={handleTyping}
                  onKeyPress={handleKeyPress}
                  placeholder="Share your thoughts about this event..."
                  className="w-full px-3 lg:px-4 py-2 lg:py-3 pr-12 lg:pr-16 border-2 border-gray-200/50 rounded-xl lg:rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none bg-white/80 backdrop-blur-sm placeholder-gray-400 transition-all duration-300 shadow-sm hover:shadow-md text-sm lg:text-base"
                  rows="2"
                  disabled={sending}
                  maxLength={500}
                />
                
                <div className="absolute bottom-1 lg:bottom-2 right-1 lg:right-2 text-xs text-gray-400 bg-white/80 backdrop-blur-sm rounded-lg px-1.5 lg:px-2 py-0.5 lg:py-1">
                  {newMessage.length}/500
                </div>
                
                <button
                  className="absolute top-2 lg:top-3 right-8 lg:right-12 p-1 rounded-full hover:bg-gray-100 active:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors touch-manipulation"
                  title="Add emoji"
                >
                  <Smile className="h-4 w-4 lg:h-5 lg:w-5" />
                </button>
              </div>
              
              <button
                onClick={sendMessage}
                disabled={!newMessage.trim() || sending}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:from-indigo-700 active:to-purple-800 disabled:from-gray-400 disabled:to-gray-500 text-white px-4 lg:px-6 py-2 lg:py-3 rounded-xl lg:rounded-2xl font-semibold transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none min-w-[100px] lg:min-w-[120px] text-sm lg:text-base touch-manipulation"
              >
                {sending ? (
                  <>
                    <RefreshCw className="h-4 w-4 lg:h-5 lg:w-5 mr-2 animate-spin" />
                    <span className="hidden sm:inline">Sending</span>
                    <span className="sm:hidden">...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 lg:h-5 lg:w-5 mr-2" />
                    Send
                  </>
                )}
              </button>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 lg:gap-0 text-xs lg:text-sm">
              <div className="flex items-center space-x-3 lg:space-x-4 text-gray-500">
                <span className="flex items-center">
                  <Eye className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                  {uniqueParticipants} viewing
                </span>
                <span className="flex items-center">
                  <Activity className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                  {messages.length} messages
                </span>
              </div>
              
              <div className="text-xs text-gray-400 hidden sm:block">
                Press Enter to send, Shift+Enter for new line
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 lg:py-8">
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-r from-amber-400/20 to-orange-400/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-amber-200/30">
              <AlertCircle className="h-6 w-6 lg:h-8 lg:w-8 text-amber-500" />
            </div>
            <h3 className="text-base lg:text-lg font-bold text-gray-900 mb-2">Join the Discussion</h3>
            <p className="text-gray-600 font-medium text-sm lg:text-base px-4">
              {profile?.role !== 'student' 
                ? `Only students can participate in discussions. Your role: ${profile?.role}`
                : 'Register for this event to join the conversation and connect with other attendees'
              }
            </p>
          </div>
        )}
      </div>

      <DeleteConfirmModal
        isOpen={!!deleteConfirm}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirm(null)}
      />
    </div>
  );
};

export default EventChat;
