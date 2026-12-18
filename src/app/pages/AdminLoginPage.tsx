import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { Shield, User, Lock } from 'lucide-react';

export function AdminLoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Call login with username as the first argument
        const result = await login(username, password);

        if (result.success) {
            if (username === 'admin') {
                navigate('/admin');
            } else {
                setError('Invalid admin credentials');
            }
        } else {
            setError(result.error || 'Login failed');
        }

        setLoading(false);
    };

    return (
        <div
            className="min-h-screen grid place-items-center py-24 px-6 relative overflow-y-auto bg-black transition-none selection:bg-red-500/30"
        >
            {/* Locked Background Layer */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                {/* High-Tech Background Image - Fixed */}
                <div
                    className="absolute inset-0 opacity-30 mix-blend-luminosity"
                    style={{
                        backgroundImage: 'url(https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundAttachment: 'fixed',
                    }}
                />

                {/* Dynamic Overlays */}
                <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-950/90 to-red-950/20" />

                {/* Cyber Scanning Line Animation */}
                <div className="absolute inset-0 opacity-10">
                    <div className="w-full h-[1px] bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-scan" />
                </div>

                {/* Stable Glowing Blobs */}
                <div className="absolute top-0 left-0 -translate-x-1/4 -translate-y-1/4 w-[60vw] h-[60vw] bg-red-900/20 blur-[150px] rounded-full animate-pulse" />
                <div className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4 w-[60vw] h-[60vw] bg-slate-800/20 blur-[150px] rounded-full animate-pulse delay-1000" />
            </div>

            {/* Content */}
            <div className="max-w-md w-full relative z-10 group">
                {/* Admin Status Indicator */}
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 px-6 py-2 bg-red-600/10 backdrop-blur-md rounded-full border border-red-500/20 text-red-500 text-[10px] font-black tracking-[0.4em] uppercase transition-all group-hover:-top-14">
                    <Shield className="w-3 h-3 animate-pulse" />
                    Restricted Terminal
                </div>

                <div className="bg-black/80 backdrop-blur-3xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_60px_rgba(220,38,38,0.25)] p-10 border border-red-500/30 relative overflow-hidden">
                    {/* Inner Accent Glow */}
                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-red-600/10 blur-[60px] rounded-full" />

                    <div className="text-center mb-10 relative">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-600 to-red-800 rounded-2xl mb-6 shadow-[0_10px_30px_rgba(220,38,38,0.3)] rotate-3 group-hover:rotate-0 transition-transform duration-500">
                            <Shield className="w-10 h-10 text-white" />
                        </div>
                        <h1 className="text-4xl font-black text-white mb-3 tracking-tighter">Admin Portal</h1>
                        <p className="text-slate-400 font-medium">Secure Authorization Required</p>
                    </div>

                    {error && (
                        <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 backdrop-blur-md rounded-2xl text-red-400 text-xs font-bold flex items-center gap-3 animate-shake">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6 relative">
                        <div className="space-y-2">
                            <label htmlFor="username" className="block text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">
                                Operator ID
                            </label>
                            <div className="relative group/input">
                                <User className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within/input:text-red-500 transition-colors" />
                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-14 pr-6 py-5 bg-black/40 border border-white/5 rounded-3xl focus:outline-none focus:ring-2 focus:ring-red-600/50 focus:bg-black/60 text-white placeholder:text-slate-700 transition-all font-medium"
                                    placeholder="Enter admin ID"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="block text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">
                                Encrypted Access Code
                            </label>
                            <div className="relative group/input">
                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within/input:text-red-500 transition-colors" />
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-14 pr-6 py-5 bg-black/40 border border-white/5 rounded-3xl focus:outline-none focus:ring-2 focus:ring-red-600/50 focus:bg-black/60 text-white placeholder:text-slate-700 transition-all font-medium"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full relative group/btn overflow-hidden rounded-3xl shadow-[0_10px_20px_rgba(220,38,38,0.2)]"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-red-600 via-red-700 to-red-600 bg-[length:200%_100%] group-hover/btn:bg-right transition-all duration-1000" />
                            <div className="relative py-5 text-white font-black tracking-widest text-sm flex items-center justify-center gap-2">
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        VALIDATING...
                                    </>
                                ) : (
                                    <>
                                        INITIALIZE ACCESS
                                        <Shield className="w-4 h-4" />
                                    </>
                                )}
                            </div>
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-white/5 text-center">
                        <button
                            onClick={() => navigate('/login')}
                            className="group/back flex items-center gap-2 mx-auto px-6 py-2 rounded-full hover:bg-white/5 transition-all text-[10px] font-black text-slate-500 hover:text-slate-300 uppercase tracking-widest"
                        >
                            <div className="w-1.5 h-1.5 bg-slate-800 rounded-full group-hover/back:bg-slate-500 transition-colors" />
                            Back to Standard Login
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
