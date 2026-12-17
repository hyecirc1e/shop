# 바람상점

## 소개

바람상점은 상품 목록, 검색, 장바구니를 살펴보는 교육용 쇼핑몰입니다. 실제 결제는 하지 않으며 개인정보도 저장하지 않습니다.

## 파일 역할

| 파일 | 역할 |
| --- | --- |
| `README.md` | 프로젝트 소개와 실행 방법을 안내합니다. |
| `.env.example` | 환경 변수 예시 파일입니다. |
| `.github/copilot-instructions.md` | Copilot이 따를 프로젝트 규칙을 적습니다. |
| `.github/workflows/ci.yml` | GitHub Actions에서 테스트를 실행하고 GitHub Pages에 배포합니다. |
| `.gitignore` | Git에서 제외할 파일과 폴더를 정합니다. |
| `app.js` | 상품과 장바구니 화면 및 사용자 입력을 처리합니다. |
| `cart.js` | 장바구니 수량과 상품 합계를 계산하고 검증합니다. |
| `docs/비밀값_점검표.md` | 저장소의 비밀값 점검 결과를 기록합니다. |
| `docs/장애보고서_v2.md` | v2 수량 입력 장애의 증상과 조치를 기록합니다. |
| `images/노트.png` | 노트 상품 이미지입니다. |
| `images/머그컵.png` | 머그컵 상품 이미지입니다. |
| `images/파우치.png` | 파우치 상품 이미지입니다. |
| `index.html` | 쇼핑몰 화면의 HTML 구조입니다. |
| `package.json` | 프로젝트 정보와 실행·테스트 명령을 담습니다. |
| `products.json` | 상품 정보를 담습니다. |
| `search.js` | 상품명 검색을 처리합니다. |
| `storage.js` | 브라우저 저장소에서 장바구니를 읽고 씁니다. |
| `style.css` | 쇼핑몰 화면 모양을 정합니다. |
| `tests/cart.test.mjs` | 장바구니 기능을 테스트합니다. |
| `tests/search.test.mjs` | 상품 검색 기능을 테스트합니다. |
| `tests/storage.test.mjs` | 장바구니 저장과 복원을 테스트합니다. |

## 준비

- Windows
- VS Code
- Node.js 22 이상
- Git

## 실행

VS Code Copilot에게 다음과 같이 요청합니다.

> 이 쇼핑몰을 내 컴퓨터에서 볼 수 있게 띄워 줘

또는 VS Code 터미널(PowerShell)에서 다음 명령을 실행하고, 터미널에 표시된 로컬 서버 주소를 엽니다.

```powershell
npm start
```

`index.html`을 더블클릭해서 열지 마세요.

## 테스트

PowerShell에서 다음 명령을 실행합니다.

```powershell
npm test
```

명령 실행이 PowerShell에서 막히면 다음 명령을 사용합니다.

```powershell
npm.cmd test
```

테스트는 총 20개입니다.

## 배포

GitHub Pages 배포 주소: [https://hyecirc1e.github.io/shop/](https://hyecirc1e.github.io/shop/)

현재 [ci.yml](.github/workflows/ci.yml)은 GitHub Pages에 배포하며, 업로드 경로는 저장소 맨 위 폴더인 `.`입니다. 이 파일은 Azure Static Web Apps 설정을 사용하지 않습니다. 따라서 아래 Azure 전용 설정은 이 워크플로에 없습니다.

| 설정 | 값 |
| --- | --- |
| 앱 위치 (`app_location`) | 설정 없음 |
| 출력 위치 (`output_location`) | 설정 없음 |
| 빌드 건너뛰기 (`skip_app_build`) | 설정 없음 |
| GitHub Pages 업로드 경로 (`path`) | `.` |

## 장애 사례

[장애 보고서 v2](docs/장애보고서_v2.md)를 참고하세요.

## 한계

실제 결제, 회원 기능, 주문 접수 기능은 없습니다. 브라우저에 표시되는 합계는 보여 주기용입니다. 실제 서비스에서는 서버에서 합계를 다시 계산해야 합니다.
