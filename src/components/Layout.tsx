import { NavLink, Outlet } from 'react-router-dom';
import '../styles/Layout.css';

export function Layout() {
  return (
    <div className="app-layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h1>🔌 Sensor Monitor</h1>
        </div>
        <ul className="nav-links">
          <li>
            <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>
              📊 Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/alerts" className={({ isActive }) => isActive ? 'active' : ''}>
              🚨 Alerts
            </NavLink>
          </li>
          <li>
            <NavLink to="/raw-data" className={({ isActive }) => isActive ? 'active' : ''}>
              📋 Raw Data
            </NavLink>
          </li>
        </ul>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
