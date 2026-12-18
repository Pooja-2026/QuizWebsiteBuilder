import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { quizCategories, Question, QuizCategory } from '@/app/data/quizData';
import { useAuth } from '@/app/context/AuthContext';
import { ChevronLeft, ChevronRight, CheckCircle, Clock, Play, Mic, MicOff } from 'lucide-react';

export function QuizPage() {
  const { categoryId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [isFinished, setIsFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerStarted, setTimerStarted] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDesc, setCategoryDesc] = useState('');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'listening' | 'error' | 'success' | 'initializing'>('idle');
  const [lastCommand, setLastCommand] = useState('');

  const volumeBarRef = React.useRef<HTMLDivElement>(null);

  const totalQuestions = quizQuestions.length;
  const currentQuestion = quizQuestions[currentQuestionIndex];

  const testMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.4;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateLevel = () => {
        if (!isVoiceEnabled || !volumeBarRef.current) {
          stream.getTracks().forEach(t => t.stop());
          audioContext.close();
          return;
        }
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / bufferLength;

        // Direct DOM update for 60fps performance without React re-renders
        const percentage = Math.min(100, (average / 80) * 100);
        volumeBarRef.current.style.width = `${percentage}%`;

        requestAnimationFrame(updateLevel);
      };

      updateLevel();
      return true;
    } catch (err) {
      console.error('Microphone hardware test failed:', err);
      return false;
    }
  };

  useEffect(() => {
    if (isVoiceEnabled) {
      testMicrophone();
    }
  }, [isVoiceEnabled]);

  // Refs for speech recognition to avoid stale closures without frequent restarts
  const stateRef = React.useRef({
    currentQuestionIndex,
    isVoiceEnabled,
    isFinished,
    totalQuestions,
  });

  useEffect(() => {
    stateRef.current = {
      currentQuestionIndex,
      isVoiceEnabled,
      isFinished,
      totalQuestions,
    };
  }, [currentQuestionIndex, isVoiceEnabled, isFinished, totalQuestions]);

  const handleSelectAnswer = (answerIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: answerIndex,
    }));
  };

  const handleNext = () => {
    setCurrentQuestionIndex(prev => {
      if (prev < totalQuestions - 1) return prev + 1;
      return prev;
    });
  };

  const handlePrevious = () => {
    setCurrentQuestionIndex(prev => {
      if (prev > 0) return prev - 1;
      return prev;
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinish = async () => {
    if (isFinished) return;
    setIsFinished(true);

    const questionsAttempted = Object.keys(selectedAnswers).length;
    const correctAnswers = quizQuestions.filter((q, index) =>
      selectedAnswers[index] === q.correctAnswer
    ).length;
    const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    const result = {
      userId: user?.id,
      categoryId,
      categoryName,
      totalQuestions,
      questionsAttempted,
      correctAnswers,
      wrong_answers: questionsAttempted - correctAnswers,
      score,
      timeElapsed: (totalQuestions * 60) - timeLeft,
      date: new Date().toISOString(),
      reviewData: quizQuestions.map((q, index) => ({
        ...q,
        userAnswer: selectedAnswers[index]
      }))
    };

    try {
      if (user) {
        const response = await fetch('http://localhost:5000/api/results', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(result),
        });

        const data = await response.json();
        if (response.ok) {
          const existingResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
          existingResults.push({ ...result, id: data.result_id });
          localStorage.setItem('quizResults', JSON.stringify(existingResults));
          navigate(`/result/${data.result_id}`);
          return;
        }
      }
      throw new Error("Failed to save or no user");
    } catch (err) {
      console.error('Save failed:', err);
      const resultId = Date.now().toString();
      const existingResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
      existingResults.push({ ...result, id: resultId });
      localStorage.setItem('quizResults', JSON.stringify(existingResults));
      navigate(`/result/${resultId}`);
    }
  };

  useEffect(() => {
    const fetchCategoryData = async () => {
      let foundCategory = quizCategories.find((c: QuizCategory) => c.id === categoryId);

      // 2. If not found or empty, try backend
      if (!foundCategory || foundCategory.questions.length === 0) {
        try {
          const response = await fetch(`http://localhost:5000/api/quizzes/${categoryId}`);
          if (response.ok) {
            foundCategory = await response.json();
          }
        } catch (err) {
          console.error('Failed to fetch dynamic quiz:', err);
        }
      }

      if (!foundCategory) {
        navigate('/dashboard');
        return;
      }

      setCategoryName(foundCategory.name);
      setCategoryDesc(foundCategory.description);

      // Removed shuffling logic to ensure questions appear in original sequence
      const selected = foundCategory.questions.slice(0, 40);
      setQuizQuestions(selected);
      setTimeLeft(selected.length * 60);
      setTimerStarted(true);
    };

    fetchCategoryData();
  }, [categoryId, navigate]);

  useEffect(() => {
    if (!timerStarted || isFinished) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timerStarted, isFinished]);

  useEffect(() => {
    let recognition: any = null;
    let shouldRestart = true;

    if (isVoiceEnabled && !isFinished) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setVoiceStatus('error');
        return;
      }

      if (!window.isSecureContext && window.location.hostname !== 'localhost') {
        alert("Speech Recognition requires a secure context (HTTPS). Please ensure you are accessing the site via 'localhost' or an HTTPS connection.");
        setIsVoiceEnabled(false);
        return;
      }

      const startRecognition = () => {
        try {
          console.log('Initializing SpeechRecognition...');
          recognition = new SpeechRecognition();
          recognition.continuous = true;
          recognition.interimResults = true; // Make it SNAPPY
          recognition.lang = 'en-US';

          let lastActionTime = 0;
          const COOLDOWN = 1500; // ms

          recognition.onstart = () => {
            console.log('Speech recognition service has started');
            setIsListening(true);
            setVoiceStatus('listening');
          };

          recognition.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error, event.message);
            if (event.error === 'not-allowed') {
              alert("Microphone access was denied. Please check your browser's microphone permissions for this site.");
              setVoiceStatus('error');
              setIsVoiceEnabled(false);
            } else if (event.error === 'network') {
              console.warn('Speech recognition network error. This might be a temporary connection issue.');
            }
          };

          recognition.onend = () => {
            console.log('Speech recognition service disconnected');
            setIsListening(false);
            if (isVoiceEnabled && !isFinished && shouldRestart) {
              // Only auto-restart if we didn't just change question (which triggers effect restart)
              setTimeout(() => {
                if (shouldRestart) startRecognition();
              }, 300);
            }
          };

          recognition.onresult = (event: any) => {
            const now = Date.now();
            if (now - lastActionTime < COOLDOWN) return;

            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
              transcript += event.results[i][0].transcript;
            }

            transcript = transcript.toLowerCase().trim();
            console.log('Original Transcript:', transcript);

            // PRE-PROCESSING: Remove "question [number/word]" noise
            // This prevents "Question 1" from being heard as "1" (Option A)
            const cleanTranscript = transcript
              .replace(/question\s+\d+/g, '')
              .replace(/question\s+(one|two|three|four|five|six|seven|eight|nine|ten)/g, '')
              .trim();

            console.log('Cleaned Transcript:', cleanTranscript);
            setLastCommand(cleanTranscript || transcript);

            // Use refs to get current state without effect restart
            const { currentQuestionIndex: idx, totalQuestions: total } = stateRef.current;

            let actionTaken = false;

            const handleAutoAdvance = () => {
              if (idx < total - 1) {
                setTimeout(handleNext, 600); // Small delay to show selection
              }
            };

            // Detect Options - Priority to "Option X" format
            if (cleanTranscript.includes('option a') || cleanTranscript === 'a' || cleanTranscript === 'hey' || cleanTranscript === 'ay') {
              handleSelectAnswer(0);
              actionTaken = true;
              handleAutoAdvance();
            } else if (cleanTranscript.includes('option b') || cleanTranscript === 'b' || cleanTranscript === 'bee') {
              handleSelectAnswer(1);
              actionTaken = true;
              handleAutoAdvance();
            } else if (cleanTranscript.includes('option c') || cleanTranscript === 'c' || cleanTranscript === 'see') {
              handleSelectAnswer(2);
              actionTaken = true;
              handleAutoAdvance();
            } else if (cleanTranscript.includes('option d') || cleanTranscript === 'd' || cleanTranscript === 'dee') {
              handleSelectAnswer(3);
              actionTaken = true;
              handleAutoAdvance();
            }
            // Fallback to numbers only if "option" or "number" was mentioned or if it's a lone number
            else if (cleanTranscript.includes('option 1') || cleanTranscript.includes('number 1') || cleanTranscript === '1' || cleanTranscript === 'one') {
              handleSelectAnswer(0);
              actionTaken = true;
              handleAutoAdvance();
            } else if (cleanTranscript.includes('option 2') || cleanTranscript.includes('number 2') || cleanTranscript === '2' || cleanTranscript === 'two') {
              handleSelectAnswer(1);
              actionTaken = true;
              handleAutoAdvance();
            } else if (cleanTranscript.includes('option 3') || cleanTranscript.includes('number 3') || cleanTranscript === '3' || cleanTranscript === 'three') {
              handleSelectAnswer(2);
              actionTaken = true;
              handleAutoAdvance();
            } else if (cleanTranscript.includes('option 4') || cleanTranscript.includes('number 4') || cleanTranscript === '4' || cleanTranscript === 'four') {
              handleSelectAnswer(3);
              actionTaken = true;
              handleAutoAdvance();
            }
            // Navigation Commands
            else if (cleanTranscript.includes('next')) {
              if (idx < total - 1) {
                handleNext();
                actionTaken = true;
              }
            } else if (cleanTranscript.includes('previous') || cleanTranscript.includes('back')) {
              if (idx > 0) {
                handlePrevious();
                actionTaken = true;
              }
            } else if (cleanTranscript.includes('finish') || cleanTranscript.includes('submit') || cleanTranscript.includes('done')) {
              handleFinish();
              actionTaken = true;
            }

            if (actionTaken) {
              lastActionTime = now;
              setVoiceStatus('success');
              // Briefly show success then back to listening
              setTimeout(() => setVoiceStatus('listening'), 800);
            }
          };

          recognition.start();
        } catch (e) {
          console.error('Speech recognition setup failed:', e);
          setVoiceStatus('error');
        }
      };

      startRecognition();
    }

    return () => {
      shouldRestart = false;
      if (recognition) {
        recognition.stop();
      }
    };
  }, [isVoiceEnabled, isFinished, currentQuestionIndex]); // Restart on question change to keep closures fresh

  if (quizQuestions.length === 0) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
    </div>
  );





  const questionsAttempted = Object.keys(selectedAnswers).length;

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-[2rem] shadow-xl shadow-indigo-500/5 p-8 mb-8 border border-slate-100">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-200">
                  <Play className="w-4 h-4 text-white fill-current" />
                </div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">{categoryName}</h1>
              </div>
              <p className="text-slate-500 font-medium">{categoryDesc}</p>
            </div>

            <div className={`flex items-center gap-4 px-6 py-3 rounded-2xl border-2 transition-all ${timeLeft < 60 ? 'border-red-200 bg-red-50 text-red-600 animate-pulse' : 'border-indigo-100 bg-indigo-50 text-indigo-700'
              }`}>
              <Clock className="w-6 h-6" />
              <span className="text-2xl font-black font-mono tracking-tighter">{formatTime(timeLeft)}</span>
            </div>

            <button
              onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
              className={`flex items-center gap-3 px-5 py-3 rounded-2xl border-2 transition-all relative group ${isVoiceEnabled
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200'
                : 'bg-white border-slate-100 text-slate-500 hover:border-indigo-200'
                }`}
            >
              <div className="flex flex-col items-start min-w-[120px]">
                <div className="flex items-center gap-2">
                  {isVoiceEnabled ? (
                    <Mic className={`w-5 h-5 ${isListening ? 'animate-pulse' : ''}`} />
                  ) : (
                    <MicOff className="w-5 h-5" />
                  )}
                  <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                    {isVoiceEnabled ? (voiceStatus === 'listening' ? 'Listening...' : voiceStatus === 'success' ? 'Command Received!' : voiceStatus === 'initializing' ? 'Initializing...' : 'Voice Active') : 'Voice Off'}
                  </span>
                </div>

                {isVoiceEnabled && (
                  <div className="mt-2 w-full flex flex-col gap-1">
                    {/* Volume Meter */}
                    <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                      <div
                        ref={volumeBarRef}
                        className="h-full bg-white"
                        style={{ width: '0%' }}
                      />
                    </div>
                    {lastCommand && (
                      <span className="text-[8px] font-bold text-indigo-100 truncate max-w-[120px]">
                        Last: "{lastCommand}"
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Guide Tooltip */}
              {!isVoiceEnabled && (
                <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] px-3 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-xl">
                  Try commands like "Option A", "Next", "Submit"
                </div>
              )}
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-xs font-black uppercase tracking-widest text-slate-400">
              <span>Progress: {currentQuestionIndex + 1} of {totalQuestions}</span>
              <span>Attempted: {questionsAttempted}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-500/5 p-10 mb-8 border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full -mr-16 -mt-16" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-widest mb-8">
              Challenge {currentQuestionIndex + 1}
            </div>

            <h2 className="text-2xl font-black text-slate-900 mb-10 leading-tight">
              {currentQuestion.question}
            </h2>

            <div className="grid gap-4">
              {currentQuestion.options.map((option: string, index: number) => (
                <button
                  key={index}
                  onClick={() => handleSelectAnswer(index)}
                  className={`group w-full p-6 rounded-2xl border-2 text-left transition-all relative overflow-hidden ${selectedAnswers[currentQuestionIndex] === index
                    ? 'border-indigo-600 bg-indigo-50 shadow-lg shadow-indigo-200/50'
                    : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                    }`}
                >
                  <div className="flex items-center gap-5">
                    <div className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all ${selectedAnswers[currentQuestionIndex] === index
                      ? 'border-indigo-600 bg-indigo-600 text-white rotate-12'
                      : 'border-slate-200 text-slate-400'
                      }`}>
                      <span className="text-xs font-black">{String.fromCharCode(65 + index)}</span>
                    </div>
                    <span className={`font-bold transition-colors ${selectedAnswers[currentQuestionIndex] === index ? 'text-indigo-900' : 'text-slate-600'
                      }`}>
                      {option}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="flex flex-col md:flex-row justify-between gap-6">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="flex items-center justify-center gap-3 px-8 py-5 bg-white text-slate-600 rounded-[2rem] font-black border border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:grayscale transition-all shadow-lg shadow-slate-200/50 active:scale-95"
          >
            <ChevronLeft className="w-5 h-5" />
            PREVIOUS
          </button>

          <div className="flex gap-4">
            {currentQuestionIndex === totalQuestions - 1 ? (
              <button
                onClick={handleFinish}
                className="flex-1 flex items-center justify-center gap-3 px-10 py-5 bg-emerald-500 text-white rounded-[2rem] font-black hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200 active:scale-95"
              >
                FINISH CHALLENGE
                <CheckCircle className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex-1 flex items-center justify-center gap-3 px-10 py-5 bg-indigo-600 text-white rounded-[2rem] font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95"
              >
                NEXT CHALLENGE
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Dot Navigation */}
        <div className="mt-12 bg-white rounded-[2rem] p-8 border border-slate-100 shadow-xl shadow-indigo-500/5">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 text-center">Challenge Map</p>
          <div className="flex flex-wrap justify-center gap-3">
            {quizQuestions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black transition-all ${index === currentQuestionIndex
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 scale-110 -rotate-6'
                  : selectedAnswers[index] !== undefined
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                    : 'bg-slate-50 text-slate-400 border border-slate-200 hover:border-indigo-300'
                  }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}