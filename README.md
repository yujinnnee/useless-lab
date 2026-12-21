# 귤락 제거하기

React + Vite + TypeScript로 구현한 정적 디지털 장난감입니다. 서버, 로그인, DB, 외부 API, 외부 이미지·폰트 없이 실행합니다. 플레이 상태는 메모리에만 존재하며 새로고침하면 초기화됩니다. 인증서는 사용자가 저장 버튼을 누를 때만 PNG 파일로 내려받습니다.

## 실행

Node.js 22 이상을 권장합니다.

```sh
npm install
npm run dev
```

http://127.0.0.1:5173 에서 플레이합니다. Windows PowerShell에서 npm.ps1 실행 제한이 있으면 `npm.cmd install`, `npm.cmd run dev`를 사용합니다.

## 조작

- 마우스: 흰 귤락 가까이에서 누르고 당깁니다. 각 귤락의 저항 거리 이상 당겨야 떨어집니다. 클릭만으로는 제거되지 않습니다.
- 터치: 귤락을 누른 채 드래그합니다. 터치 히트 영역은 확대되며, 당기는 동안 핀셋과 귤락이 손가락 위로 올라옵니다. 작업 영역에서는 페이지 스크롤을 막습니다.
- 덜 당긴 채 놓으면 귤락이 원위치로 돌아옵니다. 다 떼어낸 뒤 놓으면 모양을 유지한 채 접시에 떨어집니다.
- 키보드: Tab으로 귤락에 이동하고 Enter/Space로 집습니다. 방향키로 당기고 Enter로 놓습니다. Escape는 현재 잡은 귤락을 놓습니다.
- 접시 비우기는 수집한 귤락만 치웁니다. 제거 진행률은 유지됩니다.
- 소리는 기본 음소거이며 직접 켜야 Web Audio 효과음이 재생됩니다.
- 새 귤을 가져오면 현재 연구·접시·타이머가 초기화됩니다.
- 모두 제거하면 소요 시간과 완료 문구, 인증서 PNG 저장 버튼이 표시됩니다.

## 검증 및 배포

```sh
npm test
npm run build
npm run preview
```

`build`는 TypeScript 엄격 검사 후 `dist/`를 생성합니다. `dist/` 전체를 GitHub Pages, Cloudflare Pages, Netlify 등 정적 호스팅에 올리면 됩니다. 빌드 명령은 `npm run build`, 출력 폴더는 `dist`입니다. Vite의 상대 경로(`base: './'`) 설정으로 하위 경로 배포도 지원합니다. 서버 기능이나 환경 변수는 필요 없습니다. `index.html`을 파일로 직접 열기보다 HTTP 정적 서버를 사용하세요.

### GitHub Pages 자동 배포

저장소: https://github.com/yujinnnee/useless-lab

`.github/workflows/deploy-pages.yml`이 `main` 푸시 또는 수동 실행 시 Node.js 22에서 설치·검사·빌드 후 `dist`를 Pages에 배포합니다. 저장소 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 설정해야 합니다. 별도 토큰·환경 변수는 필요 없습니다.

예상 배포 주소: https://yujinnnee.github.io/useless-lab/

`node_modules`, `dist`, 로컬 검증 결과는 커밋하지 않습니다. 귤 PNG는 저장소에 포함되므로 Pages에서도 외부 이미지 서버 없이 동작합니다.

## 구조

