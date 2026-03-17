import { useState } from 'react';

function App() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    attendeeClass: 'CUSTOMER'
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('http://localhost:4000/api/registrations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setResult({ type: 'success', data });
      setFormData({ name: '', email: '', attendeeClass: 'CUSTOMER' });
    } catch (err) {
      setResult({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="logo">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
      </div>
      
      <h1>Event Registration</h1>
      <p className="subtitle">Join us at the Annual Customer Event at the Javits Center.</p>

      {result && (
        <div className={`status-message ${result.type === 'success' ? 'status-success' : 'status-error'}`}>
          {result.type === 'success' 
            ? `Success! You are ${result.data.status === 'WAITLIST' ? 'on the waitlist' : 'confirmed'} with ticket #${result.data.id.substring(0,8)}`
            : result.message
          }
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name</label>
          <input 
            type="text" 
            required 
            placeholder="Jane Doe"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
        </div>

        <div className="form-group">
          <label>Email Address</label>
          <input 
            type="email" 
            required 
            placeholder="jane@example.com"
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})}
          />
        </div>

        <div className="form-group">
          <label>Attendee Type</label>
          <select 
            value={formData.attendeeClass}
            onChange={e => setFormData({...formData, attendeeClass: e.target.value})}
          >
            <option value="CUSTOMER">Customer (Free)</option>
            <option value="PARTNER">Partner ($1,000)</option>
            <option value="MEDIA">Media / Analyst (Free)</option>
            <option value="INVESTOR">Investor (Free)</option>
          </select>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Processing...' : formData.attendeeClass === 'PARTNER' ? 'Pay $1,000 & Register' : 'Register Now'}
        </button>
      </form>
    </div>
  );
}

export default App;
