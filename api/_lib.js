// 공통 도구 (파일 이름이 _로 시작하면 Vercel이 API 주소로 만들지 않아요)
import crypto from 'node:crypto';
import { Redis } from '@upstash/redis';
import { OAuth2Client } from 'google-auth-library';

let _redis = null;
export function redis() {
  if (globalThis.__mockRedis) return globalThis.__mockRedis;
  if (!_redis) {
    _redis = new Redis({
      url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  }
  return _redis;
}

export const K = { board: 'pcs:board', names: 'pcs:names', nicks: 'pcs:nicks' };
export const MAX_SCORE = 300;
export const MIN_MS_PER_FLOOR = 250; // 한 층을 쌓는 데 걸리는 최소 시간(조작 방지)

const secret = () => process.env.SESSION_SECRET || '';
const mac = (p) => crypto.createHmac('sha256', secret()).update(p).digest('base64url');

export function sign(obj, ttlSec) {
  if (!secret()) throw new Error('SESSION_SECRET is not set');
  const p = Buffer.from(JSON.stringify({ ...obj, exp: Date.now() + ttlSec * 1000 })).toString('base64url');
  return p + '.' + mac(p);
}

export function verify(tok) {
  if (!tok || !secret()) return null;
  const [p, s] = String(tok).split('.');
  if (!p || !s) return null;
  const e = mac(p);
  if (s.length !== e.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(e))) return null;
  try {
    const o = JSON.parse(Buffer.from(p, 'base64url').toString());
    return o.exp > Date.now() ? o : null;
  } catch {
    return null;
  }
}

export const session = (req) => verify(String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''));

export const cleanNick = (n) => String(n || '').replace(/[^0-9A-Za-z가-힣 ]/g, '').trim().slice(0, 8);

export async function verifyGoogle(credential) {
  if (globalThis.__mockGoogle) return globalThis.__mockGoogle(credential);
  const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
  return ticket.getPayload();
}

export function only(method, req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== method) {
    res.status(405).json({ error: 'method' });
    return false;
  }
  return true;
}
