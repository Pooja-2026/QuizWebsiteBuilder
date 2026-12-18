import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, CheckCircle2, ListChecks, Save } from 'lucide-react';

interface Question {
    id: string;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
    topic: string;
}

interface UpdateQuizModalProps {
    isOpen: boolean;
    categoryId: string;
    onClose: () => void;
    onSuccess: () => void;
}

import { getIconByTopic } from '@/app/utils/iconUtils';

export function UpdateQuizModal({ isOpen, categoryId, onClose, onSuccess }: UpdateQuizModalProps) {
    const [step, setStep] = useState(1);
    const [categoryName, setCategoryName] = useState('');
    const [icon, setIcon] = useState('🧩');
    const [description, setDescription] = useState('');
    const [questions, setQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [error, setError] = useState('');

    const [currentQ, setCurrentQ] = useState<Question>({
        id: '',
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        explanation: '',
        topic: ''
    });

    useEffect(() => {
        if (isOpen && categoryId) {
            fetchQuizData();
        }
    }, [isOpen, categoryId]);

    const fetchQuizData = async () => {
        setFetching(true);
        setError('');
        try {
            const response = await fetch(`http://localhost:5000/api/quizzes/${categoryId}`);
            if (response.ok) {
                const data = await response.json();
                setCategoryName(data.name);
                setDescription(data.description);
                setIcon(data.icon || '🧩');
                // Map backend question format to frontend format if necessary
                const mappedQuestions = data.questions.map((q: any) => ({
                    id: q.id,
                    question: q.question, // Backend uses 'question' or 'question_text'? app.py uses 'question_text' in model but returns 'question' in GET /api/quizzes/<id>
                    options: q.options,
                    correctAnswer: q.correctAnswer,
                    explanation: q.explanation,
                    topic: q.topic
                }));
                setQuestions(mappedQuestions);
            } else {
                setError('Failed to fetch quiz data');
            }
        } catch (err) {
            console.error('Error fetching quiz data:', err);
            setError('Failed to fetch quiz data');
        } finally {
            setFetching(false);
        }
    };

    if (!isOpen) return null;

    const handleUpdateCategory = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/admin/quizzes/${categoryId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: categoryName,
                    description,
                    icon
                }),
            });
            if (response.ok) {
                setStep(2);
            } else {
                throw new Error('Failed to update category');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateQuestion = async (q: Question) => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/admin/questions/${q.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(q),
            });
            if (!response.ok) throw new Error(`Failed to update question ${q.id}`);
            alert('Question updated successfully');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAddQuestion = async () => {
        if (!currentQ.question || currentQ.options.some(o => !o.trim())) {
            setError('Please fill the question and all 4 options');
            return;
        }

        setLoading(true);
        const qId = `${categoryId}-q${Date.now()}`; // Use timestamp for unique ID
        const newQ = { ...currentQ, id: qId, categoryId };

        try {
            const response = await fetch('http://localhost:5000/api/admin/questions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newQ),
            });

            if (response.ok) {
                setQuestions([...questions, { ...currentQ, id: qId }]);
                setCurrentQ({
                    id: '',
                    question: '',
                    options: ['', '', '', ''],
                    correctAnswer: 0,
                    explanation: '',
                    topic: ''
                });
                setError('');
            } else {
                throw new Error('Failed to add question');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            {fetching ? 'Loading Quiz Data...' : step === 1 ? 'Step 1: Edit Quiz Details' : 'Step 2: Manage Questions'}
                        </h2>
                        <p className="text-sm text-gray-500">
                            {step === 1 ? 'Update category name and description' : 'Update existing questions or add new ones'}
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto flex-1">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    {fetching ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                            <p className="text-gray-500">Fetching quiz details...</p>
                        </div>
                    ) : step === 1 ? (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Category ID (Static)</label>
                                <input
                                    type="text"
                                    value={categoryId}
                                    disabled
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Quiz Title</label>
                                <div className="flex gap-4">
                                    <input
                                        type="text"
                                        value={categoryName}
                                        onChange={(e) => {
                                            setCategoryName(e.target.value);
                                            setIcon(getIconByTopic(e.target.value));
                                        }}
                                        className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                    <div className="w-14 h-14 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-2xl shadow-inner shrink-0" title="Topic Icon">
                                        {icon}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Short Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none h-32 resize-none"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {/* Add New Question Section */}
                            <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 space-y-6">
                                <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider">Add New Question</h3>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Question Text</label>
                                    <textarea
                                        value={currentQ.question}
                                        onChange={(e) => setCurrentQ({ ...currentQ, question: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none h-20 resize-none bg-white"
                                        placeholder="Enter the question here..."
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {currentQ.options.map((opt, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <input
                                                type="radio"
                                                name="correctAnswer"
                                                checked={currentQ.correctAnswer === idx}
                                                onChange={() => setCurrentQ({ ...currentQ, correctAnswer: idx })}
                                            />
                                            <input
                                                type="text"
                                                value={opt}
                                                onChange={(e) => {
                                                    const newOpts = [...currentQ.options];
                                                    newOpts[idx] = e.target.value;
                                                    setCurrentQ({ ...currentQ, options: newOpts });
                                                }}
                                                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
                                                placeholder={`Option ${idx + 1}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={handleAddQuestion}
                                    disabled={loading}
                                    className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                                >
                                    <Plus className="w-5 h-5" /> Add Question
                                </button>
                            </div>

                            {/* Existing Questions List */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                                    <ListChecks className="w-5 h-5 text-indigo-600" />
                                    Existing Questions ({questions.length})
                                </h3>
                                <div className="space-y-6">
                                    {questions.map((q, i) => (
                                        <div key={q.id} className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm space-y-4">
                                            <div className="flex justify-between items-start">
                                                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">Q{i + 1}</span>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateQuestion(q)}
                                                        className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-sm font-bold"
                                                    >
                                                        <Save className="w-4 h-4" /> Save
                                                    </button>
                                                </div>
                                            </div>
                                            <textarea
                                                value={q.question}
                                                onChange={(e) => {
                                                    const newQs = [...questions];
                                                    newQs[i].question = e.target.value;
                                                    setQuestions(newQs);
                                                }}
                                                className="w-full px-4 py-2 border border-gray-100 rounded-xl focus:border-indigo-300 outline-none text-sm resize-none"
                                            />
                                            <div className="grid grid-cols-2 gap-3">
                                                {q.options.map((opt, optIdx) => (
                                                    <div key={optIdx} className="flex items-center gap-2">
                                                        <input
                                                            type="radio"
                                                            checked={q.correctAnswer === optIdx}
                                                            onChange={() => {
                                                                const newQs = [...questions];
                                                                newQs[i].correctAnswer = optIdx;
                                                                setQuestions(newQs);
                                                            }}
                                                        />
                                                        <input
                                                            type="text"
                                                            value={opt}
                                                            onChange={(e) => {
                                                                const newQs = [...questions];
                                                                newQs[i].options[optIdx] = e.target.value;
                                                                setQuestions(newQs);
                                                            }}
                                                            className="flex-1 px-3 py-1.5 border border-gray-50 rounded text-xs"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
                    <button
                        onClick={step === 1 ? onClose : () => setStep(1)}
                        className="px-6 py-2.5 text-gray-600 hover:text-gray-900 font-bold"
                    >
                        {step === 1 ? 'Cancel' : 'Back to Details'}
                    </button>
                    <button
                        onClick={step === 1 ? handleUpdateCategory : onClose}
                        disabled={loading || fetching}
                        className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-bold flex items-center gap-2 shadow-lg"
                    >
                        {loading ? 'Processing...' : step === 1 ? 'Save & Manage Questions' : 'Finish'}
                    </button>
                </div>
            </div>
        </div>
    );
}
