// POST /api/nick  { name } → 랭킹 닉네임 정하기/바꾸기 (중복 불가)
import { redis, K, session, cleanNick, only } from './_lib.js';

export default async function handler(req, res) {
  if (!only('POST', req, res)) return;
  const s = session(req);
  if (!s) return res.status(401).json({ error: 'login' });
  const name = cleanNick(req.body && req.body.name);
  if (!name) return res.status(400).json({ error: 'bad_name' });
  const r = redis();
  const key = name.toLowerCase();
  const owner = await r.hget(K.nicks, key);
  if (owner && owner !== s.uid) return res.status(409).json({ error: 'taken' });
  const old = await r.hget(K.names, s.uid);
  if (old && String(old).toLowerCase() !== key) await r.hdel(K.nicks, String(old).toLowerCase());
  await r.hset(K.nicks, { [key]: s.uid });
  await r.hset(K.names, { [s.uid]: name });
  res.status(200).json({ name });
}
