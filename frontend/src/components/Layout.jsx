import { Outlet, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { FiHome, FiUsers, FiActivity, FiLogOut, FiCalendar, FiUserPlus } from 'react-icons/fi';
import '../styles/Layout.css';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  const navLinks = [
    { path: '/dashboard', icon: <FiHome size={20} />, label: 'Dashboard' },
    { path: '/patients', icon: <FiUsers size={20} />, label: 'Patients' },
    { path: '/doctors', icon: <FiUserPlus size={20} />, label: 'Doctors' },
    { path: '/appointments', icon: <FiCalendar size={20} />, label: 'Appointments' },
  ];

  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="layout-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1 className="sidebar-title">
            <FiActivity size={28} />
            HealthCare
          </h1>
          <p className="sidebar-subtitle">^ __ ^</p>
        </div>

        <nav className="sidebar-nav">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-item ${location.pathname.startsWith(link.path) ? 'active' : ''}`}
            >
              {link.icon} {link.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            <FiLogOut size={20} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-header">
          <h2 className="header-title">Overview</h2>
          <div className="header-actions">
            <div className="user-avatar">A</div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
