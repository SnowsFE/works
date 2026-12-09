/* ===================================================
   프로젝트 통합 데이터 파일
   - Projects.jsx (카드 목록) + ProjectDetail.jsx (상세)
   가 모두 이 파일에서 import해 단일 출처를 유지합니다.
=================================================== */

import { typesetDeep } from "./typeset";

const projectsData = [
  /* ─────────────────────────────────────────────── */
  /*  id: 1 — 한국교육평가원                         */
  /* ─────────────────────────────────────────────── */
  {
    id: 1,
    /* 카드 목록 뷰 필드 */
    img: "/media/card-kedu.webp", /* 카드용 — 원본 point-wallet-pc.png에서 포인트 배너 · 내역 부분만 원래 해상도로 잘라 냄 */
    /* 카드 이미지를 원본 대표 화면의 어디서 잘라 냈는지 — 상세 화면 맨 위 이미지를 누르면 확대 창이 이 자리에서 원본 전체로 펼쳐지고, 닫으면 다시 이 자리로 돌아온다 */
    imgCrop: [320, 128],
    github: null,
    live: null,
    desc: "레거시 ASP로 운영되는 4개 교육원 실서비스에서 포인트 시스템 설계 · 쿼리 최적화 · 채용 API 배치 풀스택 담당",
    /* 메인 카드 맨 위 작은 글씨 — 재직 · 개인 구분, 뒤에 period가 붙는다 */
    cardKind: "재직",
    /* 메인 카드 제목 아래 한 줄 — 성과 숫자보다 먼저 무슨 서비스인지 */
    cardIntro: "180개 과정을 운영하는 자격증 교육 서비스",
    /* 메인 카드 2줄 요약 */
    cardPoints: [
      "포인트 시스템 설계 · 4개 교육원 동시 오픈 · 수강생 약 1만 명 포인트 지급",
      "게시판 목록 7~8초 → 1~2초 · 채용 공고 API 배치 자동화",
    ],
    stack: ["Classic ASP", "MSSQL", "사람인 REST API", "Windows Scheduler", "JavaScript"],

    /* 상세 뷰 필드 */
    title: "한국교육평가원",
    period: "2024.12 ~ 현재",
    tagline:
      "레거시 ASP · MSSQL 4개 교육원 실서비스의 포인트 시스템 · 쿼리 최적화 · API 배치 자동화",
    /* 상단 핵심 성과 한 줄 */
    highlight: "학습 리워드 '열정 포인트' 11월\u00a030일\u00a000시 4개 교육원 동시 오픈 · 기존 수강생 약 1만 명에게 포인트 일괄 지급",
    role: "풀스택 개발 · DB 설계 · 성능 최적화",
    environment: "Classic ASP · MSSQL",
    scale: "4개 교육원 · 180개 과정 · 실사용자 대상",
    background: "교육원마다 DB가 따로인 오래된 시스템에, 실제 회원이 쓰는 중에 새 기능 추가",

    /* Overview 탭 — 대표 화면 · 내가 한 일 TOP 3 · 배운 점 (배경은 맨 위 역할 · 환경 · 규모 옆 한 줄) */
    overview: {
      cover: {
        title: "열정 통장 · 2026.11 오픈",
        rows: [
          [
            { src: "/media/point-wallet-pc.png", size: [1600, 763], caption: "PC 열정 통장 - 내역마다 유효기간과 잔여 포인트, 오른쪽에 사용 조건 · 환불 규정 안내" },
            { src: "/media/point-wallet-mobile.png", size: [356, 797], caption: "모바일 열정 통장" },
          ],
        ],
      },
      /* 핵심 작업 TOP 3 — 한 일과 그 결과 숫자를 카드 한 장에 */
      topWorks: [
        {
          tab: "point",
          value: "약 1만 명",
          valueLabel: "기존 수강생 포인트 일괄 지급",
          title: "열정 포인트 - 설계부터 4개 교육원 동시 오픈까지",
          desc: "잔액 숫자 하나 대신 적립을 1건씩 쌓아 소멸 · 사용 · 회수를 모두 추적. 중복 지급 · 동시 사용은 DB 제약으로 차단.",
        },
        {
          tab: "board",
          value: "5배",
          valueLabel: "게시판 목록 7~8초 → 1~2초",
          title: "1:1 게시판 재설계 · 쿼리 최적화",
          desc: "구 · 신 게시판 조회와 건수 조회를 쿼리 하나로 합치고 필터용 복합 인덱스 2개 추가. 에디터도 라이브러리 없이 직접 구현.",
        },
        {
          tab: "automation",
          value: "1시간",
          valueLabel: "채용 공고 자동 갱신 주기 · 전에는 수동",
          title: "취업정보센터 배치 자동화",
          desc: "사람인 API로 채용 공고를 자동 수집.\n12개 직무 × 하루 24회 = 288회 · API\u00a0한도\u00a0500회\u00a0이내.\n교육원 4곳이 코드 하나를 공유.",
        },
      ],
    },

    /* 배운 점 — 탭 id별로 해당 탭 맨 아래에 표시 */
    lessons: {
      point: [
        "처음 기획은 회원마다 \"보유 5,200P\" 같은 숫자 하나만 저장하는 방식이었다. 그런데 포인트마다 소멸일이 다르고 결제에 쓰이거나 과정 취소로 회수되기도 해서, 숫자 하나로는 언제 들어와 어디에 쓰였는지 알 수 없었다. 받을 때마다 한 건씩 기록하는 구조로 바꾸고, 각 교육원 담당자에게도 \"포인트는 건별로 쌓이고 먼저 받은 것부터 쓰인다\"는 흐름을 관리자 화면의 내역과 함께 설명했다. 덕분에 \"왜 이 금액이에요?\" 같은 회원 문의에 담당자가 내역을 보고 직접 답할 수 있게 됐다.",
        "포인트를 두 번 주지 않으려고 처음엔 코드에서 \"이미 받았는지\"를 먼저 확인했다. 그런데 같은 강의 완료 요청이 거의 동시에 두 번 오면, 두 요청 모두 확인하는 순간에는 \"아직 안 받음\"이라 둘 다 지급될 수 있었다. 그래서 DB에 \"같은 사람이 같은 이유로 받는 포인트는 한 번만 저장\" 규칙을 걸어, 코드가 놓쳐도 DB가 막게 했다.",
      ],
      pointPay: [
        "차감 · 확정 · 반환 3단계 자체는 어렵지 않았다. 까다로웠던 건 가상계좌였다. 입금 전까지는 결제가 끝난 게 아니라서, 포인트를 언제 확정하고 입금하지 않으면 언제 되돌릴지 정하기가 어려웠다. 입금\u00a0기한(결제일\u00a0+\u00a03일\u00a023:59:59)까지는 보류를 유지해 그 안에 입금되면 확정하고, 기한 + 2시간이 지나도 입금이 없으면 포인트를 되돌리는 규칙으로 정리하니 흐름이 깔끔해졌다.",
        "결제 테스트 중 포인트를 적용하고 뒤로가기를 눌렀더니, 결제를 하지 않았는데도 포인트가 계속 묶여 있었다. 뒤로가기나 페이지 이탈이 생기면 잡아 둔 포인트를 바로 풀어 주도록 예외 처리를 넣었다. 이 일로 결제와 포인트는 한 묶음이라 늘 같은 결과로 끝나야 한다는 걸 느꼈다. 포인트 차감을 결제 대행사로 넘기기 전에 끝내고 최종 금액만 넘기면 문제를 훨씬 단순하게 풀 수 있다는 것도 알게 됐다.",
      ],
      board: [
        "느린 원인을 찾으려고 구버전 게시판 쿼리의 실행 계획을 보고, 직접 돌려 보며 하나씩 테스트했다. 인덱스를 제대로 쓰지 못하는 조회와 필요 이상으로 여러 번 합치는 쿼리가 문제였다.",
        "에디터를 라이브러리 없이 직접 만들어 보니, 필요한 기능을 자유롭게 붙일 수 있고 편집기가 안에서 어떻게 동작하는지도 이해하게 됐다. 가장 애먹은 건 되돌리기 · 다시 실행이었다. 서식이 어떤 순서로 씌워졌는지 따라가야 해서 버그가 많았다.",
      ],
      automation: [
        "사람인 API는 하루 호출 한도가 500회라, 1분마다 부르면 하루를 버티지 못한다. 공고를 직무별 · 과정별로 비슷한 것끼리 묶어 12개 카테고리로 모으고, 카테고리마다 1시간에 한 번만 부르도록 주기를 거꾸로 계산했다. 교육원 4곳이 코드 하나를 같이 쓰게 만든 것도 같은 이유였다. 교육원마다 따로 부르면 한도를 금방 넘기 때문이다.",
      ],
      rollout: [
        "오래된 시스템이라 새로 짜고 싶을 때가 많았다. 하지만 실제 회원이 쓰는 서비스라, 기존 테이블 · 데이터는 그대로 두고 없는 것만 추가하는 방식으로 4곳에 이식했다. 고치는 것보다 건드리지 않는 쪽이 더 안전할 때가 많다는 걸 배웠다.",
      ],
    },

    /* ── 열정 포인트: 원장 설계 ── */
    pointSystem: {
      /* 탭 맨 위 핵심 블록 — 흐름 · 설계 · 결과 · 트러블슈팅. 기존 설계 · 배운 점 문구에서만 뽑았다 */
      core: {
        flow: [
          ["play", "영상 95% 시청"],
          ["shieldCheck", "적립 조건 확인"],
          ["database", "적립 1건 기록"],
          ["bell", "내역 · 알림 저장"],
          ["check", "적립 모달 표시"],
        ],
        design: [
          ["lock", "중복 지급 두 겹 차단", "잠금 안에서 1차 확인\n동시 요청은 DB가 2차 차단"],
          ["layers", "잔액 = 적립\u00a0건별 남은 금액의 합", "적립 1건마다 소멸일 보유\n잔액을 따로 저장하지 않아 어긋날 값 없음"],
          ["shieldMinus", "음수 잔액 방지", "남은 금액이 충분할 때만 차감\nDB 제약으로 한 번 더 차단"],
        ],
        results: [
          ["잔액 점검 배치 없이 운영", "사용 · 회수 · 소멸 이력이 건별로 남음"],
          ["포인트가 안 들어온 이유 바로 확인", "실패도 결과 코드로 기록"],
          ["정책 변경은 관리자 화면에서", "적립 금액 · 결제 한도를 코드 수정 없이 변경"],
        ],
        trouble: {
          title: "동시 요청 중복 지급",
          cause: "같은 강의 완료 요청이 거의 동시에 두 번 오면 둘 다 미지급으로 확인",
          fix: "같은 사람 · 같은 이유 포인트는 한 번만 저장되도록 DB 규칙 추가",
        },
      },
      intro:
        "강의 · 시험 · 앱 사용으로 포인트를 쌓아 자격증 결제에 쓰는 리워드 시스템이다. 무료 3과정 수강 · 합격으로 받는 4,200P와 앱 첫 로그인 1,000P를 합치면 5,200P로, 최소 사용 조건 5,000P를 넘겨 무료 수강이 첫 결제로 이어진다. 2026년 10월부터 12월까지, 엑셀 16시트 분량의 기획 명세를 받아 설계부터 4개 교육원 오픈 · 운영까지 맡았다.",
      issue: {
        label: "잔액 컬럼 하나로는 설명할 수 없는 포인트",
        desc: "기획은 회원 테이블에 잔액 컬럼 하나. 적립마다 다른 소멸일, 결제 사용분, 회수 대상을 추적할 수 없고 정합성 점검도 따로 필요.",
      },
      solution:
        "잔액을 저장하지 않고 적립 1건마다 남은 금액을 따로 남겨, 그 합으로 계산하도록 바꿨다. 모든 적립은 RW_Grant 함수 하나로 처리하고, 중복 지급은 유니크 인덱스, 동시 사용은 회원 단위 잠금으로 막았다. 사용 · 회수 · 소멸 이력이 적립\u00a0건별로 남아 잔액 캐시 · 점검 배치가 필요 없다.",
      stats: [
        { value: "11", label: "포인트 테이블" },
        { value: "1", label: "모든 적립이 거치는 함수" },
        { value: "365일", label: "적립\u00a0건별 유효기간" },
        { value: "0", label: "잔액 저장 테이블", highlight: true },
      ],
      scope: [
        ["적립", "강의 · 시험 · 앱", "차시 완료 과정 합계 700P · 시험 합격 2급 300P / 1급 400P · 앱 첫 로그인 1,000P · 관리자 지급"],
        ["사용", "자격증 결제", "카드 · 계좌이체 · 가상계좌 · 선납. 설정한 단위 · 최소 · 최대 안에서 직접 입력"],
        ["소멸", "적립일 + 365일", "교육원마다 따로 등록한 배치가 매일 13시에 처리, 소멸 90일 전 앱 푸시 1회"],
        ["과정 변경", "반배정 · 취소", "이전 과정 적립분 회수, 돌아오면 복구. 소멸일은 처음 적립일 기준 유지"],
        ["환불", "주문 삭제 연동", "사용 포인트는 정책상 복구하지 않음. 설정 스위치로 다시 켤 수 있음"],
        ["알림", "알림함 · 앱 푸시", "내역 1줄 = 알림 1건. 적립 직후 바로 발송하고 놓친 건은 매분 크론이 보완"],
        ["관리자", "운영 화면", "회원별 지급 · 회수, 포인트 설정, 소멸 내역, 실시간 현황, 오픈 일괄 지급 · 취소"],
      ],
      earnFlow: [
        { label: "진도 저장", text: "영상 95% 도달" },
        { label: "적립 호출", text: "rw_chapter_grant" },
        { label: "검증 · 지급", text: "RW_Grant" },
        { label: "적립 내역", text: "tblPointLot" },
        { label: "내역 · 알림", text: "tblPointHistory" },
        { label: "화면", text: "플레이어 모달 +NP" },
      ],
      design: [
        {
          label: "잔액 = 적립\u00a0건별 남은 금액의 합",
          desc: "적립 1건마다 남은 금액 · 소멸일 보유.\n잔액을 따로 저장하지 않아 어긋날 값이 없음. 금액은 상대 계산으로만 바꾸고 이력은 삭제하지 않음.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "중복 지급은 두 겹으로 막는다",
          desc: "중복 방지 키 = 아이디|이벤트|대상, 대상은 과정-차시 · 과정-급수 · APP.\n잠금 안에서 1차 확인, 동시 요청은 유니크 인덱스가 2차 차단하고 DUP로 기록.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "회원 단위 잠금",
          desc: "sp_getapplock으로 회원 단위 잠금, 최대 10초 대기. 적립 · 사용 · 회수가 순서대로 처리됨.\n적립\u00a0건은 UPDLOCK · ROWLOCK으로 읽어 동시 결제 두 건의 이중 사용 차단.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "음수 잔액이 생기지 않게",
          desc: "남은 금액이 충분할 때만 차감하고, 바뀐 행이 1개가 아니면 롤백.\n0 ≤ 남은 금액 ≤ 적립액을 CHECK 제약으로 걸어 DB 단에서도 음수 차단.",
          accent: "rgba(190,120,255,0.3)",
        },
      ],
      designMore: [
        {
          label: "적립 경로는 RW_Grant 하나",
          desc: "강의 · 시험 · 앱 · 관리자 · 일괄 지급이 모두 같은 함수를 지나 검증을 한곳에서 처리.\n지급이 실패해도 진도 · 채점에는 영향 없고, 놓친 차시는 다음 진입 때 보완 지급.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "실패도 이유와 함께 남긴다",
          desc: "성공 · 실패 모두 tblRewardLog에 결과 코드로 기록, 실패 시 롤백.\n포인트가 안 들어온 이유를 DUP · NO_POLICY · ENDED 코드로 바로 확인.",
          accent: "rgba(100,160,255,0.25)",
        },
        {
          label: "소멸일은 날짜로 끊는다",
          desc: "소멸일은 적립일 + 365일 23:59.\n교육원별 소멸 배치가 매일 13시에 돌고, 소멸 90일 전 앱 푸시 1회 발송.",
          accent: "rgba(255,160,60,0.25)",
        },
        {
          label: "바뀔 정책은 설정값으로",
          desc: "적립 금액 · 결제 한도 · 환불 복구 여부를 tblPointConfig로 분리.\n정책이 바뀌어도 코드 수정 없이 관리자 화면에서 변경, 변경 이력 보존.",
          accent: "rgba(0,242,96,0.25)",
        },
      ],
      tables: {
        lot: {
          name: "tblPointLot",
          role: "적립 내역",
          cols: "1.2fr 0.95fr 1.6fr",
          rows: [
            ["pl_lotId", "BIGINT · PK", "적립 1건 = 1행"],
            ["pl_userId", "VARCHAR(30)", "회원 · 회원+상태 복합 인덱스"],
            ["pl_eventType", "VARCHAR(20)", "CHAPTER · EXAM · APP_INSTALL · ADMIN 등"],
            ["pl_refKey", "VARCHAR(100)", "과정코드-차시 · 과정코드-급수 · APP"],
            ["pl_idemKey", "VARCHAR(160)", "아이디|이벤트|대상 · UNIQUE"],
            ["pl_amount", "INT", "처음 적립된 금액"],
            ["pl_remain", "INT", "남은 금액 · CHECK 0 ~ 적립액"],
            ["pl_earnedAt", "DATETIME", "적립 시각 · 차감 순서 기준"],
            ["pl_expireAt", "DATETIME", "소멸일 23:59 · 상태+소멸일 복합 인덱스"],
            ["pl_status", "VARCHAR(10)", "ACTIVE · USED · EXPIRED · REVOKED · CHANGED"],
            ["pl_notify90At", "DATETIME", "소멸 90일 전 알림 보낸 시각"],
            ["pl_batchRef", "VARCHAR(40)", "오픈 일괄 지급 회차 · 필터 인덱스"],
          ],
        },
        list: {
          name: "point tables",
          role: "교육원 DB마다 같은 구조",
          cols: "1.35fr 0.6fr 1.65fr",
          rows: [
            ["tblPointLot", "적립 내역", "적립 1건 = 1행, 잔액의 원본"],
            ["tblPointHistory", "내역", "회원이 보는 내역 1줄 = 알림 1건"],
            ["tblPointUse", "사용", "결제 1건 단위 · 보류 · 확정 · 해제 등 상태 8종"],
            ["tblPointUseDetail", "사용 상세", "어느 적립\u00a0건 · 어느 과정에서 빠졌는지"],
            ["tblRewardPolicy", "정책", "강의 유형별 차시 · 시험 급수 · 앱 적립액"],
            ["tblCourseType", "유형", "과정별 4 · 5 · 6주, 첫 적립 때 자동 등록"],
            ["tblPointConfig", "설정", "유효기간 · 결제 한도 · 기능 ON/OFF"],
            ["tblRewardLog", "로그", "지급 시도 전부, 실패 이유 포함"],
            ["tblAdminAudit", "감사", "관리자 지급 · 회수 기록"],
            ["tblPointReason", "사유", "지급 · 회수 사유 목록"],
            ["tblLecMoveLog", "이동", "관리자 반배정 기록"],
          ],
        },
      },
      removed: [
        ["잔액 캐시 테이블", "적립\u00a0건별 남은 금액 합", "어긋날 저장값 자체를 없앰"],
        ["정합성 점검 테이블 · 배치 · 화면", "삭제", "점검할 캐시가 없어짐"],
        ["푸시 대기열 · 템플릿 테이블", "내역에 발송 상태 칸 추가", "내역 1줄 = 알림 1건, 상태값으로 발송 관리"],
        ["오픈 전 완료 차시 목록", "오픈 일괄 지급", "오픈일에 정규 수강 중인 건만 한 번에 지급"],
        ["엑셀 업로드 일괄 지급", "조건 검색", "조건으로 대상을 골라 일괄 지급"],
      ],
      logs: {
        result: {
          name: "tblRewardLog",
          role: "지급 결과 코드",
          cols: "0.95fr 0.75fr 1.9fr",
          rows: [
            ["SUCCESS", "지급", "적립 · 내역 · 로그가 한 트랜잭션으로 들어감"],
            ["DUP", "중복", "이미 지급됨. 조회로 막았거나 동시 요청이 유니크 인덱스에 걸림"],
            ["NO_POLICY", "정책 없음", "과정 유형 · 차시 · 급수에 맞는 적립 정책이 없음"],
            ["NO_TARGET", "대상 없음", "탈퇴했거나 없는 회원"],
            ["ENDED", "기간 외", "연장수강 · 복습 기간 등 수강 기간이 아님"],
            ["INVALID", "입력 오류", "금액 0 이하, 알 수 없는 이벤트 등"],
            ["ERROR", "오류", "DB 오류 · 잠금 대기 시간 초과 · 회원 확인 오류"],
            ["EXCLUDED", "제외 회원", "로그도 남기지 않고 반환값으로만 쓴다"],
          ],
        },
        push: {
          name: "ph_pushYn",
          role: "앱 푸시 상태",
          cols: "0.6fr 1fr 1.9fr",
          rows: [
            ["NULL", "발송 대기", "적립 직후 바로 보내고, 놓친 건은 매분 크론이 보낸다"],
            ["P → Y", "발송 중 → 성공", "보낸 시각은 ph_pushAt"],
            ["R → Q", "실패 → 재시도 중", "재시도 예정으로 두었다가 다시 발송 · PUSH_R"],
            ["F", "최종 실패", "재시도도 실패한 건 · PUSH_F"],
            ["S", "건너뜀", "차감 내역 · 푸시 미동의 · 오픈 일괄 지급"],
            ["W", "동의 대기", "앱 첫 로그인 적립만. 24시간 안에 동의하면 발송, 지나면 S"],
          ],
        },
      },
      /* 화면 캡처 — size는 원본 [가로, 세로] (한 줄 안에서 높이를 맞추는 데 쓴다)
         회원 아이디 · 관리자 아이디 · 생년월일은 가렸다 */
      screens: {
        earn: {
          title: "적립 순간 - 강의 · 시험을 마치면 바로 뜨는 모달",
          rows: [
            [
              {
                src: "/media/point-player-pc.png",
                size: [1600, 761],
                caption: "PC 플레이어 · 12강 완료 +19P - 차시마다 관리자가 적은 문구가 함께 뜬다",
              },
              {
                src: "/media/point-player-mobile.png",
                size: [356, 793],
                caption: "모바일 · 9강 완료 +21P",
              },
            ],
            [
              {
                src: "/media/point-exam-modal-2.png",
                size: [980, 824],
                caption: "2급 시험 합격 +300P - 시험 결과 화면 위",
              },
              {
                src: "/media/point-exam-modal-1.png",
                size: [975, 823],
                caption: "1급 합격 +400P - 자격증 발급 안내 모달 위에 겹쳐 뜬다",
              },
            ],
          ],
        },
        wallet: {
          title: "열정 통장 - 학습자가 보는 잔액 · 내역",
          rows: [
            [
              {
                src: "/media/point-wallet-pc.png",
                size: [1600, 763],
                caption: "PC - 내역마다 유효기간과 잔여 포인트, 오른쪽에 사용 조건 · 유효 기간 · 환불 규정 안내",
              },
              {
                src: "/media/point-wallet-mobile.png",
                size: [356, 797],
                caption: "모바일 열정 통장",
              },
              {
                src: "/media/point-mypage-mobile.png",
                size: [353, 794],
                caption: "모바일 마이페이지 - 보유 포인트 · 안 읽은 알림 수",
              },
            ],
          ],
        },
        notify: {
          title: "앱 푸시 · 알림함 - 발송 상태가 실제로 남는 곳",
          rows: [
            [
              {
                src: "/media/point-push.jpg",
                size: [900, 1236],
                caption: "앱 푸시 - 시험 합격 적립",
              },
              {
                src: "/media/point-alarm-mobile.png",
                size: [357, 795],
                caption: "알림함 - 안 읽은 적립 알림",
              },
              {
                src: "/media/point-admin-member-push.png",
                size: [781, 663],
                caption: "관리자 회원 알림 - 앱 푸시 발송 완료 · 관리자 회수 건은 보내지 않음 · 알림함 읽음 여부",
              },
            ],
          ],
        },
        amount: {
          title: "적립 금액 설정 - 기준값과 맞는지 저장 전에 보여준다",
          rows: [
            [
              {
                src: "/media/point-admin-amount.png",
                size: [1600, 789],
                caption: "차시별 포인트 합이 기준값 700P와 맞는지 바로 표시",
              },
            ],
          ],
        },
        recall: {
          title: "회수 - 사라질 포인트를 먼저 보여주고, 회수한 적립은 내역에 남긴다",
          rows: [
            [
              {
                src: "/media/point-course-change.png",
                size: [546, 612],
                caption: "과정 변경 확인 - 이 과정에서 받은 포인트 중 아직 쓰지 않은 800P가 회수된다고 먼저 알린다",
              },
              {
                src: "/media/point-admin-member.png",
                size: [780, 661],
                caption: "관리자 회원 포인트 내역 - 회수한 적립은 지우지 않고 취소선으로 표시",
              },
            ],
          ],
        },
        admin: {
          title: "운영 화면 - 오늘의 적립 현황",
          rows: [
            [
              {
                src: "/media/point-admin-live.png",
                size: [1600, 768],
                caption: "포인트 현황 - 오늘 적립 건수 · 금액을 유형별로 나누고, 이력은 10초마다 새로고침 · 회원 정보 가림",
              },
            ],
          ],
        },
      },
      security: [
        {
          label: "관리자 권한 · 감사 기록",
          desc: "지급 · 회수 · 설정은 상위 관리자만 가능, 변경은 모두 감사 로그에 기록.",
          accent: "rgba(255, 80, 80, 0.5)",
        },
        {
          label: "적립 금액 기준값 검사",
          desc: "과정 700P · 2급 300P · 1급 400P · 앱 1,000P 기준값을 넘으면 화면 · 서버 양쪽에서 저장 차단.",
          accent: "rgba(255, 150, 50, 0.3)",
        },
        {
          label: "제외 회원 차단",
          desc: "평생교육이용권 회원 등 대상 외 회원은 적립 자체를 막고 결제 · 마이페이지 · 알림 노출도 차단.",
          accent: "rgba(0, 242, 96, 0.3)",
        },
      ],
    },

    /* ── 열정 포인트: 결제 사용 ── */
    pointPayment: {
      /* 탭 맨 위 핵심 블록 — 기존 문제 · 해결 · 단계 · 보안 문구에서만 뽑았다 */
      core: {
        flow: [
          ["coin", "포인트 적용"],
          ["lock", "잠금 안에서 잔액 재확인"],
          ["layers", "먼저 받은 포인트부터 보류"],
          ["window", "결제창 승인 · 입금 확인"],
          ["check", "사용 확정"],
        ],
        design: [
          ["undo", "보류 후 확정 · 반환", "적용하는 순간 미리 차감해 이중 사용 차단\n취소 · 창 닫기 · 승인 실패 시 바로 반환"],
          ["layers", "과정별로 나눠 차감", "과정마다 먼저 받은 포인트부터 사용\n먼저 소멸될 포인트를 먼저 써서 소멸 손실 최소"],
          ["shieldCheck", "금액은 서버가 다시 계산", "화면에서 온 금액은 쓰지 않고 다시 조회\n하나라도 어긋나면 전부 되돌림"],
        ],
        results: [
          ["부분 환불까지 정확히 되돌림", "차감 내역이 과정 단위로 남음"],
          ["결제 실패 · 이탈에도 포인트 유실 없음", "나가면 바로 반환 · 반환\u00a0요청이\u00a0빠져도 30분 뒤 자동 반환"],
          ["포인트 없는 결제도 같은 상태값으로 관리", "8가지 상태로 포인트 · 일반 결제 흐름 통합"],
        ],
        trouble: {
          title: "뒤로가기 후 묶여 있던 포인트",
          cause: "결제 테스트 중 뒤로가기를 누르면 결제 없이도 포인트가 보류된 채 남음",
          fix: "뒤로가기 · 이탈 시 보류한 포인트 바로 반환, 돌아온 화면도 미적용 상태로 복원",
        },
      },
      solution:
        "결제를 미리 차감하는 HOLD, 승인 뒤 확정하는 CONFIRMED, 실패 시 반환하는 RELEASED 3단계로 나눴다. 회원 잠금 안에서 잔액을 다시 확인하고, 과정별로 먼저 받은 적립\u00a0건부터 차감한다. 차감 내역이 적립\u00a0건 · 과정 단위로 남아 부분 환불도 정확히 되돌린다. 가상계좌는 기존 입금 통보 코드를 건드리지 않고, 매분 크론이 입금 완료된 주문은 확정 · 적립하고 기한 + 2시간이 지난 미입금 주문은 반환한다. 결제 없이 30분이 지난 보류도 같은 크론이 반환한다.",
      stats: [
        { value: "8", label: "결제 상태값" },
        { value: "4", label: "결제 수단" },
        { value: "1분 이내", label: "가상계좌 입금 후 포인트 확정" },
        { value: "즉시", label: "결제 없이 나가면 포인트 반환", highlight: true },
      ],
      screens: {
        checkout: {
          title: "결제 화면 - 적용을 누르는 순간 보류된다",
          max: "780px",
          rows: [
            [
              {
                src: "/media/point-checkout.png",
                size: [1020, 540],
                caption: "보유 포인트 · 최대 사용액을 보여주고, 적용하면 90,000원 → 85,000원처럼 최종 금액에 바로 반영",
              },
            ],
          ],
        },
        admin: {
          title: "통합 결제 관리 - 오픈 뒤 실제 결제",
          max: "780px",
          rows: [
            [
              {
                src: "/media/point-admin-payment.png",
                size: [1346, 162],
                caption: "90,000원 과정에 5,000P를 써서 85,000원 결제, 결제 금액 아래 사용 포인트 표시 · 회원 정보 열은 잘라냄",
              },
            ],
          ],
        },
        setting: {
          title: "포인트 기본 설정 - 결제 규칙은 관리자 설정값",
          rows: [
            [
              {
                src: "/media/point-admin-setting.png",
                size: [1600, 783],
                caption: "사용 단위 · 최소 사용 · 과정당 최대 5,000P · 카드 결제 대기 30분 등 설정, 항목별 최종 수정자 표시 · 관리자 아이디 가림",
              },
            ],
          ],
        },
      },
      phases: [
        {
          badge: "01 · HOLD",
          title: "적용하는 순간 보류",
          desc: "결제창이 열리기 전, 적용을 누르는 순간 잠금 안에서 잔액을 다시 계산하고 적립\u00a0건에서 미리 차감.\n보류된 포인트는 다른 결제에 쓸 수 없음.",
          accent: "rgba(255,160,60,0.6)",
        },
        {
          badge: "02 · CONFIRMED",
          title: "승인되면 확정",
          desc: "카드 · 계좌이체는 승인되면 바로 확정, 실패하면 반환.\n가상계좌 입금 기한은 결제일\u00a0+\u00a03일\u00a023:59:59.\n매분 크론이 입금된 건은 확정 · 적립, 기한\u00a0+\u00a02시간 지난 미입금 건은 반환.\n크론 전이라도 포인트 내역 · 관리자\u00a0회원\u00a0상세를 열면 바로 반영.",
          accent: "rgba(0,242,96,0.6)",
        },
        {
          badge: "03 · RELEASED",
          title: "나가면 바로 되돌림",
          desc: "취소 · 창 닫기 · 이탈 · 승인 실패 시 원래 적립\u00a0건으로 반환, 이탈 때는 sendBeacon으로 요청.\n요청이 빠져도 결제 화면 재진입 때, 늦어도\u00a0적용\u00a030분\u00a0뒤 매분\u00a0크론이\u00a0자동\u00a0반환.\n결제창 이동은 이탈로 보지 않고, bfcache로 돌아온 뒤로가기 화면도 미적용 상태로 복원.",
          accent: "rgba(100,160,255,0.6)",
        },
      ],
      states: {
        intro:
          "포인트를 안 쓴 결제도 0P로 1줄 남겨, 포인트 흐름 HOLD · CONFIRMED · RELEASED와 일반 결제 흐름 PAID · VBANK · FAIL을 한 상태값으로 관리한다.",
        lanes: [
          {
            label: "포인트 사용",
            steps: [
              { state: "READY" },
              { by: "포인트 적용", state: "HOLD" },
              { by: "승인 · 입금 확인", state: "CONFIRMED" },
              { by: "주문 삭제", state: "REFUNDED" },
            ],
            note: "카드 · 계좌이체는 승인 즉시, 가상계좌는 입금 후 1분 안에 확정.",
          },
          {
            label: "보류 해제",
            steps: [{ state: "HOLD" }, { by: "취소 · 이탈 · 실패", state: "RELEASED" }],
            note: "취소 · 창 닫기 · 이탈 · 승인 실패 · 결제\u00a0화면\u00a0재진입 · 결제\u00a0없이\u00a030분\u00a0경과 · 가상계좌 기한\u00a0+\u00a02시간 경과",
          },
          {
            label: "포인트 없이 결제",
            steps: [
              { state: "READY" },
              { by: "카드 · 이체 승인", state: "PAID" },
              { by: "주문 삭제", state: "REFUNDED" },
            ],
          },
          {
            label: "포인트 없이 가상계좌",
            steps: [
              { state: "READY" },
              { by: "가상계좌 발급", state: "VBANK" },
              { by: "입금 확인", state: "PAID" },
            ],
          },
          {
            label: "결제 실패",
            steps: [{ state: "READY" }, { by: "승인 실패 · 주문 연결 실패", state: "FAIL" }],
          },
        ],
        legend: [
          ["READY", "결제창만 연 주문"],
          ["HOLD", "포인트를 적립\u00a0건에서 미리 빼 둔 상태"],
          ["CONFIRMED", "포인트 사용 확정"],
          ["RELEASED", "빼 둔 포인트를 원래 적립\u00a0건으로 되돌림"],
          ["PAID", "포인트 없이 결제 완료"],
          ["VBANK", "포인트 없이 가상계좌 입금 대기"],
          ["FAIL", "포인트 없는 주문의 결제 실패"],
          ["REFUNDED", "주문 삭제 · 환불 처리됨"],
        ],
      },
      /* 동작 설명용 예시 — 과정별 차감액(take)은 [과정 A, 과정 B] 순서 */
      fifo: {
        intro:
          "결제 금액을 과정별로 나누고, 과정마다 소멸된 적립\u00a0건을 뺀 나머지 중 먼저 받은 것부터 차감한다. 먼저 소멸될 포인트를 먼저 써서 소멸 손실이 가장 적다.",
        note: "숫자는 동작 설명용 예시",
        aside:
          "과정 B만 환불되면 적립 3의 60P가 반환 대상. 환불 시 복구는 현재 꺼 두었고 설정으로 켤 수 있음.",
        courses: ["과정 A", "과정 B"],
        lots: [
          { id: 1, date: "11.30", event: "강의 차시", amount: 50, take: [50, 0] },
          { id: 2, date: "11.30", event: "강의 차시", amount: 50, take: [50, 0] },
          { id: 3, date: "12.01", event: "시험 합격", amount: 300, take: [20, 60] },
          { id: 4, date: "12.02", event: "앱 첫 로그인", amount: 1000, take: [0, 0] },
        ],
      },
      security: [
        {
          label: "결제 금액은 서버가 다시 계산",
          desc: "화면에서 온 금액은 쓰지 않고 DB에서 다시 조회. 승인 직전 금액 · 결제 수단이 다르면 승인 취소(망취소).",
          accent: "rgba(255, 80, 80, 0.5)",
        },
        {
          label: "사용 한도도 잠금 안에서 다시 계산",
          desc: "잔액 · 최대 사용액은 잠금 후 서버에서 계산, 초과 요청은 INVALID · INSUFFICIENT로 차단.",
          accent: "rgba(255, 80, 80, 0.4)",
        },
        {
          label: "하나라도 어긋나면 전부 되돌림",
          desc: "XACT_ABORT 트랜잭션으로 보류 · 차감 · 사용 상세를 함께 반영하거나 함께 취소. 배분 합계 불일치 · 차감 행 수 오류 시 롤백.",
          accent: "rgba(255, 150, 50, 0.4)",
        },
        {
          label: "환불 연동은 세 값이 모두 맞을 때만",
          desc: "통합 관리에서 주문 삭제 시 교육원 환불 API를 서버 간 호출, 교육원 · 아이디 · 거래번호가 모두 맞을 때만 처리.",
          accent: "rgba(255, 150, 50, 0.3)",
        },
        {
          label: "자동 반환은 승인 요청 전 보류만",
          desc: "재진입 · 30분 반환 모두 같은 규칙, 크론은 반환 직전에 한\u00a0번\u00a0더\u00a0확인.\n결제된 주문의 포인트가 되돌아가는 사고\u00a0방지.\n30분 넘게 머문 결제는 승인 직전에 막아 돈이 나가지 않음 · 만료\u00a0안내\u00a0후\u00a0다시\u00a0결제.",
          accent: "rgba(255, 150, 50, 0.3)",
        },
        {
          label: "예외 결제는 관리자 확인 기록",
          desc: "승인\u00a0후\u00a0포인트\u00a0확정\u00a0실패 · 승인\u00a0금액\u00a0불일치\u00a0·\n가상계좌 반환 뒤 늦은\u00a0입금은 지급 로그에 관리자 확인으로 남김.",
          accent: "rgba(255, 150, 50, 0.3)",
        },
      ],
    },

    /* ── 열정 포인트: 4개 교육원 이식 · 오픈 ── */
    pointRollout: {
      /* 탭 맨 위 핵심 블록 — 기존 진행 순서 · 오픈 방식 · 막혔던 것 문구에서만 뽑았다 */
      core: {
        flow: [
          ["calendar", "설계 확정", "10.23"],
          ["code", "기준 교육원 1곳 먼저 구현 · 테스트", "10.29 ~ 11.26"],
          ["migrate", "나머지 3개 교육원 이식", "11.27"],
          ["batch", "4곳 동시 공개", "11.30 00:00"],
          ["users", "기존 수강생 약 1만 명 포인트 지급", "오픈일"],
        ],
        design: [
          ["calendar", "날짜 조건으로 단계 공개", "테스트 계정 1개 → 3개 → 전체 순으로 자동 공개\n공개 조건을 사이트마다 파일 14개 · 15군데에 삽입"],
          ["users", "오픈 일괄 지급 · 회차 단위 취소", "약 1만 명을 20명씩 나눠 지급 · 푸시는 미발송\n다시 실행해도 받은 건은 건너뛰고, 회차 단위로 취소"],
          ["database", "여러 번 실행해도 안전한 설치", "테이블 · 데이터는 없을 때만 생성, 삭제 구문 미사용\n이식 후 4개 교육원 DB 구조 일치 확인"],
        ],
        results: [
          ["11월\u00a030일\u00a000시 4개 교육원 동시 오픈", "올리는 즉시 반영되는 환경에서 공개 시점 예약"],
          ["나머지 3개 교육원 이식 하루 만에 완료", "기존 테이블 · 데이터는 그대로 두고 없는 것만 추가"],
          ["기존 수강생 약 1만 명 포인트 일괄 지급", "오픈 전 수강 · 합격분을 오픈일에 한 번에 지급"],
        ],
        trouble: {
          title: "EUC-KR · UTF-8 혼재",
          cause: "EUC-KR 파일이 UTF-8로 바뀌며 한글 깨짐",
          fix: "원래 인코딩으로 복원하고 UTF-8 예외 목록 관리, 인코딩이 다른 include 파일은 따로 실행",
        },
      },
      issue: {
        label: "같은 기능을 서로 다른 4개 사이트에",
        desc: "교육원마다 DB · 원본 파일 · 관리자 폴더가 조금씩 다르고, 인코딩도 EUC-KR · UTF-8이 섞여 있음. 이 상태로 4곳을 동시에 오픈해야 했다.",
      },
      solution:
        "기준 교육원(국제자격검정원)에서 먼저 만들고 검증한 뒤 나머지 3곳으로 옮겼다. 파일을 올리는 즉시 실서비스에 반영되는 환경이라 날짜 조건으로 공개 시점을 미리 걸어, 11월\u00a030일\u00a000시에 4곳이 동시에 열렸다.",
      stats: [
        { value: "4", label: "교육원 동시 오픈" },
        { value: "1일", label: "3개 교육원 이식 기간" },
        { value: "3단계", label: "테스트 계정부터 단계별 자동 공개" },
        { value: "약 1만 명", label: "기존 수강생 포인트 일괄 지급", highlight: true },
      ],
      flowSteps: [
        { label: "10.23", text: "설계 확정" },
        { label: "10.29 ~ 11.26", text: "기준 교육원 1곳 먼저 구현 · 테스트" },
        { label: "11.26", text: "이식 준비 · 단계 공개" },
        { label: "11.27", text: "나머지 3개 교육원 이식" },
        { label: "11.30 00:00", text: "4개 교육원 동시 공개" },
        { label: "12.01 ~", text: "운영 보완" },
      ],
      sites: [
        { domain: "ili.or.kr", name: "국제자격검정원", color: "#5577d4", note: "기준 사이트 · 먼저 구현" },
        { domain: "kpcp.co.kr", name: "한국능률교육평가원", color: "#d95f6e", note: "11.27 첫 번째 이식" },
        { domain: "lei.or.kr", name: "사회교육중앙회", color: "#3aafc8", note: "11.27 두 번째 이식" },
        { domain: "kpei.co.kr", name: "한국심리교육협회", color: "#c47a3a", note: "11.27 세 번째 이식" },
      ],
      screens: {
        openBatch: {
          title: "오픈 일괄 지급 화면 - 실행과 회차 취소",
          max: "640px",
          rows: [
            [
              {
                src: "/media/point-admin-open-batch.png",
                size: [782, 531],
                caption: "오픈 일괄 지급 - 교육원 1곳 2,018명, 4곳 합계 약 1만 명. 다시 실행해도 받은 건은 건너뛰고, 회차 단위 취소 가능",
              },
            ],
          ],
        },
      },
      strategy: [
        {
          label: "날짜 조건으로 단계 공개",
          desc: "파일마다 날짜 조건을 넣어 테스트 계정 1개 → 11.27 3개 → 11.30 전체 순으로 자동 공개.\n사이트마다 파일 14개, 15군데에 적용.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "여러 번 실행해도 안전한 설치 SQL",
          desc: "테이블 · 데이터는 IF NOT EXISTS로 없을 때만 생성, DROP · DELETE 미사용.\n이식 후 구조 대조 SQL로 4개 교육원 DB 스키마 일치 확인.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "오픈 일괄 지급과 회차 단위 취소",
          desc: "오픈 전 수강 · 합격분을 정규 수강생 약 1만 명에게 20명씩 일괄 지급, 푸시는 미발송.\n회차 취소는 쓰지 않은 적립\u00a0건만 삭제하고, 재실행 가능.",
          accent: "rgba(255,80,80,0.3)",
        },
      ],
      troubles: [
        {
          label: "EUC-KR · UTF-8 혼재",
          desc: "EUC-KR 파일이 UTF-8로 바뀌며 한글 깨짐 → 원래 인코딩으로 복원하고 UTF-8 예외 목록 관리.\n인코딩이 다른 include는 Server.Execute로 분리 실행.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "include 이중 정의 · 오류 처리 범위",
          desc: "include 중복으로 이름 재정의 오류 → ExecuteGlobal로 한 번만 정의.\ninclude 안의 On Error GoTo 0이 페이지 전체 오류 처리를 끄던 문제는 함수 안으로 한정.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "ADO 트랜잭션 대신 SQL 트랜잭션",
          desc: "ADO BeginTrans가 Classic ASP에서 트랜잭션 모드 오류 발생.\nSQL 안의 BEGIN TRAN ~ COMMIT으로 옮기고 잠금도 같은 트랜잭션에서 획득.",
          accent: "rgba(190,120,255,0.3)",
        },
      ],
    },

    architecture: {
      screenshot: "/media/course-detail.jpg",
      screenshotCaption: "과정 상세 페이지 - 강의 · 자격증 · 결제 · 교육원 DB 4개를 한 화면으로",
      solution:
        "외래키 없는 4개 DB를 Cross DB JOIN으로 묶고, DB마다 다른 과정명 키는 REPLACE로 정규화했다. 스키마 변경 없이 쿼리 하나로 과정 상세를 조합한다.",
      issue: {
        label: "4개 DB 분산 구조",
        desc: "강의 · 자격증 · 결제 · 교육원 DB가 분리된 외래키 없는 레거시",
      },
      tables: [
        {
          name: "GtblLectureInfo",
          role: "강의 기본 정보",
          fields: ["lec_lecName", "lec_lecIntro", "lec_tutorName"],
          isMain: true,
          section: "개요 / 교수소개",
        },
        {
          name: "tblnumber",
          role: "누적 수강생",
          fields: ["lnum"],
          join: "LEFT JOIN",
          joinKey: "lec_lecName",
          section: "과정 헤더",
        },
        {
          name: "GtblLicenseInfo",
          role: "협회 · 자격증 정보",
          fields: ["li_manage", "li_manageNum", "li_profit"],
          join: "LEFT JOIN",
          joinKey: "license DB 크로스",
          section: "과정정보",
        },
        {
          name: "tblTeacherQnA",
          role: "강사 Q&A",
          fields: ["tqa_q1~10", "tqa_a1~10"],
          join: "LEFT JOIN",
          joinKey: "lei DB 크로스",
          section: "과정 Q&A",
        },
      ],
    },

    queryEngineering: {
      issue: {
        label: "게시판 응답 7~8초",
        desc: "구 · 신 게시판 이원화 + COUNT 쿼리 분리로 목록 7~8초, 검색 15초 이상.",
      },
      solution:
        "두 게시판을 CTE + UNION ALL로 합치고, ROW_NUMBER · COUNT(*) OVER()로 데이터와 건수를 한 번에 가져왔다. '오후 8:50:20'처럼 글자로 저장된 VARCHAR 날짜는 24시간 형식으로 파싱해 정렬했다. 목록 7~8초 → 1~2초.",
      techniques: [
        {
          label: "CTE + UNION ALL",
          desc: "구 · 신 게시판 테이블을 WITH 절 안에서 통합, 쿼리 2번 → 1번.",
        },
        {
          label: "VARCHAR DateTime 파싱",
          desc: "\"오후 8:50:20\" 형식의 VARCHAR 날짜를 CASE WHEN + CHARINDEX + SUBSTRING으로 24시간 포맷 변환해 정렬.",
        },
        {
          label: "ROW_NUMBER() 페이징",
          desc: "ROW_NUMBER()로 페이징 · OFFSET-FETCH 없는 레거시에서도 동작.",
        },
        {
          label: "COUNT(*) OVER() 인라인 집계",
          desc: "COUNT(*) OVER()로 별도 COUNT 쿼리 없이 데이터와 총 건수를 함께 반환.",
        },
        {
          label: "NOLOCK + 복합 인덱스",
          desc: "읽기 전용 목록에 WITH(NOLOCK), 필터용 복합 인덱스 2개 추가.",
        },
      ],
      codeBlock: `-- 구 · 신 게시판을 하나로 합친 뒤 목록과 전체 건수를 한 번에 가져온다
WITH BoardCTE AS (
  SELECT idx, title, write_date FROM old_board WITH(NOLOCK)
  UNION ALL
  SELECT idx, title, parsed_date AS write_date  -- '오후 8:50:20' → 24시간 형식
  FROM new_board WITH(NOLOCK)
),
Paged AS (
  SELECT *,
    ROW_NUMBER() OVER (ORDER BY write_date DESC) AS rn,
    COUNT(*) OVER () AS total_cnt
  FROM BoardCTE
)
SELECT * FROM Paged WHERE rn BETWEEN :from AND :to`,
    },

    boardSystem: {
      /* 탭 맨 위 핵심 블록 — 기존 쿼리 기법 · 게시판 · 보안 문구에서만 뽑았다 */
      core: {
        flow: [
          ["layers", "구 · 신 게시판 합치기"],
          ["calendar", "날짜 형식 통일"],
          ["search", "정렬 · 페이지 나누기"],
          ["database", "건수까지 한 번에 조회"],
          ["speed", "목록 1~2초"],
        ],
        design: [
          ["layers", "쿼리 2번 → 1번", "구 · 신 게시판을 쿼리 안에서 통합\n목록과 전체 건수도 한 번에 반환"],
          ["calendar", "글자로 저장된 날짜 정렬", "\"오후 8:50:20\" 형식을 24시간 형식으로 변환\n오래된 DB에서도 동작하는 페이징"],
          ["lock", "작성자만 보는 글", "남의 글 주소로 직접 접근 차단\n답변이 달린 글은 수정 · 삭제 잠금"],
        ],
        results: [
          ["목록 7~8초 → 1~2초", "두 번 하던 조회를 한 번으로 통합"],
          ["검색 15초 이상 → 1~2초", "필터용 복합 인덱스 2개 추가"],
          ["구 게시글 하위 호환", "신 · 구 글을 한 목록에 함께 표시"],
        ],
        trouble: {
          title: "외부 에디터 충돌",
          cause: "외부 에디터가 레거시 ASP와 충돌",
          fix: "에디터 · 이미지 업로드를 라이브러리 없이 직접 구현, 드래그앤드롭 · 붙여넣기 지원",
        },
      },
      background:
        "텍스트만 되던 1:1 게시판을 화면 · 관리자 · 쿼리까지 다시 만들었다. 외부 에디터는 레거시 ASP와 충돌해 contentEditable + XHR로 에디터 · 이미지 업로드를 직접 구현했다.",
      screenshots: [
        {
          src: "/media/board-write.png",
          caption: "새 글 작성 - 리치 에디터 + 글목록 패널",
        },
        {
          src: "/media/board-editor.png",
          caption: "에디터 동작 - 서식·이미지 첨부·글자 수 카운트",
        },
      ],
      editor: [
        {
          label: "라이브러리 없는 리치 에디터",
          desc: "외부 에디터 없이 contentEditable + execCommand로 구현. 글꼴 · 크기 · 색상 · 정렬 · 표 삽입 지원.",
        },
        {
          label: "이미지 업로드 파이프라인 - 핵심 신규 기능",
          desc: "이미지 첨부는 2MB · 최대 2개로 사전 검증 후 XHR 비동기 업로드.\n드래그앤드롭 · 붙여넣기도 같은 흐름으로 처리.",
        },
      ],
      legacyIntegration:
        "구 게시글도 새 화면에서 그대로 열리도록 하위 호환 처리. 신 · 구 글이 한 목록에 함께 보이고, 댓글도 각각 조회.",
      security: [
        {
          label: "파라미터화 쿼리 - SQL Injection 방어",
          desc: "모든 INSERT · UPDATE · DELETE를 파라미터 바인딩으로 처리해 SQL 인젝션 차단.",
          accent: "rgba(255, 80, 80, 0.5)",
        },
        {
          label: "작성자 전용 접근 제어",
          desc: "작성자와 세션을 서버에서 비교해 남의 글 URL 직접 접근 차단.",
          accent: "rgba(255, 80, 80, 0.4)",
        },
        {
          label: "답변 존재 시 수정·삭제 잠금",
          desc: "관리자 답변이 달린 글은 서버에서 수정 · 삭제 차단, 화면에서도 버튼 숨김.",
          accent: "rgba(255, 150, 50, 0.4)",
        },
      ],
    },

    popupSystem: {
      /* 탭 맨 위 핵심 블록 — 기존 팝업 · 답변 템플릿 문구에서만 뽑았다 */
      core: {
        design: [
          ["calendar", "기간 예약 노출", "시작 · 종료일 조건으로 자동 노출 · 만료\n켜고 끄기는 새로고침 없이 바로 반영"],
          ["chart", "클릭 기록 분리", "클릭은 로그에 따로 쌓아 기간별 집계\n카운트 컬럼은 조회용 캐시"],
          ["copy", "자주 쓰는 답변 클릭 복사", "카테고리별 저장 · 클릭 한 번 복사\n배송일은 실제 날짜로 자동 치환"],
        ],
        results: [
          ["코드 수정 없이 팝업 운영", "PC · 모바일 이미지 분리 업로드 · 노출 기간 설정"],
          ["답변 문구 통일", "인라인 편집 · 권한별 수정 제한 · 소프트 삭제"],
        ],
        trouble: {
          title: "팝업 운영 구조 부재",
          cause: "새 과정마다 HTML을 직접 수정, 노출 기간 · 클릭 집계 불가",
          fix: "관리 화면으로 바꿔 코드 수정 없이 등록 · 노출 기간 · 활성화 관리",
        },
      },
      solution:
        "팝업을 DB 기반 관리 화면으로 바꿔 코드 수정 없이 등록 · 노출 기간 · 활성화를 관리한다. 클릭은 로그 테이블에 따로 쌓아 기간별 집계가 가능하다.",
      features: [
        {
          label: "기간 기반 노출 쿼리",
          desc: "시작 · 종료일 조건으로 지정 시간에 자동 노출 · 만료.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "클릭 로그 분리 설계",
          desc: "클릭은 tblPopupLog에 따로 적재, 카운트 컬럼은 조회용 캐시.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "AJAX 상태 토글",
          desc: "XHR로 새로고침 없이 활성/비활성 즉시 반영.",
          accent: "rgba(0,242,96,0.3)",
        },
      ],
      screenshots: {
        register: {
          src: "/media/popup-register.jpg",
          caption: "팝업 등록 - PC/모바일 이미지 분리 업로드 + 노출 기간 설정",
        },
        edit: {
          src: "/media/popup-edit.jpg",
          caption: "팝업 수정 - 기존 이미지 미리보기 + 선택적 교체 패턴",
        },
      },
    },

    templateSystem: {
      issue: {
        label: "반복 업무 비효율",
        desc: "배송일 · 환불 안내처럼 정해진 답변을 매번 직접 입력해 담당자마다 내용이 달라짐.",
      },
      solution:
        "자주 쓰는 답변을 카테고리별로 저장하고 클릭 한 번으로 복사하는 화면을 만들었다. 인라인 편집 · 권한별 수정 제한 · 배송일 자동 치환을 지원하고, 삭제는 표시만 하는 소프트 삭제로 처리한다.",
      screenshots: [
        {
          src: "/media/template-list.png",
          caption: "기본 상태 - 카테고리 필터 + 템플릿 목록",
        },
        {
          src: "/media/template-edit.png",
          caption: "인라인 편집 - 클릭 즉시 편집, 편집중 badge 표시",
        },
        {
          src: "/media/template-nav.png",
          caption: "카테고리 네비게이션 - 서브 필터 + 빠른 이동",
        },
      ],
      highlights: [
        {
          label: "배송일 자동 계산 및 플레이스홀더 치환",
          desc: "배송일을 DB에서 계산해 템플릿의 [배송일1~3]을 실제 날짜로 자동 치환.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "contentEditable 인라인 편집",
          desc: "제목 · 내용 클릭 시 바로 편집, 바깥 클릭 시 자동 취소.",
          accent: "rgba(100,160,255,0.3)",
        },
      ],
    },


    recruitCenter: {
      /* 탭 맨 위 핵심 블록 — 기존 해결 · API 사용량 · 기능 문구에서만 뽑았다 */
      core: {
        flow: [
          ["batch", "1시간마다 배치 실행"],
          ["server", "사람인 API 호출"],
          ["database", "직무별 공고 저장"],
          ["globe", "접속 도메인으로 교육원 구분"],
          ["check", "교육원 테마로 표시"],
        ],
        design: [
          ["batch", "한도에서 역산한 호출 주기", "12개 직무 × 하루 24회 = 288회\n일 한도 500회의 57.6%만 사용"],
          ["globe", "코드 하나로 4개 교육원", "접속 도메인으로 교육원 구분\n색상 · 로고 자동 전환"],
          ["lock", "허용된 서버에서만 실행", "배치 페이지는 허용 IP만 접근\n주소가 노출돼도 실행 불가"],
        ],
        results: [
          ["하루 288회 자동 갱신", "담당자 수작업 갱신 없이 12개 직무 공고 수집"],
          ["4개 교육원이 코드 하나로 운영", "교육원마다 색상 · 로고만 자동 전환"],
          ["회원 방문 집계", "회원 · 사이트 · 기기 · 날짜 기준, PC · 모바일 자동 판별"],
        ],
        trouble: {
          title: "API가 0건을 돌려줄 때",
          cause: "0건 응답을 그대로 저장하면 공고 목록이 빈 화면",
          fix: "0건 응답이면 저장하지 않고 기존 데이터 유지",
        },
      },
      solution:
        "사람인 REST API에서 직무별 공고를 받아 저장하는 배치를 만들었다. Windows 스케줄러가 배치 페이지를 외부에서 호출해 서버 대기 없이 돌고, 접속 도메인으로 교육원을 구분해 4곳이 코드 하나로 각자 테마를 쓴다.",

      orgThemes: [
        { key: "kpcp", domain: "kpcp.co.kr", name: "한국능률교육평가원", color: "#d95f6e" },
        { key: "kpei", domain: "kpei.co.kr", name: "한국심리교육협회", color: "#c47a3a" },
        { key: "lei", domain: "lei.or.kr", name: "사회교육중앙회", color: "#3aafc8" },
        { key: "ili", domain: "ili.or.kr", name: "국제자격검정원", color: "#5577d4" },
      ],

      apiQuota: {
        dailyLimit: 500,
        categories: 12,
        perCall: 100,
        intervalHours: 1,
        maxDailyUsage: 288,
        efficiency: "57.6%",
        desc: "12개 카테고리 × 1시간 간격 24회 = 288회/일 · 일 한도 500회의 57.6%만 사용",
      },

      features: [
        {
          label: "배치 외부 호출 - 내부 지연 배제",
          desc: "스케줄러 → bat → 브라우저로 배치 페이지를 외부 호출해 서버 대기 없이 독립 실행.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "도메인별 테마 자동 분기",
          desc: "접속 도메인으로 4개 교육원을 구분해 색상 · 로고 자동 전환, 코드 하나로 운영.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "API 호출 최적화 - 일 288회",
          desc: "12개 직무 × 24시간 = 하루 최대 288회로 한도 500회의 57.6%만 사용. 0건 응답 시 기존 데이터 유지.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "IP 제한 + 로그인 후 열람",
          desc: "배치 페이지는 허용 IP만 접근 가능. 비로그인 사용자는 카드 클릭 시 로그인 후 원래 페이지로 복귀.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "방문 추적 - IF EXISTS UPSERT",
          desc: "회원 · 사이트 · 기기 · 날짜 기준 방문을 UPSERT로 집계, PC · 모바일 자동 판별.",
          accent: "rgba(0,242,96,0.25)",
        },
        {
          label: "검색 · 정렬 · 페이징",
          desc: "직무 필터 + 기업명 · 직무명 검색, 마감 · 등록일 4가지 정렬, 페이지당 21건.",
          accent: "rgba(100,160,255,0.25)",
        },
      ],

      tables: {
        group: {
          name: "tblAPICertGroup",
          role: "직무코드 그룹",
          rows: [
            ["grp_id", "int", "PK - 카테고리 ID"],
            ["grp_nm", "nvarchar", "UI에 표시할 카테고리명"],
            ["grp_jcd", "nvarchar", "사람인 job_cd"],
          ],
        },
        result: {
          name: "tblAPIJobResult",
          role: "수집 결과 캐시",
          rows: [
            ["job_grpId", "int", "FK → tblAPICertGroup"],
            ["job_company", "nvarchar(100)", "기업명"],
            ["job_title", "nvarchar(200)", "공고 제목"],
            ["job_location", "nvarchar(100)", "근무지"],
            ["job_salary", "nvarchar(100)", "급여조건"],
            ["job_deadline", "date", "마감일 · NULL이면 상시채용"],
            ["job_url", "nvarchar(500)", "공고 URL"],
            ["job_postDt", "date", "등록일"],
          ],
        },
        visit: {
          name: "tblRecruitVisit",
          role: "방문 추적 · UPSERT",
          rows: [
            ["mem_id", "nvarchar", "수강생 ID"],
            ["mem_name", "nvarchar", "수강생 이름"],
            ["site_id", "nvarchar", "교육원 식별자"],
            ["device_type", "nvarchar", "pc / mobile"],
            ["visit_date", "date", "방문일 · UPSERT 기준"],
            ["daily_cnt", "int", "당일 방문 횟수"],
            ["last_visit", "datetime", "마지막 방문 시각"],
          ],
        },
      },

      security: [
        {
          label: "IP 화이트리스트 - 배치 페이지 접근 제한",
          desc: "허용 IP를 서버에서 검증해, URL이 노출돼도 인가된 서버에서만 실행.",
          accent: "rgba(255, 80, 80, 0.5)",
        },
        {
          label: "비로그인 사용자 접근 차단",
          desc: "비로그인 클릭은 로그인 페이지로 보내고, 로그인 후 원래 페이지로 복귀.",
          accent: "rgba(255, 80, 80, 0.4)",
        },
      ],
    },

    /* Stack 탭 — 할 줄 아는 것 카드: 아이콘 · 한 줄 제목 · 한 줄 기술 */
    capabilities: [
      { icon: "lock", title: "동시성 제어 - 이중 결제 · 중복 지급 차단", tech: "트랜잭션 잠금 · 유니크 인덱스 · CHECK 제약" },
      { icon: "migrate", title: "레거시 무중단 이식 - 4개 교육원 같은 시각 오픈", tech: "Classic ASP · EUC-KR · UTF-8 · 날짜 조건 공개" },
      { icon: "batch", title: "외부 API 배치 - 채용 공고 1시간마다 자동 수집", tech: "사람인 REST API · Windows Task Scheduler" },
      { icon: "speed", title: "쿼리 최적화 - 게시판 목록 7~8초 → 1~2초", tech: "CTE · UNION ALL · ROW_NUMBER() 페이징 · 복합 인덱스" },
    ],

    stackGroups: [
      {
        category: "Database",
        items: [
          "MSSQL",
          "CTE · UNION ALL",
          "ROW_NUMBER() 페이징",
          "Cross DB JOIN",
          "복합 인덱스",
          "유니크 · 필터 인덱스",
          "CHECK 제약",
          "sp_getapplock · UPDLOCK",
          "SQL 트랜잭션",
          "Query Tuning",
          "소프트 딜리트",
        ],
      },
      {
        category: "Server",
        items: [
          "Classic ASP",
          "ADODB.Command",
          "파라미터화 쿼리",
          "Session 인증",
          "adminLevel 권한",
          "SQL Injection 방어",
          "서버 간 환불 연동 API",
          "결제 금액 서버 검증",
        ],
      },
      {
        category: "Frontend",
        items: [
          "JavaScript ES6+",
          "HTML5 · CSS3",
          "contentEditable API",
          "XHR 비동기 업로드",
          "Clipboard API",
          "sendBeacon",
          "Swiper.js",
          "반응형 웹",
        ],
      },
      {
        category: "Performance & SEO",
        items: [
          "Core Web Vitals",
          "font-display: swap",
          "woff2 preload",
          "LCP 최적화",
          "Lighthouse SEO 100",
          "시맨틱 HTML5",
        ],
      },
      {
        category: "External API & Batch",
        items: [
          "사람인 REST API",
          "Windows Task Scheduler",
          "Batch Script .bat",
          "MSXML2.ServerXMLHTTP",
          "순수 VBScript JSON 파싱",
          "IP 접근 제한",
          "하이브리드 앱 푸시",
          "매분 크론 · 소멸 배치",
        ],
      },
    ],

    timeline: [
      {
        date: "2024.12",
        content: "입사 · 온보딩",
        detail: "신규 과정 개설 업무 숙지",
      },
      {
        date: "2025.02",
        content: "관리자 시스템 기능 확장",
        detail: "실습파일 관리, 마케팅 수신 동의 DB 연동, 시험 페이지 개선",
      },
      {
        date: "2025.04",
        content: "사회교육중앙회(LEI) 리뉴얼 착수",
        detail: "Classic ASP + React 연동, IA 설계, 날씨 API 연동",
      },
      {
        date: "2025.07",
        content: "게시판 시스템 전면 개편",
        detail: "1:1 게시판 리뉴얼, 답변 템플릿 시스템 구축, 배송일 자동화",
      },
      {
        date: "2025.09",
        content: "한국능률교육평가원(KPCP) 리뉴얼",
        detail: "메인 · 자격증 상세 전면 리뉴얼, 보안 강화는 4개 교육원 모두 적용",
      },
      {
        date: "2025.11",
        content: "쿼리 최적화 · 팝업 시스템",
        detail: "1:1 게시판 성능 5배 향상, 결제 페이지 리뉴얼",
      },
      {
        date: "2026.02",
        content: "SEO · UX 고도화",
        detail: "Lighthouse SEO 100점 달성, LCP 개선",
      },
      {
        date: "2026.05",
        content: "취업정보센터 구축",
        detail: "사람인 API 배치 수집 파이프라인, 4개 교육원 공용 취업정보센터 오픈, 방문 추적 시스템 설계",
      },
      {
        date: "2026.07",
        content: "국제자격검정원(ILI) 리뉴얼",
        detail: "메인 · 자격증 안내 · 자격증 상세 PC · 모바일 반응형 리뉴얼, 과정 목록 DB 연동",
      },
      {
        date: "2026.08",
        content: "나의강의실 리뉴얼",
        detail: "한국심리교육협회(KPEI) · LEI · KPCP 순차 적용, 시험 합격 후 자격증 신청 · 1급 바로 응시 동선 추가",
      },
      {
        date: "2026.10",
        content: "열정 포인트 설계 · 적립 구현",
        detail: "포인트 적립 · 사용 구조 설계, 중복 지급 · 동시 사용 방지, 강의 차시 적립과 플레이어 연동",
      },
      {
        date: "2026.11",
        content: "열정 포인트 4개 교육원 동시 오픈",
        detail: "앱 푸시 · 결제 · 환불 · 소멸 배치 구현, 11.27 3개 교육원 이식, 11.30 자동 공개",
      },
    ],
  },

  /* ─────────────────────────────────────────────── */
  /*  id: 2 — 마이크로레이더 (MicroRadar)            */
  /* ─────────────────────────────────────────────── */
  {
    id: 2,
    /* 카드 목록 뷰 필드 */
    img: "/media/card-microradar.webp", /* 카드용 — 원본 microradar-main-pc.png에서 등급 필터 · 실시간 피드 부분만 원래 해상도로 잘라 냄 */
    /* 카드 이미지를 원본 대표 화면의 어디서 잘라 냈는지 — 상세 화면 맨 위 이미지를 누르면 확대 창이 이 자리에서 원본 전체로 펼쳐지고, 닫으면 다시 이 자리로 돌아온다 */
    imgCrop: [232, 92],
    github: null,
    live: "https://microradar.kr",
    desc: "미국 소형주 호재 · 급등 신호를 실시간으로 잡는 뉴스매매 서비스. 수집부터 AI 분석 · 화면 실시간 표시 · 배포까지 1인 개발, 운영비 $0로 상시 운영 중",
    /* 메인 카드 맨 위 작은 글씨 — 재직 · 개인 구분, 뒤에 period가 붙는다 */
    cardKind: "개인 프로젝트",
    /* 메인 카드 제목 아래 한 줄 — 성과 숫자보다 먼저 무슨 서비스인지 */
    cardIntro: "미국 소형주 호재 · 급등 신호를 실시간으로 잡는 뉴스매매 서비스",
    /* 메인 카드 요약 — "실시간 전송"은 뜻이 안 와닿아 화면에서 보이는 모습으로 풀어 씀 */
    cardPoints: [
      "보도자료 원문을 30초마다\u00a0수집 · AI 등급 분석",
      "새 뉴스는 새로고침 없이 바로 표시",
      "수집부터 배포까지 1인 개발 · 월 운영비 $0",
    ],
    stack: ["Node.js", "React", "MySQL", "Redis", "SSE", "Gemini API"],

    /* 상세 뷰 필드 */
    title: "마이크로레이더",
    period: "2026.06 ~ 현재",
    heroNote: "개인 프로젝트",
    tagline:
      "미국 소형주 뉴스 · 공시 수집부터 AI 호재 분석 · 실시간 알림까지, 무료 티어만으로 운영하는 뉴스매매용 실서비스",
    /* 상단 핵심 성과 한 줄 */
    highlight: "보도자료 원문을 30초마다 수집해 2차 매체보다 먼저 호재 노출 · 월 운영비 $0",
    role: "1인 개발 · 기획 · 풀스택 · 인프라",
    environment: "Node.js · React · MySQL · Redis · OCI",
    scale: "실서비스 운영 중 · microradar.kr",
    background: "국내\u00a0뉴스\u00a0서비스는 유료\u00a0·\u00a0광고가\u00a0많고 사이트마다 올라오는\u00a0기사도\u00a0달라서, 소형주\u00a0급등\u00a0호재만\u00a0보려고 직접\u00a0개발",

    /* Overview 탭 — 대표 화면 · 내가 한 일 TOP 3 · 배운 점 (배경은 맨 위 역할 · 환경 · 규모 옆 한 줄) */
    overview: {
      cover: {
        title: "microradar.kr · 2026.12.03 캡처",
        rows: [
          [
            { src: "/media/microradar-main-pc.png", size: [1600, 1000], caption: "PC 메인 - 관심종목 · AI 등급 S~D 실시간 피드 · 종목 상세 3열 구성" },
            { src: "/media/microradar-main-mobile.png", size: [520, 1125], caption: "모바일 - 등급 필터 · 하단 메뉴바" },
          ],
        ],
      },
      /* 핵심 작업 TOP 3 — 한 일과 그 결과 숫자를 카드 한 장에 */
      topWorks: [
        {
          tab: "systemArch",
          value: "$0",
          valueLabel: "서버 · 데이터 · AI 월 운영비",
          title: "메모리 1GB 무료 서버 한 대로 운영",
          desc: "DB · 캐시에 수집 · 알림 등 프로그램\u00a013종까지 서버 한 대에 올림. 무료 API 한도에 맞춰 수집 주기를 정함.",
        },
        {
          tab: "collect",
          value: "30초",
          valueLabel: "보도자료 원문 수집 주기",
          title: "보도자료 원문 직접 수집 파이프라인",
          desc: "시가총액 5억 달러 이하 소형주만\n보도자료 · SEC 공시를 직접 수집.\n2차 매체보다 먼저 원문 확보.",
        },
        {
          tab: "ai",
          value: "517건",
          valueLabel: "분석이 멈춘 사이 밀린 뉴스 모두 분석",
          title: "AI 호재 등급 분석",
          desc: "뉴스 · 공시가 들어오면 AI가 본문을 읽고 호재 정도를 S~D 등급으로 매김.\n밀린 517건은 장이 쉬는 주말에 몰아서 분석 · 모델 2개로 하루\u00a0500\u00a0+\u00a0500회.",
        },
      ],
    },

    /* 배운 점 — 탭 id별로 해당 탭 맨 아래에 표시 */
    lessons: {
      systemArch: [
        "무료 API만 쓰다 보니 한도에 걸려 분석이 자주 멈췄다. 한도를 피해 가는 방법을 찾기보다, 하루에 쓸 수 있는 호출 수에서 거꾸로 수집 주기를 계산해 처음부터 한도 안에서 돌게 만드는 게 답이었다.",
      ],
      ai: [
        "AI 모델을 \"최신 버전\" 별칭으로 지정해 뒀다가, 구글이 예고 없이 그 별칭을 다른 모델로 바꾸면서 분석이 멈췄다. 내 코드는 그대로여도 외부 서비스 때문에 멈출 수 있다는 걸 알았고, 지금은 버전을 꼭 고정해서 쓴다.",
      ],
      realtime: [
        "처음엔 AI 분석이 끝난 뒤에 뉴스를 띄워서 화면에 늦게 떴다. 제목부터 먼저 보여 주고 등급은 분석이 끝나면 채우도록 바꾸니, 처리 시간은 같은데 훨씬 빠르게 느껴졌다.",
      ],
    },

    /* ── 시스템 아키텍처 ── */
    systemArch: {
      /* 탭 맨 위 핵심 블록 — 기존 계층 · 워커 · 해결 문구에서만 뽑았다 */
      core: {
        flow: [
          ["window", "React 화면", "무한 스크롤 · 실시간 갱신"],
          ["shieldCheck", "Cloudflare", "SSL · DDoS 방어 · 서버 IP 은닉"],
          ["server", "Nginx", "SSE 경로만 버퍼링 해제"],
          ["code", "Node.js", "REST · SSE · 워커 13종"],
          ["database", "MySQL · Redis", "영구 저장 · 중복 제거 · 캐시"],
        ],
        design: [
          ["shieldCheck", "서버는 앞단 뒤에 숨김", "Cloudflare가 SSL · DDoS 방어 · 서버 IP 은닉\n앱 서버는 내부 바인딩으로 Nginx만 접근"],
          ["stream", "실시간 연결만 따로 처리", "Nginx는 SSE 경로만 버퍼링 해제\n나머지는 API 프록시 · SPA 폴백"],
          ["database", "저장소 역할 분리", "영구 데이터는 MySQL 테이블 12개\nRedis는 중복 제거 · 카운터 · 캐시 전용"],
        ],
        results: [
          ["월 운영비 $0", "도메인 외 고정비 0"],
          ["1GB VM 한 대에 워커 13종", "수집 · AI 분석 · 텔레그램 알림까지 한 서버"],
          ["외부 API 전부 무료 티어", "각 API 한도에서 역산한 폴링 주기"],
        ],
      },
      issue: {
        label: "1GB 단일 VM · 무료 티어 제약",
        desc: "1GB 무료 VM 한 대에 API · DB · 캐시 · 워커 13종을 모두 올려야 했다.",
      },
      solution:
        "계층별로 역할을 나눴다. Cloudflare가 서버를 가리고, Nginx는 SSE만 버퍼링을 끄고, Node는 API 한도에서 역산한 주기로 워커를 돌리며, Redis는 중복 제거 · 카운터 · 캐시에만 쓴다.",
      layers: [
        {
          tier: "CLIENT",
          name: "React SPA · Vite",
          desc: "TanStack Query 무한스크롤 + EventSource 실시간 갱신, 관심종목은 localStorage",
          accent: "rgba(100,160,255,0.6)",
        },
        {
          tier: "EDGE",
          name: "Cloudflare",
          desc: "SSL · DDoS 방어 · 서버 IP 은닉",
          accent: "rgba(255,160,60,0.6)",
        },
        {
          tier: "WEB",
          name: "Nginx :443",
          desc: "/api 리버스 프록시, SSE 경로만 버퍼링 해제, SPA 폴백",
          accent: "rgba(0,242,96,0.6)",
        },
        {
          tier: "APP",
          name: "Node.js + Express · PM2 :4000",
          desc: "REST · SSE · 수집 · AI 큐 · 텔레그램 봇 등 워커 13종, 내부 바인딩으로 Nginx만 접근",
          accent: "rgba(0,242,96,0.6)",
        },
        {
          tier: "DATA",
          name: "MySQL 8 · Redis",
          desc: "MySQL 테이블 12개 영구 저장, Redis는 중복 제거 · 카운터 · 캐시 전용",
          accent: "rgba(190,120,255,0.6)",
        },
        {
          tier: "EXTERNAL",
          name: "SEC EDGAR · 보도자료 배포처 · Finnhub · FINRA · Gemini · Telegram",
          desc: "전부 무료 티어 · 각 API의 한도가 곧 폴링 주기 설계 제약",
          accent: "rgba(255,80,80,0.6)",
        },
      ],
      workers: [
        ["prWirePoller", "30초", "GlobeNewswire·PRNewswire·Newsfile 보도자료 원문"],
        ["finnhubPoller", "1분", "종목 뉴스 + 시총·플로트 메타 갱신"],
        ["secPoller", "2분", "SEC 8-K·S-1·S-3·424B·SC 13D 공시 감지"],
        ["aiQueue", "72초", "Gemini 분석 · 뉴스와 공시를 최신순으로"],
        ["haltPoller", "1분", "나스닥 RSS 거래정지 감지"],
        ["telegramBot", "롱폴링", "S\u00a0·\u00a0A 등급 즉시 알림 · /start · /stop 구독"],
        ["translitSync", "30분", "기업명 한글 음역 · 티커당 1회 후 영구 저장"],
        ["cikSync · retryBatch", "일 1회", "CIK ↔ 티커 매핑 · 건너뛴 건 재처리"],
      ],
      cache: [
        ["dedup:news:{url}", "뉴스 URL 중복 제거", "7일"],
        ["dedup:filing:{url}", "공시 URL 중복 제거", "7일"],
        ["meta:{ticker}", "종목 메타 캐시", "30분"],
        ["cik:{cik}", "CIK → 티커 매핑", "24시간"],
        ["gemini:rpd:{PT날짜}", "AI 일일 호출 카운터", "PT 자정"],
        ["ipban:{ip}", "남용 IP 자동 차단", "15분"],
      ],
    },

    /* ── 수집 파이프라인 ── */
    collect: {
      /* 탭 맨 위 핵심 블록 — 기존 파이프라인 · 중복 제거 · 필터 문구에서만 뽑았다 */
      core: {
        flow: [
          ["download", "수집", "보도자료 배포처 · SEC · Finnhub"],
          ["copy", "중복 제거", "URL · 같은 사건 · 언어"],
          ["pipeline", "시가총액\u00a0필터", "5억 달러 이하만"],
          ["database", "저장", "MySQL"],
          ["send", "화면 표시", "제목 먼저"],
          ["ai", "AI 큐", "등급 분석"],
        ],
        design: [
          ["pipeline", "본문 받기 전에 시총으로 거르기", "대형주는 공시 본문 다운로드 전에 차단\n실측 수집 한 번에 AI · SEC 요청 23건 절감"],
          ["search", "제목이 아니라 본문을 읽음", "8-K 공시는 제목만으로 내용을 알 수 없어\n본문 + 보도자료를 추출해 분석"],
          ["link", "티커는 미리 매핑", "SEC 회사 번호(CIK)와 티커를 하루 1회 미리 매핑\n공시 건별 조회 0회"],
        ],
        results: [
          ["보도자료 원문을 30초마다 직접 수집", "2차 매체에 실리기 전에 먼저 확보"],
          ["공시 2종 → 5종", "8-K · S-1 · S-3 · 424B · SC 13D"],
          ["매매와 상관없는 기사는 수집 단계에서 제외", "급등락 목록 · 시황 기사 69건 · 집단소송 광고 12건 · 거래 불가 종목 79건 정리"],
        ],
        trouble: {
          title: "다국어 동시 송출",
          cause: "영어 원문과 번역본 8개가 URL만 달리 올라옴",
          fix: "언어 감지로 영어 원문 1건만 통과, 실측 9건 → 1건",
        },
      },
      issue: {
        label: "다른 곳엔 있는데 우리 피드엔 없는 뉴스",
        desc: "뉴스 소스가 Yahoo · Fintel · Seeking\u00a0Alpha 같은 2차 매체 기사를 모은 Finnhub 하나뿐이라 보도자료\u00a0원문을 놓쳤고, 공시도 8-K\u00a0·\u00a0S-1 두 종뿐이었다.",
      },
      solution:
        "보도자료 배포처 3곳을 직접 수집해 원문을 먼저 잡고, 공시는 5종으로 넓혔다. 늘어난 양은 SEC 본문 다운로드 전에 시총 기준으로 대형주부터 걸러낸다.",
      sources: [
        {
          key: "PR WIRE ×3",
          name: "GlobeNewswire · PRNewswire · Newsfile",
          cycle: "30초",
          color: "#00f260",
          desc: "보도자료 원문. 배포처마다 RSS 카테고리 · 본문 관용구에서 티커를 정규식으로 추출",
        },
        {
          key: "SEC EDGAR",
          name: "8-K · S-1 · S-3 · 424B · SC 13D",
          cycle: "2분",
          color: "#64a0ff",
          desc: "CIK↔티커를 하루 1회 미리 매핑해 건별 조회 0회. 본문 · EX-99.1 보도자료를 부분 다운로드로 추출",
        },
        {
          key: "FINNHUB",
          name: "종목 뉴스 · 시총 · 플로트 · 섹터",
          cycle: "1분",
          color: "#ffa03c",
          desc: "무료 분당 60회 한도에 맞춰 모든 호출을 1.1초 간격으로 직렬화",
        },
        {
          key: "FINRA · SEC FTD",
          name: "공매도 잔고 · 일별 비율 · 인도실패",
          cycle: "일 1회",
          color: "#be78ff",
          desc: "화면 표시는 2026.09에 제거, AI 등급 검증용 거래량 데이터로 수집만 유지",
        },
      ],

      screenshot: {
        src: "/media/microradar-stock.png",
        caption:
          "종목 상세 - 시총 · 섹터 등 기본 정보와 보도자료 · 뉴스 · 공시가 AI 등급 · 한국어 요약과 함께 모인 화면",
      },
      dedup: [
        {
          badge: "01 · URL",
          title: "URL 중복 - Redis SET",
          desc: "같은 링크는 7일간 재수집 안 함. 소스 간 교차 중복도 차단.",
          accent: "rgba(0,242,96,0.6)",
        },
        {
          badge: "02 · STORY",
          title: "동일 사건 재송출",
          desc: "같은 보도자료를 URL만 바꿔 다시 내보내는 케이스.\n제목 정규화 키로 사건 단위 중복 차단.",
          accent: "rgba(100,160,255,0.6)",
        },
        {
          badge: "03 · LANG",
          title: "다국어 동시 송출 - 실측 9건 → 1건",
          desc: "영어 원문과 번역본 8개가 URL만 달리 올라옴 → 언어 감지로 영어 원문 1건만 통과.",
          accent: "rgba(255,80,80,0.6)",
        },
      ],
      features: [
        {
          label: "시가총액\u00a0필터를 본문 요청 이전에",
          desc: "대형주 공시를 본문 다운로드 전에 차단 · 실측 수집 한 번에 23건을 걸러 AI · SEC 요청도 23건 절감.\n백만 · 천 달러 시총 단위 차이의 변환 누락도 바로잡음.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "제목이 아니라 본문을 읽는다",
          desc: "8-K는 제목만으로는 AI가 내용을 알 수 없어 본문 + 보도자료를 추출해 분석에 사용.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "여러 종목을 묶은 기사 제외",
          desc: "급등락 리스트 · 시황 기사는 특정 종목 소식이 아니라 수집 단계에서 제외 · 69건 정리.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "로펌 집단소송 광고 차단",
          desc: "PRNewswire 티커 기사 12건 중 12건이 집단소송 광고 · 전량 제외.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "거래 불가 종목 제외",
          desc: "티커 매핑 실패 공시는 대부분 개인이 거래 못 하는 신탁 · 펀드라 저장하지 않음 · 79건 정리.",
          accent: "rgba(190,120,255,0.3)",
        },
        {
          label: "티커 선택 우선순위",
          desc: "GL → GL-PD처럼 보통주가 우선주 티커로 덮이던 문제. 보통주 우선 선택으로 하이픈 붙은 우선주 티커 541건 → 20건.",
          accent: "rgba(0,242,96,0.25)",
        },
      ],
      tables: {
        news: {
          name: "tblNews",
          role: "뉴스",
          rows: [
            ["ticker", "varchar(20)", "종목 티커"],
            ["title / titleKo", "varchar(500)", "원문 · 번역 제목"],
            ["content", "text", "AI 입력용 기사 원문"],
            ["url", "varchar ascii", "UNIQUE - 중복 방지"],
            ["grade / direction", "char · varchar", "S~D · bullish/bearish"],
            ["summary / reason", "varchar", "AI 요약 · 등급 근거"],
            ["marketCap", "bigint", "천달러 단위"],
            ["isProcessed", "tinyint", "0 미처리 / 1 완료 / -1 스킵"],
          ],
        },
        filings: {
          name: "tblFilings",
          role: "SEC 공시",
          rows: [
            ["ticker / cik", "varchar", "티커 · CIK 백업"],
            ["formType", "varchar(20)", "8-K · S-1 · S-3 · 424B · 13D"],
            ["content", "text", "AI 입력용 본문 + EX-99.1"],
            ["url", "varchar ascii", "UNIQUE"],
            ["filedAt", "datetime", "공시 시각"],
            ["grade / direction", "char · varchar", "AI 등급 · 방향"],
            ["summary / category", "varchar", "AI 요약 · 분류"],
            ["isProcessed", "tinyint", "분석 상태"],
          ],
        },
      },
      codeLang: "js",
      codeBlock: `// 3단 중복 제거 - 단계마다 걸러내는 중복이 다르다
// 1) URL: 같은 링크는 7일간 다시 수집하지 않는다
if (!(await redis.set('dedup:news:' + url, 1, 'NX', 'EX', WEEK))) return null;

// 2) 스토리: URL만 바꿔 다시 내보낸 같은 보도자료
const storyKey = title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 120);
if (!(await redis.set('dedup:story:' + storyKey, 1, 'NX', 'EX', WEEK))) return null;

// 3) 언어: 영어 원문과 번역본 8개 중 원문 1건만 통과
if (hasNonLatinScript(title)) return null;
if (await detectLang(title) !== 'en') return null;`,
    },

    /* ── AI 분석 파이프라인 ── */
    ai: {
      /* 탭 맨 위 핵심 블록 — 기존 원인 분해 · 한도 · 운영 규칙 문구에서만 뽑았다 */
      core: {
        flow: [
          ["database", "뉴스 · 공시 저장"],
          ["layers", "발행 최신순 대기"],
          ["ai", "Gemini 분석"],
          ["tag", "주가 영향 등급 · 한국어 요약"],
          ["bell", "S\u00a0·\u00a0A 등급 텔레그램 알림"],
        ],
        design: [
          ["layers", "뉴스 · 공시를 한 대기열에서 최신순으로", "오래된 순 처리로 공시 평균 7.3시간 지연\n한 대기열에 합쳐 최신순 처리 · 추가 호출 0"],
          ["split", "한도 초과는 종류별로 처리", "분당 한도는 재시도\n일일 한도는 다른 모델로 교체\n지출 상한은 큐 정지"],
          ["refresh", "호출을 늘리지 않는 재활용", "기업명 음역은 티커당 1회 후 영구 저장\n이슈 탭은 기존 등급 · 분류를 묶어 구성"],
        ],
        results: [
          ["AI 비용 $0", "모델당 무료 500회 중 하루 330회 사용"],
          ["분석이 멈춰 밀린 517건 전량 복원", "멈춘 원인 세 곳 수정 · 주말에 몰아서 일괄 분석"],
          ["이슈 탭을 AI 추가 호출 없이 구성", "단위 테스트 123건 · 티커 변경 42건 중 41건 새 티커 추출 · 오탐 0"],
        ],
        trouble: {
          title: "한도 초과 뒤 재개되지 않는 분석 큐",
          cause: "'최신 모델' 별칭이 한도가 바닥난 모델로 바뀜 · 한도 초과 뒤 6시간 정지 · 하루 사용량을 UTC 날짜로 셈",
          fix: "모델 버전 고정 · 정지 1시간으로 단축 · 사용량을 구글 초기화 시각(PT 자정) 기준으로 셈",
        },
      },
      solution:
        "한도 초과 오류(429)를 한 덩어리로 보지 않고 원인 셋을 각각 고쳤다. 기업명 음역은 티커당 1회만 호출해 저장하고, 이슈 · 실적 탭은 기존 등급을 재활용해 AI 호출을 늘리지 않았다.",
      rootCauses: [
        {
          badge: "01 · MODEL",
          title: "별칭이 조용히 이동했다",
          desc: "`-latest` 별칭이 한도가 소진된 다른 모델로 바뀜\n→ 명시 버전으로 고정.",
          accent: "rgba(255,80,80,0.6)",
        },
        {
          badge: "02 · BACKOFF",
          title: "정지 6시간이 너무 길었다",
          desc: "리셋 뒤에도 깨어나지 않아 한도를 낭비\n→ 1시간으로 단축.",
          accent: "rgba(255,160,60,0.6)",
        },
        {
          badge: "03 · COUNTER",
          title: "카운터 기준이 어긋났다",
          desc: "카운터는 UTC, 구글 리셋은 PT\u00a0자정(한국\u00a0오후\u00a04~5시)이라 7~8시간 어긋남\n→ PT 기준으로 정정.",
          accent: "rgba(100,160,255,0.6)",
        },
      ],
      quota: [
        { value: "500", label: "모델당 하루 무료 호출" },
        { value: "0", label: "이슈 탭 추가 AI 호출" },
        { value: "330", label: "하루 실제 호출" },
        { value: "$0", label: "AI 비용", highlight: true },
      ],
      grades: [
        { grade: "S", color: "#8B5CF6", desc: "주가 급등락 가능 - FDA 승인·거절, 대형 계약, 기관 대량매수" },
        { grade: "A", color: "#10B981", desc: "명확한 호재/악재 - 실적 개선, 파트너십, 내부자 대량매수" },
        { grade: "B", color: "#6B7280", desc: "약한 호재/악재 또는 중립" },
        { grade: "C", color: "#F59E0B", desc: "약한 악재" },
        { grade: "D", color: "#EF4444", desc: "주가 급락 가능 - 상장폐지 경고, 대형 소송, 실적 쇼크" },
      ],
      features: [
        {
          label: "thinkingBudget: 0 은 선택이 아니라 필수",
          desc: "flash 모델은 thinking이 기본 ON. 끄지 않으면 결과 없이 토큰만 소진.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "`-latest` 별칭 금지",
          desc: "별칭은 예고 없이 다른 모델로 바뀜 → 명시 버전으로 고정.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "카운터는 PT 날짜 기준",
          desc: "한도 리셋은 PT 자정(한국 오후 5시 · 서머타임 땐 4시). UTC로 세면 7~8시간 어긋나 리셋 전에 먼저 차단됨.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "429는 한 덩어리가 아니다",
          desc: "분당 한도는 재시도 · 일일 한도는 모델\u00a0교체 · 지출 상한은 큐 정지로 분리.\n둘을 묶었다가 3일간 같은 항목을 재시도한 뒤로, 응답의 quotaId로 구분.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "뉴스 · 공시를 한 대기열에서 발행 최신순으로",
          desc: "오래된 순 처리라 SEC 공시가 평균 7.3시간 지연\n→ 한 대기열에 합쳐 최신순으로 처리, 추가 호출 0.",
          accent: "rgba(0,242,96,0.25)",
        },
        {
          label: "기업명 한글 음역 분리",
          desc: "번역기가 High Tide를 \"바닷물\"로 옮기듯 브랜드명을 뜻으로 번역 → 티커당 1회만 AI로 음역해 저장, 기존 1,191종목 한글명 일괄 생성.",
          accent: "rgba(190,120,255,0.3)",
        },
      ],
      reuse: {
        label: "AI 추가 호출 없는 재활용 - 이슈 탭",
        desc: "기존 등급 · 분류를 종목별로 묶어 주식 병합 · 인수합병 · 티커 변경 · 실적 탭 구성. 규칙 추출은 단위 테스트 123건으로 검증, 티커 변경은 42건\u00a0중\u00a041건에서\u00a0새\u00a0티커\u00a0추출 · 오탐 0.",
        screenshot: {
          src: "/media/microradar-issues.png",
          caption: "이슈 탭 - 주식 병합 · 인수합병 · 티커 변경 · 실적 · 어닝콜 · D-day · 비율 · 원문 근거",
          h: "480px",
        },
      },
      samples: [
        {
          ticker: "INO",
          nameKo: "이노비오 파마슈티컬스",
          grade: "D",
          color: "#EF4444",
          category: "유상증자",
          summary:
            "INOVIO Pharmaceuticals, 2,000만 달러 규모의 공모 유상증자 발행가 결정. 기존 주주 지분 가치 희석 불가피",
          reason: "대규모 유상증자로 인한 주주 가치 희석 및 단기 주가 하락 압력 발생",
        },
        {
          ticker: "FLYE",
          nameKo: "플라이-이 그룹",
          grade: "B",
          color: "#6B7280",
          category: "상폐위험",
          summary:
            "Fly-E Group(FLYE), 2026년 3월 31일 마감 회계연도 10-K 보고서 제출 완료에 따른 나스닥 상장 유지 규정 준수 확인 및 상장 폐지 위험 해소",
          reason: "지연되었던 정기 보고서 제출로 인한 상장 폐지 경고가 해소됨에 따른 리스크 완화",
        },
        {
          ticker: "LBGJ",
          nameKo: "리 방 인터내셔널",
          grade: "D",
          color: "#EF4444",
          category: "상폐위험",
          summary:
            "LBGJ, 1주당 200주를 합치는 1:200 비율의 역주식 분할(액면병합) 결정. 2026년 8월 3일부터 적용 예정",
          reason: "나스닥 상장 유지 요건 충족을 위한 액면병합으로, 극심한 주가 부진 및 상장폐지 위험 시사",
        },
      ],
      sampleNote:
        "위 3건은 서비스가 실제로 출력한 결과. 등급은 AI 추정이라 서비스 UI에도 면책 문구를 함께 노출.",
    },

    /* ── 실시간 스트리밍 ── */
    realtime: {
      /* 탭 맨 위 핵심 블록 — 기존 노출 순서 · 어려웠던 지점 문구에서만 뽑았다 */
      core: {
        flow: [
          ["database", "수집 · 저장"],
          ["send", "제목 먼저 송출"],
          ["window", "제목 · 원문 링크 표시"],
          ["ai", "AI 분석 완료"],
          ["check", "같은 뉴스에 등급 · 요약"],
        ],
        design: [
          ["split", "노출 2단계", "수집 즉시 제목 · 원문 링크 송출\n분석이 끝나면 같은 뉴스에 등급 · 요약만 덧씌움"],
          ["stream", "스트림 1개로 통합", "브라우저 연결 제한 도메인당 6개\n뉴스 · 공시를 연결 하나로 전송"],
          ["pipeline", "들어온 항목도 필터 재검사", "지금 보는 필터에 맞는 것만 추가\n걸러졌던 항목에 등급이 붙으면 다시 받아 삽입"],
        ],
        results: [
          ["새로고침 없이 속보 즉시 노출", "처리 시간은 같아도 훨씬 빠르게 체감"],
          ["다른 브라우저 탭에 있어도 새 글 수 표시", "탭 제목에 (3)처럼 · 마지막으로 본 뒤 발행된 것만 집계"],
        ],
        trouble: {
          title: "모바일에서 멈추는 피드",
          cause: "다른 앱에 갔다 오면 연결이 끊긴 채 피드가 멈춤",
          fix: "화면 복귀 · 네트워크 복구 때 연결이 끊겨 있으면 강제 재연결",
        },
      },
      issue: {
        label: "등급을 기다리면 뉴스가 늦게 뜬다",
        desc: "AI 분석에 수십 초가 걸려, 분석 후 띄우면 속보가 늦고 새로고침해야 새 뉴스가 보였다.",
      },
      solution:
        "노출을 2단계로 나눴다. 수집 즉시 제목 · 링크를 SSE로 보내고, 분석이 끝나면 같은 id에 등급 · 요약만 덧씌운다.",
      events: [
        ["news", "새 뉴스 저장 직후", "tblNews 레코드 전체"],
        ["filing", "새 공시 저장 직후", "tblFilings 레코드 전체"],
        ["grade_update", "AI 분석 완료", "id + grade + summary 부분 패치"],
        ["heartbeat", "30초마다", "연결 유지 핑"],
      ],

      screenshots: [
        {
          src: "/media/microradar-feed.png",
          caption:
            "실시간 피드 - 좌 관심종목, 중앙 타임라인 피드, 우 종목 상세",
          h: "470px",
        },
        {
          src: "/media/microradar-mobile.png",
          caption: "모바일 - 피드 · 이슈 · 관심 · 가이드 · 알림 하단 메뉴바 · 더보기 접기",
          h: "470px",
        },
      ],
      features: [
        {
          label: "모바일 백그라운드 복귀 재연결",
          desc: "다른 앱에 갔다 오면 피드가 멈춰 있던 문제. 화면 복귀 · 네트워크 복구 때 연결이 끊겨 있으면 강제 재연결.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "탭 배지는 발행 시각 기준",
          desc: "다른 브라우저 탭에 있는 동안 쌓인 건수를 탭 제목에 (3)으로 표시. 마지막으로 본 뒤 발행된 것만 집계.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "클라이언트 필터 재검사",
          desc: "SSE로 들어온 항목도 현재 필터를 검사해 맞는 것만 추가. 걸러졌던 항목에 등급이 붙으면 상단을 다시 받아 삽입.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "스트림 1개로 통합",
          desc: "도메인당 6개인 브라우저 SSE 연결 제한 때문에 뉴스 · 공시를 한 스트림으로 통합.",
          accent: "rgba(190,120,255,0.3)",
        },
      ],
    },

    /* ── 보안 · 운영 ── */
    security: {
      /* 탭 맨 위 핵심 블록 — 기존 방어 레이어 · 서버 강제 항목 문구에서만 뽑았다 */
      core: {
        flow: [
          ["globe", "요청", "로그인 없는 공개 API"],
          ["shieldCheck", "Cloudflare", "SSL · DDoS 방어"],
          ["lock", "서버 방화벽", "Cloudflare IP 대역만 허용"],
          ["pipeline", "요청 수 제한", "IP당 10초 30건 · 1분 60건"],
          ["server", "Node.js 앱", "관리자 영역은 키 확인"],
        ],
        design: [
          ["lock", "앞단 뒤로 서버 숨김", "80 · 443을 Cloudflare IP 대역에만 개방\n남용 트래픽은 앱에 닿기 전에 차단"],
          ["pipeline", "2단 요청 제한 · 자동 차단", "IP당 10초 30건 · 1분 60건 제한\n10초 100건 초과 시 15분 차단"],
          ["eyeOff", "관리자 영역 존재 은닉", "키가 틀리면 401 대신 404 · 메인으로 이동\nrobots.txt에도 경로 미기재"],
        ],
        results: [
          ["서버 IP를 알아도 직접 접속 불가", "Cloudflare를 거친 요청만 서버 도달"],
          ["Redis 장애에도 서비스 유지", "장애 때는 요청 제한을 건너뛰고 통과"],
          ["응답 속도로 관리자 키를 알아내는 공격 차단", "고정 시간 비교 · 로그에 남았을 수 있는 키 즉시 교체"],
        ],
        trouble: {
          title: "외부 보안 스캔 지적 4건",
          cause: "보안 헤더 누락 · 없는 경로도 정상 페이지로 응답",
          fix: "CSP · HSTS 등 보안 헤더 추가, 없는 경로는 실제 404로 처리",
        },
      },
      issue: {
        label: "인증 없는 공개 서비스",
        desc: "로그인이 없어 누구나 API를 호출 가능. 서버 노출 · 크롤러 남용 · 관리자 페이지 노출이 실제 위협.",
      },
      solution:
        "지킬 대상을 가용성과 비용으로 잡았다. 서버는 Cloudflare 뒤에 숨기고, 남용 트래픽은 앱에 닿기 전에 끊고, 관리자 영역은 \"없는 페이지\"로 응답한다.",
      features: [
        {
          label: "Cloudflare IP 대역만 허용",
          desc: "80/443을 Cloudflare IP 대역에만 열어, 서버 IP를 알아도 직접 접속 불가.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "관리자 영역 존재 은닉",
          desc: "키가 틀리면 401 대신 404 · 메인 리다이렉트로 존재 자체를 숨김. robots.txt에도 경로를 적지 않음.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "남용 IP 자동 차단 · 2단 Rate Limit",
          desc: "IP당 10초 30건 · 1분 60건 2단 제한, 10초 100건 초과 시 15분 차단. Redis 장애 때는 서비스가 멈추지 않도록 통과.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "비밀키 격리",
          desc: ".env는 웹 밖에 권한 600, 웹 루트에는 빌드 결과만 배포. 관리자 경로는 접근 로그 미기록.",
          accent: "rgba(0,242,96,0.25)",
        },
      ],
      items: [
        {
          label: "관리자 인증 - 고정 시간 비교",
          desc: "키 비교는 timingSafeEqual로 처리해 응답 속도 차이로 키를 알아내는 공격 차단, 로그에 남았을 수 있는 키는 즉시 교체.",
          accent: "rgba(255, 80, 80, 0.5)",
        },
        {
          label: "보안 헤더 · soft 404 차단",
          desc: "CSP · HSTS 등 보안 헤더 추가로 외부 스캔 지적 4건 해소, 없는 경로는 실제 404로 처리.",
          accent: "rgba(255, 150, 50, 0.3)",
        },
      ],
    },

    /* Stack 탭 — 할 줄 아는 것 카드: 아이콘 · 한 줄 제목 · 한 줄 기술 */
    capabilities: [
      { icon: "stream", title: "실시간 스트리밍 - 제목\u00a0먼저, 등급은 나중에", tech: "SSE · EventSource · Nginx" },
      { icon: "batch", title: "외부 API 한도 운영 - 무료 한도로 하루 AI 호출 330회", tech: "Gemini API · Redis 카운터 · node-cron" },
      { icon: "pipeline", title: "수집 파이프라인 - 보도자료\u00a0원문 30초마다 수집", tech: "RSS · SEC EDGAR · Redis 중복 제거" },
      { icon: "shieldCheck", title: "공개 서비스 보안 - 서버 IP를 알아도 직접 접속 불가", tech: "Cloudflare · iptables · Helmet · Rate Limit" },
    ],

    stackGroups: [
      {
        category: "Frontend",
        items: [
          "React 18",
          "TypeScript",
          "Vite",
          "React Router",
          "TanStack Query",
          "localStorage 쿼리 영속 캐시",
          "Zustand",
          "styled-components",
          "EventSource SSE",
          "무한스크롤 · 스켈레톤",
          "Pretendard 자체 호스팅",
        ],
      },
      {
        category: "Backend",
        items: [
          "Node.js 20",
          "Express",
          "mysql2 커넥션 풀",
          "ioredis",
          "node-cron",
          "Helmet",
          "express-rate-limit",
          "axios",
          "SSE 브로드캐스터",
          "Telegram Bot API 롱폴링",
        ],
      },
      {
        category: "Data",
        items: [
          "MySQL 8",
          "Redis",
          "복합 인덱스",
          "오프셋 페이징",
          "INSERT IGNORE 멱등 수집",
          "isProcessed 상태 머신",
          "Redis 방문 · 유입 집계",
        ],
      },
      {
        category: "AI & External API",
        items: [
          "Gemini API",
          "프롬프트 설계 · JSON 강제",
          "SEC EDGAR",
          "Finnhub",
          "FINRA",
          "RSS · Atom 파싱",
          "전역 레이트 슬롯",
        ],
      },
      {
        category: "Infra & Ops",
        items: [
          "OCI 프리티어",
          "Nginx",
          "PM2",
          "Cloudflare Origin Cert · WAF",
          "Cloudflare Web Analytics",
          "보안 헤더 CSP · HSTS",
          "iptables",
          "배포 스크립트",
          "Vitest",
        ],
      },
      {
        category: "SEO & 접근성",
        items: [
          "크롤러용 사전 렌더링",
          "동적 사이트맵 2,772 URL",
          "Google Search Console",
          "Open Graph · Twitter Card",
          "JSON-LD",
          "canonical",
          "robots.txt",
          "prefers-reduced-motion",
          "WCAG 확대 허용",
        ],
      },
    ],

    timeline: [
      {
        date: "2026.06",
        content: "설계 · 문서 선작성",
        detail: "아키텍처 · DB 스키마 · API 명세 · AI 파이프라인을 코드보다 먼저 문서화, 모노레포 구조 확정",
      },
      {
        date: "2026.07 초",
        content: "백엔드 MVP",
        detail: "SEC · Finnhub 수집, Gemini 분석 큐, REST API + SSE 스트림 완성",
      },
      {
        date: "2026.07.08",
        content: "첫 프로덕션 배포 v1.0",
        detail: "OCI 서버 구축, Cloudflare HTTPS · Origin Cert, microradar.kr 오픈",
      },
      {
        date: "2026.07.10",
        content: "분석 품질 개선",
        detail: "8-K 본문 · EX-99.1 파싱으로 제목 기반 분석 탈피, Vitest 단위 테스트 도입",
      },
      {
        date: "2026.07.15",
        content: "보도자료 원문 직접 수집",
        detail: "보도자료 배포처 3곳 추가, 공시에도 시가총액\u00a0필터 적용, 단일 페이지 통합 · SEO 정비",
      },
      {
        date: "2026.07.20",
        content: "대시보드 · 종목 상세 고도화",
        detail: "3열 레이아웃 · 인라인 종목 상세, Newsfile 보도자료 소스 추가, 관심종목 동선 정리",
      },
      {
        date: "2026.07.23",
        content: "AI 큐 정지 사고 해결",
        detail: "모델 버전 고정 · 정지 6시간\u00a0→\u00a01시간 · 사용량\u00a0집계\u00a0시각\u00a0정정, 밀린 517건은 주말에 일괄 분석, 다국어 중복 차단",
      },
      {
        date: "2026.08.24",
        content: "텔레그램 알림 봇",
        detail: "회원가입 없이 /start로 구독하는 S\u00a0·\u00a0A 등급 즉시 푸시, CSP · HSTS 보안 헤더 적용",
      },
      {
        date: "2026.09.16",
        content: "이슈 탭 · UI 전면 개편",
        detail: "추가 AI 호출 없는 주식 병합 · 인수합병 · 티커 변경 탭, 시간 열 피드 · 모바일 하단 메뉴",
      },
      {
        date: "2026.09.23",
        content: "AI 큐 · 피드 정합성",
        detail: "뉴스 · 공시를 한 대기열에서 최신순으로 처리해 공시 대기 평균 7.3시간 해소, 한도 초과 오류(429)를 분당 · 일일 · 지출 한도별로 분류",
      },
      {
        date: "2026.09.29",
        content: "검색 노출 · 실적 탭",
        detail: "크롤러용 사전 렌더링 · 검색엔진용 사이트맵 주소 2,772개, 밀린\u00a0뉴스\u00a0473건 주말 일괄 분석, 실적 · 어닝콜 탭",
      },
      {
        date: "2026.12 현재",
        content: "상시 운영",
        detail: "운영 비용 $0 유지",
      },
    ],
  },
];

/* 화면에 나가는 문구의 줄바꿈 다듬기 — 규칙은 typeset.js */
export const projects = typesetDeep(projectsData);
