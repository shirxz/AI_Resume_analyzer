import { AppDataSource } from '../config/database';
import { User } from '../models/User';

export const userRepository = AppDataSource.getRepository(User);

export const findUserByEmail = async (email: string) => userRepository.findOneBy({ email });
export const findUserById = async (id: string) => userRepository.findOneBy({ id });
