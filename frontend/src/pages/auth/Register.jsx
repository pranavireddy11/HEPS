import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Baby, Stethoscope, Mail, Lock, User as UserIcon } from 'lucide-react';

const Register = () => {
  const [role, setRole] = useState('caregiver');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register, signInWithGoogle } = useAuth();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { role: userRole } = await register(email, password, username, role);
      navigate(`/${userRole}/dashboard`);
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please login instead.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setError('');
    setLoading(true);

    try {
      const { role: userRole } = await signInWithGoogle(role);
      navigate(`/${userRole}/dashboard`);
    } catch (err) {
      setError('Google sign-up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: '420px' }}>
        <div className="auth-header">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✨</div>
          <h1 style={{ background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: '2.2rem' }}>Join HEPS</h1>
          <p style={{ color: 'var(--color-text-light)', fontWeight: 600 }}>Create an account to start your journey ✨</p>
        </div>

        {error && (
          <div style={{ 
            background: '#fff1f2', 
            color: 'var(--color-danger)', 
            padding: '1rem', 
            borderRadius: '16px', 
            marginBottom: '1.5rem',
            fontSize: '0.85rem',
            fontWeight: 700,
            border: '1px solid #fda4af'
          }}>
            {error}
          </div>
        )}

        {/* Beautiful Role Selector */}
        <div style={{ marginBottom: '2rem' }}>
          <label style={{ display: 'block', textAlign: 'center', fontSize: '0.9rem', fontWeight: 800, color: 'var(--color-text-light)', marginBottom: '1rem' }}>I am a...</label>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              type="button"
              onClick={() => setRole('caregiver')}
              style={{
                flex: 1,
                padding: '1rem',
                borderRadius: '20px',
                border: '2px solid',
                borderColor: role === 'caregiver' ? 'var(--color-pink-deep)' : 'var(--color-bg)',
                background: role === 'caregiver' ? 'var(--color-pink-light)' : 'var(--color-bg)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: role === 'caregiver' ? 'var(--shadow-md)' : 'none'
              }}
            >
              <div style={{ 
                width: 48, height: 48, borderRadius: '14px', 
                background: role === 'caregiver' ? 'white' : 'var(--color-lavender-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Baby size={24} color={role === 'caregiver' ? 'var(--color-pink-deep)' : 'var(--color-text-light)'} />
              </div>
              <span style={{ fontWeight: 800, fontSize: '0.85rem', color: role === 'caregiver' ? 'var(--color-pink-deep)' : 'var(--color-text-light)' }}>Caregiver</span>
            </button>

            <button 
              type="button"
              onClick={() => setRole('pediatrician')}
              style={{
                flex: 1,
                padding: '1rem',
                borderRadius: '20px',
                border: '2px solid',
                borderColor: role === 'pediatrician' ? 'var(--color-blue-deep)' : 'var(--color-bg)',
                background: role === 'pediatrician' ? 'var(--color-blue-light)' : 'var(--color-bg)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: role === 'pediatrician' ? 'var(--shadow-md)' : 'none'
              }}
            >
              <div style={{ 
                width: 48, height: 48, borderRadius: '14px', 
                background: role === 'pediatrician' ? 'white' : 'var(--color-lavender-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Stethoscope size={24} color={role === 'pediatrician' ? 'var(--color-blue-deep)' : 'var(--color-text-light)'} />
              </div>
              <span style={{ fontWeight: 800, fontSize: '0.85rem', color: role === 'pediatrician' ? 'var(--color-blue-deep)' : 'var(--color-text-light)' }}>Pediatrician</span>
            </button>
          </div>
        </div>

        <button className="google-btn" onClick={handleGoogleRegister} disabled={loading} style={{ borderRadius: '16px', border: '1px solid var(--color-lavender-light)' }}>
           <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Google Sign Up
        </button>

        <div className="divider" style={{ margin: '1.5rem 0' }}>Or use email</div>

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="input-group">
            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <UserIcon size={14} /> Username
            </label>
            <input 
              type="text" 
              className="input-control" 
              placeholder="Your name" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{ padding: '0.8rem 1rem', borderRadius: '12px' }}
            />
          </div>

          <div className="input-group">
            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Mail size={14} /> Email Address
            </label>
            <input 
              type="email" 
              className="input-control" 
              placeholder="you@email.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ padding: '0.8rem 1rem', borderRadius: '12px' }}
            />
          </div>
          
          <div className="input-group">
            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Lock size={14} /> Password
            </label>
            <input 
              type="password" 
              className="input-control" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ padding: '0.8rem 1rem', borderRadius: '12px' }}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '1rem', borderRadius: '16px', fontWeight: 800, fontSize: '1rem', marginTop: '0.5rem' }}>
            {loading ? 'Creating account...' : 'Create Account ✨'}
          </button>
        </form>

        <p style={{ marginTop: '1.5rem', color: 'var(--color-text-light)', textAlign: 'center', fontWeight: 600 }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 800 }}>Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
