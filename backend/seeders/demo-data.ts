/**
 * Demo data seeder — run after migrations:
 *   npm run db:seed
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {
  sequelize,
  User,
  SkillProgress,
  PlacementQuestion,
  TestResult,
  UserActivity,
  Achievement,
  UserAchievement,
} from '../src/models';
import { Role, Level, Skill, AchievementType } from '../src/types/enums';

async function seed(): Promise<void> {
  await sequelize.authenticate();
  console.log('✅ Connected to PostgreSQL');

  // ── Achievements ────────────────────────────────────────────────────────
  await Achievement.bulkCreate([
    { type: AchievementType.FIRST_LESSON, name: 'First Steps', description: 'Complete your first lesson', icon: '🎯', xpReward: 50, condition: { lessonsCompleted: 1 } },
    { type: AchievementType.STREAK_7, name: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '🔥', xpReward: 100, condition: { streak: 7 } },
    { type: AchievementType.STREAK_30, name: 'Monthly Champion', description: 'Maintain a 30-day streak', icon: '⚡', xpReward: 500, condition: { streak: 30 } },
    { type: AchievementType.XP_100, name: 'Century Club', description: 'Earn 100 XP total', icon: '💯', xpReward: 25, condition: { xp: 100 } },
    { type: AchievementType.XP_1000, name: 'XP Master', description: 'Earn 1000 XP total', icon: '🏆', xpReward: 100, condition: { xp: 1000 } },
    { type: AchievementType.XP_5000, name: 'Legend', description: 'Earn 5000 XP total', icon: '👑', xpReward: 500, condition: { xp: 5000 } },
    { type: AchievementType.PERFECT_TEST, name: 'Perfectionist', description: 'Score 100% on any test', icon: '✨', xpReward: 150, condition: { perfectScore: true } },
    { type: AchievementType.SKILL_MASTER, name: 'Skill Master', description: 'Reach Advanced level in any skill', icon: '🎓', xpReward: 200, condition: { skillLevel: 'ADVANCED' } },
    { type: AchievementType.ALL_SKILLS, name: 'Well-Rounded', description: 'Reach Intermediate in all skills', icon: '🌟', xpReward: 300, condition: { allSkillsIntermediate: true } },
    { type: AchievementType.DEDICATED_LEARNER, name: 'Dedicated Learner', description: 'Complete 50 exercises', icon: '📚', xpReward: 200, condition: { exercisesCompleted: 50 } },
  ], { ignoreDuplicates: true });
  console.log('✅ Achievements seeded');

  // ── Users ────────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await User.create({
    name: 'Admin User', email: 'admin@linguaflow.com', password: adminPassword,
    role: Role.ADMIN, level: Level.ADVANCED, xp: 10000, streak: 30, placementDone: true,
  });

  const demoPassword = await bcrypt.hash('demo123', 12);
  const demoUser = await User.create({
    name: 'Alex Johnson', email: 'demo@linguaflow.com', password: demoPassword,
    level: Level.INTERMEDIATE, xp: 1850, streak: 7, placementDone: true,
  });
  console.log('✅ Users seeded');

  // ── Skill progress ───────────────────────────────────────────────────────
  await SkillProgress.bulkCreate([
    { userId: demoUser.id, skill: Skill.VOCABULARY, score: 68, level: Level.INTERMEDIATE, totalXp: 680 },
    { userId: demoUser.id, skill: Skill.GRAMMAR,    score: 72, level: Level.INTERMEDIATE, totalXp: 720 },
    { userId: demoUser.id, skill: Skill.READING,    score: 55, level: Level.INTERMEDIATE, totalXp: 550 },
    { userId: demoUser.id, skill: Skill.LISTENING,  score: 45, level: Level.BEGINNER,     totalXp: 450 },
    { userId: admin.id,    skill: Skill.VOCABULARY, score: 95, level: Level.ADVANCED,     totalXp: 9500 },
    { userId: admin.id,    skill: Skill.GRAMMAR,    score: 92, level: Level.ADVANCED,     totalXp: 9200 },
    { userId: admin.id,    skill: Skill.READING,    score: 96, level: Level.ADVANCED,     totalXp: 9600 },
    { userId: admin.id,    skill: Skill.LISTENING,  score: 88, level: Level.ADVANCED,     totalXp: 8800 },
  ]);
  console.log('✅ Skill progress seeded');

  // ── User activities (last 14 days) ───────────────────────────────────────
  const activityRows = [];
  for (let i = 13; i >= 0; i--) {
    if (i % 3 === 0) continue;
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    activityRows.push({
      userId: demoUser.id,
      date: d,
      xpEarned: Math.floor(Math.random() * 80) + 20,
      lessonsCompleted: Math.floor(Math.random() * 2) + 1,
      exercisesDone: Math.floor(Math.random() * 8) + 2,
    });
  }
  await UserActivity.bulkCreate(activityRows, { ignoreDuplicates: true });
  console.log('✅ User activities seeded');

  // ── Placement questions ──────────────────────────────────────────────────
  await PlacementQuestion.bulkCreate([
    // VOCABULARY
    { skill: Skill.VOCABULARY, level: Level.BEGINNER, text: 'What is the meaning of "happy"?', options: ['Sad', 'Tired', 'Joyful', 'Angry'], correctAnswer: 'Joyful', explanation: '"Happy" means feeling pleasure and contentment, which is closest to "Joyful".', order: 1 },
    { skill: Skill.VOCABULARY, level: Level.BEGINNER, text: 'Choose the word that best completes the sentence: "She _____ a beautiful dress to the party."', options: ['wore', 'eat', 'slept', 'ran'], correctAnswer: 'wore', explanation: '"Wore" is the past tense of "wear".', order: 2 },
    { skill: Skill.VOCABULARY, level: Level.INTERMEDIATE, text: 'What does the word "meticulous" mean?', options: ['Careless', 'Very careful and precise', 'Extremely fast', 'Quite loud'], correctAnswer: 'Very careful and precise', explanation: '"Meticulous" describes someone who pays careful attention to detail.', order: 3 },
    { skill: Skill.VOCABULARY, level: Level.ADVANCED, text: 'Choose the correct synonym for "ephemeral":', options: ['Permanent', 'Lasting', 'Short-lived', 'Ancient'], correctAnswer: 'Short-lived', explanation: '"Ephemeral" means lasting for a very short time.', order: 4 },
    { skill: Skill.VOCABULARY, level: Level.ADVANCED, text: 'Which word best describes someone who is "obsequious"?', options: ['Overly obedient and eager to serve', 'Extremely intelligent', 'Very creative', 'Deeply religious'], correctAnswer: 'Overly obedient and eager to serve', explanation: '"Obsequious" means excessively compliant or deferential.', order: 5 },
    // GRAMMAR
    { skill: Skill.GRAMMAR, level: Level.BEGINNER, text: 'Which sentence is correct?', options: ["She don't like coffee.", "She doesn't like coffee.", 'She not like coffee.', 'She no like coffee.'], correctAnswer: "She doesn't like coffee.", explanation: 'With third-person singular we use "doesn\'t".', order: 6 },
    { skill: Skill.GRAMMAR, level: Level.BEGINNER, text: 'Choose the correct form: "By the time she arrived, we _____ dinner."', options: ['had finished', 'have finished', 'finished', 'were finishing'], correctAnswer: 'had finished', explanation: 'Past perfect is used for an action completed before another past action.', order: 7 },
    { skill: Skill.GRAMMAR, level: Level.INTERMEDIATE, text: 'Select the correct sentence:', options: ['If I would know, I would tell you.', 'If I knew, I would tell you.', 'If I know, I would tell you.', 'If I had known, I would tell you.'], correctAnswer: 'If I knew, I would tell you.', explanation: 'Second conditional: if + past simple, would + base verb.', order: 8 },
    { skill: Skill.GRAMMAR, level: Level.ADVANCED, text: 'Identify the correct use of subjunctive mood:', options: ['It is important that he comes on time.', 'It is important that he come on time.', 'It is important that he will come on time.', 'It is important that he came on time.'], correctAnswer: 'It is important that he come on time.', explanation: 'The subjunctive uses the base form after expressions of necessity.', order: 9 },
    { skill: Skill.GRAMMAR, level: Level.ADVANCED, text: 'Which sentence correctly uses an inverted conditional?', options: ['Was I you, I would reconsider.', 'Had I known, I would have acted differently.', 'Have I the money, I would buy it.', 'Did I knew, I would help.'], correctAnswer: 'Had I known, I would have acted differently.', explanation: '"Had I known" = "If I had known" — formal inverted conditional.', order: 10 },
    // READING
    { skill: Skill.READING, level: Level.BEGINNER, text: 'Read: "Tom has a cat. The cat is black." What color is the cat?', options: ['White', 'Brown', 'Black', 'Orange'], correctAnswer: 'Black', explanation: 'The text states "The cat is black."', order: 11 },
    { skill: Skill.READING, level: Level.BEGINNER, text: 'Read: "Despite the heavy rain, Sarah decided to go for a run. She loved the feeling of rain on her face." What can we infer about Sarah?', options: ['She dislikes exercise', 'She enjoys running in rain', 'She forgot her umbrella', 'She was late for work'], correctAnswer: 'She enjoys running in rain', explanation: '"She loved the feeling of rain on her face" implies she enjoys running in rain.', order: 12 },
    { skill: Skill.READING, level: Level.INTERMEDIATE, text: 'Read: "The proliferation of social media has fundamentally altered the way people communicate." What is the main idea?', options: ['Social media is dangerous', 'Social media has changed communication in complex ways', 'Privacy no longer exists', 'Social media creates only positive connections'], correctAnswer: 'Social media has changed communication in complex ways', explanation: 'The passage presents the impact of social media on communication.', order: 13 },
    { skill: Skill.READING, level: Level.ADVANCED, text: 'The author uses the phrase "double-edged sword" most likely to convey:', options: ['Something with two physical sides', 'Something that has both benefits and drawbacks', 'A dangerous weapon', 'An old-fashioned tool'], correctAnswer: 'Something that has both benefits and drawbacks', explanation: '"Double-edged sword" is an idiom meaning something with both positive and negative consequences.', order: 14 },
    { skill: Skill.READING, level: Level.ADVANCED, text: 'The author employs a tone of "mordant wit." What does this suggest?', options: ['Purely comedic', 'Bitterly sarcastic yet emotionally resonant', 'Academically neutral', 'Straightforwardly optimistic'], correctAnswer: 'Bitterly sarcastic yet emotionally resonant', explanation: '"Mordant wit" means sharply sarcastic humor combined with emotional depth.', order: 15 },
    // LISTENING
    { skill: Skill.LISTENING, level: Level.BEGINNER, text: 'A person says: "I go to school every day." Which tense is used?', options: ['Past simple', 'Present continuous', 'Present simple', 'Future simple'], correctAnswer: 'Present simple', explanation: '"Go" indicates a routine action — present simple.', order: 16 },
    { skill: Skill.LISTENING, level: Level.BEGINNER, text: 'Dialogue: "A: Where are you going? B: To the store. I need milk and bread." What does B need?', options: ['Eggs and cheese', 'Milk and bread', 'Coffee and sugar', 'Fruit and vegetables'], correctAnswer: 'Milk and bread', explanation: 'B clearly states they need milk and bread.', order: 17 },
    { skill: Skill.LISTENING, level: Level.INTERMEDIATE, text: 'A speaker says: "I\'d rather stay home than go to the party." What does this mean?', options: ['They will definitely go', 'They prefer staying home', 'They cannot decide', 'They want others to go'], correctAnswer: 'They prefer staying home', explanation: '"I\'d rather... than..." expresses preference for one action over another.', order: 18 },
    { skill: Skill.LISTENING, level: Level.ADVANCED, text: 'The speaker uses rising intonation at the end of a statement. This most likely indicates:', options: ['A definitive statement', 'Seeking confirmation or uncertainty', 'Giving an order', 'Being sarcastic'], correctAnswer: 'Seeking confirmation or uncertainty', explanation: 'Rising intonation on a declarative often signals a question or uncertainty.', order: 19 },
    { skill: Skill.LISTENING, level: Level.ADVANCED, text: 'A speaker says: "You\'ve been burning the candle at both ends." What does this mean?', options: ['Fire safety advice', 'The person is working too hard without enough rest', 'The person wastes energy', 'The person is cautious'], correctAnswer: 'The person is working too hard without enough rest', explanation: '"Burning the candle at both ends" means working very hard without adequate rest.', order: 20 },
  ], { ignoreDuplicates: true });
  console.log('✅ Placement questions seeded');

  // Lessons and exercises are seeded separately via: npm run db:seed:lessons

  // ── Test result for demo user ─────────────────────────────────────────────
  await TestResult.create({
    userId: demoUser.id, type: 'placement',
    vocabularyScore: 68, grammarScore: 72, readingScore: 55, listeningScore: 45,
    overallScore: 60, level: Level.INTERMEDIATE, xpEarned: 120,
  });

  // ── Achievements for demo user ────────────────────────────────────────────
  const [a1, a2, a3] = await Promise.all([
    Achievement.findOne({ where: { type: AchievementType.FIRST_LESSON } }),
    Achievement.findOne({ where: { type: AchievementType.XP_100 } }),
    Achievement.findOne({ where: { type: AchievementType.STREAK_7 } }),
  ]);
  if (a1 && a2 && a3) {
    await UserAchievement.bulkCreate([
      { userId: demoUser.id, achievementId: a1.id },
      { userId: demoUser.id, achievementId: a2.id },
      { userId: demoUser.id, achievementId: a3.id },
    ], { ignoreDuplicates: true });
  }
  console.log('✅ User achievements seeded');

  console.log('\n🎉 Seed complete!');
  console.log('📧 Admin: admin@linguaflow.com / admin123');
  console.log('📧 Demo:  demo@linguaflow.com  / demo123\n');
}

seed()
  .catch((err) => { console.error(err); process.exit(1); })
  .finally(() => sequelize.close());
