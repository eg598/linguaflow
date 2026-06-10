import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, Target, TrendingUp, BookOpen, Mic, Brain, CheckCircle, Star } from 'lucide-react';
import { Button } from '../../components/ui/Button';

const features = [
  { icon: Brain, title: 'Adaptive Learning', desc: 'AI-powered system that adjusts difficulty based on your skill levels in real time.' },
  { icon: Target, title: 'Skill Assessment', desc: 'Separate tracking for Vocabulary, Grammar, Reading, and Listening skills.' },
  { icon: TrendingUp, title: 'Progress Analytics', desc: 'Detailed charts and insights to visualize your improvement over time.' },
  { icon: Zap, title: 'Gamification', desc: 'Earn XP, maintain streaks, unlock achievements, and level up your English.' },
  { icon: BookOpen, title: '100+ Lessons', desc: 'Structured curriculum from Beginner to Advanced levels across all skills.' },
  { icon: Mic, title: 'Multiple Exercise Types', desc: 'Multiple choice, fill-in-blanks, matching, reading comprehension and more.' },
];

const stats = [
  { value: '10,000+', label: 'Active Learners' },
  { value: '500+', label: 'Exercises' },
  { value: '4', label: 'Skill Areas' },
  { value: '5', label: 'Proficiency Levels' },
];

const testimonials = [
  { name: 'Maria S.', level: 'Intermediate → Advanced', text: 'LinguaFlow identified my weak spots in Grammar that I had been ignoring for years. In 3 months, I went from Intermediate to Advanced!', avatar: 'M' },
  { name: 'Chen W.', level: 'Beginner → Intermediate', text: 'The adaptive exercises keep me challenged but not overwhelmed. The streak system keeps me coming back every day.', avatar: 'C' },
  { name: 'Ahmed K.', level: 'Elementary → Upper-Intermediate', text: 'Finally an app that tracks Reading and Listening separately. I always knew my Listening was weaker — now I can actually improve it.', avatar: 'A' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

export function LandingPage() {
  return (
    <div className="min-h-screen bg-dark-500 text-white overflow-hidden">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-dark-500/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-sm font-bold">L</div>
            <span className="font-bold text-lg">LinguaFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-white/60 hover:text-white text-sm font-medium transition-colors">Sign In</Link>
            <Link to="/register">
              <Button size="sm">Get Started Free</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl" />
          <div className="absolute top-60 -left-40 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-primary-500/50 to-transparent" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/30 rounded-full px-4 py-1.5 text-sm text-primary-300 mb-8"
          >
            <Zap size={14} />
            Adaptive AI-Powered English Learning
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl font-black leading-tight mb-6"
          >
            Master English{' '}
            <span className="bg-gradient-to-r from-primary-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              Intelligently
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-white/60 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            LinguaFlow analyzes your individual skills — Vocabulary, Grammar, Reading, and Listening — and creates a personalized learning path just for you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/register">
              <Button size="lg" iconRight={<ArrowRight size={18} />}>
                Start Learning Free
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="secondary">
                Sign In
              </Button>
            </Link>
          </motion.div>

          {/* Hero visual */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-20 relative"
          >
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm max-w-2xl mx-auto">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                </div>
                <span className="text-white/30 text-sm">Skill Assessment Results</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { skill: 'Vocabulary', score: 72, color: '#7c3aed' },
                  { skill: 'Grammar', score: 58, color: '#2563eb' },
                  { skill: 'Reading', score: 85, color: '#059669' },
                  { skill: 'Listening', score: 44, color: '#d97706' },
                ].map(({ skill, score, color }) => (
                  <div key={skill} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/70">{skill}</span>
                      <span className="font-bold" style={{ color }}>{score}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ duration: 1, delay: 0.6 }}
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${color}80, ${color})` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-primary-500/10 border border-primary-500/20 rounded-xl text-sm text-primary-300">
                💡 Recommendation: Focus on Listening — it's your weakest skill at 44%
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-white/5">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(({ value, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl font-black bg-gradient-to-r from-primary-400 to-blue-400 bg-clip-text text-transparent">
                  {value}
                </div>
                <div className="text-white/50 text-sm mt-1">{label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-black mb-4">Why LinguaFlow?</h2>
            <p className="text-white/50 text-lg max-w-xl mx-auto">
              Unlike generic apps, we track your progress at the individual skill level to build a truly personalized learning experience.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map(({ icon: Icon, title, desc }) => (
              <motion.div
                key={title}
                variants={fadeUp}
                className="group bg-white/5 hover:bg-white/8 border border-white/10 hover:border-primary-500/30 rounded-2xl p-6 transition-all duration-300"
              >
                <div className="w-11 h-11 rounded-xl bg-primary-500/20 flex items-center justify-center mb-4 group-hover:bg-primary-500/30 transition-colors">
                  <Icon size={20} className="text-primary-400" />
                </div>
                <h3 className="font-bold text-white mb-2">{title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 bg-white/2">
        <div className="max-w-5xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">What Our Learners Say</h2>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {testimonials.map(({ name, level, text, avatar }) => (
              <motion.div key={name} variants={fadeUp} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} size={14} className="text-yellow-400 fill-current" />)}
                </div>
                <p className="text-white/70 text-sm leading-relaxed mb-4">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-sm font-bold">
                    {avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{name}</p>
                    <p className="text-xs text-primary-400">{level}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <div className="relative bg-gradient-to-br from-primary-600/20 to-blue-600/20 border border-primary-500/30 rounded-3xl p-12">
              <div className="absolute inset-0 rounded-3xl overflow-hidden">
                <div className="absolute -top-20 -right-20 w-60 h-60 bg-primary-500/20 rounded-full blur-3xl" />
              </div>
              <div className="relative">
                <h2 className="text-4xl font-black mb-4">Ready to Master English?</h2>
                <p className="text-white/60 mb-8">Take the free placement test and start your personalized learning journey today.</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/register">
                    <Button size="lg" iconRight={<ArrowRight size={18} />}>
                      Start for Free
                    </Button>
                  </Link>
                </div>
                <div className="flex items-center justify-center gap-6 mt-8 text-sm text-white/40">
                  {['No credit card required', 'Free placement test', 'Cancel anytime'].map((item) => (
                    <span key={item} className="flex items-center gap-1.5">
                      <CheckCircle size={14} className="text-green-400" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-xs font-bold">L</div>
            <span className="font-semibold text-sm">LinguaFlow</span>
          </div>
          <p className="text-white/30 text-sm">© 2024 LinguaFlow. Built for English learners worldwide.</p>
        </div>
      </footer>
    </div>
  );
}
