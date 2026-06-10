import { sequelize } from '../config/database';

import { initUserModel, User } from './User.model';
import { initSkillProgressModel, SkillProgress } from './SkillProgress.model';
import { initLessonModel, Lesson } from './Lesson.model';
import { initExerciseModel, Exercise } from './Exercise.model';
import { initExerciseAttemptModel, ExerciseAttempt } from './ExerciseAttempt.model';
import { initPlacementQuestionModel, PlacementQuestion } from './PlacementQuestion.model';
import { initTestResultModel, TestResult } from './TestResult.model';
import { initUserActivityModel, UserActivity } from './UserActivity.model';
import { initAchievementModel, Achievement } from './Achievement.model';
import { initUserAchievementModel, UserAchievement } from './UserAchievement.model';
import { initTaskModel, Task } from './Task.model';
import { initQuestionModel, Question } from './Question.model';
import { initLessonProgressModel, LessonProgress } from './LessonProgress.model';

initUserModel(sequelize);
initSkillProgressModel(sequelize);
initLessonModel(sequelize);
initExerciseModel(sequelize);
initExerciseAttemptModel(sequelize);
initPlacementQuestionModel(sequelize);
initTestResultModel(sequelize);
initUserActivityModel(sequelize);
initAchievementModel(sequelize);
initUserAchievementModel(sequelize);
initTaskModel(sequelize);
initQuestionModel(sequelize);
initLessonProgressModel(sequelize);

const models: Record<string, any> = {
  User,
  SkillProgress,
  Lesson,
  Exercise,
  ExerciseAttempt,
  PlacementQuestion,
  TestResult,
  UserActivity,
  Achievement,
  UserAchievement,
  Task,
  Question,
  LessonProgress,
};

for (const model of Object.values(models)) {
  if (typeof model.associate === 'function') {
    model.associate(models);
  }
}

export async function initDatabase(force = false): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ force });
  console.log(`✅ Database synced (force=${force})`);
}

export {
  sequelize,
  User,
  SkillProgress,
  Lesson,
  Exercise,
  ExerciseAttempt,
  PlacementQuestion,
  TestResult,
  UserActivity,
  Achievement,
  UserAchievement,
  Task,
  Question,
  LessonProgress,
};
