import bcrypt from 'bcryptjs';
import { UniqueConstraintError } from 'sequelize';
import { User, SkillProgress, Achievement } from '../models';
import { signToken } from '../utils/jwt';
import { RegisterDto, LoginDto } from '../types';
import { createError } from '../middleware/errorHandler';
import { Role, Skill, Level } from '../types/enums';

export async function register(dto: RegisterDto) {
  try {
    const hashed = await bcrypt.hash(dto.password, 12);
    const user = await User.create({ name: dto.name, email: dto.email, password: hashed });

    await SkillProgress.bulkCreate(
      Object.values(Skill).map((skill) => ({
        userId: user.id,
        skill,
        score: 0,
        level: Level.BEGINNER,
        totalXp: 0,
      }))
    );

    const { password: _, ...safeUser } = user.toJSON() as User & { password: string };
    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    return { user: safeUser, token };
  } catch (err) {
    if (err instanceof UniqueConstraintError) {
      throw createError('Email already registered', 409);
    }
    throw err;
  }
}

export async function login(dto: LoginDto) {
  const user = await User.findOne({ where: { email: dto.email } });
  if (!user) throw createError('Invalid credentials', 401);

  const valid = await bcrypt.compare(dto.password, user.password);
  if (!valid) throw createError('Invalid credentials', 401);

  const { password: _, ...safeUser } = user.toJSON() as User & { password: string };
  const token = signToken({ userId: user.id, email: user.email, role: user.role as Role });
  return { user: safeUser, token };
}

export async function getMe(userId: string) {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password'] },
    include: [{ model: SkillProgress, as: 'skillProgress' }],
  });
  if (!user) throw createError('User not found', 404);
  return user;
}
