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
