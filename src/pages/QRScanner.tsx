import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useAuth } from '../contexts/AuthContext';
import { Camera, CheckCircle2, XCircle, Loader2, User, Calendar } from 'lucide-react';

export const QRScanner: React.FC = () => {
  const { token } = useAuth();
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    scannerRef.current = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );

    scannerRef.current.render(onScanSuccess, onScanFailure);

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(error => console.error("Failed to clear scanner", error));
      }
    };
  }, []);

  async function onScanSuccess(decodedText: string) {
    if (loading) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/verify-qr', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ qrToken: decodedText }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setResult(data);
        // Play success sound if needed
      } else {
        setError(data.error);
      }
    } catch (e) {
      setError('Verification failed');
    } finally {
      setLoading(false);
    }
  }

  function onScanFailure(error: any) {
    // Silently ignore scan failures (they happen constantly while searching for a code)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Volunteer <span className="text-indigo-600">Scanner</span></h1>
        <p className="text-zinc-500 mt-2">Scan attendee QR codes to verify entry</p>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xl shadow-zinc-200/50 p-6">
        <div id="reader" className="overflow-hidden rounded-2xl border-4 border-zinc-100"></div>
        
        <div className="mt-8 space-y-4">
          {loading && (
            <div className="flex items-center justify-center p-8 bg-zinc-50 rounded-2xl">
              <Loader2 className="h-8 w-8 text-indigo-600 animate-spin mr-3" />
              <span className="font-bold text-zinc-600">Verifying Ticket...</span>
            </div>
          )}

          {error && (
            <div className="p-6 bg-red-50 border border-red-100 rounded-2xl flex items-center text-red-700">
              <XCircle className="h-8 w-8 mr-4 flex-shrink-0" />
              <div>
                <p className="font-black text-lg">Access Denied</p>
                <p className="font-medium">{error}</p>
              </div>
            </div>
          )}

          {result && (
            <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center text-emerald-700 animate-in fade-in zoom-in duration-300">
              <CheckCircle2 className="h-8 w-8 mr-4 flex-shrink-0" />
              <div className="flex-grow">
                <p className="font-black text-lg">Access Granted</p>
                <div className="mt-2 space-y-1">
                  <div className="flex items-center text-sm font-bold">
                    <User className="h-4 w-4 mr-2" />
                    {result.user.name}
                  </div>
                  <div className="flex items-center text-sm font-bold">
                    <Calendar className="h-4 w-4 mr-2" />
                    {result.event.title}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setResult(null)}
                className="bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-emerald-700 transition-colors"
              >
                Next
              </button>
            </div>
          )}

          {!loading && !error && !result && (
            <div className="text-center p-8 text-zinc-400 border-2 border-dashed border-zinc-100 rounded-2xl">
              <Camera className="h-12 w-12 mx-auto mb-2 opacity-20" />
              <p className="font-bold">Position QR code within the frame</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
