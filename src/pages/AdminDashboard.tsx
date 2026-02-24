import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BarChart3, Users, Ticket, TrendingUp, Download, Loader2, Plus } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setStats(data);
    } catch (e) {
      console.error('Failed to fetch stats');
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12 gap-4">
        <div>
          <h1 className="text-4xl font-black text-zinc-900 tracking-tight">Admin <span className="text-indigo-600">Analytics</span></h1>
          <p className="text-zinc-500 mt-2">Platform-wide performance and engagement metrics</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center px-6 py-3 bg-white border border-zinc-200 rounded-xl font-bold text-zinc-700 hover:bg-zinc-50 transition-all">
            <Download className="h-5 w-5 mr-2" />
            Export CSV
          </button>
          <button className="flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
            <Plus className="h-5 w-5 mr-2" />
            New Event
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-indigo-50 rounded-2xl">
              <Ticket className="h-6 w-6 text-indigo-600" />
            </div>
            <span className="text-emerald-600 text-sm font-bold flex items-center">
              <TrendingUp className="h-4 w-4 mr-1" />
              +12%
            </span>
          </div>
          <p className="text-zinc-500 font-bold text-sm uppercase tracking-widest mb-1">Total Registrations</p>
          <h3 className="text-4xl font-black text-zinc-900">{stats?.total_registrations?.count || 0}</h3>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-emerald-50 rounded-2xl">
              <Users className="h-6 w-6 text-emerald-600" />
            </div>
            <span className="text-emerald-600 text-sm font-bold flex items-center">
              <TrendingUp className="h-4 w-4 mr-1" />
              +5%
            </span>
          </div>
          <p className="text-zinc-500 font-bold text-sm uppercase tracking-widest mb-1">Attendance Rate</p>
          <h3 className="text-4xl font-black text-zinc-900">{Math.round(stats?.attendance_rate?.rate || 0)}%</h3>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-amber-50 rounded-2xl">
              <BarChart3 className="h-6 w-6 text-amber-600" />
            </div>
          </div>
          <p className="text-zinc-500 font-bold text-sm uppercase tracking-widest mb-1">Active Events</p>
          <h3 className="text-4xl font-black text-zinc-900">{stats?.popular_events?.length || 0}</h3>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-sm">
        <div className="p-8 border-b border-zinc-100">
          <h3 className="text-xl font-bold text-zinc-900">Popular Events</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-50">
                <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Event Name</th>
                <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Registrations</th>
                <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {stats?.popular_events?.map((event: any, i: number) => (
                <tr key={i} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-8 py-6 font-bold text-zinc-900">{event.title}</td>
                  <td className="px-8 py-6 font-mono text-zinc-600">{event.reg_count}</td>
                  <td className="px-8 py-6">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-wider">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
