# 하강승인: 제0균열

Apple Pencil로 마법진을 그려 싸우는 iPadOS 3D 턴제 게임 〈하강승인: 제0균열〉의 공식 웹사이트 저장소입니다.

작업을 시작하기 전에 [Git 작업 규칙](CONTRIBUTING.md)을 확인하세요.

## 로컬 미리보기

```sh
python3 -m http.server 8000 --directory public
```

브라우저에서 [localhost:8000](http://localhost:8000/)을 엽니다.

## Firebase Hosting

`firebase.json`은 `public/` 폴더를 배포하도록 설정합니다.
실제 배포 시 `main` 브랜치에서 Firebase CLI로 대상 프로젝트를 지정합니다.

```sh
firebase deploy --only hosting --project YOUR_PROJECT_ID
```

## 사이트 구성

- `public/index.html`에는 세계관, 플레이 방식, 초반 층별 기록과 iPad용 출시 안내가 담겨 있습니다.
- `public/styles.css`와 `public/site.js`는 화면 크기별 레이아웃, 키보드로 전환할 수 있는 탭과 플레이 영상 열기·닫기를 처리합니다.
- `public/media/`의 키아트는 게임 에셋을, 플레이 화면은 게임 출시 전 QA 캡처와 전투 영상을, 층별 공간은 Blender 렌더를 사용합니다. 이미지는 웹용 크기와 WebP로 변환했습니다.
- 앱 출시가 확인되면 `public/index.html`의 출시 준비 안내를 실제 App Store 링크로 바꿉니다.
