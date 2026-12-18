import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { quizCategories, QuizCategory } from '@/app/data/quizData';
import { LogOut, Trophy, Clock, Target, Play, History, Trash2, LayoutDashboard, ChevronRight } from 'lucide-react';

interface QuizResult {
  id: string;
  userId: string;
  categoryId: string;
  categoryName: string;
  totalQuestions: number;
  questionsAttempted: number;
  correctAnswers: number;
  score: number;
  timeElapsed: number;
  date: string;
}

export function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [quizHistory, setQuizHistory] = useState<QuizResult[]>([]);
  const [availableQuizzes, setAvailableQuizzes] = useState<QuizCategory[]>(quizCategories);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchQuizzes = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/quizzes');
        if (response.ok) {
          const dynamicQuizzes: QuizCategory[] = await response.json();
          // Merge dynamic quizzes with static ones, avoiding duplicates by ID
          setAvailableQuizzes(() => {
            const staticIds = new Set(quizCategories.map((q: QuizCategory) => q.id));
            const uniqueDynamic = dynamicQuizzes.filter((dq: QuizCategory) => !staticIds.has(dq.id));
            return [...quizCategories, ...uniqueDynamic];
          });
        }
      } catch (err) {
        console.error('Failed to fetch quizzes:', err);
      }
    };

    const fetchHistory = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/results/${user.id}`);
        if (response.ok) {
          const data = await response.json();
          const mappedResults = data.map((r: any) => ({
            id: r.id.toString(),
            categoryId: r.categoryId,
            categoryName: r.categoryName,
            totalQuestions: r.totalQuestions,
            questionsAttempted: r.questionsAttempted,
            correctAnswers: r.correctAnswers,
            score: r.score,
            timeElapsed: r.timeElapsed,
            date: r.date
          }));
          setQuizHistory(mappedResults);
        } else {
          const results = JSON.parse(localStorage.getItem('quizResults') || '[]');
          const userResults = results.filter((r: QuizResult) => r.userId === user.id);
          setQuizHistory(userResults.sort((a: QuizResult, b: QuizResult) =>
            new Date(b.date).getTime() - new Date(a.date).getTime()
          ));
        }
      } catch (err) {
        console.error('Failed to fetch history:', err);
        const results = JSON.parse(localStorage.getItem('quizResults') || '[]');
        const userResults = results.filter((r: QuizResult) => r.userId === user.id);
        setQuizHistory(userResults.sort((a: QuizResult, b: QuizResult) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
        ));
      }
    };

    fetchQuizzes();
    fetchHistory();
  }, [user, navigate]);


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleStartQuiz = (categoryId: string) => {
    navigate(`/quiz/${categoryId}`);
  };

  const handleDeleteResult = async (resultId: string) => {
    if (!window.confirm('Are you sure you want to delete this test result?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/results/${resultId}`, {
        method: 'DELETE',
      });

      if (response.ok || response.status === 404) {
        setQuizHistory(prev => prev.filter(r => r.id !== resultId));
        const existingResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
        const updatedResults = existingResults.filter((r: any) =>
          r.id?.toString() !== resultId.toString()
        );
        localStorage.setItem('quizResults', JSON.stringify(updatedResults));
      } else {
        const errorData = await response.json();
        alert(`Failed to delete result from server: ${errorData.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Error deleting result:', err);
      setQuizHistory(prev => prev.filter(r => r.id !== resultId));
      const existingResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
      const updatedResults = existingResults.filter((r: any) =>
        r.id?.toString() !== resultId.toString()
      );
      localStorage.setItem('quizResults', JSON.stringify(updatedResults));
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const totalQuizzesTaken = quizHistory.length;
  const averageScore = quizHistory.length > 0
    ? Math.round(quizHistory.reduce((sum: number, r: QuizResult) => sum + r.score, 0) / quizHistory.length)
    : 0;

  return (
    <div className="min-h-screen bg-slate-950 selection:bg-indigo-500/30 relative overflow-x-hidden">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[120px] rounded-full animate-pulse delay-700" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.02]" />
      </div>

      {/* Header */}
      <div className="bg-slate-900/60 backdrop-blur-xl sticky top-0 z-40 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black text-white tracking-tight">QUIZ MASTER</h1>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest leading-none">Intelligence Engine</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {user?.isAdmin && (
                <button
                  onClick={() => navigate('/admin')}
                  className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-all font-bold text-sm"
                >
                  <LayoutDashboard className="w-4 h-4 text-indigo-400" />
                  Admin Portal
                </button>
              )}
              <div className="h-6 w-px bg-white/10 mx-1 hidden sm:block" />
              <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-2xl border border-white/10">
                <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white font-black text-xs shadow-inner">
                  {user?.name?.[0].toUpperCase()}
                </div>
                <span className="text-sm font-bold text-slate-300 hidden sm:block">{user?.name}</span>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 relative z-10">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16">
          {[
            { label: 'Quizzes Done', value: totalQuizzesTaken, icon: Trophy, color: 'indigo' },
            { label: 'Avg Accuracy', value: `${averageScore}%`, icon: Target, color: 'emerald' },
            { label: 'Available', value: availableQuizzes.length, icon: Play, color: 'amber' },
          ].map((stat, i) => (
            <div key={i} className="group bg-slate-900/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/5 flex items-center gap-5 hover:border-white/10 transition-all">
              <div className={`w-14 h-14 rounded-3xl bg-${stat.color}-500/10 flex items-center justify-center transition-transform group-hover:rotate-6 group-hover:scale-110`}>
                <stat.icon className={`w-7 h-7 text-${stat.color}-400`} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-3xl font-black text-white leading-none">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Categories Section */}
        <div className="mb-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="text-4xl font-black text-white tracking-tighter mb-2 italic">Active Challenges</h2>
              <p className="text-slate-500 font-medium">Select a domain to test your capabilities</p>
            </div>
            <div className="px-4 py-2 bg-indigo-500/10 rounded-full text-[10px] font-black text-indigo-400 uppercase tracking-widest border border-indigo-500/20 self-start">
              {availableQuizzes.length} Knowledge Clusters Available
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {availableQuizzes.map((category) => (
              <div
                key={category.id}
                className="group bg-slate-900/40 backdrop-blur-md rounded-[3rem] p-8 hover:bg-slate-900/60 transition-all border border-white/5 hover:border-indigo-500/30 relative flex flex-col shadow-2xl"
              >
                <div className="mb-8 flex justify-between items-start">
                  <div className={`w-20 h-20 rounded-[2.5rem] flex items-center justify-center text-5xl text-white transition-all duration-500 border relative ${category.name.toLowerCase().includes('english')
                      ? 'bg-gradient-to-br from-indigo-500/40 to-purple-600/40 border-indigo-400 shadow-[0_0_50px_rgba(99,102,241,0.6)] animate-pulse'
                      : 'bg-slate-800/50 border-white/5 shadow-2xl group-hover:scale-110 group-hover:rotate-3'
                    }`}>
                    {category.name.toLowerCase().includes('english') ? '📚' : (category.icon || '🧩')}
                    {category.name.toLowerCase().includes('english') && (
                      <div className="absolute inset-0 rounded-[2.5rem] bg-indigo-400/30 blur-2xl animate-pulse -z-10" />
                    )}
                  </div>
                  <div className="px-4 py-1.5 bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-black tracking-widest uppercase border border-indigo-500/20">
                    {(category as any).questionCount || category.questions?.length || 0} Questions
                  </div>
                </div>

                <div className="flex-1">
                  <h3 className="text-2xl font-black text-white mb-3 group-hover:text-indigo-400 transition-colors leading-tight">
                    {category.name}
                  </h3>
                  <p className="text-slate-400 text-sm font-medium leading-relaxed mb-10 line-clamp-3">
                    {category.description}
                  </p>
                </div>

                <button
                  onClick={() => handleStartQuiz(category.id)}
                  className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-[2rem] hover:from-indigo-500 hover:to-indigo-600 transition-all font-black shadow-lg shadow-indigo-900/20 active:scale-95 text-sm tracking-widest uppercase"
                >
                  Enter Nexus
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* History Section */}
        {quizHistory.length > 0 && (
          <div className="bg-slate-900/40 backdrop-blur-xl rounded-[4rem] p-8 md:p-14 border border-white/5 shadow-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full -mr-64 -mt-64 blur-[100px] pointer-events-none" />

            <div className="relative">
              <div className="flex items-center gap-5 mb-12">
                <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/20">
                  <History className="w-7 h-7 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-white tracking-tight italic">Archived Sessions</h2>
                  <p className="text-slate-500 text-sm font-bold tracking-widest uppercase opacity-60">Neural Progress Logs</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] border-b border-white/10">
                      <th className="pb-8 px-6">Dataset</th>
                      <th className="pb-8 px-6">Timestamp</th>
                      <th className="pb-8 px-6 text-center">Neural Load</th>
                      <th className="pb-8 px-6 text-center">Score</th>
                      <th className="pb-8 px-6 text-right">Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {quizHistory.slice(0, 5).map((result) => (
                      <tr key={result.id} className="group/row hover:bg-white/[0.02] transition-colors">
                        <td className="py-8 px-6">
                          <div className="flex items-center gap-5">
                            <span className="text-2xl bg-slate-800/50 w-14 h-14 rounded-[1.5rem] flex items-center justify-center border border-white/5 shadow-inner">
                              {availableQuizzes.find(c => c.id === result.categoryId)?.icon || '🧩'}
                            </span>
                            <div>
                              <p className="font-black text-lg text-white group-hover/row:text-indigo-400 transition-colors">{result.categoryName}</p>
                              <p className="text-[10px] text-slate-600 font-bold uppercase tracking-wider">Reference: {result.categoryId.slice(0, 8)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-8 px-6 text-slate-400 font-bold text-xs">
                          {formatDate(result.date)}
                        </td>
                        <td className="py-8 px-6 text-center">
                          <div className="w-28 bg-white/5 h-1.5 rounded-full mx-auto overflow-hidden border border-white/5">
                            <div
                              className={`h-full rounded-full transition-all duration-1000 ${result.score >= 80 ? 'bg-emerald-500' : 'bg-indigo-500 shadow-[0_0_10px_rgba(79,70,229,0.5)]'}`}
                              style={{ width: `${result.score}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-8 px-6 text-center">
                          <span className="text-3xl font-black text-white italic tracking-tighter">
                            {result.score}<span className="text-xs text-indigo-400 not-italic ml-1">%</span>
                          </span>
                        </td>
                        <td className="py-8 px-6 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <button
                              onClick={() => navigate(`/result/${result.id}`)}
                              className="px-5 py-2.5 bg-white/5 text-white rounded-xl text-[10px] font-black hover:bg-white/10 transition-all uppercase tracking-widest border border-white/10"
                            >
                              Inspect
                            </button>
                            <button
                              onClick={() => handleDeleteResult(result.id)}
                              className="p-2 text-slate-600 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}