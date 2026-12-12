
  import { useState } from 'react';
  import { Hotel, LockKeyhole, Mail } from 'lucide-react';
  import { supabase } from '../supabaseClient';

  export default function AdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function handleSubmit(e) {
      e.preventDefault();
      setError('');
      setBusy(true);

      try {
        const { error: authError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password
          });

        if (authError) {
          setError(authError.message);
        }
      } catch (err) {
        setError(err.message || 'Something went wrong. Please try again.');
      } finally {
        setBusy(false);
      }
    }

    return (
      <div className="login-screen">

        {/* LEFT SIDE - BRANDING */}
        <div className="login-art">
          <div className="login-art-content">

            <div className="brand light">
              <span className="brand-mark">
                <Hotel size={23} />
              </span>

              <span>
                DO NOT DISTURB
                <small>HOTEL ADMINISTRATION</small>
              </span>
            </div>

            <div className="art-copy">
              <span className="eyebrow">
                WELCOME TO YOUR WORKSPACE
              </span>

              <h1>
                Welcome to<br /><br  />
                Do Not Disturb.
              </h1>

              <p>
                Manage your hotel rooms, reservations and
                guest experiences with elegance and ease.
              </p>
            </div>

            <div className="art-footer">
              LUXURY HOTEL MANAGEMENT SYSTEM
            </div>

          </div>
        </div>

        {/* RIGHT SIDE - LOGIN FORM */}
        <div className="login-form-wrap">

          <form className="login-card" onSubmit={handleSubmit}>

            <div className="login-icon">
              <LockKeyhole size={24} />
            </div>

            <span className="eyebrow">
              ADMIN PORTAL
            </span>

            <h2>Welcome back</h2>

            <p className="muted">
              Sign in to access your hotel administration dashboard.
            </p>

            <label htmlFor="admin-email">
              Email address
            </label>

            <div className="input-with-icon">
              <Mail size={18} />

              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your admin email"
                autoComplete="username"
                required
              />
            </div>

            <label htmlFor="admin-password">
              Password
            </label>

            <div className="input-with-icon">
              <LockKeyhole size={18} />

              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="primary-btn full"
              disabled={busy}
            >
              {busy ? 'Signing in...' : 'Enter Admin Dashboard'}
            </button>

            <p className="login-note">
              Access is restricted to authorized administrators only.
            </p>

          </form>
        </div>

      </div>
    );
  }
