import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchSensorData } from '../api/client';
import type { SensorDataPage, SensorData } from '../api/client';
import '../styles/RawData.css';

export function RawData() {
  const [page, setPage] = useState(1);
  const [topicFilter, setTopicFilter] = useState<string>('');
  const pageSize = 20;

  const { data, isLoading, error, refetch } = useQuery<SensorDataPage>({
    queryKey: ['sensorData', page, topicFilter],
    queryFn: () => fetchSensorData({
      page,
      page_size: pageSize,
      topic: topicFilter || undefined,
    }),
    refetchInterval: 10000,
  });

  const totalPages = data ? Math.ceil(data.total / pageSize) : 0;

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading sensor data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>⚠️ Error loading data</h2>
        <p>{(error as Error).message}</p>
        <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="raw-data-page">
      <header className="page-header">
        <h1>📋 Raw Sensor Data</h1>
        <p>Historical sensor readings from all devices</p>
      </header>

      <div className="filters-bar">
        <div className="filter-group">
          <label>Topic:</label>
          <input
            type="text"
            placeholder="Filter by topic..."
            value={topicFilter}
            onChange={(e) => { setTopicFilter(e.target.value); setPage(1); }}
          />
        </div>
        <div className="filter-info">
          Showing {data?.items.length || 0} of {data?.total || 0} records
        </div>
      </div>

      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Timestamp</th>
              <th>Topic</th>
              <th>Device</th>
              <th>🌡️ Temp (°C)</th>
              <th>💧 Humidity (%)</th>
              <th>⚡ Voltage (V)</th>
              <th>🔌 Current (A)</th>
              <th>🎚️ Pressure (hPa)</th>
            </tr>
          </thead>
          <tbody>
            {data?.items.length === 0 ? (
              <tr>
                <td colSpan={9} className="no-data-cell">
                  No sensor data found. Start the MQTT publisher simulator to generate data.
                </td>
              </tr>
            ) : (
              data?.items.map((item: SensorData) => (
                <DataRow key={item.id} data={item} />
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

function DataRow({ data }: { data: SensorData }) {
  const deviceName = data.device_id || data.topic.split('/').pop() || '-';
  
  return (
    <tr>
      <td>{data.id}</td>
      <td className="timestamp-cell">{new Date(data.received_at).toLocaleString()}</td>
      <td className="topic-cell">{data.topic}</td>
      <td>{deviceName}</td>
      <td className="value-cell">{data.temperature.toFixed(2)}</td>
      <td className="value-cell">{data.humidity.toFixed(2)}</td>
      <td className="value-cell">{data.voltage.toFixed(2)}</td>
      <td className="value-cell">{data.current.toFixed(3)}</td>
      <td className="value-cell">{data.pressure.toFixed(1)}</td>
    </tr>
  );
}
