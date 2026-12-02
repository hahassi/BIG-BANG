# BIG BANG — Asset Request

VARCO AI로 제작할 이미지 에셋 목록. 상태: `Requested` → `Provided` → `Verified` → `Integrated`

이미지가 없어도 게임은 원형 그래픽(Fallback)으로 동작한다. 파일을 정확한 경로/파일명으로 저장하면 코드 수정 없이 자동 적용된다.

## 공통 제작 규격 (모든 천체)

| 항목 | 규격 |
|---|---|
| 해상도 | 512 × 512px (1:1) |
| 형식 | PNG (투명 배경, 알파 채널 필수) |
| 구도 | 단일 오브젝트, 화면 중앙 배치 |
| 여백 | 구체가 캔버스의 약 90% 지름을 차지 |
| 실루엣 | 원형에 가까울 것 (물리 Collider가 원형) |
| 스타일 | Stylized 3D 모바일 게임 아이콘 (Clay/Glossy 렌더), 6종 동일 톤 |
| 조명 | 좌측 상단 키라이트 + 밝은 림라이트 |
| 제외 | 바닥 그림자, 텍스트, 로고, 워터마크, 배경 별, 주변 오브젝트 |

> 블랙홀 외곽 광채·항성 광채는 Canvas에서 추가로 그린다.
> 결과물 배경이 투명하지 않으면 배경 제거 후 저장.

### v2 프롬프트 변경 이유

v1은 모든 프롬프트가 "spherical + 동일한 긴 공통 문구"라서 AI가 공통 문구에 끌려 6종이 비슷한 회색 구체로 나왔다. v2는

1. **천체마다 고유한 시그니처 요소**를 맨 앞에 배치 (용암 균열 / 크리스탈 / 깊은 크레이터 / 대륙·구름 / 플레어 / 강착원반)
2. **단계가 올라갈수록 화려해지는** 색·발광 위계 (어두운 암석 → 발광 천체)
3. 스타일 앵커를 "모바일 게임 아이콘, 채도 높은 Clay 렌더"로 구체화
4. 공통 문구를 짧게 줄여 개별 묘사가 우선되도록 함

### 공통 부정 프롬프트 (Negative 입력란이 있다면)

```
realistic photo, NASA photograph, dull colors, grayscale, flat 2D, sketch, noisy texture, multiple objects, background stars, space background, ground shadow, text, watermark, logo, cropped, cut off edges
```

### 제작 팁

- 프롬프트당 여러 장 생성 후 가장 좋은 것을 고른다.
- 마음에 드는 한 장이 나오면, VARCO에 이미지 참조(스타일 참조) 기능이 있다면 그 이미지를 참조로 나머지를 생성해 톤을 통일한다.
- 6장을 나란히 놓고 볼 때 **색만 보고도 단계를 구분**할 수 있어야 한다.

---

## 상태 요약

2026-12-02 검수: 6종 모두 1024×1024 PNG(RGBA), 네 모서리 알파 0, 중앙 정렬 확인. 이미지 속 천체 지름 실측값(82~94%)으로 `src/planets.js`의 `imageScale`을 맞춰 Collider와 일치시킴. 파일당 약 1.7~2.2MB로 웹용으로는 무거움 (512px 최적화 권장).

| ID | 에셋 | 필수 | 파일명 | 상태 | 적용 |
|---|---|---|---|---|---|
| PLANET_01 | Meteor / 운석 | 필수 | meteor.png | Integrated | ✅ 적용 |
| PLANET_02 | Asteroid / 소행성 | 필수 | asteroid.png | Integrated | ✅ 적용 |
| PLANET_03 | Moon / 위성 | 필수 | moon.png | Integrated | ✅ 적용 |
| PLANET_04 | Planet / 행성 | 필수 | planet.png | Integrated | ✅ 적용 |
| PLANET_05 | Star / 항성 | 필수 | star.png | Integrated | ✅ 적용 |
| PLANET_06 | Black Hole / 블랙홀 | 필수 | blackhole.png | Integrated | ✅ 적용 |

