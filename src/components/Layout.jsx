
import { useState } from 'react';
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation
} from 'react-router-dom';

import {
  BedDouble,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Users,
  MessageSquare
} from 'lucide-react';

import { adminSupabase } from '../supabaseClient';
import logo from '../assets/logo.png';

const links = [
  {
    to: '/admin',
    label: 'Dashboard',
    icon: LayoutDashboard,
    end: true
  },
  {
    to: '/admin/rooms',
    label: 'Rooms',
    icon: BedDouble
  },
  {
    to: '/admin/bookings',
    label: 'Bookings',
    icon: CalendarCheck
  },
  {
    to: '/admin/guests',
    label: 'Guests',
    icon: Users
  },
  {
    to: '/admin/messages',
    label: 'Messages',
    icon: MessageSquare
  }
];

export default function Layout({ session }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);

    const { error } = await adminSupabase.auth.signOut();

    if (error) {
      alert('Logout failed: ' + error.message);
      setLoggingOut(false);
      return;
    }

    navigate('/admin/login', { replace: true });
  }

  const email = session?.user?.email || 'Administrator';

  const currentPage =
    links.find(link =>
      link.end
        ? location.pathname === link.to
        : location.pathname.startsWith(link.to)
    )?.label || 'Hotel Administration';

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className="sidebar">

        {/* HOTEL LOGO */}
        <div className="brand admin-brand">
          <img
            src={logo}
            alt="Do Not Disturb Hotel"
            className="admin-logo"
          />

          <span className="admin-brand-label">
            ADMIN WORKSPACE
          </span>
        </div>

        <div className="nav-caption">
          MAIN MENU
        </div>

        {/* NAVIGATION */}
        <nav className="admin-navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* ADMIN PROFILE AND LOGOUT */}
        <div className="sidebar-bottom">

          <div className="admin-profile">

            <div className="avatar">
              {email[0].toUpperCase()}
            </div>

            <div className="admin-profile-info">
              <strong>Administrator</strong>
              <small title={email}>{email}</small>
            </div>

          </div>

          <button
            className="logout-btn"
            onClick={logout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            <span>
              {loggingOut ? 'Signing out...' : 'Sign out'}
            </span>
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-area">

        {/* TOP BAR */}
        <header className="topbar">

          <div className="topbar-heading">
            <span className="topbar-label">
              DO NOT DISTURB
            </span>

            <strong>{currentPage}</strong>
          </div>

          <div className="topbar-right">
            <span className="online-dot" />
            <span>System online</span>
          </div>

        </header>

        {/* PAGE CONTENT */}
        <div className="page-content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}
