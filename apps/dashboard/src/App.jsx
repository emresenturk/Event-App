import { useState, useEffect } from 'react';

function App() {
  const [data, setData] = useState({
    totalRevenue: 0,
    totalRegistrations: 0,
    totalCheckIns: 0,
    classMix: {},
    geoMix: {}
  });

  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/dashboard');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch(err) {
      console.error('Failed to fetch dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll every 5 seconds to simulate real-time stream updates (<60s requirement)
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (cents) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
  };

  const getPercent = (count) => {
    if (!data.totalRegistrations) return 0;
    return Math.round((count / data.totalRegistrations) * 100);
  };

  if (loading) return <div className="dashboard-container">Loading...</div>;

  return (
    <div className="dashboard-container">
      <div className="header-row">
        <div>
          <h1>Executive Dashboard</h1>
          <p className="subtitle" style={{marginBottom: 0}}>Real-time event analytics and attendance.</p>
        </div>
        <div className="live-indicator">
          <div className="dot"></div> Live (<span style={{color: 'var(--text-muted)'}}>Last updated: {new Date(data.lastUpdatedAt).toLocaleTimeString()}</span>)
        </div>
      </div>

      <div className="grid">
        <div className="stats-card">
          <h3>Total Registrations</h3>
          <div className="stats-value">{data.totalRegistrations.toLocaleString()}</div>
          
          <div style={{marginTop: '32px'}}>
            <h4 style={{margin: '0 0 16px 0', fontSize: '14px', color: 'var(--text-muted)'}}>Mix By Class</h4>
            {Object.entries(data.classMix).map(([cls, count]) => (
              <div className="chart-bar-container" key={cls}>
                <div className="chart-label">
                  <span>{cls}</span>
                  <strong>{count.toLocaleString()} ({getPercent(count)}%)</strong>
                </div>
                <div className="chart-bar-bg">
                  <div className="chart-bar-fill" style={{width: `${getPercent(count)}%`}}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="stats-card">
          <h3>Sponsorship Revenue</h3>
          <div className="stats-value">{formatCurrency(data.totalRevenue)}</div>
          
          <div style={{marginTop: '32px'}}>
            <h4 style={{margin: '0 0 16px 0', fontSize: '14px', color: 'var(--text-muted)'}}>Top Regions</h4>
            {Object.entries(data.geoMix).map(([geo, count]) => (
              <div className="chart-bar-container" key={geo}>
                <div className="chart-label">
                  <span>{geo}</span>
                  <strong>{count.toLocaleString()}</strong>
                </div>
                <div className="chart-bar-bg">
                  <div className="chart-bar-fill" style={{width: `${getPercent(count)}%`, background: '#10B981'}}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="stats-card">
          <h3>On-Site Check-Ins</h3>
          <div className="stats-value">{data.totalCheckIns.toLocaleString()} <span>/ {data.totalRegistrations.toLocaleString()}</span></div>
          
          <div className="chart-bar-container" style={{marginTop: '16px'}}>
            <div className="chart-label">
              <span>Arrival Rate</span>
            </div>
            <div className="chart-bar-bg" style={{height: '24px', borderRadius: '12px'}}>
              <div className="chart-bar-fill" style={{
                width: `${data.totalRegistrations ? Math.round((data.totalCheckIns / data.totalRegistrations)*100) : 0}%`, 
                background: 'linear-gradient(90deg, var(--primary), #8B5CF6)',
                borderRadius: '12px'
              }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
