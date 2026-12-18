// GET /api/rank → TOP 10 (+ 로그인했다면 내 순위)
import { redis, K, session, only } from './_lib.js';

export default async function handler(req, res) {
  if (!only('GET', req, res)) return;
  const r = redis();
  const flat = await r.zrange(K.board, 0, 9, { rev: true, withScores: true });
  const top = [];
  for (let i = 0; i < flat.length; i += 2) top.push({ uid: String(flat[i]), score: Number(flat[i + 1]) });
  const names = top.length ? (await r.hmget(K.names, ...top.map((t) => t.uid))) || {} : {};
  const s = session(req);
  let me = null;
  if (s) {
    const sc = await r.zscore(K.board, s.uid);
    const rk = await r.zrevrank(K.board, s.uid);
    if (sc !== null && rk !== null) me = { score: Number(sc), rank: rk + 1 };
  }
  res.status(200).json({
    top: top.map((t) => ({ name: names[t.uid] || '익명', score: t.score, me: !!s && s.uid === t.uid })),
    me,
  });
}
