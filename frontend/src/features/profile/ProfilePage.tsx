import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Trophy, Zap, Flame, Star } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { LevelBadge } from '../../components/ui/Badge';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { LEVEL_LABELS } from '../../types';
import { getXpProgress } from '../../utils';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '' });
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const xpInfo = getXpProgress(user.xp, user.level);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/users/profile', form);
      await refreshUser();
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Profile</h1>

      {/* Avatar + Info */}
      <Card padding="lg">
        <div className="flex items-center gap-5 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-700 flex items-center justify-center text-3xl font-black">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold">{user.name}</h2>
            <p className="text-white/50 text-sm">{user.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <LevelBadge level={user.level} />
              {user.role === 'ADMIN' && <span className="text-xs px-2 py-0.5 bg-red-500/20 text-red-400 rounded-full border border-red-500/30">Admin</span>}
            </div>
          </div>
        </div>

        {/* XP */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-white/50">Level Progress — {LEVEL_LABELS[user.level]}</span>
            <span className="text-primary-300 font-medium">{xpInfo.current}/{xpInfo.required} XP</span>
          </div>
          <ProgressBar value={xpInfo.current} max={xpInfo.required} color="#7c3aed" size="lg" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Zap, label: 'Total XP', value: user.xp.toLocaleString(), color: 'text-yellow-400' },
            { icon: Flame, label: 'Streak', value: `${user.streak}d`, color: 'text-orange-400' },
            { icon: Star, label: 'Level', value: user.level.replace('_', ' '), color: 'text-primary-400' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="text-center p-3 bg-white/5 rounded-xl">
              <Icon size={18} className={`${color} mx-auto mb-1`} />
              <p className={`text-lg font-bold ${color}`}>{value}</p>
              <p className="text-white/30 text-xs">{label}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Edit Profile */}
      <Card>
        <h3 className="font-semibold mb-4">Edit Profile</h3>
        <div className="space-y-4">
          <Input label="Display Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" value={user.email} disabled className="opacity-50" />
          <Button onClick={handleSave} loading={saving}>Save Changes</Button>
        </div>
      </Card>

      {/* Achievements */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Trophy size={18} className="text-yellow-400" />
          <h3 className="font-semibold">Achievements</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { icon: '🎯', name: 'First Steps', desc: 'Complete first lesson', earned: true },
            { icon: '🔥', name: 'Week Warrior', desc: '7-day streak', earned: user.streak >= 7 },
            { icon: '⚡', name: 'Monthly Champion', desc: '30-day streak', earned: user.streak >= 30 },
            { icon: '💯', name: 'Century Club', desc: 'Earn 100 XP', earned: user.xp >= 100 },
            { icon: '🏆', name: 'XP Master', desc: 'Earn 1000 XP', earned: user.xp >= 1000 },
            { icon: '👑', name: 'Legend', desc: 'Earn 5000 XP', earned: user.xp >= 5000 },
          ].map(({ icon, name, desc, earned }) => (
            <motion.div
              key={name}
              whileHover={{ scale: 1.03 }}
              className={`p-3 rounded-xl border text-center transition-all ${
                earned
                  ? 'bg-yellow-500/10 border-yellow-500/30'
                  : 'bg-white/3 border-white/5 opacity-40 grayscale'
              }`}
            >
              <div className="text-2xl mb-1">{icon}</div>
              <p className="text-xs font-bold">{name}</p>
              <p className="text-xs text-white/40 mt-0.5">{desc}</p>
            </motion.div>
          ))}
        </div>
      </Card>
    </div>
  );
}
