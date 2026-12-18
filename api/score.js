// POST /api/score  { score, run } → 서버에서 검증 후 최고 기록만 저장
import { redis, K, session, verify, only, MAX_SCORE, MIN_MS_PER_FLOOR } from './_lib.js';

export default async function handler(req, res) {
  if (!only('POST', req, res)) return;
  const s = session(req);
  if (!s) return res.status(401).json({ error: 'login' });
  const body = req.body || {};
  const score = Number(body.score);
  if (!Number.isInteger(score) || score < 1 || score > MAX_SCORE) return res.status(400).json({ error: 'bad_score' });
  const run = verify(body.run);
  if (!run || (run.uid !== null && run.uid !== s.uid) || typeof run.t !== 'number') return res.status(400).json({ error: 'bad_run' });
  if (Date.now() - run.t < score * MIN_MS_PER_FLOOR) return res.status(400).json({ error: 'too_fast' });
  const r = redis();
  const name = await r.hget(K.names, s.uid);
  if (!name) return res.status(400).json({ error: 'need_nick' });
  await r.zadd(K.board, { gt: true }, { score, member: s.uid });
  const best = Number(await r.zscore(K.board, s.uid));
  const rank = await r.zrevrank(K.board, s.uid);
  res.status(200).json({ best, rank: rank === null ? null : rank + 1, name });
}
