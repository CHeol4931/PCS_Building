// POST /api/start → 게임 시작 시각이 담긴 "판 토큰" 발급
import { session, sign, only } from './_lib.js';

export default async function handler(req, res) {
  if (!only('POST', req, res)) return;
  // 로그인 전에 시작한 판도 나중에 등록할 수 있도록, 로그인 없이도 발급해요
  const s = session(req);
  res.status(200).json({ run: sign({ uid: s ? s.uid : null, t: Date.now() }, 3 * 3600) });
}
