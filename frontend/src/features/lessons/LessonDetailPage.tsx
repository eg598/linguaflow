import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, Zap, CheckCircle2, Lock, ChevronRight, RotateCcw } from 'lucide-react';
import { lessonsService } from '../../services/lessons.service';
import { LessonWithProgress, Task, SKILL_COLORS } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { SkillBadge, LevelBadge } from '../../components/ui/Badge';
import { PageLoader } from '../../components/ui/Spinner';

const TASK_TYPE_LABELS: Record<string, string> = {
  MATCHING: 'Vocabulary Matching',
  VOCABULARY: 'Word Usage',
  GRAMMAR: 'Grammar in Context',
  READING: 'Reading Comprehension',
  COMMUNICATION: 'Professional Communication',
};

const TASK_TYPE_ICONS: Record<string, string> = {
  MATCHING: '🔗',
  VOCABULARY: '📚',
  GRAMMAR: '✏️',
  READING: '📖',
  COMMUNICATION: '💬',
};

function scoreColor(score: number) {
  if (score >= 80) return 'text-green-400';
  if (score >= 50) return 'text-yellow-400';
  return 'text-red-400';
}

function scoreBorderBg(score: number) {
  if (score >= 80) return 'bg-green-500/20 border-green-500/40';
  if (score >= 50) return 'bg-yellow-500/20 border-yellow-500/40';
  return 'bg-red-500/20 border-red-500/40';
}

export function LessonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [lesson, setLesson] = useState<LessonWithProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    lessonsService.getLessonById(id).then(setLesson).finally(() => setLoading(false));
  }, [id]);

  const handleReset = async () => {
    if (!lesson) return;
    setResetting(true);
    try {
      await lessonsService.resetProgress(lesson.id);
      const updated = await lessonsService.getLessonById(lesson.id);
      setLesson(updated);
    } finally {
      setResetting(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!lesson) return <div className="text-center py-20 text-white/30">Lesson not found</div>;

  const prog = lesson.userProgress;
  const isCompleted = prog?.isCompleted ?? false;
  const completedTaskOrders = prog?.completedTaskOrders ?? [];
  const currentTaskOrder = prog?.currentTaskOrder ?? 1;
  const score = prog?.score ?? 0;

  const canStartTask = (task: Task) => {
    if (completedTaskOrders.includes(task.order)) return false; // done
    return task.order === currentTaskOrder || completedTaskOrders.includes(task.order - 1) || task.order === 1;
  };

  const isTaskCompleted = (task: Task) => completedTaskOrders.includes(task.order);

  const firstIncompleteTask = lesson.tasks?.find((t) => !isTaskCompleted(t));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/lessons" className="flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors">
        <ArrowLeft size={16} />
        Back to Lessons
      </Link>

      {/* Header card */}
      <Card padding="lg">
        <div className="h-1 -mt-8 -mx-8 mb-6 rounded-t-2xl" style={{ background: SKILL_COLORS[lesson.skill] }} />
        <div className="flex flex-wrap items-start gap-3 mb-4">
          <SkillBadge skill={lesson.skill} />
          <LevelBadge level={lesson.level} />
          {isCompleted && (
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${scoreBorderBg(score)}`}>
              <CheckCircle2 size={13} className={scoreColor(score)} />
              <span className={scoreColor(score)}>{score}% complete</span>
            </div>
          )}
        </div>
        <h1 className="text-2xl font-bold mb-3">{lesson.title}</h1>
        <p className="text-white/60 leading-relaxed">{lesson.description}</p>

        <div className="flex flex-wrap items-center gap-6 mt-6 pt-6 border-t border-white/5 text-sm text-white/50">
          <span className="flex items-center gap-1.5">
            <Clock size={14} />
            {lesson.duration} minutes
          </span>
          <span className="flex items-center gap-1.5">
            5 tasks · 25 questions
          </span>
          <span className="flex items-center gap-1.5 text-yellow-400">
            <Zap size={14} />
            {lesson.xpReward} XP reward
          </span>
        </div>

        {/* Lesson score bar */}
        {prog && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-white/40 mb-1.5">
              <span>{completedTaskOrders.length}/5 tasks completed</span>
              <span className={scoreColor(score)}>{score}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${score >= 80 ? 'bg-green-500' : score >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Tasks list */}
      <div>
        <h2 className="font-bold text-lg mb-4">Tasks</h2>
        <div className="space-y-3">
          {(lesson.tasks ?? []).map((task, i) => {
            const done = isTaskCompleted(task);
            const unlocked = canStartTask(task);
            const locked = !done && !unlocked;

            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <Card
                  padding="md"
                  className={`flex items-center gap-4 ${locked ? 'opacity-50' : ''} ${unlocked && !done ? 'cursor-pointer' : ''}`}
                  hover={unlocked && !done}
                  onClick={unlocked && !done ? () => navigate(`/lessons/${lesson.id}/play?task=${task.order}`) : undefined}
                >
                  {/* Icon */}
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                    done ? 'bg-green-500/20' : locked ? 'bg-white/5' : 'bg-primary-500/20'
                  }`}>
                    {done ? <CheckCircle2 size={20} className="text-green-400" /> : locked ? <Lock size={18} className="text-white/30" /> : <span>{TASK_TYPE_ICONS[task.type]}</span>}
                  </div>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white/40 mb-0.5">Task {task.order} · {TASK_TYPE_LABELS[task.type]}</p>
                    <h3 className="font-medium text-sm text-white truncate">{task.title}</h3>
                    <p className="text-xs text-white/30 mt-0.5">5 questions</p>
                  </div>

                  {done ? (
                    <CheckCircle2 size={16} className="text-green-400 shrink-0" />
                  ) : locked ? (
                    <Lock size={14} className="text-white/20 shrink-0" />
                  ) : (
                    <ChevronRight size={16} className="text-white/30 shrink-0" />
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        {isCompleted ? (
          <>
            <Button
              size="lg"
              variant="secondary"
              className="flex-1"
              onClick={handleReset}
              loading={resetting}
              icon={<RotateCcw size={16} />}
            >
              Retake Lesson
            </Button>
          </>
        ) : firstIncompleteTask ? (
          <Button
            size="lg"
            className="flex-1"
            onClick={() => navigate(`/lessons/${lesson.id}/play?task=${firstIncompleteTask.order}`)}
            iconRight={<ChevronRight size={18} />}
          >
            {prog ? 'Continue Lesson' : 'Start Lesson'}
          </Button>
        ) : null}

        {prog && !isCompleted && (
          <Button
            size="lg"
            variant="secondary"
            onClick={handleReset}
            loading={resetting}
            icon={<RotateCcw size={16} />}
          >
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
