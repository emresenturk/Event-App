import { useState } from 'react';

function App() {
  const [step, setStep] = useState(1);
  const [packageId, setPackageId] = useState(null);
  const [pkgData, setPkgData] = useState(null);
  
  const [purchaseForm, setPurchaseForm] = useState({ company: '', billingContact: '', type: 'BRONZE' });
  const [allocForm, setAllocForm] = useState({ name: '', attendeeEmail: '' });
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const PACKAGES = [
    { type: 'BRONZE', price: '$25,000', passes: 3, desc: 'Booth + 3 VIP Passes' },
    { type: 'SILVER', price: '$50,000', passes: 5, desc: 'Large Booth + 5 VIP Passes' },
    { type: 'GOLD', price: '$125,000', passes: 10, desc: 'Headline + 10 VIP Passes' }
  ];

  const handlePurchase = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('http://localhost:4000/api/sponsorships/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(purchaseForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setPackageId(data.id);
      setPkgData(data);
      setStep(2);
      setResult({ type: 'success', message: 'Purchase successful! You can now allocate your passes.' });
    } catch (err) {
      setResult({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleAllocate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`http://localhost:4000/api/sponsorships/packages/${packageId}/allocate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(allocForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setPkgData(prev => ({...prev, remainingPasses: prev.remainingPasses - 1}));
      setAllocForm({ name: '', attendeeEmail: '' });
      setResult({ type: 'success', message: `Pass allocated to ${data.email}!` });
    } catch(err) {
      setResult({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container container-wide">
      <div className="logo">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9v-2h2v2zm0-4H9V7h2v5z" fill="var(--primary)"/>
        </svg>
      </div>
      
      <h1>Sponsor Portal</h1>
      <p className="subtitle">Manage your partner sponsorship package and attendee passes.</p>

      {result && (
        <div className={`status-message ${result.type === 'success' ? 'status-success' : 'status-error'}`}>
          {result.message}
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handlePurchase}>
          <div className="cards">
            {PACKAGES.map(pkg => (
              <div 
                key={pkg.type}
                className={`card ${purchaseForm.type === pkg.type ? 'selected' : ''}`}
                onClick={() => setPurchaseForm({...purchaseForm, type: pkg.type})}
              >
                <h3>{pkg.type}</h3>
                <div className="price">{pkg.price}</div>
                <ul>
                  <li>{pkg.desc}</li>
                  <li>Dedicated Support</li>
                  <li>Logo on Website</li>
                </ul>
              </div>
            ))}
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px'}}>
            <div className="form-group">
              <label>Company Name</label>
              <input required value={purchaseForm.company} onChange={e => setPurchaseForm({...purchaseForm, company: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Billing Contact</label>
              <input required type="email" value={purchaseForm.billingContact} onChange={e => setPurchaseForm({...purchaseForm, billingContact: e.target.value})} />
            </div>
          </div>
          
          <button type="submit" disabled={loading}>
            {loading ? 'Processing...' : 'Complete Purchase'}
          </button>
        </form>
      ) : (
        <div>
          <div className="card" style={{textAlign: 'left', marginBottom: '32px'}}>
            <h3>Your Package: {pkgData?.type}</h3>
            <p>Passes Remaining: <strong style={{color: 'var(--primary)', fontSize: '24px'}}>{pkgData?.remainingPasses}</strong> / {pkgData?.includedPasses}</p>
          </div>

          {pkgData?.remainingPasses > 0 ? (
            <form onSubmit={handleAllocate}>
              <h3>Allocate a Pass</h3>
              <div className="form-group">
                <label>Attendee Name</label>
                <input required value={allocForm.name} onChange={e => setAllocForm({...allocForm, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Attendee Email</label>
                <input required type="email" value={allocForm.attendeeEmail} onChange={e => setAllocForm({...allocForm, attendeeEmail: e.target.value})} />
              </div>
              <button type="submit" disabled={loading}>Allocate Pass</button>
            </form>
          ) : (
            <div className="status-message status-success">All passes have been allocated!</div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
