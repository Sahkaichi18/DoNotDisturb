
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BedDouble,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Users,
  Hotel
} from 'lucide-react';

import { supabase } from '../supabaseClient';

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
  }
];

export default function Layout({ session }) {
  const navigate = useNavigate();

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert('Logout failed: ' + error.message);
      return;
    }

    navigate('/admin/login', { replace: true });
  }

  const email = session?.user?.email || 'Administrator';

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className="sidebar">

        {/* HOTEL BRAND */}
        <div className="brand">
          <span className="brand-mark">
            <Hotel size={22} />
          </span>

          <span>
            DO NOT DISTURB
            <small>HOTEL ADMINISTRATION</small>
          </span>
        </div>

        <div className="nav-caption">
          WORKSPACE
        </div>

        {/* NAVIGATION */}
        <nav>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* ADMIN PROFILE AND LOGOUT */}
        <div className="sidebar-bottom">

          <div className="admin-mini">

            <div className="avatar">
              {email[0].toUpperCase()}
            </div>

            <div>
              <strong>Administrator</strong>
              <small>{email}</small>
            </div>

          </div>

          <button
            className="logout-btn"
            onClick={logout}
          >
            <LogOut size={17} />
            Sign out
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-area">

        <header className="topbar">

          <div>
            <span className="topbar-label">
              DO NOT DISTURB
            </span>

            <strong>Hotel Administration</strong>
          </div>

          <div className="topbar-right">
            <span className="online-dot" />
            System online
          </div>

        </header>

        <div className="page-content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}
