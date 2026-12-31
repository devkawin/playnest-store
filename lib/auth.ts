import { createHash } from 'crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE = 'playnest_admin';

export function adminToken(): string {
  const pw = process.env.ADMIN_PASSWORD || '';
  return createHash('sha256').update(`playnest:${pw}`).digest('hex');
}

export async function isAdmin(): Promise<boolean> {
  if (!process.env.ADMIN_PASSWORD) return false;
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === adminToken();
}
