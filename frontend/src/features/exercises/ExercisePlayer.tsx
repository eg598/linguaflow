import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, ArrowRight, Lightbulb, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { exercisesService } from '../../services/exercises.service';
import { useAuth } from '../../contexts/AuthContext';
import { Exercise, ExerciseContent } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { SkillBadge } from '../../components/ui/Badge';
import { PageLoader } from '../../components/ui/Spinner';

type Phase = 'playing' | 'correct' | 'incorrect';

export function ExercisePlayer() {
  const { id } = useParams<{ id: string }>();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [phase, setPhase] = useState<Phase>('playing');
  const [userAnswer, setUserAnswer] = useState<unknown>(null);
  const [result, setResult] = useState<{ isCorrect: boolean; xpEarned: number; explanation?: string; correctAnswer?: string } | null>(null);
  const startTime = useRef(Date.now());
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  useEffect(() => {
    if (!id) return;
    fetchExercise(id);
  }, [id]);

  const fetchExercise = async (exerciseId: string) => {
    try {
      const all = await exercisesService.getExercises();
      const ex = all.find((e) => e.id === exerciseId);
      if (ex) setExercise(ex);
    } catch {
      toast.error('Failed to load exercise');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!exercise || !userAnswer) return;
    setSubmitting(true);
    try {
      const timeSpent = Math.floor((Date.now() - startTime.current) / 1000);
      const res = await exercisesService.submitExercise({ exerciseId: exercise.id, answer: userAnswer, timeSpent });
      const correctAnswerStr = typeof res.correctAnswer === 'string' ? res.correctAnswer : JSON.stringify(res.correctAnswer);
      setResult({ ...res, correctAnswer: correctAnswerStr });
      setPhase(res.isCorrect ? 'correct' : 'incorrect');
      await refreshUser();
    } catch {
      toast.error('Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    navigate(-1);
  };

  if (loading) return <PageLoader />;
  if (!exercise) return <div className="text-center py-20 text-white/30">Exercise not found</div>;

  const content = exercise.content as ExerciseContent;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-white/50 hover:text-white text-sm transition-colors">
          ← Back
        </button>
        {exercise.lesson && <SkillBadge skill={exercise.lesson.skill} />}
      </div>

      <AnimatePresence mode="wait">
        {phase === 'playing' && (
          <motion.div key="playing" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <Card padding="lg">
              <div className="mb-6">
                <h2 className="font-bold text-lg mb-1">{exercise.title}</h2>
                <p className="text-white/60 text-sm">{exercise.instruction}</p>
              </div>

              {exercise.type === 'MULTIPLE_CHOICE' && (
                <MultipleChoice content={content} answer={userAnswer as string | null} onChange={setUserAnswer} />
              )}
              {exercise.type === 'FILL_IN_BLANKS' && (
                <FillInBlanks content={content} answer={userAnswer as string[]} onChange={setUserAnswer} />
              )}
              {exercise.type === 'MATCH_WORDS' && (
                <MatchWords content={content} answer={userAnswer as Record<string, string>} onChange={setUserAnswer} />
              )}
              {exercise.type === 'READING_COMPREHENSION' && (
                <ReadingComprehension content={content} answer={userAnswer as Record<string, string>} onChange={setUserAnswer} />
              )}

              {content.hint && (
                <div className="flex items-start gap-2 mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-sm text-blue-300">
                  <Lightbulb size={14} className="mt-0.5 shrink-0" />
                  <span>{content.hint}</span>
                </div>
              )}

              <Button
                className="w-full mt-6"
                size="lg"
                onClick={handleSubmit}
                disabled={!userAnswer}
                loading={submitting}
              >
                Check Answer
              </Button>
            </Card>
          </motion.div>
        )}

        {(phase === 'correct' || phase === 'incorrect') && result && (
          <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card padding="lg">
              <div className={`flex items-center gap-3 mb-6 p-4 rounded-xl ${
                phase === 'correct' ? 'bg-green-500/10 border border-green-500/20' : 'bg-red-500/10 border border-red-500/20'
              }`}>
                {phase === 'correct' ? (
                  <CheckCircle size={24} className="text-green-400" />
                ) : (
                  <XCircle size={24} className="text-red-400" />
                )}
                <div>
                  <p className={`font-bold ${phase === 'correct' ? 'text-green-400' : 'text-red-400'}`}>
                    {phase === 'correct' ? 'Correct! 🎉' : 'Not quite right'}
                  </p>
                  <div className="flex items-center gap-1 text-yellow-400 text-sm font-bold mt-0.5">
                    <Zap size={12} />
                    +{result.xpEarned} XP
                  </div>
                </div>
              </div>

              {phase === 'incorrect' && result.correctAnswer && (
                <div className="mb-4 p-4 bg-white/5 rounded-xl">
                  <p className="text-xs text-white/50 mb-1">Correct answer:</p>
                  <p className="text-sm font-medium">{result.correctAnswer}</p>
                </div>
              )}

              {result.explanation && (
                <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                  <div className="flex items-center gap-2 mb-2 text-blue-300">
                    <Lightbulb size={14} />
                    <span className="text-xs font-medium">Explanation</span>
                  </div>
                  <p className="text-sm text-white/70 leading-relaxed">{result.explanation}</p>
                </div>
              )}

              <Button className="w-full" size="lg" onClick={handleNext} iconRight={<ArrowRight size={18} />}>
                Continue
              </Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Exercise type components ---

function MultipleChoice({ content, answer, onChange }: { content: ExerciseContent; answer: string | null; onChange: (v: unknown) => void }) {
  return (
    <div className="space-y-3">
      {content.question && <p className="font-medium mb-4">{content.question}</p>}
      {content.options?.map((option) => (
        <motion.button
          key={option}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => onChange(option)}
          className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-all ${
            answer === option
              ? 'bg-primary-500/20 border-primary-500 text-primary-200'
              : 'bg-white/5 border-white/10 hover:border-white/25 text-white/80'
          }`}
        >
          {option}
        </motion.button>
      ))}
    </div>
  );
}

function FillInBlanks({ content, answer, onChange }: { content: ExerciseContent; answer: string[]; onChange: (v: unknown) => void }) {
  const blanks = content.blanks || [];
  const current: string[] = answer || new Array(blanks.length).fill('');

  const update = (i: number, val: string) => {
    const next = [...current];
    next[i] = val;
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {content.text && <p className="text-white/70 text-sm">{content.text}</p>}
      {blanks.map((_blank, i) => (
        <div key={i}>
          <label className="block text-xs text-white/40 mb-1">Blank {i + 1}</label>
          <input
            type="text"
            value={current[i] || ''}
            onChange={(e) => update(i, e.target.value)}
            placeholder="Type your answer..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 text-sm"
          />
        </div>
      ))}
    </div>
  );
}

function MatchWords({ content, answer, onChange }: { content: ExerciseContent; answer: Record<string, string>; onChange: (v: unknown) => void }) {
  const pairs = content.pairs || [];
  const current: Record<string, string> = answer || {};

  const update = (left: string, right: string) => {
    onChange({ ...current, [left]: right });
  };

  const rights = pairs.map((p) => p.right);

  return (
    <div className="space-y-3">
      {pairs.map(({ left }) => (
        <div key={left} className="flex items-center gap-3">
          <div className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm">{left}</div>
          <span className="text-white/30">→</span>
          <select
            value={current[left] || ''}
            onChange={(e) => update(left, e.target.value)}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50"
          >
            <option value="" className="bg-dark-300">Select...</option>
            {rights.map((r) => (
              <option key={r} value={r} className="bg-dark-300">{r}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}

function ReadingComprehension({ content, answer, onChange }: { content: ExerciseContent; answer: Record<string, string>; onChange: (v: unknown) => void }) {
  const questions = content.questions as Record<string, string> || {};
  const options = (content.options as unknown as Record<string, string[]>) || {};
  const current: Record<string, string> = answer || {};

  const update = (key: string, val: string) => {
    onChange({ ...current, [key]: val });
  };

  return (
    <div className="space-y-5">
      {content.text && (
        <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-sm text-white/70 leading-relaxed max-h-48 overflow-y-auto">
          {content.text}
        </div>
      )}
      {Object.entries(questions).map(([key, question]) => (
        <div key={key} className="space-y-2">
          <p className="text-sm font-medium">{question}</p>
          <div className="space-y-2">
            {(options[key] || []).map((opt) => (
              <button
                key={opt}
                onClick={() => update(key, opt)}
                className={`w-full text-left px-3 py-2.5 rounded-lg border text-sm transition-all ${
                  current[key] === opt
                    ? 'bg-primary-500/20 border-primary-500 text-primary-200'
                    : 'bg-white/5 border-white/10 hover:border-white/25 text-white/70'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
