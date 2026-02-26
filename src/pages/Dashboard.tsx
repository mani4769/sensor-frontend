import { useQuery } from '@tanstack/react-query';
import { fetchDashboardSummary } from '../api/client';
import type { DashboardSummary, SensorData, Alert } from '../api/client';
import '../styles/Dashboard.css';

function StatCard({ title, value, icon, color }: { title: string; value: number | string; icon: string; color: string }) {
  return (
    <div className="stat-card" style={{ borderLeftColor: color }}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <h3>{title}</h3>
        <p className="stat-value">{value}</p>
      </div>
    </div>
  );
}

function SensorCard({ reading }: { reading: SensorData }) {
  const deviceName = reading.device_id || reading.topic.split('/').pop() || 'Unknown';
  
  return (
    <div className="sensor-card">
      <div className="sensor-header">
        <h3>📡 {deviceName}</h3>
        <span className="sensor-topic">{reading.topic}</span>
      </div>
      <div className="sensor-readings">
        <div className="reading">
          <span className="reading-label">🌡️ Temperature</span>
          <span className="reading-value">{reading.temperature.toFixed(1)}°C</span>
        </div>
        <div className="reading">
          <span className="reading-label">💧 Humidity</span>
          <span className="reading-value">{reading.humidity.toFixed(1)}%</span>
        </div>
        <div className="reading">
          <span className="reading-label">⚡ Voltage</span>
          <span className="reading-value">{reading.voltage.toFixed(1)}V</span>
        </div>
        <div className="reading">
          <span className="reading-label">🔌 Current</span>
          <span className="reading-value">{reading.current.toFixed(2)}A</span>
        </div>
        <div className="reading">
          <span className="reading-label">🎚️ Pressure</span>
          <span className="reading-value">{reading.pressure.toFixed(0)} hPa</span>
        </div>
      </div>
      <div className="sensor-footer">
        <span className="timestamp">
          Last update: {new Date(reading.received_at).toLocaleString()}
        </span>
      </div>
    </div>
  );
}

function AlertItem({ alert }: { alert: Alert }) {
  const deviceName = alert.device_id || alert.topic.split('/').pop() || 'Unknown';
  
  return (
    <div className={`alert-item ${alert.status}`}>
      <div className="alert-header">
        <span className="alert-device">🚨 {deviceName}</span>
        <span className={`alert-status ${alert.status}`}>{alert.status}</span>
      </div>
      <div className="alert-violations">
        {alert.violated_keys.map((key) => (
          <span key={key} className="violation-badge">
            {key}: {alert.actual_values[key]?.toFixed(2)}
          </span>
        ))}
      </div>
      <div className="alert-time">
        {new Date(alert.created_at).toLocaleString()}
      </div>
    </div>
  );
}

export function Dashboard() {
  const { data, isLoading, error, refetch } = useQuery<DashboardSummary>({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardSummary,
    refetchInterval: 5000, // Auto-refresh every 5 seconds
  });

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>⚠️ Error loading dashboard</h2>
        <p>{(error as Error).message}</p>
        <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="dashboard">
      <header className="page-header">
        <h1>📊 Dashboard</h1>
        <p>Real-time sensor monitoring overview</p>
      </header>

      <section className="stats-grid">
        <StatCard 
          title="Total Messages" 
          value={data.total_messages.toLocaleString()} 
          icon="📨" 
          color="#667eea" 
        />
        <StatCard 
          title="Total Alerts" 
          value={data.total_alerts.toLocaleString()} 
          icon="⚠️" 
          color="#f59e0b" 
        />
        <StatCard 
          title="Active Alerts (24h)" 
          value={data.active_alerts.toLocaleString()} 
          icon="🚨" 
          color="#ef4444" 
        />
        <StatCard 
          title="Active Devices" 
          value={data.latest_readings.length} 
          icon="📡" 
          color="#10b981" 
        />
      </section>

      <section className="dashboard-grid">
        <div className="section-card latest-readings">
          <h2>📡 Latest Sensor Readings</h2>
          <div className="sensors-grid">
            {data.latest_readings.length > 0 ? (
              data.latest_readings.map((reading) => (
                <SensorCard key={reading.id} reading={reading} />
              ))
            ) : (
              <p className="no-data">No sensor readings yet. Start the MQTT publisher simulator.</p>
            )}
          </div>
        </div>

        <div className="section-card recent-alerts">
          <h2>🚨 Recent Alerts</h2>
          <div className="alerts-list">
            {data.recent_alerts.length > 0 ? (
              data.recent_alerts.map((alert) => (
                <AlertItem key={alert.id} alert={alert} />
              ))
            ) : (
              <p className="no-data">No alerts triggered. All sensors within threshold.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
