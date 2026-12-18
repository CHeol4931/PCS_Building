# PCS 짓기

부산컴퓨터과학고등학교 테마의 쌓기 게임이에요. 8층을 쌓을 때마다 그림 한 장이 완성되고 도감에 모여요.

## 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 게임 화면 전체 |
| `api/login.js` | 구글 로그인 확인 후 게임 로그인 토큰 발급 |
| `api/nick.js` | 랭킹 닉네임 저장 (중복 불가) |
| `api/start.js` | 게임 시작 시각 기록 (조작 방지용) |
| `api/score.js` | 점수 검증 후 최고 기록 저장 |
| `api/rank.js` | TOP 10과 내 순위 |
| `api/_lib.js` | 공통 도구 |

## 필요한 Vercel 환경 변수

| 이름 | 값 |
|---|---|
| `GOOGLE_CLIENT_ID` | 구글 OAuth 클라이언트 ID (`index.html`의 `GOOGLE_CLIENT_ID`와 같은 값) |
| `SESSION_SECRET` | 아무도 모르는 긴 임의 문자열 |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Upstash Redis를 연결하면 자동으로 들어가요 |

`index.html`의 `GOOGLE_CLIENT_ID`를 비워 두면 이 기기에만 저장되는 랭킹으로 동작해요.

## 점수 검증

- 로그인한 본인 기록만, 최고 기록일 때만 저장돼요.
- 300층을 넘거나, 한 층에 0.25초보다 빨리 쌓은 기록은 거부돼요.
