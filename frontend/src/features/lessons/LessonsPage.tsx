import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Clock, Zap, BookOpen, CheckCircle2 } from 'lucide-react';
import { lessonsService } from '../../services/lessons.service';
import { LessonWithProgress, Skill, Level, SKILL_COLORS } from '../../types';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { LevelBadge, SkillBadge } from '../../components/ui/Badge';
import { PageLoader } from '../../components/ui/Spinner';

const skillFilters: Array<{ value: Skill | ''; label: string }> = [
  { value: '', label: 'All Skills' },
  { value: 'VOCABULARY', label: 'Vocabulary' },
  { value: 'GRAMMAR', label: 'Grammar' },
  { value: 'READING', label: 'Reading' },
  { value: 'LISTENING', label: 'Listening' },
];

const levelFilters: Array<{ value: Level | ''; label: string }> = [
  { value: '', label: 'All Levels' },
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
];

function scoreColor(score: number): string {
  if (score >= 80) return 'text-green-400';
  if (score >= 50) return 'text-yellow-400';
  return 'text-red-400';
}

function scoreBg(score: number): string {
  if (score >= 80) return 'bg-green-500/20 border-green-500/40';
  if (score >= 50) return 'bg-yellow-500/20 border-yellow-500/40';
  return 'bg-red-500/20 border-red-500/40';
}

export function LessonsPage() {
  const [lessons, setLessons] = useState<LessonWithProgress[]>([]);
  const [filtered, setFiltered] = useState<LessonWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();

  const skillFilter = (searchParams.get('skill') || '') as Skill | '';
  const levelFilter = (searchParams.get('level') || '') as Level | '';

  useEffect(() => {
    lessonsService.getLessons().then((data) => {
      setLessons(data);
      setFiltered(data);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = lessons;
    if (skillFilter) result = result.filter((l) => l.skill === skillFilter);
    if (levelFilter) result = result.filter((l) => l.level === levelFilter);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((l) => l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q));
    }
    setFiltered(result);
  }, [lessons, skillFilter, levelFilter, search]);

  const setFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    setSearchParams(params);
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Lessons</h1>
        <p className="text-white/50 text-sm mt-1">Browse business English lessons across all skill areas</p>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <Input
          placeholder="Search lessons..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search size={16} />}
        />
        <div className="flex flex-wrap gap-2">
          {skillFilters.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter('skill', value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                skillFilter === value
                  ? 'bg-primary-500/20 border border-primary-500/50 text-primary-300'
                  : 'bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {levelFilters.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter('level', value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                levelFilter === value
                  ? 'bg-primary-500/20 border border-primary-500/50 text-primary-300'
                  : 'bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-white/40 text-sm">{filtered.length} lesson{filtered.length !== 1 ? 's' : ''} found</p>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-white/30">
          <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
          <p>No lessons found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((lesson, i) => {
            const prog = lesson.userProgress;
            const isCompleted = prog?.isCompleted ?? false;
            const inProgress = prog && !isCompleted;
            const score = prog?.score ?? 0;
            const tasksCompleted = prog?.completedTaskOrders?.length ?? 0;

            return (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 20) * 0.04 }}
              >
                <Link to={`/lessons/${lesson.id}`}>
                  <Card hover className="h-full flex flex-col relative overflow-hidden">
                    <div className="h-1 -mt-6 -mx-6 mb-5 rounded-t-2xl" style={{ background: SKILL_COLORS[lesson.skill] }} />

                    {/* Completion badge */}
                    {isCompleted && (
                      <div className={`absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold border ${scoreBg(score)}`}>
                        <CheckCircle2 size={12} className={scoreColor(score)} />
                        <span className={scoreColor(score)}>{score}%</span>
                      </div>
                    )}
                    {inProgress && (
                      <div className="absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium bg-blue-500/20 border border-blue-500/40 text-blue-300">
                        {tasksCompleted}/5
                      </div>
                    )}

                    <div className="flex items-start justify-between mb-3">
                      <SkillBadge skill={lesson.skill} />
                      <LevelBadge level={lesson.level} />
                    </div>

                    <h3 className="font-bold text-white mb-2 flex-1 pr-10">{lesson.title}</h3>
                    <p className="text-white/50 text-sm leading-relaxed line-clamp-2 mb-4">{lesson.description}</p>

                    {/* Progress bar for in-progress lessons */}
                    {inProgress && (
                      <div className="h-1 bg-white/10 rounded-full mb-3 overflow-hidden">
                        <div
                          className="h-full bg-blue-400 rounded-full transition-all"
                          style={{ width: `${(tasksCompleted / 5) * 100}%` }}
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs text-white/40 mt-auto pt-3 border-t border-white/5">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {lesson.duration} min
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen size={12} />
                        5 tasks
                      </span>
                      <span className="flex items-center gap-1 text-yellow-400">
                        <Zap size={12} />
                        {lesson.xpReward} XP
                      </span>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
