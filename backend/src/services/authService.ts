import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { User } from '../models/User';

export class AuthService {
  async register(email: string, password: string, name: string) {
    const userRepository = AppDataSource.getRepository(User);
    const existing = await userRepository.findOneBy({ email });
    if (existing) {
      throw { status: 409, message: 'User already exists' };
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = userRepository.create({ email, passwordHash, name });
    return userRepository.save(user);
  }

  async authenticate(email: string, password: string) {
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOneBy({ email });
    if (!user) {
      return null;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return null;
    }

    return user;
  }

  generateToken(user: User) {
    const secret = process.env.JWT_SECRET || 'secret';
    return jwt.sign({ userId: user.id, role: user.role }, secret, { expiresIn: '8h' });
  }
}
