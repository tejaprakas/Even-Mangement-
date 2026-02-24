import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar as CalendarIcon, Users } from 'lucide-react';
import { Event } from '../types';
import { format } from 'date-fns';

interface EventCardProps {
  event: Event;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const isFull = event.available_seats <= 0;

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col group">
      <div className="relative h-48 overflow-hidden">
        <img
          src={event.image_url || `https://picsum.photos/seed/${event.id}/800/600`}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 right-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
            isFull ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
          }`}>
            {isFull ? 'Full' : `${event.available_seats} Seats Left`}
          </span>
        </div>
      </div>
      
      <div className="p-6 flex-grow flex flex-col">
        <div className="mb-2">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{event.category}</span>
        </div>
        <h3 className="text-xl font-bold text-zinc-900 mb-2 line-clamp-1">{event.title}</h3>
        
        <div className="space-y-2 mb-6">
          <div className="flex items-center text-zinc-500 text-sm">
            <CalendarIcon className="h-4 w-4 mr-2" />
            {format(new Date(event.date), 'PPP p')}
          </div>
          <div className="flex items-center text-zinc-500 text-sm">
            <MapPin className="h-4 w-4 mr-2" />
            {event.venue}
          </div>
        </div>
        
        <div className="mt-auto">
          <Link
            to={`/events/${event.id}`}
            className="block w-full text-center bg-zinc-900 text-white py-3 rounded-xl font-semibold hover:bg-zinc-800 transition-colors"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};
