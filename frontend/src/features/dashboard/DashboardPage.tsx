import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Flame, TrendingUp, BookOpen, ArrowRight, Target, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { progressService } from '../../services/progress.service';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { LevelBadge, SkillBadge } from '../../components/ui/Badge';
import { PageLoader } from '../../components/ui/Spinner';
import { ProgressData, LEVEL_LABELS, SKILL_COLORS, SKILL_LABELS, Skill } from '../../types';
import { getXpProgress, formatDate } from '../../utils';

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    progressService.getProgress().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!user) return null;

  const xpInfo = getXpProgress(user.xp, user.level);
  const weakestSkills = [...(data?.skillProgress || [])].sort((a, b) => a.score - b.score).slice(0, 2);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Good {getGreeting()}, {user.name.split(' ')[0]}! 👋
          </h1>
          <p className="text-white/50 text-sm mt-1">Keep up the great work on your English journey.</p>
        </div>
        {!user.placementDone && (
          <Link to="/placement-test">
            <Button icon={<Target size={16} />}>Take Placement Test</Button>
          </Link>
        )}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Zap, label: 'Total XP', value: user.xp.toLocaleString(), color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
          { icon: Flame, label: 'Day Streak', value: `${user.streak} days`, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
          { icon: TrendingUp, label: 'Current Level', value: LEVEL_LABELS[user.level], color: 'text-primary-400', bg: 'bg-primary-500/10 border-primary-500/20' },
          { icon: BookOpen, label: 'Exercises Done', value: (data?.recentActivity.reduce((s, a) => s + a.exercisesDone, 0) || 0).toString(), color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className={`border ${bg}`}>
              <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
                <Icon size={18} className={color} />
              </div>
              <p className="text-white/50 text-xs mb-1">{label}</p>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* XP Progress */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="font-semibold">Level Progress</p>
            <p className="text-white/40 text-sm">{LEVEL_LABELS[user.level]} → Next Level</p>
          </div>
          <LevelBadge level={user.level} />
        </div>
        <ProgressBar value={xpInfo.current} max={xpInfo.required} color="#7c3aed" size="lg" />
        <div className="flex justify-between text-xs text-white/40 mt-2">
          <span>{xpInfo.current} XP earned</span>
          <span>{xpInfo.required - xpInfo.current} XP to next level</span>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* XP Chart */}
        <Card>
          <h3 className="font-semibold mb-4">Weekly XP Progress</h3>
          {data?.weeklyXp?.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={data.weeklyXp}>
                <defs>
                  <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#ffffff40', fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fill: '#ffffff40', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#1a1730', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                  labelStyle={{ color: '#ffffff80' }}
                  itemStyle={{ color: '#a26ffd' }}
                />
                <Area type="monotone" dataKey="xp" stroke="#7c3aed" fill="url(#xpGrad)" strokeWidth={2} name="XP" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-white/30 text-sm">No activity data yet</div>
          )}
        </Card>

        {/* Skills Overview */}
        <Card>
          <h3 className="font-semibold mb-4">Skill Levels</h3>
          <div className="space-y-4">
            {data?.skillProgress?.length ? (
              data.skillProgress.map((sp) => (
                <div key={sp.skill}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <SkillBadge skill={sp.skill as Skill} />
                    </div>
                    <span className="text-sm font-bold" style={{ color: SKILL_COLORS[sp.skill as Skill] }}>
                      {Math.round(sp.score)}%
                    </span>
                  </div>
                  <ProgressBar value={sp.score} max={100} color={SKILL_COLORS[sp.skill as Skill]} size="sm" />
                </div>
              ))
            ) : (
              <p className="text-white/30 text-sm">Take the placement test to see your skills</p>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weakest Skills */}
        {weakestSkills.length > 0 && (
          <Card>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Target size={16} className="text-orange-400" />
              Focus Areas
            </h3>
            <div className="space-y-3">
              {weakestSkills.map((sp) => (
                <div key={sp.skill} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div>
                    <p className="font-medium text-sm">{SKILL_LABELS[sp.skill as Skill]}</p>
                    <p className="text-white/40 text-xs">{LEVEL_LABELS[sp.level]} • {Math.round(sp.score)}%</p>
                  </div>
                  <Link to={`/lessons?skill=${sp.skill}`}>
                    <Button size="sm" variant="secondary">Practice</Button>
                  </Link>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Recent Activity */}
        <Card>
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Clock size={16} className="text-blue-400" />
            Recent Activity
          </h3>
          {data?.recentActivity?.length ? (
            <div className="space-y-2">
              {data.recentActivity.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex items-center justify-between text-sm">
                  <span className="text-white/50">{formatDate(activity.date)}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-white/40">{activity.exercisesDone} exercises</span>
                    <span className="text-yellow-400 font-bold">+{activity.xpEarned} XP</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-white/30 text-sm">No activity yet — start your first lesson!</p>
          )}
        </Card>
      </div>

      {/* Test History */}
      {data?.testHistory?.length ? (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Test Results</h3>
            <Link to="/progress" className="text-primary-400 text-sm hover:text-primary-300 flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/30 text-xs border-b border-white/5">
                  {['Date', 'Vocabulary', 'Grammar', 'Reading', 'Listening', 'Overall', 'Level'].map((h) => (
                    <th key={h} className="text-left py-2 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.testHistory.slice(0, 3).map((r) => (
                  <tr key={r.id} className="border-b border-white/5">
                    <td className="py-2 pr-4 text-white/50">{formatDate(r.completedAt)}</td>
                    {[r.vocabularyScore, r.grammarScore, r.readingScore, r.listeningScore, r.overallScore].map((s, i) => (
                      <td key={i} className={`py-2 pr-4 font-medium ${s >= 70 ? 'text-green-400' : s >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {Math.round(s)}%
                      </td>
                    ))}
                    <td className="py-2"><LevelBadge level={r.level} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { to: '/lessons', icon: '📚', title: 'Browse Lessons', desc: 'Explore all skill categories' },
          { to: '/placement-test', icon: '🎯', title: 'Take Test', desc: 'Check your current level' },
          { to: '/progress', icon: '📊', title: 'View Analytics', desc: 'Detailed progress charts' },
        ].map(({ to, icon, title, desc }) => (
          <Link key={to} to={to}>
            <Card hover className="text-center">
              <div className="text-3xl mb-2">{icon}</div>
              <p className="font-semibold text-sm">{title}</p>
              <p className="text-white/40 text-xs mt-0.5">{desc}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
