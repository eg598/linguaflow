import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, BookOpen, Dumbbell, TrendingUp, Plus, Edit, Trash2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LevelBadge } from '../../components/ui/Badge';
import { PageLoader } from '../../components/ui/Spinner';
import { formatDate } from '../../utils';

interface AdminStats {
  totalUsers: number;
  totalLessons: number;
  totalExercises: number;
  recentUsers: Array<{ id: string; name: string; email: string; level: string; xp: number; createdAt: string }>;
}

type AdminTab = 'overview' | 'users' | 'lessons' | 'exercises';

export function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [users, setUsers] = useState<unknown[]>([]);
  const [lessons, setLessons] = useState<unknown[]>([]);

  useEffect(() => {
    api.get('/admin/stats').then((r) => setStats(r.data.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab === 'users') {
      api.get('/admin/users').then((r) => setUsers(r.data.data.users));
    }
    if (tab === 'lessons') {
      api.get('/exercises/lessons').then((r) => setLessons(r.data.data));
    }
  }, [tab]);

  const handleDeleteLesson = async (id: string) => {
    if (!confirm('Delete this lesson?')) return;
    try {
      await api.delete(`/admin/lessons/${id}`);
      setLessons((prev) => (prev as { id: string }[]).filter((l) => l.id !== id));
      toast.success('Lesson deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) return <PageLoader />;

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Users }> = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'lessons', label: 'Lessons', icon: BookOpen },
    { id: 'exercises', label: 'Exercises', icon: Dumbbell },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
          <Shield size={20} className="text-primary-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-white/50 text-sm">Manage content, users, and platform settings</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-px">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all rounded-t-lg -mb-px border-b-2 ${
              tab === id
                ? 'text-primary-300 border-primary-500 bg-primary-500/5'
                : 'text-white/50 border-transparent hover:text-white'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && stats && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
              { label: 'Total Lessons', value: stats.totalLessons, icon: BookOpen, color: 'text-green-400', bg: 'bg-green-500/10' },
              { label: 'Total Exercises', value: stats.totalExercises, icon: Dumbbell, color: 'text-purple-400', bg: 'bg-purple-500/10' },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <Card key={label}>
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                  <Icon size={18} className={color} />
                </div>
                <p className="text-white/50 text-sm">{label}</p>
                <p className={`text-3xl font-black ${color} mt-1`}>{value}</p>
              </Card>
            ))}
          </div>

          <Card>
            <h3 className="font-semibold mb-4">Recent Registrations</h3>
            <div className="space-y-3">
              {stats.recentUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between py-2 border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-xs font-bold">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-white/40">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <LevelBadge level={user.level as Parameters<typeof LevelBadge>[0]['level']} />
                    <span className="text-yellow-400 text-xs">{user.xp} XP</span>
                    <span className="text-white/30 text-xs">{formatDate(user.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">All Users</h3>
              <span className="text-white/40 text-sm">{(users as unknown[]).length} users</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-white/30 text-xs border-b border-white/5">
                    {['User', 'Level', 'XP', 'Streak', 'Placement', 'Joined'].map((h) => (
                      <th key={h} className="text-left py-2 pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(users as Array<{ id: string; name: string; email: string; level: string; xp: number; streak: number; placementDone: boolean; createdAt: string }>).map((u) => (
                    <tr key={u.id} className="border-b border-white/5 hover:bg-white/2">
                      <td className="py-3 pr-4">
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-white/40 text-xs">{u.email}</p>
                        </div>
                      </td>
                      <td className="py-3 pr-4"><LevelBadge level={u.level as Parameters<typeof LevelBadge>[0]['level']} /></td>
                      <td className="py-3 pr-4 text-yellow-400 font-medium">{u.xp}</td>
                      <td className="py-3 pr-4 text-orange-400">{u.streak}🔥</td>
                      <td className="py-3 pr-4">
                        <span className={`text-xs ${u.placementDone ? 'text-green-400' : 'text-white/30'}`}>
                          {u.placementDone ? '✓ Done' : '⏳ Pending'}
                        </span>
                      </td>
                      <td className="py-3 text-white/40 text-xs">{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Lessons */}
      {tab === 'lessons' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="flex justify-end">
            <Button icon={<Plus size={16} />} onClick={() => toast('Lesson editor coming soon')}>
              Add Lesson
            </Button>
          </div>
          {(lessons as Array<{ id: string; title: string; skill: string; level: string; duration: number; xpReward: number; _count?: { exercises: number } }>).map((lesson) => (
            <Card key={lesson.id}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs px-2 py-0.5 bg-primary-500/20 text-primary-300 rounded-full">{lesson.skill}</span>
                    <LevelBadge level={lesson.level as Parameters<typeof LevelBadge>[0]['level']} />
                  </div>
                  <h3 className="font-medium">{lesson.title}</h3>
                  <p className="text-white/40 text-xs mt-0.5">
                    {lesson.duration} min • {lesson._count?.exercises || 0} exercises • {lesson.xpReward} XP
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" icon={<Edit size={14} />} onClick={() => toast('Edit functionality coming soon')}>Edit</Button>
                  <Button size="sm" variant="danger" icon={<Trash2 size={14} />} onClick={() => handleDeleteLesson(lesson.id)}>Delete</Button>
                </div>
              </div>
            </Card>
          ))}
        </motion.div>
      )}

      {/* Exercises */}
      {tab === 'exercises' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card className="text-center py-16">
            <Dumbbell size={40} className="mx-auto mb-4 text-white/20" />
            <p className="text-white/40">Select a lesson to manage its exercises</p>
            <Button className="mt-4" variant="secondary" onClick={() => setTab('lessons')}>
              View Lessons
            </Button>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
