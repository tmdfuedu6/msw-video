/* =========================================================
   MSW 크리에이터 스쿨 교육영상 — 데이터 파일
   ─────────────────────────────────────────────────────────
   영상·자료를 바꿀 때는 이 파일만 고칩니다. (index.html / app.js / style.css는 손대지 않음)

   ■ 영상 1편 = { } 한 덩어리
     id        : 주소에 쓰이는 고유값 (영문·숫자, 바꾸지 않기)
     public    : false로 두면 사이트 어디에도 안 보임 (생략하면 공개)
     no        : 정렬 순서 (선택 — 없으면 적힌 순서대로. 화면에 번호로 보이지 않음)
     type      : "tip"(수업TIP) / "fix"(문제해결) / "game"(게임확장)
     audience  : "all"(학생·강사 공용) / "teacher"(강사용)
     title     : 제목 — 줄바꿈하고 싶은 곳에 \n
     youtube   : 유튜브 주소 그대로 붙여넣기 (youtu.be/…, watch?v=…, shorts/… 모두 가능)
                 영상이 아직 없으면 public: false로 숨겨 두기
     short     : 한줄소개 — 메인 카드·리스트용 (짧게 한 줄)
     summary   : 소개 — 상세 페이지용 줄글 설명
     toc       : "오늘 수업 내용" 목차 (2~4개 권장)
     files     : 내려받기 자료. 파일은 files/ 폴더에 넣고 경로를 적습니다.
                 { name:"화면에 보일 이름", path:"files/폴더/파일명.확장자", size:"1.2MB" }
                 구글 드라이브 공유 링크도 path에 그대로 넣을 수 있습니다 (새 창으로 열림).

   ※ 현재 내용은 전부 샘플입니다. 실제 제목·링크·자료로 교체하세요.
   ========================================================= */

