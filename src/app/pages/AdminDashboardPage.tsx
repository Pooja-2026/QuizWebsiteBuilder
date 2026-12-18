import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import {
    LayoutDashboard,
    BookOpen,
    Users,
    History,
    Plus,
    LogOut,
    TrendingUp,
    Settings,
    Search,
    Trash2,
    RefreshCw
} from 'lucide-react';
import { AddQuizModal } from '@/app/components/admin/AddQuizModal';
import { UpdateQuizModal } from '@/app/components/admin/UpdateQuizModal';

interface AdminStats {
    totalUsers: number;
    totalResults: number;
    recentActivity: {
        id: number;
        userName: string;
        categoryName: string;
        score: number;
        date: string;
    }[];
}

export function AdminDashboardPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddQuizModalOpen, setIsAddQuizModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedCategoryId, setSelectedCategoryId] = useState('');
    const [activeTab, setActiveTab] = useState<'overview' | 'quizzes'>('overview');

    useEffect(() => {
        if (!user || !user.isAdmin) {
            navigate('/login');
            return;
        }
        fetchAllData();
    }, [user, navigate]);

    const fetchAllData = async () => {
        setLoading(true);
        await Promise.all([fetchStats(), fetchQuizzes()]);
        setLoading(false);
    };

    const fetchStats = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/admin/stats');
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        }
    };

    const fetchQuizzes = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/quizzes');
            if (response.ok) {
                const data = await response.json();
                setQuizzes(data);
            }
        } catch (err) {
            console.error('Failed to fetch quizzes:', err);
        }
    };

    const handleDeleteQuiz = async (id: string) => {
        if (!window.confirm(`Are you sure you want to delete the quiz category "${id}"? This will also delete all associated questions and results.`)) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/admin/quizzes/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                fetchQuizzes();
                fetchStats();
            } else {
                const data = await response.json();
                alert(`Error: ${data.error || 'Failed to delete quiz'}`);
            }
        } catch (err) {
            console.error('Error deleting quiz:', err);
            alert('Failed to delete quiz. Check server connection.');
        }
    };

    const handleUpdateClick = (id: string) => {
        setSelectedCategoryId(id);
        setIsUpdateModalOpen(true);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (loading && !stats) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin" />
                    <p className="text-slate-600 font-bold animate-pulse">Initializing Secure Terminal...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F1F5F9] flex">
            {/* Sidebar */}
            <div className="w-64 bg-slate-900 text-slate-300 flex flex-col fixed h-full z-10">
                <div className="p-8 pb-4">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Settings className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-black text-white tracking-tight">ADMIN</span>
                    </div>

                    <nav className="space-y-1">
                        <button
                            onClick={() => setActiveTab('overview')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${activeTab === 'overview' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'hover:bg-slate-800'
                                }`}
                        >
                            <LayoutDashboard className="w-5 h-5" />
                            Overview
                        </button>
                        <button
                            onClick={() => setActiveTab('quizzes')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${activeTab === 'quizzes' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'hover:bg-slate-800'
                                }`}
                        >
                            <BookOpen className="w-5 h-5" />
                            Manage Quizzes
                        </button>
                    </nav>
                </div>

                <div className="mt-auto p-8 pt-4">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 hover:text-red-500 transition-all font-bold text-sm"
                    >
                        <LogOut className="w-5 h-5" />
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="ml-64 flex-1 p-8">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900">
                            {activeTab === 'overview' ? 'Dashboard Overview' : 'Quiz Management'}
                        </h1>
                        <p className="text-slate-500 font-medium">Welcome back, {user?.name}</p>
                    </div>

                    {activeTab === 'quizzes' && (
                        <button
                            onClick={() => setIsAddQuizModalOpen(true)}
                            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                        >
                            <Plus className="w-5 h-5" /> Create New Quiz
                        </button>
                    )}
                </header>

                {activeTab === 'overview' ? (
                    <div className="space-y-8">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                                    <Users className="w-6 h-6" />
                                </div>
                                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-1">Total Users</p>
                                <h3 className="text-4xl font-black text-slate-900">{stats?.totalUsers || 0}</h3>
                            </div>
                            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
                                    <Trophy className="w-6 h-6" />
                                </div>
                                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-1">Total Quizzes Done</p>
                                <h3 className="text-4xl font-black text-slate-900">{stats?.totalResults || 0}</h3>
                            </div>
                            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                                <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6">
                                    <TrendingUp className="w-6 h-6" />
                                </div>
                                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-1">Completion Rate</p>
                                <h3 className="text-4xl font-black text-slate-900">84%</h3>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-10 h-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center">
                                    <History className="w-6 h-6" />
                                </div>
                                <h2 className="text-xl font-black text-slate-900">Recent Quiz Activity</h2>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-50">
                                            <th className="pb-4 px-4 font-black">User</th>
                                            <th className="pb-4 px-4 font-black">Quiz Category</th>
                                            <th className="pb-4 px-4 font-black text-center">Score</th>
                                            <th className="pb-4 px-4 font-black text-right">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {stats?.recentActivity.map((r) => (
                                            <tr key={r.id} className="hover:bg-slate-50 transition-colors group">
                                                <td className="py-5 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-black text-xs">
                                                            {r.userName[0].toUpperCase()}
                                                        </div>
                                                        <span className="font-bold text-slate-700">{r.userName}</span>
                                                    </div>
                                                </td>
                                                <td className="py-5 px-4 font-medium text-slate-600">{r.categoryName}</td>
                                                <td className="py-5 px-4 text-center">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-black ${r.score >= 80 ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'
                                                        }`}>
                                                        {r.score}%
                                                    </span>
                                                </td>
                                                <td className="py-5 px-4 text-right text-slate-400 text-sm font-medium">
                                                    {new Date(r.date).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                            <div className="relative w-96">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search quizzes..."
                                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                                />
                            </div>
                            <div className="text-sm font-bold text-slate-500">
                                {quizzes.length} Quizzes Total
                            </div>
                        </div>
                        <table className="w-full text-left">
                            <thead className="bg-slate-50">
                                <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                    <th className="py-4 px-6">Quiz Info</th>
                                    <th className="py-4 px-6">ID / Key</th>
                                    <th className="py-4 px-6 text-center">Questions</th>
                                    <th className="py-4 px-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {quizzes.map((quiz) => (
                                    <tr key={quiz.id} className="hover:bg-slate-50/50 transition-colors transition-all duration-300">
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center shadow-sm text-2xl">
                                                    {quiz.icon || '🧩'}
                                                </div>
                                                <div className="font-bold text-slate-900">{quiz.name}</div>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <code className="text-[10px] font-black text-white bg-slate-800 px-2.5 py-1 rounded-lg uppercase tracking-widest">{quiz.id}</code>
                                        </td>
                                        <td className="py-5 px-6 text-center">
                                            <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-xs font-black">
                                                {quiz.questionCount} Qs
                                            </span>
                                        </td>
                                        <td className="py-5 px-6 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleUpdateClick(quiz.id)}
                                                    className="flex items-center gap-2 px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-xl font-black text-xs uppercase tracking-widest transition-all"
                                                >
                                                    Update
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteQuiz(quiz.id)}
                                                    className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl font-black text-xs uppercase tracking-widest transition-all"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modals */}
            <AddQuizModal
                isOpen={isAddQuizModalOpen}
                onClose={() => setIsAddQuizModalOpen(false)}
                onSuccess={() => {
                    fetchQuizzes();
                    fetchStats();
                }}
            />

            <UpdateQuizModal
                isOpen={isUpdateModalOpen}
                categoryId={selectedCategoryId}
                onClose={() => setIsUpdateModalOpen(false)}
                onSuccess={() => {
                    fetchQuizzes();
                    fetchStats();
                }}
            />
        </div>
    );
}
import { Trophy } from 'lucide-react';
