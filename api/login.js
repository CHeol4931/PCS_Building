// POST /api/login  { credential: 구글 로그인 토큰 } → 게임 로그인 토큰 발급
import { redis, K, sign, verifyGoogle, only } from './_lib.js';

export default async function handler(req, res) {
  if (!only('POST', req, res)) return;
  const credential = req.body && req.body.credential;
  if (!credential) return res.status(400).json({ error: 'no_credential' });
  let payload;
  try {
    payload = await verifyGoogle(credential);
  } catch {
    return res.status(401).json({ error: 'bad_google_token' });
  }
  if (!payload || !payload.sub) return res.status(401).json({ error: 'bad_google_token' });
  const uid = 'g:' + payload.sub;
  const name = await redis().hget(K.names, uid);
  const token = sign({ uid }, 30 * 24 * 3600);
  res.status(200).json({ token, uid, name: name || null, needNick: !name });
}
