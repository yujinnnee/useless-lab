# 귤락 제거하기

React + Vite + TypeScript 정적 웹사이트입니다. 로그인·백엔드·DB·외부 API 없이 실행하며 플레이 데이터는 저장하지 않습니다.

귤 본체는 기존 PNG·크기·색상을 유지합니다. 귤락은 사용자 첨부 시트에서 분리한 **투명 PNG 24개**를 사용합니다. **72개 독립 객체**로 크기·회전·위치를 달리 배치하고 잡은 위치부터 이미지 메시를 변형해 뜯어냅니다. 섬유를 그리는 절차적 SVG Path는 없습니다.

## 실행

Node.js 22 이상:

```sh
npm ci
npm run dev
```

http://127.0.0.1:5173 에서 실행됩니다. PowerShell 실행 정책에 걸리면 `npm.cmd`를 사용합니다.

## 조작

- 마우스·터치로 귤락을 누르고 바깥으로 당깁니다. 클릭만으로는 제거되지 않습니다.
- 덜 당긴 채 놓으면 원위치로 돌아갑니다. 완전히 떼어낸 뒤 놓으면 늘어진 이미지 모양을 유지하며 접시에 쌓입니다.
- 터치 히트 영역은 확대되어 있고 조작 영역에서 페이지 스크롤을 막습니다. 핀셋은 당기는 동안 손가락보다 위로 올라갑니다.
- 키보드는 Tab → Enter/Space로 잡고 방향키로 당긴 뒤 Enter/Escape로 놓습니다.
- 접시 비우기는 수집물만 치웁니다. 새 귤은 진행률·타이머·접시를 초기화합니다. 새로고침하거나 새 귤을 가져오면 홈을 기준으로 귤락 종류·위치·회전·크기가 소폭 달라집니다.
- 소리 기능은 없습니다. 모두 제거하면 인증서를 PNG로 저장할 수 있습니다.

세로 화면은 현재 보이는 화면 높이(`dvh`)에 맞춰 제목·작업대·진행률·버튼을 배치합니다. 작업대만 남은 높이에 맞춰 축소하며, 접시 비우기는 하단 새 귤 버튼 옆에 있습니다. 터치 히트 반경은 실제 SVG 변환 행렬로 계산하므로 높이가 제한되어도 화면 픽셀 기준 크기를 유지합니다.

## 이미지 및 구조

- `public/assets/mandarin-clean.png`: 변경하지 않은 본체 이미지. [본체 출처](docs/mandarin-asset.md).
- `public/assets/pith/`: 실제 알파를 가진 귤락 PNG 24개. [출처·처리·파일 목록](docs/pith-assets.md).
- `art/pith-sheet.png`: 사용자 첨부 시트에 ImageGen 배경 제거 편집을 적용한 작업본. [편집 내용](art/README.md).
- `scripts/extract-pith.mjs`, `scripts/png.mjs`: 연결 성분별 분리·투명 여백·회전·섬유 중심 메타데이터 추출. `node scripts/extract-pith.mjs`로 재현합니다.
- `src/game/pithCatalog.ts`: PNG 파일명·해상도·굵기 분류·섬유 중심.
- `src/game/pithAssetBundle.ts`, `pithAssets.ts`: 상대 배포 경로 등록·이미지 디코딩과 크기 검사.
- `src/game/pithPlacements.ts`: 본체 홈·꼭지에 맞춘 72개 수동 배치.
- `src/game/generator.ts`: 이미지와 배치를 독립 게임 객체로 구성.
- `src/game/pithMesh.ts`: 이미지 UV를 32개 삼각형으로 나누어 변형 좌표에 매핑.
- `src/components/PithStrand.tsx`: 정지 시 이미지 1개, 드래그·수집 시 이미지 메시 렌더링.
- `src/game/physics.ts`: 당김 저항·분리·늘어짐. 기존 게임 로직을 재사용합니다.
- `src/game/pithHitTest.ts`, `useSmoothPointer.ts`: 확대 히트 영역과 부드러운 핀셋.
- `src/components/MandarinGame.tsx`: Pointer Events·접시·진행·완료·인증서.

레이어는 바닥 그림자 → 본체 → 부착 귤락 이미지 → 드래그 이미지 → 핀셋 순서입니다. 접시는 드래그 이미지 아래입니다. 귤락은 모두 제거 가능하며 제거한 자리에 새 장식이나 흔적을 추가하지 않습니다. 파일 누락·손상 시 대체 SVG를 그리지 않고 에셋 오류 상태를 표시합니다.

## 검증·배포

```sh
npm test
npm run build
npm run preview
```

TypeScript 검사 후 `dist/`를 생성합니다. `dist/` 전체를 정적 호스팅하면 됩니다. Vite `base: './'` 및 `.github/workflows/deploy-pages.yml`의 GitHub Pages 자동 배포 설정은 유지합니다. Pages Source는 GitHub Actions입니다.

저장소: https://github.com/yujinnnee/useless-lab

배포 주소: https://yujinnnee.github.io/useless-lab/

자동 검사에서 PNG 알파·분리 임계값·메시 UV 연속성·접시 수집 좌표·독립 히트 영역을 확인합니다. 브라우저 없이 실제 React 렌더러의 제거 전후·드래그 합성 PNG도 검수합니다. Chrome과 실기기는 이번 수정에서 실행하지 않았습니다.
