# BIG-BANG
BIG BANG은 동일한 천체를 충돌시켜 더 거대한 천체로 성장시키는 물리 기반 머지 퍼즐 웹 게임이다.

## 실행

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ 생성
npm run preview  # 빌드 결과 확인
```

## 조작

- 마우스 이동: 낙하 위치 조절 / 클릭 또는 Space: 낙하
- 터치: 드래그로 조준, 손을 떼면 낙하
- 게임 오버 화면에서 R 또는 RESTART

## 규칙

같은 단계의 천체가 부딪히면 다음 단계로 합성된다. 위험선 위로 천체가 2.2초 이상 머무르면 게임 오버.

| Lv | 천체 | 반지름 | 점수 |
|---|---|---:|---:|
| 1 | Meteor | 16 | 10 |
| 2 | Asteroid | 24 | 20 |
| 3 | Moon | 34 | 40 |
| 4 | Planet | 48 | 80 |
| 5 | Star | 65 | 160 |
| 6 | Black Hole | 86 | 320 |

## 구조

| 파일 | 역할 |
|---|---|
| `src/planets.js` | 천체 데이터(크기·점수·이미지·물리), 이미지 로드/Fallback, 천체 그리기 |
| `src/physics.js` | Matter.js 엔진, 고정 논리 좌표계(480×720), 벽/바닥 |
| `src/merge.js` | 충돌 → 합성 대기열, 중복 합성 방지 |
| `src/effects.js` | 합성 VFX, 점수 팝업, 화면 흔들림, 별빛 배경 |
| `src/ui.js` | 점수/최고점수(localStorage), 다음 천체, 성장 가이드, 게임 오버 |
| `src/main.js` | 게임 루프, 입력, 게임 오버 판정, 재시작 |

천체 이미지: `public/assets/planets/*.png` (요청 명세: [docs/ASSET_REQUEST.md](docs/ASSET_REQUEST.md)). 파일이 없으면 원형 그래픽으로 대체된다.

이미지를 추가·교체한 뒤 `npm run optimize`를 실행하면 512px 웹용 사본이 `public/assets/planets/web/`에 생성된다. 게임은 웹용 사본을 우선 로드하고, 없으면 원본을 사용한다.

## 배포 (Vercel)

Vercel에서 GitHub 저장소를 Import → Framework Preset `Vite` (Build `npm run build`, Output `dist`) → Deploy.
