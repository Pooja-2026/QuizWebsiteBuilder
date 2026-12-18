import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Trophy, CheckCircle, XCircle, Clock, Award, Home, Target } from 'lucide-react';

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
  reviewData?: {
    id: string;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
    topic?: string;
    userAnswer?: number;
  }[];
}

export function ResultPage() {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [showAnswerSheet, setShowAnswerSheet] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/results/detail/${resultId}`);
        if (response.ok) {
          const data = await response.json();
          setResult(data);
        } else {
          // Fallback to localStorage
          const results = JSON.parse(localStorage.getItem('quizResults') || '[]');
          const foundResult = results.find((r: QuizResult) => r.id === resultId);
          if (!foundResult) {
            navigate('/dashboard');
            return;
          }
          setResult(foundResult);
        }
      } catch (err) {
        console.error('Failed to fetch result detail:', err);
        // Fallback to localStorage
        const results = JSON.parse(localStorage.getItem('quizResults') || '[]');
        const foundResult = results.find((r: QuizResult) => r.id === resultId);
        if (!foundResult) {
          navigate('/dashboard');
          return;
        }
        setResult(foundResult);
      }
    };

    if (resultId) {
      fetchResult();
    }
  }, [resultId, navigate]);

  if (!result) {
    return null;
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const incorrectAnswers = result.questionsAttempted - result.correctAnswers;
  const unattempted = result.totalQuestions - result.questionsAttempted;

  const getScoreColor = () => {
    if (result.score >= 80) return 'text-green-600';
    if (result.score >= 60) return 'text-blue-600';
    if (result.score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = () => {
    if (result.score >= 80) return 'bg-green-100';
    if (result.score >= 60) return 'bg-blue-100';
    if (result.score >= 40) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getMessage = () => {
    if (result.score >= 80) return 'Excellent Performance! 🎉';
    if (result.score >= 60) return 'Good Job! 👍';
    if (result.score >= 40) return 'Keep Practicing! 💪';
    return 'Need More Practice! 📚';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4 shadow-lg">
            <Trophy className={`w-10 h-10 ${getScoreColor()}`} />
          </div>
          <h1 className="text-3xl mb-2">Quiz Completed!</h1>
          <p className="text-gray-600">{result.categoryName}</p>
        </div>

        {/* Score Card */}
        <div className={`${getScoreBgColor()} rounded-2xl shadow-lg p-8 mb-6 text-center`}>
          <div className="mb-4">
            <div className={`text-6xl ${getScoreColor()}`}>{result.score}%</div>
            <p className="text-gray-700 mt-2 text-lg">{getMessage()}</p>
          </div>
        </div>

        {/* Detailed Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Questions</p>
                <p className="text-2xl">{result.totalQuestions}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Questions Attempted</p>
                <p className="text-2xl">{result.questionsAttempted}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Correct Answers</p>
                <p className="text-2xl text-green-600">{result.correctAnswers}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Wrong Answers</p>
                <p className="text-2xl text-red-600">{incorrectAnswers}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Breakdown */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h3 className="text-lg mb-4">Performance Breakdown</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-green-600">Correct ({result.correctAnswers})</span>
                <span className="text-green-600">{Math.round((result.correctAnswers / result.totalQuestions) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(result.correctAnswers / result.totalQuestions) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-red-600">Wrong ({incorrectAnswers})</span>
                <span className="text-red-600">{Math.round((incorrectAnswers / result.totalQuestions) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-red-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(incorrectAnswers / result.totalQuestions) * 100}%` }}
                />
              </div>
            </div>

            {unattempted > 0 && (
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Unattempted ({unattempted})</span>
                  <span className="text-gray-600">{Math.round((unattempted / result.totalQuestions) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gray-400 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${(unattempted / result.totalQuestions) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Additional Info */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h3 className="text-lg mb-4">Additional Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Time Taken</p>
                <p className="text-lg">{formatTime(result.timeElapsed)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <XCircle className="w-5 h-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Unattempted</p>
                <p className="text-lg">{unattempted}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Weak Areas & Suggestions */}
        {(() => {
          const weakAreas = result.reviewData?.reduce((acc, q) => {
            if (q.userAnswer !== undefined && q.userAnswer !== q.correctAnswer) {
              const topic = q.topic || 'General Knowledge';
              if (!acc[topic]) acc[topic] = 0;
              acc[topic]++;
            }
            return acc;
          }, {} as Record<string, number>);

          const topWeakAreas = weakAreas
            ? Object.entries(weakAreas)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 3)
            : [];

          if (topWeakAreas.length === 0) return null;

          return (
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Target className="w-5 h-5 text-orange-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">Weak Areas & Suggestions</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {topWeakAreas.map(([topic, count], index) => (
                  <div key={index} className="border border-orange-100 bg-orange-50/50 rounded-xl p-4">
                    <h4 className="font-medium text-gray-800 mb-2">{topic}</h4>
                    <p className="text-sm text-red-600 font-medium mb-3">{count} Incorrect Answers</p>
                    <div className="text-sm text-gray-600 bg-white p-3 rounded-lg border border-orange-100">
                      <span className="font-medium text-orange-600 block mb-1">Suggestion:</span>
                      Review documentation and practice more questions related to {topic}.
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Answer Sheet Section */}
        {result.reviewData && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold">Answer Sheet & Explanations</h3>
              <button
                onClick={() => setShowAnswerSheet(!showAnswerSheet)}
                className="text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
              >
                {showAnswerSheet ? 'Hide Details' : 'Show Details'}
              </button>
            </div>

            {showAnswerSheet && (
              <div className="space-y-8">
                {result.reviewData.map((item, qIndex) => (
                  <div key={qIndex} className="pb-6 border-b border-gray-100 last:border-0">
                    <div className="flex gap-4 mb-4">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-500">
                        {qIndex + 1}
                      </span>
                      <h4 className="text-lg font-medium whitespace-pre-wrap">{item.question}</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-12 mb-4">
                      {item.options.map((option, oIndex) => {
                        const isCorrect = oIndex === item.correctAnswer;
                        const isUserAnswer = oIndex === item.userAnswer;

                        let optionStyle = "border-gray-200";
                        let icon = null;

                        if (isCorrect) {
                          optionStyle = "border-green-500 bg-green-50";
                          icon = <CheckCircle className="w-4 h-4 text-green-600" />;
                        } else if (isUserAnswer && !isCorrect) {
                          optionStyle = "border-red-500 bg-red-50";
                          icon = <XCircle className="w-4 h-4 text-red-600" />;
                        }

                        return (
                          <div
                            key={oIndex}
                            className={`p-3 rounded-lg border-2 flex items-center justify-between ${optionStyle}`}
                          >
                            <span className={isCorrect ? "font-medium text-green-900" : "text-gray-700"}>
                              {option}
                            </span>
                            {icon}
                          </div>
                        );
                      })}
                    </div>

                    <div className="ml-12 p-4 bg-blue-50 rounded-xl">
                      <p className="text-sm font-semibold text-blue-900 mb-1 flex items-center gap-2">
                        <Award className="w-4 h-4" /> Explanation:
                      </p>
                      <p className="text-sm text-blue-800 leading-relaxed">
                        {item.explanation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white rounded-lg hover:bg-gray-50 transition-colors shadow"
          >
            <Home className="w-5 h-5" />
            Back to Dashboard
          </button>
          <button
            onClick={() => navigate(`/quiz/${result.categoryId}`)}
            className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow"
          >
            Retake Quiz
          </button>
        </div>
      </div>
    </div>
  );
}