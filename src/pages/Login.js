import React, { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import './Login.css';

// Hue per cord pull (HSL degrees); pulling past the last one turns the lamp off.
const HUES = [45, 182, 345, 150, 220];
const API = process.env.REACT_APP_API_URL || 'https://devfolio-analyzer-server.onrender.com';

const Icon = ({ d, children }) => (
  <svg className="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

function Lamp({ step, on, pulled, onPull }) {
  return (
    <svg className="lamp" viewBox="0 0 320 420" role="img" aria-label="Desk lamp">
      <defs>
        <linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="hsl(var(--h) 95% 60%)" stopOpacity="0.55" />
          <stop offset="1" stopColor="hsl(var(--h) 95% 55%)" stopOpacity="0.08" />
        </linearGradient>
        <radialGradient id="floorG">
          <stop offset="0" stopColor="hsl(var(--h) 95% 55%)" stopOpacity="0.7" />
          <stop offset="1" stopColor="hsl(var(--h) 95% 55%)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bulbG">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="hsl(var(--h) 95% 60%)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shadeG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b2128" />
          <stop offset="1" stopColor="#0c0f13" />
        </linearGradient>
      </defs>

      {/* light */}
      <g className="beam">
        <polygon points="80,118 188,118 262,372 -20,372" fill="url(#beamG)" />
        <polygon points="104,118 170,118 200,372 40,372" fill="url(#beamG)" opacity="0.7" />
      </g>
      <ellipse className="glow" cx="120" cy="378" rx="150" ry="22" fill="url(#floorG)" />

      {/* base */}
      <ellipse cx="120" cy="388" rx="88" ry="12" fill="#10141a" />
      <ellipse cx="120" cy="383" rx="88" ry="12" fill="#161b22" />
      <ellipse cx="120" cy="381" rx="7" ry="4" fill="none" className="rim" strokeWidth="2" />

      {/* arms */}
      <line x1="120" y1="381" x2="90" y2="268" stroke="#12161c" strokeWidth="9" strokeLinecap="round" />
      <line x1="90" y1="268" x2="142" y2="112" stroke="#12161c" strokeWidth="9" strokeLinecap="round" />
      <line x1="120" y1="381" x2="90" y2="268" stroke="#1d242c" strokeWidth="2" strokeLinecap="round" />
      <line x1="90" y1="268" x2="142" y2="112" stroke="#1d242c" strokeWidth="2" strokeLinecap="round" />
      <circle cx="90" cy="268" r="8" fill="#0d1014" className="rim" strokeWidth="2" />

      {/* shade */}
      <path d="M52 112 C52 62 82 36 128 36 C174 36 206 62 206 112 Z" fill="url(#shadeG)" />
      <ellipse cx="129" cy="112" rx="78" ry="12" fill="#0b0e12" className="rim" strokeWidth="3" />
      <ellipse className="shade-lit" cx="129" cy="112" rx="60" ry="7" fill="hsl(var(--h) 95% 60%)" opacity="0.8" />
      <ellipse className="bulb" cx="129" cy="112" rx="36" ry="12" fill="url(#bulbG)" />

      {/* cord + pull */}
      <g className={`cord-g${pulled ? ' pulled' : ''}`} onClick={onPull} role="button" tabIndex={0}
         aria-label={on ? 'Pull the cord to change colour' : 'Pull the cord to turn on'}
         onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPull(); } }}>
        <line x1="190" y1="118" x2="190" y2="190" className="rim" strokeWidth="2" />
        <circle cx="190" cy="198" r="9" fill="#0d1014" className="rim" strokeWidth="2.5" />
        <circle cx="190" cy="198" r="3" fill="var(--accent)" opacity={on ? 1 : 0.45} />
        <circle cx="190" cy="198" r="26" fill="transparent" />
      </g>
      <text className="hint" x="120" y="412" textAnchor="middle">Pull the cord</text>
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState(-1);
  const [pulled, setPulled] = useState(false);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const on = step >= 0 && step < HUES.length;
  const hue = on ? HUES[step] : HUES[0];

  const stars = useMemo(
    () => Array.from({ length: 28 }, (_, i) => ({
      i, top: Math.random() * 100, left: Math.random() * 100, d: Math.random() * 4,
    })), []);

  const pull = () => {
    setPulled(true);
    setTimeout(() => setPulled(false), 180);
    setStep((s) => (s + 1 >= HUES.length ? -1 : s + 1));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password || (mode === 'register' && !name)) {
      setError('All fields are required');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const path = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' ? { email, password } : { name, email, password };
      const { data } = await api.post(path, body);
      login(data.user, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const oauth = (provider) => {
    if (provider === 'google') window.location.href = `${API}/api/auth/google`;
    else setError(`${provider === 'github' ? 'GitHub' : 'Apple'} sign-in is coming soon`);
  };

  const isLogin = mode === 'login';

  return (
    <div className={`lg${on ? ' on' : ''}`} style={{ '--h': hue }}>
      {stars.map((s) => (
        <span key={s.i} className="lg-star" style={{ top: `${s.top}%`, left: `${s.left}%`, animationDelay: `${s.d}s` }} />
      ))}

      <header className="lg-head">
        <Link to="/" className="lg-title">DevFolio Analyzer</Link>
        <div className="lg-sub">GITHUB PROFILE ANALYZER</div>
      </header>

      <main className="lg-stage">
        <div className="lamp-wrap">
          <Lamp step={step} on={on} pulled={pulled} onPull={pull} />
        </div>

        <section className="lg-card" aria-hidden={!on}>
          <div className="lg-eyebrow"><span>Your space</span><span className="lg-dot" /></div>
          <h1 className="lg-h1">{isLogin ? 'Welcome' : 'Sign Up'}</h1>
          <p className="lg-p">{isLogin ? 'Log in to continue to your account' : 'Create an account to get started'}</p>

          <div className="lg-tabs">
            <button type="button" className={`lg-tab${isLogin ? ' act' : ''}`} onClick={() => { setMode('login'); setError(''); }}>Login</button>
            <button type="button" className={`lg-tab${!isLogin ? ' act' : ''}`} onClick={() => { setMode('register'); setError(''); }}>Sign Up</button>
          </div>

          <form onSubmit={submit} noValidate>
            {!isLogin && (
              <div className="lg-field">
                <label className="lg-label" htmlFor="lg-name">Name</label>
                <div className="lg-input-wrap">
                  <Icon><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></Icon>
                  <input id="lg-name" className="lg-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" tabIndex={on ? 0 : -1} />
                </div>
              </div>
            )}

            <div className="lg-field">
              <label className="lg-label" htmlFor="lg-email">Email</label>
              <div className="lg-input-wrap">
                <Icon><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></Icon>
                <input id="lg-email" className="lg-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" autoComplete="email" tabIndex={on ? 0 : -1} />
              </div>
            </div>

            <div className="lg-field">
              <div className="lg-label">
                <label htmlFor="lg-pass">Password</label>
                {isLogin && <a className="lg-forgot" href="/forgot-password">Forgot?</a>}
              </div>
              <div className="lg-input-wrap">
                <Icon><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></Icon>
                <input id="lg-pass" className="lg-input" type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder={isLogin ? 'Enter password' : 'Create password'} autoComplete={isLogin ? 'current-password' : 'new-password'} tabIndex={on ? 0 : -1} />
                <button type="button" className="lg-eye" tabIndex={-1} onClick={() => setShowPass((v) => !v)} aria-label={showPass ? 'Hide password' : 'Show password'}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                    {showPass && <line x1="3" y1="3" x2="21" y2="21" />}
                  </svg>
                </button>
              </div>
            </div>

            {isLogin && (
              <label className="lg-check">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Remember me
              </label>
            )}

            {error && <div className="lg-err" role="alert">{error}</div>}

            <button type="submit" className="lg-submit" disabled={loading} style={!isLogin ? { marginTop: 6 } : undefined}>
              {loading ? <><Spinner size={14} color="#111" /> {isLogin ? 'Logging in…' : 'Creating…'}</> : isLogin ? 'Log In' : 'Create Account'}
            </button>
          </form>

          <div className="lg-or">Or continue with</div>
          <div className="lg-social">
            <button type="button" className="lg-soc" onClick={() => oauth('google')}>Google</button>
            <button type="button" className="lg-soc" onClick={() => oauth('github')}>GitHub</button>
            <button type="button" className="lg-soc" onClick={() => oauth('apple')}>Apple</button>
          </div>

          <div className="lg-foot"><Link to="/analyze">Continue without signing in →</Link></div>
        </section>
      </main>
    </div>
  );
}
