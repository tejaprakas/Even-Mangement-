import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../hooks/useSocket';
import { MapPin, Calendar, Users, ArrowLeft, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Event } from '../types';

export const EventDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { lastMessage } = useSocket();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  useEffect(() => {
    if (lastMessage && lastMessage.type === 'SEAT_UPDATE' && lastMessage.eventId === Number(id)) {
      setEvent(prev => prev ? { ...prev, available_seats: lastMessage.available_seats } : null);
    }
  }, [lastMessage, id]);

  const fetchEvent = async () => {
    try {
      const res = await fetch(`/api/events/${id}`);
      const data = await res.json();
      if (res.ok) setEvent(data);
    } catch (e) {
      console.error('Failed to fetch event');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setRegistering(true);
    setStatus(null);

    try {
      const res = await fetch(`/api/events/${id}/register`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });
      const data = await res.json();
      
      if (res.ok) {
        setStatus({ type: 'success', message: 'Registration successful! Check your tickets.' });
      } else {
        setStatus({ type: 'error', message: data.error });
      }
    } catch (e) {
      setStatus({ type: 'error', message: 'Failed to register. Please try again.' });
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-64px)]">
        <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-zinc-900">Event not found</h2>
        <button onClick={() => navigate('/')} className="mt-4 text-indigo-600 font-bold">Back to Home</button>
      </div>
    );
  }

  const isFull = event.available_seats <= 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-zinc-500 hover:text-zinc-900 mb-8 font-semibold transition-colors"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Back
      </button>

      <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xl shadow-zinc-200/50">
        <div className="h-64 sm:h-96 relative">
          <img
            src={event.image_url || `https://picsum.photos/seed/${event.id}/1200/800`}
            alt={event.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-6 right-6">
            <span className={`px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wider shadow-lg ${
              isFull ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
            }`}>
              {isFull ? 'Sold Out' : `${event.available_seats} Seats Left`}
            </span>
          </div>
        </div>

        <div className="p-8 sm:p-12">
          <div className="mb-4">
            <span className="text-sm font-bold text-indigo-600 uppercase tracking-widest">{event.category}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-zinc-900 mb-6 tracking-tight leading-tight">
            {event.title}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
            <div className="flex items-center p-4 bg-zinc-50 rounded-2xl">
              <Calendar className="h-6 w-6 text-indigo-600 mr-4" />
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Date & Time</p>
                <p className="text-zinc-900 font-bold">{format(new Date(event.date), 'PPP')}</p>
                <p className="text-zinc-500 text-sm">{format(new Date(event.date), 'p')}</p>
              </div>
            </div>
            <div className="flex items-center p-4 bg-zinc-50 rounded-2xl">
              <MapPin className="h-6 w-6 text-indigo-600 mr-4" />
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Venue</p>
                <p className="text-zinc-900 font-bold">{event.venue}</p>
              </div>
            </div>
            <div className="flex items-center p-4 bg-zinc-50 rounded-2xl">
              <Users className="h-6 w-6 text-indigo-600 mr-4" />
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Capacity</p>
                <p className="text-zinc-900 font-bold">{event.max_seats} Total</p>
              </div>
            </div>
          </div>

          <div className="prose prose-zinc max-w-none mb-12">
            <h3 className="text-xl font-bold text-zinc-900 mb-4">About this event</h3>
            <p className="text-zinc-600 text-lg leading-relaxed whitespace-pre-wrap">
              {event.description}
            </p>
          </div>

          {status && (
            <div className={`mb-8 p-4 rounded-2xl flex items-center ${
              status.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
            }`}>
              {status.type === 'success' ? <CheckCircle2 className="h-5 w-5 mr-3" /> : <AlertCircle className="h-5 w-5 mr-3" />}
              <span className="font-bold">{status.message}</span>
            </div>
          )}

          <button
            onClick={handleRegister}
            disabled={registering || isFull}
            className={`w-full py-5 rounded-2xl font-black text-xl transition-all shadow-xl flex items-center justify-center ${
              isFull 
                ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed shadow-none' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
            }`}
          >
            {registering ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : isFull ? (
              'Sold Out'
            ) : (
              'Register Now'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
