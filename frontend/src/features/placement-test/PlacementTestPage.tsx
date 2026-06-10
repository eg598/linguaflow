import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { progressService } from '../../services/progress.service';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { LevelBadge, SkillBadge } from '../../components/ui/Badge';
import { PlacementQuestion, Skill, SKILL_COLORS, SKILL_LABELS, LEVEL_LABELS, Level } from '../../types';
import { PageLoader } from '../../components/ui/Spinner';

type Phase = 'intro' | 'test' | 'results';

interface TestResults {
  scores: { vocabulary: number; grammar: number; reading: number; listening: number };
  overallScore: number;
  level: Level;
  xpEarned: number;
}

export function PlacementTestPage() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<TestResults | null>(null);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const qs = await progressService.getPlacementQuestions();
      setQuestions(qs);
      setPhase('test');
    } catch {
      toast.error('Failed to load test questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    const q = questions[current];
    setAnswers((prev) => ({ ...prev, [q.id]: answer }));
  };

  const handleNext = () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
    } else {
      submitTest();
    }
  };

  const submitTest = async () => {
    setLoading(true);
    try {
      const answerList = Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer }));
      const res = await progressService.submitPlacementTest(answerList);
      setResults(res);
      setPhase('results');
      await refreshUser();
    } catch {
      toast.error('Failed to submit test');
    } finally {
      setLoading(false);
    }
  };

  if (loading && phase !== 'test') return <PageLoader />;

  const progress = questions.length > 0 ? ((current + 1) / questions.length) * 100 : 0;
  const currentAnswer = questions[current] ? answers[questions[current].id] : null;
  const grouped = questions.length > 0 ? groupBySkill(questions) : {};

  return (
    <div className="max-w-2xl mx-auto">
      <AnimatePresence mode="wait">
        {/* Intro */}
        {phase === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="text-center" padding="lg">
              <div className="text-5xl mb-4">🎯</div>
              <h1 className="text-2xl font-bold mb-2">Placement Test</h1>
              <p className="text-white/60 mb-6 leading-relaxed">
                This test evaluates your English across 4 skill areas. It takes about 15-20 minutes and helps us create your personalized learning path.
              </p>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {(['VOCABULARY', 'GRAMMAR', 'READING', 'LISTENING'] as Skill[]).map((skill) => (
                  <div key={skill} className="flex items-center gap-2 p-3 bg-white/5 rounded-xl text-left">
                    <div className="w-2 h-2 rounded-full" style={{ background: SKILL_COLORS[skill] }} />
                    <span className="text-sm font-medium">{SKILL_LABELS[skill]}</span>
                    <span className="text-white/30 text-xs ml-auto">5 questions</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button size="lg" onClick={loadQuestions} loading={loading} iconRight={<ChevronRight size={18} />}>
                  Start Test
                </Button>
                <Button size="lg" variant="secondary" onClick={() => navigate('/dashboard')}>
                  Skip for Now
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Test */}
        {phase === 'test' && questions.length > 0 && (
          <motion.div key="test" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <div className="mb-6 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-white/50 text-sm">Question {current + 1} of {questions.length}</span>
                <SkillBadge skill={questions[current].skill} />
              </div>
              <ProgressBar value={progress} max={100} color="#7c3aed" />
            </div>

            <Card padding="lg">
              <p className="text-lg font-medium mb-6 leading-relaxed">{questions[current].text}</p>
              <div className="space-y-3">
                {(questions[current].options as unknown as string[]).map((option) => (
                  <motion.button
                    key={option}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleAnswer(option)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all duration-200 ${
                      currentAnswer === option
                        ? 'bg-primary-500/20 border-primary-500 text-primary-200'
                        : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/8'
                    }`}
                  >
                    {option}
                  </motion.button>
                ))}
              </div>

              <div className="flex justify-between mt-6">
                <Button variant="ghost" onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0}>
                  Back
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={!currentAnswer}
                  loading={loading && current === questions.length - 1}
                  iconRight={<ChevronRight size={16} />}
                >
                  {current === questions.length - 1 ? 'Submit' : 'Next'}
                </Button>
              </div>
            </Card>

            {/* Skill progress indicators */}
            <div className="grid grid-cols-4 gap-2 mt-4">
              {(Object.entries(grouped) as [Skill, PlacementQuestion[]][]).map(([skill, qs]) => {
                const answered = qs.filter((q) => answers[q.id]).length;
                return (
                  <div key={skill} className="text-center">
                    <div className="text-xs text-white/30 mb-1">{SKILL_LABELS[skill]}</div>
                    <ProgressBar value={answered} max={qs.length} color={SKILL_COLORS[skill]} size="sm" />
                    <div className="text-xs text-white/30 mt-0.5">{answered}/{qs.length}</div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Results */}
        {phase === 'results' && results && (
          <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-center mb-8">
              <div className="text-5xl mb-4">🎉</div>
              <h1 className="text-2xl font-bold">Test Complete!</h1>
              <p className="text-white/50 mt-2">Here are your results</p>
            </div>

            <Card className="mb-6 text-center" padding="lg">
              <div className="text-5xl font-black bg-gradient-to-r from-primary-400 to-blue-400 bg-clip-text text-transparent mb-2">
                {Math.round(results.overallScore)}%
              </div>
              <p className="text-white/50 text-sm mb-3">Overall Score</p>
              <LevelBadge level={results.level} />
              <p className="text-white/40 text-sm mt-2">{LEVEL_LABELS[results.level]} Level Assigned</p>
              <div className="flex items-center justify-center gap-1.5 mt-3 text-yellow-400 font-bold">
                <span>⚡</span>
                <span>+{results.xpEarned} XP Earned</span>
              </div>
            </Card>

            <Card className="mb-6">
              <h3 className="font-semibold mb-4">Skill Breakdown</h3>
              <div className="space-y-4">
                {(Object.entries(results.scores) as [string, number][]).map(([skill, score]) => {
                  const skillKey = skill.toUpperCase() as Skill;
                  return (
                    <div key={skill}>
                      <div className="flex justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          {score >= 70 ? (
                            <CheckCircle size={14} className="text-green-400" />
                          ) : (
                            <XCircle size={14} className="text-orange-400" />
                          )}
                          <span className="text-sm font-medium">{SKILL_LABELS[skillKey]}</span>
                        </div>
                        <span className="text-sm font-bold" style={{ color: SKILL_COLORS[skillKey] }}>
                          {Math.round(score)}%
                        </span>
                      </div>
                      <ProgressBar value={score} max={100} color={SKILL_COLORS[skillKey]} />
                    </div>
                  );
                })}
              </div>
            </Card>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button className="flex-1" size="lg" onClick={() => navigate('/dashboard')}>
                Go to Dashboard
              </Button>
              <Button className="flex-1" size="lg" variant="secondary" onClick={() => navigate('/lessons')}>
                Start Learning
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function groupBySkill(questions: PlacementQuestion[]): Record<Skill, PlacementQuestion[]> {
  return questions.reduce((acc, q) => {
    if (!acc[q.skill]) acc[q.skill] = [];
    acc[q.skill].push(q);
    return acc;
  }, {} as Record<Skill, PlacementQuestion[]>);
}
