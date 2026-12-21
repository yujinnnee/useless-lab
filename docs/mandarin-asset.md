# 귤 본체 이미지

- 경로: `public/assets/mandarin-clean.png`
- 형식: RGBA PNG, 1254 × 1254, 약 1.9 MB, 실제 알파 투명도
- 출처: 내장 ImageGen 도구로 이 프로젝트를 위해 생성한 실사풍 이미지. 실제 촬영 사진이 아님
- 사용자 첨부 이미지는 사실감·구도의 참고 자료로 확인했으며 파일을 복제하지 않음
- 본체에는 CSS 필터, 인위적 그라데이션, 노이즈 또는 벡터 과육을 합성하지 않음
- 얇은 자연 막은 이미지 자체의 질감이며, 조작 가능한 귤락은 별도 레이어

## 배치와 교체 규격

600 × 610 작업 좌표계에서 이미지 사각형은 `(100, 64, 400, 400)`입니다. 투명 여백을 포함한 정사각형 파일 그대로 배치합니다. 귤의 실제 실루엣은 대략 x 3–97%, y 8–91% 안에 있습니다. 바닥 그림자는 별도 레이어입니다.

본체 이미지는 변경하지 않았습니다. 귤락 이미지 규격은 `docs/pith-assets.md`, 수동 배치는 `src/game/pithPlacements.ts`에서 관리합니다. 본체를 교체하면 새 사진의 조각 경계에 맞춰 배치 좌표도 다시 측정해야 합니다.

## 제작 프롬프트 (내장 ImageGen)

```text
Use case: product-mockup. Asset type: high-resolution transparent PNG game asset, photorealistic macro food product photograph. Primary request: ONE whole peeled mandarin/tangerine, meticulously cleaned of ALL loose white pith fibers and broad white pith webs, fully intact joined segments, natural orange juicy flesh. Front three-quarter view slightly from above, see small top central indentation, squat rounded mandarin width about 1.15 times height. Fruit centered, fills 88 percent of square canvas width, entire silhouette visible with comfortable transparent padding on every side. Genuine transparent alpha background. Soft large studio window light upper left, realistic subtle highlights, moist translucent juice vesicles visible under delicate natural segment membrane, irregular bulging segments with fine natural vertical grooves, delicious natural warm orange color. This should look like an actual macro photograph of a hand-peeled mandarin, NOT a painting, NOT an illustration, NOT a 3D render. Remove all attached pith strands and white residue so the surface is clean orange; keep only very fine nearly transparent membrane. No rind, no leaf, no separate slices, no hands, no plate, no text, no watermark. No background or ground plane, no baked-in cast shadow: object cutout only. No orange circle, no vector shading, no artificial noise. High resolution 2048 by 2048 if possible.
```


## 배치와 교체 규격

600 × 610 작업 좌표계에서 이미지 사각형은 `(100, 64, 400, 400)`입니다. 투명 여백을 포함한 정사각형 파일 그대로 배치합니다. 귤의 실제 실루엣은 대략 x 3–97%, y 8–91% 안에 있습니다. 바닥 그림자는 별도 레이어입니다.

본체 이미지는 변경하지 않았습니다. 귤락 이미지 규격은 `docs/pith-assets.md`, 수동 배치는 `src/game/pithPlacements.ts`에서 관리합니다. 본체를 교체하면 새 사진의 조각 경계에 맞춰 배치 좌표도 다시 측정해야 합니다.

## 제작 프롬프트 (내장 ImageGen)

```text
Use case: product-mockup. Asset type: high-resolution transparent PNG game asset, photorealistic macro food product photograph. Primary request: ONE whole peeled mandarin/tangerine, meticulously cleaned of ALL loose white pith fibers and broad white pith webs, fully intact joined segments, natural orange juicy flesh. Front three-quarter view slightly from above, see small top central indentation, squat rounded mandarin width about 1.15 times height. Fruit centered, fills 88 percent of square canvas width, entire silhouette visible with comfortable transparent padding on every side. Genuine transparent alpha background. Soft large studio window light upper left, realistic subtle highlights, moist translucent juice vesicles visible under delicate natural segment membrane, irregular bulging segments with fine natural vertical grooves, delicious natural warm orange color. This should look like an actual macro photograph of a hand-peeled mandarin, NOT a painting, NOT an illustration, NOT a 3D render. Remove all attached pith strands and white residue so the surface is clean orange; keep only very fine nearly transparent membrane. No rind, no leaf, no separate slices, no hands, no plate, no text, no watermark. No background or ground plane, no baked-in cast shadow: object cutout only. No orange circle, no vector shading, no artificial noise. High resolution 2048 by 2048 if possible.
```
