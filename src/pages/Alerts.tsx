import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchAlerts } from '../api/client';
import type { AlertPage, Alert } from '../api/client';
import '../styles/Alerts.css';

export function Alerts() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [topicFilter, setTopicFilter] = useState<string>('');
  const pageSize = 15;

  const { data, isLoading, error, refetch } = useQuery<AlertPage>({
    queryKey: ['alerts', page, statusFilter, topicFilter],
    queryFn: () => fetchAlerts({
      page,
      page_size: pageSize,
      status: statusFilter || undefined,
      topic: topicFilter || undefined,
    }),
    refetchInterval: 10000,
  });

  const totalPages = data ? Math.ceil(data.total / pageSize) : 0;

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading alerts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>⚠️ Error loading alerts</h2>
        <p>{(error as Error).message}</p>
        <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="alerts-page">
      <header className="page-header">
        <h1>🚨 Alerts</h1>
        <p>All triggered threshold alerts</p>
      </header>

      <div className="filters-bar">
        <div className="filter-group">
          <label>Status:</label>
          <select 
            value={statusFilter} 
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Topic:</label>
          <input
            type="text"
            placeholder="e.g., sensors/device-1"
            value={topicFilter}
            onChange={(e) => { setTopicFilter(e.target.value); setPage(1); }}
          />
        </div>
        <div className="filter-info">
          Showing {data?.items.length || 0} of {data?.total || 0} alerts
        </div>
      </div>

      <div className="alerts-table-container">
        <table className="alerts-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Timestamp</th>
              <th>Topic / Device</th>
              <th>Violated Parameters</th>
              <th>Actual Values</th>
              <th>Thresholds</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.length === 0 ? (
              <tr>
                <td colSpan={7} className="no-data-cell">
                  No alerts found. All sensors are within threshold limits.
                </td>
              </tr>
            ) : (
              data?.items.map((alert: Alert) => (
                <AlertRow key={alert.id} alert={alert} />
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            ← Previous
          </button>
          <span className="page-info">
            Page {page} of {totalPages}
          </span>
          <button 
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

function AlertRow({ alert }: { alert: Alert }) {
  const deviceName = alert.device_id || alert.topic.split('/').pop() || 'Unknown';
  
  return (
    <tr className={`alert-row ${alert.status}`}>
      <td>{alert.id}</td>
      <td>{new Date(alert.created_at).toLocaleString()}</td>
      <td>
        <div className="device-info">
          <span className="device-name">{deviceName}</span>
          <span className="topic-name">{alert.topic}</span>
        </div>
      </td>
      <td>
        <div className="violation-badges">
          {alert.violated_keys.map((key) => (
            <span key={key} className="violation-badge">{key}</span>
          ))}
        </div>
      </td>
      <td>
        <div className="values-list">
          {alert.violated_keys.map((key) => (
            <div key={key} className="value-item">
              <span className="value-key">{key}:</span>
              <span className="value-actual">{alert.actual_values[key]?.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </td>
      <td>
        <div className="values-list">
          {alert.violated_keys.map((key) => {
            const threshold = alert.threshold_values[key];
            return (
              <div key={key} className="value-item">
                <span className="value-key">{key}:</span>
                <span className="value-threshold">
                  {threshold ? `${threshold.min} - ${threshold.max}` : 'N/A'}
                </span>
              </div>
            );
          })}
        </div>
      </td>
      <td>
        <span className={`status-badge ${alert.status}`}>
          {alert.status}
        </span>
      </td>
    </tr>
  );
}
