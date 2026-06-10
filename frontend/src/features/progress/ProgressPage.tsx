import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend
} from 'recharts';
import { progressService } from '../../services/progress.service';
import { Card } from '../../components/ui/Card';
import { LevelBadge, SkillBadge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PageLoader } from '../../components/ui/Spinner';
import { ProgressData, SKILL_COLORS, SKILL_LABELS, LEVEL_LABELS, Skill, Level } from '../../types';
import { formatDate } from '../../utils';

export function ProgressPage() {
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    progressService.getProgress().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!data) return null;

  const radarData = data.skillProgress.map((sp) => ({
    skill: SKILL_LABELS[sp.skill as Skill],
    score: Math.round(sp.score),
    fullMark: 100,
  }));

  const activityData = data.recentActivity.slice().reverse().slice(0, 30).map((a) => ({
    date: a.date.split('T')[0].slice(5),
    xp: a.xpEarned,
    exercises: a.exercisesDone,
  }));

  const totalXp = data.skillProgress.reduce((s, sp) => s + sp.totalXp, 0);
  const avgScore = data.skillProgress.length
    ? data.skillProgress.reduce((s, sp) => s + sp.score, 0) / data.skillProgress.length
    : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Progress Analytics</h1>
        <p className="text-white/50 text-sm mt-1">Detailed view of your English learning progress</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Current Level', value: LEVEL_LABELS[data.user.level as Level], sub: 'English Level' },
          { label: 'Total XP', value: data.user.xp.toLocaleString(), sub: 'Experience Points' },
          { label: 'Avg. Score', value: `${Math.round(avgScore)}%`, sub: 'Across all skills' },
          { label: 'Active Days', value: data.recentActivity.length.toString(), sub: 'Last 30 days' },
        ].map(({ label, value, sub }) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <p className="text-white/40 text-xs mb-1">{label}</p>
              <p className="text-2xl font-black text-primary-300">{value}</p>
              <p className="text-white/30 text-xs mt-0.5">{sub}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* XP Chart */}
        <Card>
          <h3 className="font-semibold mb-4">XP Over Time (Last 30 Days)</h3>
          {activityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={activityData}>
                <XAxis dataKey="date" tick={{ fill: '#ffffff30', fontSize: 10 }} />
                <YAxis tick={{ fill: '#ffffff30', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ background: '#1a1730', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                  labelStyle={{ color: '#ffffff60' }}
                  itemStyle={{ color: '#a26ffd' }}
                />
                <Bar dataKey="xp" fill="#7c3aed" radius={[4, 4, 0, 0]} name="XP Earned" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-white/30 text-sm">No activity yet</div>
          )}
        </Card>

        {/* Skills Radar */}
        <Card>
          <h3 className="font-semibold mb-4">Skill Distribution</h3>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#ffffff15" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: '#ffffff50', fontSize: 11 }} />
                <Radar name="Score" dataKey="score" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-white/30 text-sm">Complete placement test first</div>
          )}
        </Card>
      </div>

      {/* Skills Detail */}
      <Card>
        <h3 className="font-semibold mb-6">Detailed Skill Progress</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {data.skillProgress.map((sp) => (
            <div key={sp.skill}>
              <div className="flex items-center justify-between mb-2">
                <SkillBadge skill={sp.skill as Skill} />
                <div className="flex items-center gap-2">
                  <LevelBadge level={sp.level as Level} />
                  <span className="text-sm font-bold" style={{ color: SKILL_COLORS[sp.skill as Skill] }}>
                    {Math.round(sp.score)}%
                  </span>
                </div>
              </div>
              <ProgressBar value={sp.score} max={100} color={SKILL_COLORS[sp.skill as Skill]} size="md" />
              <p className="text-xs text-white/30 mt-1.5">{sp.totalXp} XP earned in {SKILL_LABELS[sp.skill as Skill]}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Test History */}
      {data.testHistory.length > 0 && (
        <Card>
          <h3 className="font-semibold mb-4">Test History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/30 text-xs border-b border-white/5">
                  {['Date', 'Type', 'Vocabulary', 'Grammar', 'Reading', 'Listening', 'Overall', 'Level', 'XP'].map((h) => (
                    <th key={h} className="text-left py-2 pr-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.testHistory.map((r) => (
                  <tr key={r.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="py-3 pr-4 text-white/50 whitespace-nowrap">{formatDate(r.completedAt)}</td>
                    <td className="py-3 pr-4 capitalize text-white/70">{r.type}</td>
                    {[r.vocabularyScore, r.grammarScore, r.readingScore, r.listeningScore, r.overallScore].map((s, i) => (
                      <td key={i} className={`py-3 pr-4 font-medium ${s >= 70 ? 'text-green-400' : s >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {Math.round(s)}%
                      </td>
                    ))}
                    <td className="py-3 pr-4"><LevelBadge level={r.level} /></td>
                    <td className="py-3 text-yellow-400 font-bold">+{r.xpEarned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Activity Heatmap-like view */}
      {data.recentActivity.length > 0 && (
        <Card>
          <h3 className="font-semibold mb-4">Activity Log</h3>
          <div className="space-y-2">
            {data.recentActivity.slice(0, 10).map((activity) => (
              <div key={activity.id} className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-white/50 text-sm">{formatDate(activity.date)}</span>
                <div className="flex items-center gap-6 text-sm">
                  <span className="text-white/40">{activity.lessonsCompleted} lessons</span>
                  <span className="text-white/40">{activity.exercisesDone} exercises</span>
                  <span className="text-yellow-400 font-bold">+{activity.xpEarned} XP</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
