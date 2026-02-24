import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { QRCodeDisplay } from '../components/QRCodeDisplay';
import { Ticket, Calendar, MapPin, Loader2, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { Registration } from '../types';

export const MyTickets: React.FC = () => {
  const { token } = useAuth();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Registration | null>(null);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/my-registrations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setRegistrations(data);
    } catch (e) {
      console.error('Failed to fetch tickets');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-64px)]">
        <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-black text-zinc-900 tracking-tight">My <span className="text-indigo-600">Tickets</span></h1>
        <p className="text-zinc-500 mt-2">Manage your registrations and entry passes</p>
      </div>

      {registrations.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-zinc-200">
          <Ticket className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
          <p className="text-zinc-500 text-lg">You haven't registered for any events yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            {registrations.map(reg => (
              <button
                key={reg.id}
                onClick={() => setSelectedTicket(reg)}
                className={`w-full text-left p-6 rounded-2xl border transition-all flex items-center justify-between group ${
                  selectedTicket?.id === reg.id 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100' 
                    : 'bg-white border-zinc-200 text-zinc-900 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-xl ${selectedTicket?.id === reg.id ? 'bg-indigo-500' : 'bg-zinc-100'}`}>
                    <Ticket className={`h-6 w-6 ${selectedTicket?.id === reg.id ? 'text-white' : 'text-zinc-500'}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg line-clamp-1">{reg.title}</h3>
                    <p className={`text-sm ${selectedTicket?.id === reg.id ? 'text-indigo-100' : 'text-zinc-500'}`}>
                      {format(new Date(reg.date!), 'PPP')}
                    </p>
                  </div>
                </div>
                <ChevronRight className={`h-5 w-5 transition-transform ${selectedTicket?.id === reg.id ? 'translate-x-1' : 'group-hover:translate-x-1 text-zinc-400'}`} />
              </button>
            ))}
          </div>

          <div className="lg:sticky lg:top-24 h-fit">
            {selectedTicket ? (
              <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-2xl shadow-zinc-200/50">
                <div className="bg-indigo-600 p-8 text-white text-center">
                  <h2 className="text-2xl font-black tracking-tight mb-2">Entry Pass</h2>
                  <p className="text-indigo-100 text-sm">Scan this code at the venue entrance</p>
                </div>
                <div className="p-8">
                  <div className="flex justify-center mb-8">
                    <QRCodeDisplay value={selectedTicket.qr_token} size={240} />
                  </div>
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-3xl font-black text-zinc-900 mb-2">{selectedTicket.title}</h4>
                      <div className="flex items-center text-zinc-500 font-medium">
                        <MapPin className="h-4 w-4 mr-2" />
                        {selectedTicket.venue}
                      </div>
                      <div className="flex items-center text-zinc-500 font-medium mt-1">
                        <Calendar className="h-4 w-4 mr-2" />
                        {format(new Date(selectedTicket.date!), 'PPP p')}
                      </div>
                    </div>
                    <div className="pt-6 border-t border-zinc-100 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Status</p>
                        <p className={`font-bold ${selectedTicket.attended ? 'text-emerald-600' : 'text-indigo-600'}`}>
                          {selectedTicket.attended ? 'Attended' : 'Valid Entry'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Ticket ID</p>
                        <p className="font-mono text-sm text-zinc-900">#REG-{selectedTicket.id.toString().padStart(4, '0')}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-12 bg-zinc-50 rounded-3xl border-2 border-dashed border-zinc-200 text-zinc-400">
                <Ticket className="h-16 w-16 mb-4 opacity-20" />
                <p className="font-bold">Select a ticket to view details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
