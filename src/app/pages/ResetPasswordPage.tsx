import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router';
import { Lock, ArrowLeft, BrainCircuit, Sparkles, ShieldCheck } from 'lucide-react';

export function ResetPasswordPage() {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    useEffect(() => {
        if (!token) {
            setError('Invalid or expired access token. Please request a new link.');
        }
    }, [token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            setError('Secret code must be at least 6 characters');
            return;
        }

        setError('');
        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, newPassword }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setMessage('Access restored successfully. Redirecting to terminal...');
                setTimeout(() => navigate('/login'), 2000);
            } else {
                setError(data.error || 'Failed to restore access');
            }
        } catch (err) {
            setError('Network failure. Connection lost to core.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-slate-950 transition-none selection:bg-indigo-500/30 relative flex flex-col items-center justify-center p-4 sm:p-8 overflow-y-auto">
            {/* Background Layer */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div
                    className="absolute inset-0 opacity-40 mix-blend-overlay"
                    style={{
                        backgroundImage: 'url(https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1932&auto=format&fit=crop)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundAttachment: 'fixed',
                    }}
                />
                <div className="absolute top-0 left-0 -translate-x-1/4 -translate-y-1/4 w-[60vw] h-[60vw] bg-blue-600/30 blur-[130px] rounded-full animate-pulse" />
                <div className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4 w-[60vw] h-[60vw] bg-purple-600/30 blur-[130px] rounded-full animate-pulse delay-700" />
            </div>

            <div className="w-full max-w-[440px] relative group z-10 my-auto py-8">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white/80 text-[10px] font-black tracking-[0.3em] uppercase transition-all group-hover:-top-6 z-20 shadow-xl whitespace-nowrap">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    Protocol: Identity Restoration
                </div>

                <div className="bg-slate-900/80 backdrop-blur-3xl rounded-[2.5rem] sm:rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_60px_rgba(79,70,229,0.2)] p-6 sm:p-10 border border-white/20 relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-[2.5rem] sm:rounded-[3rem] pointer-events-none" />

                    <div className="text-center mb-8 relative">
                        <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 lg:h-20 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-2xl sm:rounded-[2rem] mb-4 sm:mb-6 shadow-xl shadow-purple-500/20 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                            <BrainCircuit className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                        </div>
                        <h1 className="text-2xl sm:text-4xl font-black text-white mb-2 sm:mb-3 tracking-tighter">New Access Code</h1>
                        <p className="text-sm sm:text-base text-white/60 font-medium">Initialize your new secure credentials below.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 backdrop-blur-md rounded-2xl text-red-200 text-xs font-bold flex items-center gap-3 animate-shake">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                            {error}
                        </div>
                    )}

                    {message && (
                        <div className="mb-6 p-4 bg-emerald-500/20 border border-emerald-500/30 backdrop-blur-md rounded-2xl text-emerald-200 text-xs font-bold flex items-center gap-3">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                            {message}
                        </div>
                    )}

                    {!token && (
                        <div className="text-center">
                            <Link
                                to="/forgot-password"
                                className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-bold text-sm"
                            >
                                Request new link
                            </Link>
                        </div>
                    )}

                    {token && (
                        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 relative">
                            <div className="space-y-2">
                                <label htmlFor="newPassword" className="block text-[10px] font-black text-white/40 uppercase tracking-widest pl-2">
                                    New Secret Access Code
                                </label>
                                <div className="relative group/input">
                                    <Lock className="absolute left-5 sm:left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 group-focus-within/input:text-indigo-400 transition-colors" />
                                    <input
                                        id="newPassword"
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full pl-12 sm:pl-14 pr-6 py-4 sm:py-5 bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/10 text-white placeholder:text-white/20 transition-all font-medium text-sm sm:text-base"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="confirmPassword" className="block text-[10px] font-black text-white/40 uppercase tracking-widest pl-2">
                                    Re-verify Security Access Code
                                </label>
                                <div className="relative group/input">
                                    <Lock className="absolute left-5 sm:left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 group-focus-within/input:text-purple-400 transition-colors" />
                                    <input
                                        id="confirmPassword"
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full pl-12 sm:pl-14 pr-6 py-4 sm:py-5 bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:bg-white/10 text-white placeholder:text-white/20 transition-all font-medium text-sm sm:text-base"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !!message}
                                className="w-full relative group/btn overflow-hidden rounded-2xl sm:rounded-3xl shadow-lg shadow-indigo-600/20"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_100%] group-hover/btn:bg-right transition-all duration-1000" />
                                <div className="relative py-4 sm:py-5 text-white font-black tracking-widest text-xs sm:text-sm flex items-center justify-center gap-2">
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            RE-ENCRYPTING...
                                        </>
                                    ) : (
                                        <>
                                            UPDATE PROTOCOLS
                                            <ShieldCheck className="w-4 h-4" />
                                        </>
                                    )}
                                </div>
                            </button>
                        </form>
                    )}

                    <div className="mt-8 pt-6 border-t border-white/10 flex flex-col items-center gap-4">
                        <Link
                            to="/login"
                            className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-white/5 transition-all group/back"
                        >
                            <ArrowLeft className="w-4 h-4 text-white/40 group-hover/back:text-indigo-500 transition-colors" />
                            <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Back to Secure Login</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
