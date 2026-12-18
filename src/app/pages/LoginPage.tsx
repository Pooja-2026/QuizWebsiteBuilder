import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { LogIn, Mail, Lock, BrainCircuit, Sparkles } from 'lucide-react';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || 'Login failed');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 transition-none selection:bg-indigo-500/30 relative flex flex-col items-center justify-center p-4 sm:p-8 overflow-y-auto">
      {/* Locked Background Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Main Background Image - Fixed */}
        <div
          className="absolute inset-0 opacity-40 mix-blend-overlay"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1932&auto=format&fit=crop)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
          }}
        />
        {/* Stable Animated Blobs */}
        <div className="absolute top-0 left-0 -translate-x-1/4 -translate-y-1/4 w-[60vw] h-[60vw] bg-blue-600/30 blur-[130px] rounded-full animate-pulse" />
        <div className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4 w-[60vw] h-[60vw] bg-violet-600/30 blur-[130px] rounded-full animate-pulse delay-700" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vh] bg-indigo-500/10 blur-[150px] rounded-full" />
      </div>

      <div className="w-full max-w-[440px] relative group z-10 my-auto py-8">
        {/* Decorative Badge - Tighter positioning */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white/80 text-[10px] font-black tracking-[0.3em] uppercase transition-all group-hover:-top-6 z-20 shadow-xl whitespace-nowrap">
          <Sparkles className="w-3 h-3 text-amber-400" />
          The Intelligent Choice
        </div>

        <div className="bg-slate-900/80 backdrop-blur-3xl rounded-[2.5rem] sm:rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_60px_rgba(79,70,229,0.2)] p-6 sm:p-10 border border-white/20 relative">
          {/* Internal Glow - Refined */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-[2.5rem] sm:rounded-[3rem] pointer-events-none" />

          <div className="text-center mb-8 relative">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 lg:h-20 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl sm:rounded-[2rem] mb-4 sm:mb-6 shadow-xl shadow-indigo-500/20 rotate-12 group-hover:rotate-0 transition-transform duration-500">
              <BrainCircuit className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white mb-2 sm:mb-3 tracking-tighter">Welcome Mate!</h1>
            <p className="text-sm sm:text-base text-white/60 font-medium">Ignite your knowledge with every login.</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 backdrop-blur-md rounded-2xl text-red-200 text-xs font-bold flex items-center gap-3 animate-shake">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 relative">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-[10px] font-black text-white/40 uppercase tracking-widest pl-2">
                Digital Identity
              </label>
              <div className="relative group/input">
                <Mail className="absolute left-5 sm:left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 group-focus-within/input:text-indigo-400 transition-colors" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 sm:pl-14 pr-6 py-4 sm:py-5 bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/10 text-white placeholder:text-white/20 transition-all font-medium text-sm sm:text-base"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-[10px] font-black text-white/40 uppercase tracking-widest pl-2">
                Secret Access Code
              </label>
              <div className="relative group/input">
                <Lock className="absolute left-5 sm:left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 group-focus-within/input:text-purple-400 transition-colors" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 sm:pl-14 pr-6 py-4 sm:py-5 bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:bg-white/10 text-white placeholder:text-white/20 transition-all font-medium text-sm sm:text-base"
                  placeholder="••••••••"
                  required
                />
              </div>
              <div className="flex justify-end pr-2">
                <Link
                  to="/forgot-password"
                  className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest"
                >
                  Forgot Secret Code?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full relative group/btn overflow-hidden rounded-2xl sm:rounded-3xl shadow-lg shadow-indigo-600/20"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_100%] group-hover/btn:bg-right transition-all duration-1000" />
              <div className="relative py-4 sm:py-5 text-white font-black tracking-widest text-xs sm:text-sm flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    AUTHORIZING...
                  </>
                ) : (
                  <>
                    SECURE LOGIN
                    <LogIn className="w-4 h-4" />
                  </>
                )}
              </div>
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col items-center gap-4">
            <div className="text-[10px] sm:text-xs text-white/40 font-bold text-center">
              New to the platform?{' '}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 transition-colors ml-1">
                Create an Account
              </Link>
            </div>

            <Link
              to="/admin/login"
              className="group/admin flex items-center gap-2 px-4 py-2 rounded-full hover:bg-white/5 transition-all"
            >
              <div className="w-1.5 h-1.5 bg-white/20 rounded-full group-hover/admin:bg-indigo-500 transition-colors" />
              <span className="text-[9px] sm:text-[10px] font-black text-white/60 uppercase tracking-widest">Administrative Gate</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}