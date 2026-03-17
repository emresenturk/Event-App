import { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

function App() {
  const [attendeeId, setAttendeeId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    if (!scannerRef.current) {
      scannerRef.current = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );

      scannerRef.current.render(onScanSuccess, onScanFailure);
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(error => {
          console.error("Failed to clear html5QrcodeScanner. ", error);
        });
        scannerRef.current = null;
      }
    };
  }, []);

  const onScanSuccess = async (decodedText) => {
    if (loading) return; // Prevent double firing
    
    // Briefly clear the scanner string from UI to show active processing
    setAttendeeId(decodedText);
    await processScan(decodedText);
  };

  const onScanFailure = (error) => {
    // Ignore routine failures like "No QR Found"
  };

  const processScan = async (idToProcess) => {
    if (!idToProcess) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`http://localhost:4000/api/checkin/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attendeeId: idToProcess,
          scannerId: 'STAFF_001',
          venueGate: 'MAIN_ENTRANCE'
        })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      setResult({ type: 'success', data });
      setAttendeeId('');
    } catch(err) {
      setResult({ type: 'error', message: err.message });
    } finally {
      // Small timeout before enabling next scan to prevent rapid-fire scans
      setTimeout(() => setLoading(false), 2000); 
    }
  };

  const handleManualScan = async (e) => {
    e.preventDefault();
    await processScan(attendeeId);
  };

  return (
    <div className="container scanner-container">
      <div className="logo">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 5v4h2V5h4V3H5c-1.1 0-2 .9-2 2zm2 10H3v4c0 1.1.9 2 2 2h4v-2H5v-4zm14 4h-4v2h4c1.1 0 2-.9 2-2v-4h-2v4zm0-16h-4v2h4v4h2V5c0-1.1-.9-2-2-2z" fill="var(--primary)"/>
        </svg>
      </div>
      
      <h1>Staff Check-In</h1>
      <p className="subtitle">Scan Attendee Registration QR</p>

      {/* The container for the html5-qrcode video feed */}
      <div id="reader" className="camera-feed" style={{ pointerEvents: loading ? 'none' : 'auto', opacity: loading ? 0.5 : 1 }}></div>

      <div style={{marginTop: '24px', position: 'relative', width: '100%', maxWidth: '300px'}}>
        <div className="or-divider">OR</div>
        <form onSubmit={handleManualScan} style={{marginTop: '16px'}}>
          <div className="form-group">
            <input 
              placeholder="Enter ID Manually" 
              value={attendeeId} 
              onChange={e => setAttendeeId(e.target.value)}
              style={{textAlign: 'center'}}
              disabled={loading}
            />
          </div>
          <button type="submit" disabled={loading}>{loading ? 'Processing...' : 'Simulate Scan'}</button>
        </form>
      </div>

      {result && (
        <div style={{marginTop: '32px', width: '100%'}}>
           <div className={`status-message ${result.type === 'success' ? 'status-success' : 'status-error'}`} style={{justifyContent: 'center'}}>
              {result.type === 'success' ? result.data.message : result.message}
           </div>

           {result.type === 'success' && (
             <div style={{background: 'var(--surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--surface-border)'}}>
               <h2>{result.data.attendee.name}</h2>
               <p style={{color: 'var(--text-muted)'}}>{result.data.attendee.company || 'No Company'} • {result.data.attendee.class}</p>
               
               <div style={{marginTop: '16px'}}>
                 {JSON.parse(result.data.attendee.entitlements).map(ent => (
                   <span key={ent} className="entitlement-badge">{ent.replace(/_/g, ' ')}</span>
                 ))}
               </div>
             </div>
           )}
        </div>
      )}
    </div>
  );
}

export default App;
