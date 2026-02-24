import React, { useState, useEffect } from 'react';
import { EventCard } from '../components/EventCard';
import { Event } from '../types';
import { useSocket } from '../hooks/useSocket';
import { Search, Filter, Loader2 } from 'lucide-react';

export const Home: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const { lastMessage } = useSocket();

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (lastMessage) {
      if (lastMessage.type === 'EVENT_CREATED') {
        setEvents(prev => [...prev, lastMessage.event]);
      } else if (lastMessage.type === 'SEAT_UPDATE') {
        setEvents(prev => prev.map(e => 
          e.id === lastMessage.eventId 
            ? { ...e, available_seats: lastMessage.available_seats } 
            : e
        ));
      }
    }
  }, [lastMessage]);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events');
      const data = await res.json();
      setEvents(data);
    } catch (e) {
      console.error('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase()) || 
                         e.venue.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || e.category === category;
    return matchesSearch && matchesCategory;
  });

  const categories = ['All', ...Array.from(new Set(events.map(e => e.category)))];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl sm:text-6xl font-black text-zinc-900 mb-4 tracking-tight">
          Discover Campus <span className="text-indigo-600">Events</span>
        </h1>
        <p className="text-zinc-500 text-lg max-w-2xl mx-auto">
          Join the most exciting workshops, hackathons, and tech talks happening around campus.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-12">
        <div className="relative flex-grow">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search events or venues..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-zinc-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-6 py-4 rounded-2xl font-semibold whitespace-nowrap transition-all ${
                category === cat 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                  : 'bg-white text-zinc-600 border border-zinc-200 hover:border-indigo-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-zinc-50 rounded-3xl border-2 border-dashed border-zinc-200">
          <p className="text-zinc-500 text-lg">No events found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};
