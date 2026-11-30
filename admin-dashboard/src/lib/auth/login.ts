import 'server-only';
import { verifyPassword } from '@/lib/auth/password';
import { connectDb } from '@/lib/db/connect';
import { User } from '@/lib/db/models/User';

export const verifyTrainerLogin = async (email: string, password: string): Promise<string | null> => {
  await connectDb();
  const user = await User.findOne({ email, role: 'trainer' }).select('+passwordHash').lean();
  const isValid = await verifyPassword(password, user?.passwordHash);

  return isValid && user ? user._id.toString() : null;
};