모든 파일 저장 경로: `D:\NC_Project\BIG-BANG\public\assets\planets\`

---

## PLANET_01 — Meteor / 운석

- **사용 목적:** Level 1 (반지름 16px, 가장 작음 → 단순하고 대비가 강해야 함)
- **파일명:** `meteor.png` → `D:\NC_Project\BIG-BANG\public\assets\planets\meteor.png`
- **시그니처:** 검은 숯빛 암석 + 주황색으로 빛나는 용암 균열
- **상태:** Integrated (1024×1024 RGBA, 투명 배경 확인, imageScale 실측 적용)

```
A small chunky meteor rock with glowing orange lava cracks across its surface, dark charcoal black stone, a few sharp faceted chips, rounded ball shape, cute stylized 3D mobile game icon, smooth clay render, high contrast, warm ember glow inside the cracks, bright rim light, single object, centered, fills 90 percent of the frame, transparent background, no shadow, no text
```

## PLANET_02 — Asteroid / 소행성

- **사용 목적:** Level 2 (반지름 24px)
- **파일명:** `asteroid.png` → `D:\NC_Project\BIG-BANG\public\assets\planets\asteroid.png`
- **시그니처:** 감자처럼 울퉁불퉁한 캐러멜·황토색 암석 + 박힌 호박색 크리스탈
- **상태:** Integrated (1024×1024 RGBA, 투명 배경 확인, imageScale 실측 적용)

```
A lumpy potato-shaped asteroid ball, warm caramel brown and golden ochre rock, three big deep craters with lighter rims, small shiny amber crystals poking out of the surface, cute stylized 3D mobile game icon, smooth clay render, vibrant warm colors, bright rim light, roughly round overall outline, single object, centered, fills 90 percent of the frame, transparent background, no shadow, no text
```

## PLANET_03 — Moon / 위성

- **사용 목적:** Level 3 (반지름 34px)
- **파일명:** `moon.png` → `D:\NC_Project\BIG-BANG\public\assets\planets\moon.png`
- **시그니처:** 매끈한 은백색 구 + 크고 겹치는 크레이터 + 차가운 푸른 음영
- **상태:** Integrated (1024×1024 RGBA, 투명 배경 확인, imageScale 실측 적용)

```
A smooth pale silver-white moon, perfect sphere, large overlapping craters with soft lavender-blue shadows, powdery chalky surface, subtle icy blue tint on the shadow side, cute stylized 3D mobile game icon, smooth clay render, soft glossy highlight on the upper left, cool bright rim light, single object, centered, fills 90 percent of the frame, transparent background, no shadow, no text
```

## PLANET_04 — Planet / 행성

- **사용 목적:** Level 4 (반지름 48px)
- **파일명:** `planet.png` → `D:\NC_Project\BIG-BANG\public\assets\planets\planet.png`
- **시그니처:** 청록 바다 + 에메랄드 대륙 + 소용돌이 구름 + 시안 대기광 (**고리 없음**)
- **상태:** Integrated (1024×1024 RGBA, 투명 배경 확인, imageScale 실측 적용)

```
A tiny living planet, perfect sphere, turquoise and deep blue oceans, small emerald green continents, swirling white cloud spirals, glowing cyan atmosphere halo around the edge, no rings, cute stylized 3D mobile game icon, smooth glossy clay render, vibrant saturated colors, single object, centered, fills 90 percent of the frame, transparent background, no shadow, no text
```

## PLANET_05 — Star / 항성

- **사용 목적:** Level 5 (반지름 65px)
- **파일명:** `star.png` → `D:\NC_Project\BIG-BANG\public\assets\planets\star.png`
- **시그니처:** 스스로 빛나는 미니 태양 + 소용돌이 플라즈마 + 가장자리에 붙은 작은 플레어
- **상태:** Integrated (1024×1024 RGBA, 투명 배경 확인, imageScale 실측 적용)

```
A blazing miniature sun, perfect sphere, glowing yellow-white hot surface with swirling orange and gold plasma patterns, small solar flares curling tightly along the edge, intensely emissive and luminous, cute stylized 3D mobile game icon, smooth glossy render, vibrant warm colors, single object, centered, fills 90 percent of the frame, transparent background, no shadow, no text
```

## PLANET_06 — Black Hole / 블랙홀

- **사용 목적:** Level 6 최종 천체 (반지름 86px)
- **파일명:** `blackhole.png` → `D:\NC_Project\BIG-BANG\public\assets\planets\blackhole.png`
- **시그니처:** 완전한 검은 구 + 이를 감싸는 보라·핫핑크 강착원반 고리 + 렌즈 효과 광륜
- **상태:** Integrated (1024×1024 RGBA, 투명 배경 확인, imageScale 실측 적용)

```
A black hole icon seen from slightly above, a perfectly black sphere in the center, wrapped by a bright glowing violet and hot pink swirling accretion disk ring, thin glowing light halo bending around the black sphere, energetic spiral motion, cute stylized 3D mobile game icon, glossy render, vivid neon purple colors, the whole object fits inside a circle, single object, centered, fills 90 percent of the frame, transparent background, no shadow, no text
```

---

## 선택 에셋 (현재 요청하지 않음)

- `public/assets/background/` — 우주 배경 (미요청)
- `public/assets/effects/` — 합성 이펙트 스프라이트 (미요청)
- `public/assets/audio/` — 효과음 (범위 외)