window.LMS = {
  site: {
    title: "MSW 크리에이터 스쿨 교육영상",
    logo: "assets/logo-mcs.png",       // 로고를 바꾸려면 assets/에 파일을 넣고 경로 수정
    hero: "packs",                     // 메인 상단: "packs"(상황별 고르기) / "minimal"(텍스트형) / "banner"(일러스트형)
    sheet: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQoxmjBYgVHL-3-wWm52UTSkNIxBaSGgsDPP6G_zYG_BcnTZiDw6f7CEJ4zHmMFd9mfKhONCH6xaRTY/pub?gid=0&single=true&output=csv"  // 구글 시트 "웹에 게시" CSV 주소. 넣으면 아래 videos 대신 시트 내용을 씀
  },

  /* 유형 = 확장팩 묶음. ask: 메인 상단 카드에 보일 상황 문구, short: 리스트형 번호칸 표기 */
  types: {
    tip:  { name: "수업TIP", color: "#40B9EB", tint: "#E3F4FC", short: "TIP",  ask: "더 잘 만들고 싶어요",     desc: "수업 내용을 한 단계 더 깊게" },
    fix:  { name: "문제해결", color: "#F7AAD3", tint: "#FDEBF4", short: "FIX",  ask: "실습하다 막혔어요",       desc: "자주 만나는 오류를 바로 해결" },
    game: { name: "게임확장", color: "#FFDB43", tint: "#FFF6D1", short: "PLUS", ask: "게임을 더 확장하고 싶어요", desc: "새로운 재미 요소 추가하기" }
  },

  videos: [
    {
      id: "ep00", no: 0, type: "tip", audience: "teacher",
      title: "MSW 크리에이터 스쿨\n수업 운영 가이드",
      youtube: "", duration: "",
      summary: "수업 전 준비물 확인부터 차시 운영 흐름, 결과보고서 작성까지 강사님이 알아야 할 운영 기준을 한 번에 정리합니다.",
      toc: ["수업 1일 전 체크리스트", "차시별 운영 흐름과 시간 배분", "수업 후 결과보고서 작성"],
      files: [
        { name: "수업 준비 체크리스트 (샘플)", path: "files/ep00/checklist-sample.txt", size: "1KB" }
      ]
    },
    {
      id: "ep01", no: 1, type: "tip", audience: "all",
      title: "MSW 메이커\n처음 시작하기",
      youtube: "", duration: "",
      summary: "MSW 메이커를 처음 열었을 때 보이는 화면 구성과 기본 조작법을 익힙니다.",
      toc: ["메이커 화면 구성 살펴보기", "맵과 오브젝트 선택하기", "테스트 플레이 해보기"],
      files: [
        { name: "시작 패키지 파일 (샘플)", path: "files/ep01/starter-package-sample.txt", size: "1KB" }
      ]
    },
    {
      id: "ep02", no: 2, type: "tip", audience: "all",
      title: "NPC를\n내 마음대로 꾸미기",
      youtube: "", duration: "",
      summary: "Goal NPC와 일반 NPC의 이미지, 말풍선, 이름과 명찰을 바꿔 나만의 캐릭터를 만듭니다.",
      toc: ["Goal NPC 이미지 변경하기", "일반 NPC 말풍선 띄우고 꾸미기", "NPC 이름과 명찰 변경하기"],
      files: [
        { name: "NPC 꾸미기 실습 파일 (샘플)", path: "files/ep02/npc-practice-sample.txt", size: "1KB" },
        { name: "컴포넌트 요약 카드 (샘플)", path: "files/ep02/component-card-sample.txt", size: "1KB" }
      ]
    },
    {
      id: "ep03", no: 3, type: "tip", audience: "all",
      title: "타일과 오브젝트로\n나만의 맵 꾸미기",
      youtube: "", duration: "",
      summary: "타일 팔레트와 오브젝트를 배치해 게임의 배경이 될 맵을 완성합니다.",
      toc: ["타일 팔레트로 지형 만들기", "오브젝트 배치하고 레이어 정리하기"],
      files: []
    },
    {
      id: "ep04", no: 4, type: "fix", audience: "all",
      title: "실습 중 자주 만나는\n오류 4가지 알아보기",
      youtube: "", duration: "",
      summary: "수업에서 가장 많이 나오는 오류 4가지를 Before / After 화면으로 비교하며 해결합니다.",
      toc: ["발판(타일) 투명 현상 해결하기", "캐릭터 공중 부양·보행 오류 해결하기", "카메라 화면 회전·위치·줌 오류 해결하기", "Revisions로 이전 버전 되돌리기"],
      files: [
        { name: "오류 해결 요약표 (샘플)", path: "files/ep04/troubleshooting-sample.txt", size: "1KB" }
      ]
    },
    {
      id: "ep05", no: 5, type: "fix", audience: "all",
      title: "저장·불러오기가\n안 될 때 해결하기",
      youtube: "", duration: "",
      summary: "작업이 저장되지 않거나 패키지 파일을 불러오지 못할 때 확인할 순서를 안내합니다.",
      toc: ["저장이 안 될 때 확인할 것", "패키지 파일 불러오기 오류", "백업 파일로 복구하기"],
      files: []
    },
    {
      id: "ep06", no: 6, type: "fix", audience: "all",
      title: "로그인·설치 문제\n한 번에 해결하기",
      youtube: "", duration: "",
      summary: "수업 첫날 자주 생기는 계정 로그인과 프로그램 설치 문제를 빠르게 해결합니다.",
      toc: ["계정 로그인이 안 될 때", "설치·업데이트 오류 해결하기"],
      files: []
    },
    {
      id: "ep07", no: 7, type: "game", audience: "all",
      title: "캐릭터 크기를 조절하여\n거인국/소인국 만들기",
      youtube: "", duration: "",
      summary: "TransformComponent의 Scale 값을 바꿔 캐릭터를 3배로 키우고 0.5배로 줄여 봅니다.",
      toc: ["캐릭터 3배로 키우기", "캐릭터 0.5배로 줄이기"],
      files: [
        { name: "거인국/소인국 예제 파일 (샘플)", path: "files/ep07/scale-example-sample.txt", size: "1KB" }
      ]
    },
    {
      id: "ep08", no: 8, type: "game", audience: "all",
      title: "트랩 이미지 바꾸고\n함정 맵 만들기",
      youtube: "", duration: "",
      summary: "트랩 오브젝트의 이미지를 바꾸고 배치해 도전 요소가 있는 함정 맵을 만듭니다.",
      toc: ["트랩 이미지 변경하기", "함정 구간 배치하기", "난이도 조절하기"],
      files: []
    },
    {
      id: "ep09", no: 9, type: "game", audience: "all",
      title: "완성한 게임\n친구에게 공유하기",
      youtube: "", duration: "",
      summary: "완성한 월드를 점검하고 친구들이 플레이할 수 있도록 공유하는 방법을 배웁니다.",
      toc: ["공유 전 최종 점검", "월드 공유 설정하기"],
      files: []
    }
  ]
};
