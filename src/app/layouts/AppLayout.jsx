import React from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../features/auth/useAuth';
import { 
  LayoutDashboard, 
  Database, 
  Code, 
  History, 
  User, 
  LogOut, 
  Terminal 
} from 'lucide-react';

export const AppLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Schemas', path: '/schemas', icon: Database },
    { label: 'SQL Terminal', path: '/query', icon: Code },
    { label: 'History', path: '/history', icon: History },
  ];

  return (
    <div style={styles.container}>
      {/* Sidebar Navigation */}
      <aside style={styles.sidebar}>
        <div style={styles.logoArea}>
          <Terminal size={24} style={styles.logoIcon} />
          <span style={styles.logoText}>SQL assistant</span>
        </div>
        
        <nav style={styles.nav}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                style={isActive ? { ...styles.navLink, ...styles.navLinkActive } : styles.navLink}
              >
                <Icon size={18} style={isActive ? styles.navIconActive : styles.navIcon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User profile footer */}
        <div style={styles.footer}>
          <div style={styles.userProfile}>
            <div style={styles.avatar}>
              <User size={16} />
            </div>
            <div style={styles.userInfo}>
              <p style={styles.userName}>{user?.full_name || 'Active User'}</p>
              <p style={styles.userEmail}>{user?.email || 'user@example.com'}</p>
            </div>
          </div>
          <button style={styles.logoutButton} onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={styles.main}>
        <Outlet />
      </main>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    height: '100vh',
    width: '100vw',
    backgroundColor: '#0a0b10', // Dark space background
    color: '#f3f4f6',
    fontFamily: 'Inter, system-ui, sans-serif',
    overflow: 'hidden',
  },
  sidebar: {
    width: '260px',
    backgroundColor: '#11131c', // Sleek dashboard panel background
    borderRight: '1px solid #1f222f',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #1f222f',
  },
  logoIcon: {
    color: '#6366f1',
    marginRight: '10px',
  },
  logoText: {
    fontSize: '18px',
    fontWeight: 700,
    letterSpacing: '0.05em',
    color: '#ffffff',
    textTransform: 'uppercase',
  },
  nav: {
    flex: 1,
    padding: '20px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 16px',
    borderRadius: '8px',
    color: '#9ca3af',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'all 0.2s ease',
  },
  navLinkActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    color: '#ffffff',
  },
  navIcon: {
    color: '#9ca3af',
  },
  navIconActive: {
    color: '#6366f1',
  },
  footer: {
    padding: '16px',
    borderTop: '1px solid #1f222f',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  userProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#1f222f',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    color: '#9ca3af',
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#ffffff',
    margin: 0,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  userEmail: {
    fontSize: '11px',
    color: '#6b7280',
    margin: 0,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  logoutButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '8px 0',
    backgroundColor: 'transparent',
    border: '1px solid #ef4444',
    borderRadius: '6px',
    color: '#ef4444',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  main: {
    flex: 1,
    overflowY: 'auto',
    padding: '32px',
    position: 'relative',
  },
};
