# 하강승인: 제0균열

Apple Pencil로 마법진을 그려 싸우는 iPadOS 3D 턴제 게임 〈하강승인: 제0균열〉의 공식 웹사이트 저장소입니다.

작업을 시작하기 전에 [Git 작업 규칙](CONTRIBUTING.md)을 확인하세요.

경북대 학생총회!
## 로컬 미리보기

```sh
python3 -m http.server 8000 --directory public
```

브라우저에서 [localhost:8000](http://localhost:8000/)을 엽니다.

## Firebase Hosting

`firebase.json`은 `public/` 폴더를 배포하도록 설정합니다.
실제 배포 시 `main` 브랜치에서 Firebase CLI로 대상 프로젝트를 지정합니다.

```sh
firebase deploy --only hosting --project descent-authorized
```

## 사이트 구성

- `public/index.html`에는 세계관, 플레이 방식, 초반 층별 기록과 iPad 지원 정보가 담겨 있습니다.
- 오른쪽의 다섯 막대로 섹션을 이동합니다. 스크롤하면 실제 층별 원화와 앞쪽 철골이 서로 다른 속도로 지나가고, 위치 표시가 10F에서 06F까지 바뀝니다. 동작 줄이기 설정에서는 정지된 장면과 현재 층만 표시합니다.
- 상단의 KO·EN 버튼으로 언어를 선택합니다. 선택은 저장되며 `?lang=en` 또는 `?lang=ko` 링크에서는 지정한 언어가 우선합니다.
- [개인정보처리방침](https://descent-authorized.web.app/privacy/)과 [게임 지원](https://descent-authorized.web.app/support/)은 별도 페이지입니다.
- 관리자 갤러리는 게임의 9·7·4층 로딩 원화를 사용합니다. 작은 화면에는 세로 구도를 제공하며, 원화를 누르면 선택한 관리자가 첫 화면에 표시됩니다.
- 10층 콘셉트 원화, 3D 공간 렌더, 문양 입력·전투 화면은 게임 프로젝트에서 가져왔습니다. 홈의 전투 영상은 실제 관리자 공격 장면입니다.
- 한글 표제에 쓰는 [Noto Serif KR](https://github.com/google/fonts/tree/main/ofl/notoserifkr)은 필요한 글자만 웹폰트로 포함했습니다. [서체 라이선스](public/fonts/OFL-Noto-Serif-KR.txt)

## 디자인 참고

| 공식 사이트 | 참고한 구성 | 하강승인에 적용한 부분 |
| --- | --- | --- |
| [Alan Wake 2](https://www.alanwake.com/) | 대표 이미지에서 곧바로 영상 재생 | 관리자 원화와 전투 영상 버튼을 첫 화면에 배치 |
| [Hollow Knight](https://www.hollowknight.com/) | 탐험과 전투 설명에 각각 대응하는 장면 | 세계관에는 10층 원화, 조작 설명에는 실제 입력판과 전투 화면을 사용 |
| [Control](https://www.remedygames.com/games/control) | 매체별 갤러리와 장르·플랫폼 정보 | 원화와 플레이 화면을 구분하고 iPad 지원 환경을 별도로 제공 |
