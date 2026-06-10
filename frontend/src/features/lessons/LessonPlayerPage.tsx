import { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, ChevronRight, Trophy, ArrowLeft, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { lessonsService } from '../../services/lessons.service';
import { LessonWithProgress, Task, Question, AnswerResult } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Spinner';

function scoreLabel(score: number) {
  if (score >= 80) return { label: 'Excellent!', color: 'text-green-400', bg: 'bg-green-500/20 border-green-500/40' };
  if (score >= 50) return { label: 'Good job!', color: 'text-yellow-400', bg: 'bg-yellow-500/20 border-yellow-500/40' };
  return { label: 'Keep practising!', color: 'text-red-400', bg: 'bg-red-500/20 border-red-500/40' };
}

export function LessonPlayerPage() {
  const { id: lessonId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState<LessonWithProgress | null>(null);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0); // 0-4 within task
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [taskScore, setTaskScore] = useState(0);
  const [taskCorrect, setTaskCorrect] = useState(0);

  const [showTaskComplete, setShowTaskComplete] = useState(false);
  const [showLessonComplete, setShowLessonComplete] = useState(false);

  const initPlayer = useCallback(async () => {
    if (!lessonId) return;
    const data = await lessonsService.getLessonById(lessonId);
    setLesson(data);

    const prog = data.userProgress;
    const targetTaskOrder = parseInt(searchParams.get('task') || '1', 10);
    const task = data.tasks?.find((t) => t.order === targetTaskOrder) ?? data.tasks?.[0] ?? null;
    setCurrentTask(task);

    if (task && prog && prog.currentTaskOrder === task.order) {
      const qIdx = prog.currentQuestionOrder - 1;
      setQuestionIndex(qIdx);
      setCurrentQuestion(task.questions?.[qIdx] ?? null);
    } else {
      setQuestionIndex(0);
      setCurrentQuestion(task?.questions?.[0] ?? null);
    }
    setLoading(false);
  }, [lessonId, searchParams]);

  useEffect(() => { initPlayer(); }, [initPlayer]);

  const handleSelect = (opt: string) => {
    if (result) return; // already answered
    setSelected(opt);
  };

  const handleSubmit = async () => {
    if (!selected || !currentQuestion || !lessonId || !currentTask) return;
    setSubmitting(true);
    try {
      const res = await lessonsService.submitAnswer(lessonId, currentQuestion.id, selected);
      setResult(res);
      const newCorrect = taskCorrect + (res.isCorrect ? 1 : 0);
      setTaskCorrect(newCorrect);
      setTaskScore(Math.round((newCorrect / 5) * 100));

      if (res.isLessonComplete) {
        setTimeout(() => setShowLessonComplete(true), 800);
      } else if (res.isTaskComplete) {
        setTimeout(() => setShowTaskComplete(true), 800);
      }
    } catch {
      toast.error('Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (!result || !currentTask || !lesson) return;

    if (result.isTaskComplete || result.isLessonComplete) {
      setShowTaskComplete(false);
      setShowLessonComplete(false);
      // Move to next task
      const nextTaskOrder = (currentTask.order + 1);
      const nextTask = lesson.tasks?.find((t) => t.order === nextTaskOrder);
      if (nextTask) {
        setCurrentTask(nextTask);
        setQuestionIndex(0);
        setCurrentQuestion(nextTask.questions?.[0] ?? null);
        setTaskCorrect(0);
        setTaskScore(0);
      } else {
        navigate(`/lessons/${lessonId}`);
      }
    } else {
      const nextIndex = questionIndex + 1;
      const nextQ = currentTask.questions?.[nextIndex] ?? null;
      setQuestionIndex(nextIndex);
      setCurrentQuestion(nextQ);
    }

    setSelected(null);
    setResult(null);
  };

  if (loading) return <PageLoader />;
  if (!lesson || !currentTask || !currentQuestion) {
    return (
      <div className="text-center py-20 text-white/30">
        <p>Could not load lesson content.</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate(`/lessons/${lessonId}`)}>Back to Lesson</Button>
      </div>
    );
  }

  const prog = result?.progress ?? lesson.userProgress;
  const totalScore = prog?.score ?? 0;
  const totalCorrect = prog?.correctAnswers ?? 0;

  // Lesson complete screen
  if (showLessonComplete && result) {
    const { label, color, bg } = scoreLabel(totalScore);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg mx-auto flex flex-col items-center text-center space-y-6 pt-10"
      >
        <div className="w-20 h-20 rounded-full bg-yellow-500/20 flex items-center justify-center">
          <Trophy size={40} className="text-yellow-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold mb-2">Lesson Complete!</h1>
          <p className="text-white/50">{lesson.title}</p>
        </div>
        <div className={`px-6 py-4 rounded-2xl border ${bg} w-full`}>
          <p className={`text-4xl font-bold ${color} mb-1`}>{totalScore}%</p>
          <p className={`font-medium ${color}`}>{label}</p>
          <p className="text-white/40 text-sm mt-1">{totalCorrect} / 25 correct answers</p>
        </div>
        <div className="flex gap-3 w-full">
          <Button variant="secondary" className="flex-1" onClick={() => navigate(`/lessons/${lessonId}`)}>
            View Lesson
          </Button>
          <Button className="flex-1" onClick={() => navigate('/lessons')}>
            More Lessons
          </Button>
        </div>
      </motion.div>
    );
  }

  // Task complete overlay
  if (showTaskComplete && result) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg mx-auto flex flex-col items-center text-center space-y-6 pt-10"
      >
        <div className="w-16 h-16 rounded-full bg-primary-500/20 flex items-center justify-center">
          <CheckCircle2 size={32} className="text-primary-400" />
        </div>
        <h2 className="text-2xl font-bold">Task {currentTask.order} Complete!</h2>
        <p className="text-white/50">You scored {taskScore}% on this task ({taskCorrect}/5 correct)</p>
        <Button className="w-full" size="lg" onClick={handleNext} iconRight={<ChevronRight size={18} />}>
          Continue to Task {currentTask.order + 1}
        </Button>
      </motion.div>
    );
  }

  const isReadingQuestion = currentQuestion.text.startsWith('[Reading]');
  const parts = isReadingQuestion ? currentQuestion.text.split('\n\n') : null;
  const passage = parts ? parts.slice(1, -1).join('\n\n') : null;
  const questionText = parts ? parts[parts.length - 1] : currentQuestion.text;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(`/lessons/${lessonId}`)}
          className="text-white/40 hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <p className="text-xs text-white/40 mb-1">Task {currentTask.order}/5 · Question {questionIndex + 1}/5</p>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary-500 rounded-full"
              initial={false}
              animate={{ width: `${((questionIndex) / 5) * 100}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-1 text-yellow-400 text-sm font-bold">
          <Zap size={14} />
          {totalScore}%
        </div>
      </div>

      {/* Reading passage */}
      {passage && (
        <Card padding="md" className="text-sm text-white/70 leading-relaxed whitespace-pre-wrap max-h-52 overflow-y-auto">
          {passage}
        </Card>
      )}

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.2 }}
        >
          <Card padding="lg">
            <p className="font-medium text-white mb-6 leading-relaxed">{questionText}</p>

            {/* Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((opt) => {
                let style = 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20';
                if (selected === opt && !result) style = 'bg-primary-500/20 border-primary-500/50';
                if (result) {
                  if (opt === result.correctAnswer) style = 'bg-green-500/20 border-green-500/50 text-green-300';
                  else if (opt === selected && !result.isCorrect) style = 'bg-red-500/20 border-red-500/50 text-red-300';
                  else style = 'bg-white/5 border-white/5 opacity-50';
                }
                return (
                  <button
                    key={opt}
                    onClick={() => handleSelect(opt)}
                    disabled={!!result}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* Submit / Next */}
            <div className="mt-6">
              {!result ? (
                <Button
                  size="lg"
                  className="w-full"
                  onClick={handleSubmit}
                  loading={submitting}
                  disabled={!selected}
                >
                  Submit Answer
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="w-full"
                  onClick={handleNext}
                  iconRight={<ChevronRight size={18} />}
                >
                  {result.isTaskComplete || result.isLessonComplete ? 'Continue' : 'Next Question'}
                </Button>
              )}
            </div>
          </Card>

          {/* Explanation */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`mt-4 p-4 rounded-xl border ${result.isCorrect ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {result.isCorrect ? (
                    <CheckCircle2 size={16} className="text-green-400" />
                  ) : (
                    <XCircle size={16} className="text-red-400" />
                  )}
                  <span className={`font-semibold text-sm ${result.isCorrect ? 'text-green-300' : 'text-red-300'}`}>
                    {result.isCorrect ? 'Correct!' : `Incorrect — correct answer: "${result.correctAnswer}"`}
                  </span>
                </div>
                <p className="text-white/70 text-sm leading-relaxed">{result.explanation}</p>
                {result.xpEarned > 0 && (
                  <p className="text-yellow-400 text-xs mt-2 font-medium">+{result.xpEarned} XP earned</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
