import React, { useState } from 'react';
import { X, Plus, Trash2, CheckCircle2, ListChecks } from 'lucide-react';

interface Question {
    id: string;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
    topic: string;
}

interface AddQuizModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

import { getIconByTopic } from '@/app/utils/iconUtils';

export function AddQuizModal({ isOpen, onClose, onSuccess }: AddQuizModalProps) {
    const [step, setStep] = useState(1);
    const [categoryId, setCategoryId] = useState('');
    const [categoryName, setCategoryName] = useState('');
    const [icon, setIcon] = useState('🧩');
    const [description, setDescription] = useState('');
    const [targetQuestionCount, setTargetQuestionCount] = useState(5);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [currentQ, setCurrentQ] = useState<Question>({
        id: '',
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        explanation: '',
        topic: ''
    });

    if (!isOpen) return null;

    const handleAddQuestion = () => {
        if (!currentQ.question || currentQ.options.some(o => !o.trim())) {
            setError('Please fill the question and all 4 options');
            return;
        }

        const qId = `${categoryId}-q${questions.length + 1}`;
        setQuestions([...questions, { ...currentQ, id: qId }]);

        // Reset form for next question
        setCurrentQ({
            id: '',
            question: '',
            options: ['', '', '', ''],
            correctAnswer: 0,
            explanation: '',
            topic: ''
        });
        setError('');
    };

    const handleRemoveQuestion = (index: number) => {
        const filtered = questions.filter((_, i) => i !== index);
        // Re-index all remaining questions to maintain serial IDs
        const reindexed = filtered.map((q, i) => ({
            ...q,
            id: `${categoryId}-q${i + 1}`
        }));
        setQuestions(reindexed);
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            // 1. Create Category
            const catRes = await fetch('http://localhost:5000/api/admin/quizzes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: categoryId,
                    name: categoryName,
                    description,
                    icon
                }),
            });

            if (!catRes.ok) throw new Error('Failed to create category. ID might already exist.');

            // 2. Add Questions
            for (const q of questions) {
                const qRes = await fetch('http://localhost:5000/api/admin/questions', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...q, categoryId }),
                });
                if (!qRes.ok) console.error(`Failed to add question: ${q.id}`);
            }

            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            {step === 1 ? 'Step 1: Quiz Details' : `Step 2: Add Questions (${questions.length} / ${targetQuestionCount})`}
                        </h2>
                        <p className="text-sm text-gray-500">
                            {step === 1 ? 'Define the category and how many questions to add' : 'Fill in each question and its correct answer'}
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto flex-1">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-3">
                            <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                            {error}
                        </div>
                    )}

                    {step === 1 ? (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Category ID (Unique)</label>
                                    <input
                                        type="text"
                                        value={categoryId}
                                        onChange={(e) => setCategoryId(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                        placeholder="e.g. react-adv"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Number of Questions</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="50"
                                        value={targetQuestionCount}
                                        onChange={(e) => setTargetQuestionCount(parseInt(e.target.value) || 1)}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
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
                                        placeholder="e.g. Advanced React Ecosystem"
                                    />
                                    <div className="w-14 h-14 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-2xl shadow-inner shrink-0" title="Auto-generated Icon">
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
                                    placeholder="What should users expect from this quiz?"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {questions.length < targetQuestionCount ? (
                                <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 space-y-6">
                                    <div className="flex justify-between items-center">
                                        <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full uppercase tracking-widest">
                                            Question {questions.length + 1}
                                        </span>
                                        <span className="text-xs text-indigo-600 font-medium">{targetQuestionCount - questions.length} more to go</span>
                                    </div>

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
                                            <div key={idx} className="relative">
                                                <label className={`block text-xs font-bold mb-1 ${currentQ.correctAnswer === idx ? 'text-green-600' : 'text-gray-400'}`}>
                                                    Option {idx + 1} {currentQ.correctAnswer === idx && '(Correct Answer)'}
                                                </label>
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="radio"
                                                        name="correctAnswer"
                                                        checked={currentQ.correctAnswer === idx}
                                                        onChange={() => setCurrentQ({ ...currentQ, correctAnswer: idx })}
                                                        className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={opt}
                                                        onChange={(e) => {
                                                            const newOpts = [...currentQ.options];
                                                            newOpts[idx] = e.target.value;
                                                            setCurrentQ({ ...currentQ, options: newOpts });
                                                        }}
                                                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                                                        placeholder={`Option ${idx + 1}`}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 pt-2">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 mb-1">Topic / Category Tag</label>
                                            <input
                                                type="text"
                                                value={currentQ.topic}
                                                onChange={(e) => setCurrentQ({ ...currentQ, topic: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                                                placeholder="e.g. Hooks"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-400 mb-1">Explanation (Optional)</label>
                                            <input
                                                type="text"
                                                value={currentQ.explanation}
                                                onChange={(e) => setCurrentQ({ ...currentQ, explanation: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                                                placeholder="Why is it correct?"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleAddQuestion}
                                        className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
                                    >
                                        <Plus className="w-5 h-5" /> Add to Quiz List
                                    </button>
                                </div>
                            ) : (
                                <div className="bg-green-50 p-10 rounded-2xl border border-green-100 text-center space-y-4 animate-in fade-in zoom-in duration-300">
                                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                                        <CheckCircle2 className="w-12 h-12" />
                                    </div>
                                    <h3 className="text-2xl font-black text-green-900">Quiz Content Ready!</h3>
                                    <p className="text-green-700">You've successfully drafted all {targetQuestionCount} questions. Review them below and click finish.</p>
                                </div>
                            )}

                            {questions.length > 0 && (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-gray-400 mb-2">
                                        <ListChecks className="w-4 h-4" />
                                        <h3 className="text-xs font-bold uppercase tracking-widest">Questions List</h3>
                                    </div>
                                    <div className="grid gap-2">
                                        {questions.map((q, i) => (
                                            <div key={i} className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl text-sm group hover:border-indigo-200 transition-colors shadow-sm">
                                                <div className="flex items-center gap-4">
                                                    <span className="w-6 h-6 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center text-[10px] font-bold">
                                                        {i + 1}
                                                    </span>
                                                    <span className="font-medium text-gray-700 truncate max-w-[400px]">{q.question}</span>
                                                </div>
                                                <button
                                                    onClick={() => handleRemoveQuestion(i)}
                                                    className="text-gray-300 hover:text-red-500 p-2 transition-colors"
                                                    title="Remove Question"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
                    <button
                        onClick={step === 1 ? onClose : () => setStep(1)}
                        className="px-6 py-2.5 text-gray-600 hover:text-gray-900 font-bold transition-colors"
                    >
                        {step === 1 ? 'Cancel' : 'Back to Step 1'}
                    </button>

                    <div className="flex gap-4">
                        {step === 2 && questions.length > 0 && (
                            <button
                                onClick={() => {
                                    if (window.confirm('Save current questions even if target count not reached?')) {
                                        handleSubmit();
                                    }
                                }}
                                className="px-6 py-2.5 text-indigo-600 hover:bg-indigo-50 rounded-xl font-bold transition-all"
                            >
                                Save Early
                            </button>
                        )}
                        <button
                            onClick={step === 1 ? () => setStep(2) : handleSubmit}
                            disabled={loading || (step === 1 && (!categoryId || !categoryName)) || (step === 2 && questions.length === 0)}
                            className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 transition-all active:scale-95"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                    Processing...
                                </span>
                            ) : (
                                <>
                                    {step === 1 ? 'Continue to Questions' : questions.length < targetQuestionCount ? `Draft ${targetQuestionCount - questions.length} more` : 'Finalize & Create Quiz'}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