- `src/App.tsx`: 게임 진입점. 다른 미니게임을 추가할 때 게임 선택·라우팅을 연결하는 위치
- `src/components/MandarinGame.tsx`: 독립 게임 화면, Pointer Events 입력, 진행·완료 상태, 접시·핀셋·귤락 UI와 인증서 출력
- `src/components/MandarinRenderer.tsx`: 로컬 투명 PNG를 배치하는 이미지 레이어. 과육을 SVG/Canvas로 그리지 않으며 노이즈·색상 필터를 적용하지 않음
- `public/assets/mandarin-clean.png`: 1254×1254 RGBA 실사풍 생성 이미지. 이미지 출처·제작 프롬프트·교체 규격은 `docs/mandarin-asset.md` 참조
- `src/components/PithStrand.tsx`: 굵은 세로 줄기와 가는 잔가지가 섞인 아이보리 섬유·불투명도 변화·밀착 그림자. 부착 섬유는 메모이제이션하여 드래그 중 불필요한 재렌더링 방지
- `src/game/pithGeometry.ts`: 가변 폭 리본과 섬유 경로, 가지 부착점 계산
- `src/game/generator.ts`: 홈·표면 전체·국소 뭉침·꼭지 주변을 구분한 seed 기반 귤락 배치. 길고 짧은 섬유와 얽힌 가지 혼합
- `src/game/fruitSurface.ts`: 변경하지 않은 PNG 알파 실루엣에서 측정한 표면 경계. 귤락·가지가 외부로 벗어나지 않도록 제한
- `src/game/pithHitTest.ts`: 시각적 두께·불투명도와 분리된 화면 픽셀 기준 마우스·터치 히트 판정
- `src/game/physics.ts`: 저항, 분리 거리 판정, 잡은 점부터 벗겨지는 변형. UI 독립 순수 함수
- `src/game/useSound.ts`: 외부 음원 없는 작은 합성 효과음
- `src/styles.css`: 반응형 연구소 레이아웃, 낙하·수집 애니메이션, 모션 감소 설정 지원
- `tests/generator.test.ts`: 500개 배치의 실제 PNG 알파 영역 검사, seed 재현성, 클릭 방지·분리·변형·양 끝 잡기·가변 두께 검사

귤 본체는 기존 PNG·배치·크기·색상을 유지합니다. 새 귤을 가져오면 72–96개의 귤락 위치·두께·불투명도·가지·분리 거리가 달라지며, 꼭지 주변에는 26개를 집중 배치합니다. 하나의 귤락에 붙은 여러 가지는 함께 제거됩니다. 얇은 자연 과육막은 기본 이미지의 일부이며, 별도로 추가한 귤락은 모두 제거 가능한 레이어입니다. 이미지 위에 제거 불가능한 흰 장식을 추가하지 않습니다. 잡힌 위치부터 순차적으로 벗겨지고, 떨어진 섬유는 집게 아래로 늘어지며 놓은 모양대로 접시에 수집됩니다.

레이어는 바닥 그림자 → 실사 이미지 → 부착 귤락 → 드래그 귤락 → 핀셋 순서입니다. 접시 수집 레이어는 드래그 레이어 아래에 배치합니다. 터치는 기존 Pointer Events를 사용합니다.

## 검증

이번 실사 이미지 교체는 Chrome을 실행하지 않고 정적 합성 PNG로 시각 확인했습니다. 자동 검사와 TypeScript·프로덕션 빌드를 실행합니다. 실사 리소스는 상대 배포 경로(`BASE_URL`)를 사용하며 인증서도 같은 PNG를 직접 그립니다.

다음은 이전 버전에서 확인한 브라우저 동작입니다. 이번 변경 이후 브라우저·실기기에서 다시 실행하지는 않았습니다.

- Chrome에서 실제 마우스 드래그로 제거율·제거 개수 증가 확인
- Chrome Pixel 9 터치 에뮬레이션에서 세로 레이아웃, 드래그 제거 및 작업 영역 스크롤 방지 확인
- 짧게 당겼다 놓은 경우 제거되지 않고 복귀하는 동작 확인
- 키보드로 34가닥을 모두 제거하여 100% 완료·소요 시간·수집 더미 확인
- 인증서 PNG를 실제 다운로드하고 1400×1000 이미지의 귤·한글 문구·통계·날짜를 시각 확인

물리 모바일 기기에서의 터치와 Safari 동작은 아직 검증하지 않았습니다.
