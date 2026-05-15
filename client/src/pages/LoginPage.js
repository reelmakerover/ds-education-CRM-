import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiBook, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.name}!`);
      if (data.role === 'superadmin') navigate('/superadmin/dashboard');
      else if (data.role === 'admin') navigate('/admin/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-hero-gradient flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background particles */}
      {[...Array(8)].map((_, i) => (
        <div key={i} className="particle" style={{
          left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
          width: `${Math.random() * 5 + 2}px`, height: `${Math.random() * 5 + 2}px`,
          animationDelay: `${Math.random() * 5}s`,
        }} />
      ))}
      <div className="absolute top-20 right-20 w-72 h-72 bg-primary-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-56 h-56 bg-gold-400/10 rounded-full blur-3xl" />

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg">
              <FiBook className="text-white text-2xl" />
            </div>
          </Link>
          <h1 className="font-display text-3xl font-bold text-white mt-4">D's Education</h1>
        </div>

        {/* Card */}
        <div className="glass rounded-3xl p-8 shadow-glass">
          <h2 className="text-white font-semibold text-xl mb-2">Welcome Back</h2>
          <p className="text-primary-300 text-sm mb-8">Sign in to access your dashboard</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-primary-200 text-sm font-medium mb-2">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-400" />
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  placeholder="your@email.com"
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-white/40 pl-11 pr-4 py-3.5 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white/15 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-primary-200 text-sm font-medium mb-2">Password</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-400" />
                <input
                  type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                  placeholder="Your password"
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-white/40 pl-11 pr-12 py-3.5 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white/15 transition-all"
                />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400 hover:text-white transition-colors">
                  {show ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full btn-gold py-4 justify-center text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">Sign In <FiArrowRight /></span>
              )}
            </button>
          </form>


        </div>

        <p className="text-center text-primary-400 text-sm mt-6">
          <Link to="/" className="hover:text-white transition-colors">← Back to Homepage</Link>
        </p>
      </div>
    </div>
  );
}
