import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { SESSION_COOKIE, verifySession } from '@/lib/auth/session';
import { connectDb } from '@/lib/db/connect';
import { User } from '@/lib/db/models/User';

export type Trainer = {
  id: string;
  name: string;
};

export const getTrainer = cache(async (): Promise<Trainer | null> => {
  const userId = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!userId) {
    return null;
  }

  await connectDb();
  const user = await User.findById(userId).select('name role').lean();

  return user?.role === 'trainer' ? { id: userId, name: user.name } : null;
});

export const requireTrainer = async (): Promise<Trainer> => {
  const trainer = await getTrainer();
  if (!trainer) {
    redirect('/login');
  }
  return trainer;
};
