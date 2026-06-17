import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';

export function generateNo(prefix: string): string {
  const now = new Date();
  const year = now.getFullYear().toString();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  const random = randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}${year}${month}${day}${hours}${minutes}${seconds}${random}`;
}

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

export async function comparePassword(
  password: string,
  hashedPassword: string,
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function md5Hash(str: string): string {
  return createHash('md5').update(str).digest('hex');
}
