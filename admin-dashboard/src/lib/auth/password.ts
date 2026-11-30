import 'server-only';
import { BCRYPT_COST } from '@mearn/shared/auth';
import bcrypt from 'bcryptjs';

let dummyHash: Promise<string> | undefined;

export const verifyPassword = async (password: string, hash: string | null | undefined): Promise<boolean> => {
  if (hash) {
    return bcrypt.compare(password, hash);
  }
  // Auch ohne Konto einmal vergleichen: Sonst verrät die Antwortzeit, ob es das Konto gibt.
  dummyHash ??= bcrypt.hash('kein-echtes-konto', BCRYPT_COST);
  await bcrypt.compare(password, await dummyHash);
  return false;
};
