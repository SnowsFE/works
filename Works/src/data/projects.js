/* ===================================================
   프로젝트 통합 데이터 파일
   - Projects.jsx (카드 목록) + ProjectDetail.jsx (상세)
   가 모두 이 파일에서 import해 단일 출처를 유지합니다.
=================================================== */

export const projects = [
  /* ─────────────────────────────────────────────── */
  /*  id: 1 — 한국교육평가원                         */
  /* ─────────────────────────────────────────────── */
  {
    id: 1,
    /* 카드 목록 뷰 필드 */
    img: "/media/card-kedu.webp", /* 카드용 축소본 (원본 point-wallet-pc.png) */
    imgLight: true, /* 밝은 화면 캡처 — 카드에서 더 어둡게 */
    github: null,
    live: null,
    desc: "4개 교육원 실서비스 운영. 리워드 포인트 시스템 설계와 4개 교육원 동시 오픈, 쿼리 최적화, 사람인 REST API 배치 자동화까지 레거시 ASP 환경에서 풀스택 개발을 담당했습니다.",
    stack: ["Classic ASP", "MSSQL", "사람인 REST API", "Windows Scheduler", "JavaScript"],

    /* 상세 뷰 필드 */
    title: "한국교육평가원",
    titleHighlight: "원",
    period: "2024.12 — 현재",
    tag: "PRODUCTION",
    tagline:
      "레거시 ASP · MSSQL로 운영되는 4개 교육원 실서비스에서 포인트 시스템 설계, 쿼리 최적화, 외부 API 배치 자동화를 맡았다",
    /* 상단 핵심 성과 한 줄 */
    highlight: "열정 포인트 4개 교육원 자정 자동 동시 오픈 · 오픈일 약 1만 명 일괄 지급",
    role: "풀스택 개발 · DB 설계 · 성능 최적화",
    environment: "Classic ASP · MSSQL · 실서버 운영",
    scale: "4개 교육원 · 160개 과정 · 실사용자 대상",

    /* Overview 탭 — 대표 화면 · 배경 · 내가 한 일 TOP 3 · 배운 점 */
    overview: {
      cover: {
        title: "대표 화면 — 열정 통장 · 2026.11 오픈",
        rows: [
          [
            { src: "/media/point-wallet-pc.png", size: [1600, 763], caption: "PC 열정 통장 — 내역마다 유효기간과 잔여 포인트, 오른쪽에 사용 조건 · 환불 규정 안내" },
            { src: "/media/point-wallet-mobile.png", size: [356, 797], caption: "모바일 열정 통장" },
          ],
        ],
      },
      background: [
        ["상황", "ILI · KPCP · LEI · KPEI 4개 교육원이 사이트와 DB를 따로 쓰는 자격증 교육 서비스. 160개 과정이 실사용자 대상으로 운영 중이다."],
        ["제약", "Classic ASP · MSSQL로 오래 운영된 레거시라 외래키가 없고, 교육원마다 원본 파일 · 관리자 폴더 · 인코딩이 조금씩 다르다. 운영 중인 서버에 기존 데이터를 건드리지 않고 기능을 붙여야 했다."],
        ["역할", "기획 명세를 받아 DB 설계 · 서버 로직 · 회원 화면 · 관리자 화면 · 4개 교육원 이식 · 오픈 후 운영까지 맡았다."],
      ],
      topWorks: [
        {
          tab: "point",
          title: "열정 포인트 — 설계부터 4개 교육원 동시 오픈까지",
          desc: "잔액 숫자 하나 대신 적립 1건씩 따로 쌓는 원장 구조로 설계. 소멸일 · 결제에 쓴 포인트 · 과정 취소 시 회수분까지 전부 추적 가능. 중복 지급 · 동시 사용은 DB 제약으로 차단.",
        },
        {
          tab: "board",
          title: "1:1 게시판 재설계 · 쿼리 최적화",
          desc: "구 · 신 게시판 별도 조회 + COUNT 분리 구조를 CTE + UNION ALL + COUNT(*) OVER() 단일 쿼리로 통합해 7~8초 → 1~2초. 외부 에디터를 쓸 수 없는 환경이라 글쓰기 에디터도 contentEditable로 직접 구현.",
        },
        {
          tab: "recruit",
          title: "취업정보센터 배치 자동화",
          desc: "사람인 REST API를 Windows 스케줄러 배치로 묶어 12개 직무를 1시간마다 자동 수집. 접속 도메인으로 교육원을 구분해 4곳이 코드 하나를 공유.",
        },
      ],
      lessons: [
        "처음 기획서는 회원마다 잔액 숫자 하나만 두는 방식이었다. 그런데 소멸일, 결제에 쓴 포인트, 과정 취소 때 돌려받을 포인트까지 생각하니 숫자 하나로는 설명이 안 됐다. 받은 포인트를 한 건씩 남기도록 바꾸고 나서는 \"왜 이 금액이에요?\"라는 문의에 내역만 보면 답할 수 있게 됐다.",
        "포인트가 두 번 들어가는 걸 막으려고 처음엔 코드에서 \"이미 받았는지\"만 확인했다. 그런데 같은 요청이 거의 동시에 두 번 오면 둘 다 통과할 수 있었다. 결국 DB에서 같은 지급은 한 번만 저장되게 막아 두는 게 제일 확실했다.",
        "오래된 시스템이라 새로 짜는 게 더 쉬워 보일 때가 많았다. 하지만 실제 회원이 쓰고 있는 서비스라, 기존 데이터는 그대로 두고 옆에 붙이는 방법부터 찾게 됐다. 4개 교육원 DB를 구조 변경 없이 한 번에 조회한 것도 그렇게 나온 방법이다.",
      ],
    },

    metrics: [
      {
        before: "4개 교육원 리워드 포인트 신규 오픈",
        arrow: "11.30 00시 4곳 자동 공개",
        value: "4곳",
        desc: "저장 즉시 실서버에 반영되는 FTP 환경이라 날짜 조건으로 공개 시점을 걸어 두어 4곳이 같은 시각에 자동 공개. 4개 교육원 오픈일 대상 약 1만 명 일괄 지급",
      },
      {
        before: "1:1 게시판 리스트 조회",
        arrow: "7~8s → 1~2s",
        value: "5배",
        desc: "CTE 통합 쿼리 + 복합 인덱스 적용으로 전체 성능 5배 향상",
      },
      {
        before: "4개 분산 DB 단일 쿼리 통합",
        arrow: "4DB → 1Query",
        value: "4DB",
        desc: "외래키 없이 REPLACE 문자열 정규화만으로 Cross DB JOIN 설계 — 레거시 환경에서 스키마 변경 없이 과정 상세 전체 조합",
      },
      {
        before: "취업정보 수동 업데이트 구조",
        arrow: "수동 → 배치 자동화",
        value: "288회/일",
        desc: "사람인 REST API × Windows 스케쥴러 배치 파이프라인 — 12개 직무 카테고리를 1시간 간격 자동 수집. VBScript JSON 파싱, HTTP_HOST 기반 4개 교육원 분기, IP 화이트리스트 보안까지 단일 코드베이스로 구현",
      },
    ],

    /* ── 열정 포인트: 원장 설계 ── */
    pointSystem: {
      intro:
        "수강생이 강의 · 시험 · 앱 사용으로 포인트를 쌓고 자격증 발급 결제에 쓰는 리워드 시스템이다. 회원가입 때 무료로 주는 3과정을 모두 듣고 시험까지 합격하면 과정당 1,400P씩 4,200P, 여기에 앱 첫 로그인 1,000P를 더해 5,200P가 된다. 최소 사용 조건 5,000P를 넘기므로 무료 수강이 첫 자격증 결제로 이어지는 구조다. 엑셀 16시트 분량의 기획 명세를 받아 설계 · DB · 서버 로직 · 회원 화면 · 관리자 화면 · 4개 교육원 이식 · 오픈 운영까지, 2026년 10월부터 12월까지 개발 전 과정을 맡았다.",
      issue: {
        label: "잔액 컬럼 하나로는 설명할 수 없는 포인트",
        desc: "기획 명세는 회원 테이블에 보유 포인트 컬럼 하나를 두는 구조. 적립마다 다른 소멸일, 결제에 쓴 적립분, 과정 변경 시 회수 대상을 추적할 수 없고, 잔액이 원장과 어긋나면 정합성 점검 배치 · 화면까지 따로 필요.",
      },
      solution:
        "잔액을 저장하지 않고 적립 묶음인 로트의 남은 금액 합계로 계산하도록 설계를 바꿨다. 모든 적립은 RW_Grant 함수 하나를 지나고, 중복 지급은 DB 유니크 인덱스가, 같은 회원의 동시 사용은 회원 단위 잠금이 막는다. 사용 · 회수 · 소멸이 어느 로트에서 일어났는지 모두 남기 때문에 잔액 캐시와 정합성 점검 배치가 필요 없어졌다.",
      stats: [
        { value: "11", label: "포인트 테이블" },
        { value: "1", label: "적립 진입 함수" },
        { value: "365일", label: "로트별 유효기간" },
        { value: "0", label: "잔액 캐시 테이블", highlight: true },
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
        { label: "원장", text: "tblPointLot" },
        { label: "내역 · 알림", text: "tblPointHistory" },
        { label: "화면", text: "플레이어 모달 +NP" },
      ],
      design: [
        {
          label: "잔액 = 로트의 남은 금액 합계",
          desc: "적립 1건 = 로트 1개, 로트마다 소멸일을 따로 보유.\n잔액을 저장하지 않아 원장과 어긋날 값 자체가 없음. 금액 변경은 pl_remain = pl_remain - @amt 같은 상대 계산만 사용하고 이력은 삭제하지 않음. 유일한 예외는 오픈 일괄 지급 회차 취소로, 한 번도 쓰지 않은 로트만 삭제.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "중복 지급은 두 겹으로 막는다",
          desc: "중복 방지 키는 아이디|이벤트|대상. 대상은 차시면 과정코드-차시, 시험이면 과정코드-급수, 앱이면 APP이며 관리자 지급만 매번 새 키 생성.\n1차로 잠금 안에서 조회, 그래도 동시에 들어온 요청은 2차로 유니크 인덱스가 차단. 이 위반은 오류가 아니라 '이미 지급' 코드인 DUP로 기록.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "회원 단위 잠금",
          desc: "sp_getapplock으로 'RW_ + 아이디' 잠금, 최대 10초 대기. 적립 · 결제 사용 · 회수가 같은 키로 순서대로 처리되어 서로 겹치지 않음.\n로트는 UPDLOCK · ROWLOCK으로 읽어, 같은 회원이 결제 두 건을 동시에 진행해도 같은 로트 이중 사용 불가.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "음수 잔액이 생기지 않게",
          desc: "차감은 'pl_remain >= 뺄 금액'일 때만 실행하고 바뀐 행이 정확히 1개인지 확인, 아니면 전부 롤백.\n테이블에도 CHECK(0 ≤ 남은 금액 ≤ 적립액) 제약을 걸어 코드가 틀려도 DB 단에서 음수 차단.",
          accent: "rgba(190,120,255,0.3)",
        },
      ],
      designMore: [
        {
          label: "적립 경로는 RW_Grant 하나",
          desc: "강의 · 시험 · 앱 · 관리자 · 일괄 지급 모두 같은 함수를 통과. 중복 · 제외 회원 · 수강 기간 · 정책 확인을 한곳에서 처리.\n지급이 실패해도 진도 저장 · 채점에는 영향 없음. 세션이 끊겨 놓친 차시는 다음 화면 진입 때 보완 지급.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "실패도 이유와 함께 남긴다",
          desc: "지급 시도는 성공 · 실패 모두 tblRewardLog에 결과 코드로 기록. 실패 시 원장 · 내역은 ROLLBACK하고 이유만 남김.\n포인트가 들어오지 않은 이유를 DUP · NO_POLICY · ENDED 같은 코드로 바로 확인 가능.",
          accent: "rgba(100,160,255,0.25)",
        },
        {
          label: "소멸일은 날짜로 끊는다",
          desc: "소멸일은 적립일 + 365일 되는 날의 23:59. 화면에 보이는 날짜 = 마지막 사용 가능일.\n교육원마다 DB가 따로라 소멸 배치도 사이트별 4개 등록. 매일 13시에 호출 키가 맞을 때만 실행해 지난 로트를 소멸 처리하고, 소멸 90일 전 앱 푸시 1회 발송.",
          accent: "rgba(255,160,60,0.25)",
        },
        {
          label: "바뀔 정책은 설정값으로",
          desc: "환불 시 복구 여부, 결제 적립률, 적립 금액, 결제 한도를 tblPointConfig로 분리. 결제 적립률 5%는 현재 꺼 둔 상태.\n운영 정책이 바뀌어도 코드 수정 없이 관리자 화면에서 변경, 변경 기록은 로그로 보존.",
          accent: "rgba(0,242,96,0.25)",
        },
      ],
      tables: {
        lot: {
          name: "tblPointLot",
          role: "적립 원장",
          cols: "1.2fr 0.95fr 1.6fr",
          rows: [
            ["pl_lotId", "BIGINT · PK", "적립 1건 = 로트 1개"],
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
            ["tblPointLot", "원장", "적립 묶음, 잔액의 원본"],
            ["tblPointHistory", "내역", "회원이 보는 내역 1줄 = 알림 1건"],
            ["tblPointUse", "사용", "결제 1건 단위 · 보류 · 확정 · 해제 등 상태 8종"],
            ["tblPointUseDetail", "사용 상세", "어느 로트 · 어느 과정에서 빠졌는지"],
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
        ["잔액 캐시 테이블", "로트 합계", "원장과 어긋날 저장값 자체를 없앰"],
        ["정합성 점검 테이블 · 배치 · 화면", "삭제", "점검할 캐시가 없어짐"],
        ["푸시 대기열 · 템플릿 테이블", "ph_pushYn", "내역 1줄 = 알림 1건, 상태값으로 발송 관리"],
        ["오픈 전 완료 차시 목록", "오픈 일괄 지급", "오픈일에 정규 수강 중인 건만 한 번에 지급"],
        ["엑셀 업로드 일괄 지급", "조건 검색", "조건으로 대상을 골라 일괄 지급"],
      ],
      logs: {
        result: {
          name: "tblRewardLog",
          role: "지급 결과 코드",
          cols: "0.95fr 0.75fr 1.9fr",
          rows: [
            ["SUCCESS", "지급", "원장 · 내역 · 로그가 한 트랜잭션으로 들어감"],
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
      /* 실제 운영 코드 발췌. 주석은 원문 그대로, 들여쓰기만 탭 → 공백 */
      codes: [
        {
          lang: "VBScript",
          label: "RW_Grant — 중복 지급 방지 키와 두 겹 차단 (발췌)",
          code: `'  ■ RW_Grant 처리 순서 (기존 SP 설계와 동일)
'    ① 값 확인 + refKey / idemKey 생성
'    ② 회원 상태 (GtblMemberInfo.mem_opt = '1' 만)
'    ③ 금액 결정 (관리자=입력값 / 그 외=tblRewardPolicy 매칭) + 만료일수(tblPointConfig)
'    ④ 트랜잭션 시작 + 회원 단위 잠금(sp_getapplock · SQL Server 기본 제공)
'    ⑤ 중복 확인 (tblPointLot.pl_idemKey)
'    ⑥ tblPointLot     적립 원장 INSERT
'    ⑦ tblPointHistory 회원 내역 INSERT (지급 후 잔액 포함)
'    ⑨ tblRewardLog    성공 기록 → COMMIT
'    ⑩ 실패하면 ROLLBACK 후 tblRewardLog 에 실패 이유 기록

rw_ref  = Left(rw_ref, 100)
rw_idem = rw_uid & "|" & rw_ev & "|" & rw_ref
' …(생략) ② 회원 상태 · ③ 금액 결정

    ' ⑤ 중복 확인
    Set rw_dc = RW_Cmd("SELECT COUNT(*) FROM tblPointLot WHERE pl_idemKey = ?")
    Call RW_P(rw_dc, 200, 160, rw_idem)
    Set rw_drs = rw_dc.Execute
    If Err.Number <> 0 Then Exit Do
    If CLng(rw_drs(0)) > 0 Then rw_code = "DUP" : rw_msg = "이미 지급됨"
    rw_drs.Close : Set rw_drs = Nothing : Set rw_dc = Nothing
    If rw_code <> "" Then Exit Do

    ' ⑥ 적립 원장
    '    소멸일 = 날짜 기준 : 적립일 + 일수 날의 23:59 (SMALLDATETIME 반올림 대비 · 사실상 그날 끝에 소멸 · 화면 날짜 = 마지막 사용 가능일)
    Set rw_ic = RW_Cmd("SET NOCOUNT ON; " & _
                       "INSERT INTO tblPointLot (pl_userId, pl_eventType, pl_refKey, pl_idemKey, pl_amount, pl_remain, " & _
                       "  pl_earnedAt, pl_expireAt, pl_status, pl_policyId, pl_appliedAmount, pl_batchId) " & _
                       "VALUES (?, ?, ?, ?, ?, ?, GETDATE(), DATEADD(MINUTE, -1, CAST(DATEADD(DAY, ? + 1, CAST(GETDATE() AS DATE)) AS DATETIME)), 'ACTIVE', ?, ?, NULL); " & _
                       "SELECT CAST(SCOPE_IDENTITY() AS VARCHAR(20))")
    ' …(생략) ⑦ 내역 · ⑨ 성공 로그 · COMMIT

  ' ⑩ 중간에 멈췄으면 전부 되돌림
  If rw_inTx Then
    rw_errDesc = Err.Description
    Err.Clear
    rw_txConn.Execute "IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION", , 129
    Err.Clear
    If rw_code = "" Then
      If InStr(rw_errDesc, "UX_tblPointLot_idemKey") > 0 Then
        rw_code = "DUP" : rw_msg = "이미 지급됨 (동시 요청)"
      Else
        rw_code = "ERROR" : rw_msg = rw_errDesc
      End If
    End If
  End If`,
        },
        {
          lang: "SQL",
          label: "tblPointLot — 설치 SQL 원문 (이후 추가분은 주석)",
          code: `CREATE TABLE dbo.tblPointLot (
    pl_lotId         BIGINT IDENTITY(1,1) NOT NULL,
    pl_userId        VARCHAR(30)   NOT NULL,
    pl_eventType     VARCHAR(20)   NOT NULL,   -- CHAPTER / APP_INSTALL / EXAM / ADMIN / PAYMENT_EARN / RESTORE / ADMIN_RESTORE
    pl_refKey        VARCHAR(100)  NOT NULL,   -- 과정코드-차시 / 과정코드-급수 / APP / Moid-loi_idx
    pl_idemKey       VARCHAR(160)  NOT NULL,   -- userId|eventType|refKey
    pl_amount        INT           NOT NULL,
    pl_remain        INT           NOT NULL,
    pl_earnedAt      DATETIME      NOT NULL CONSTRAINT DF_tblPointLot_earnedAt DEFAULT (GETDATE()),
    pl_expireAt      DATETIME      NOT NULL,
    pl_status        VARCHAR(10)   NOT NULL CONSTRAINT DF_tblPointLot_status DEFAULT ('ACTIVE'),  -- ACTIVE / USED / EXPIRED / REVOKED
    pl_policyId      INT           NULL,
    pl_appliedAmount INT           NULL,       -- 지급 당시 정책 금액
    pl_batchId       BIGINT        NULL,
    pl_notify30At    DATETIME      NULL,
    pl_notify7At     DATETIME      NULL,
    pl_revokedAt     DATETIME      NULL,
    regDate          DATETIME      NOT NULL CONSTRAINT DF_tblPointLot_regDate DEFAULT (GETDATE()),
    CONSTRAINT PK_tblPointLot PRIMARY KEY CLUSTERED (pl_lotId),
    CONSTRAINT CK_tblPointLot_remain CHECK (pl_remain >= 0 AND pl_remain <= pl_amount)
)
CREATE UNIQUE INDEX UX_tblPointLot_idemKey ON dbo.tblPointLot (pl_idemKey)
CREATE INDEX IX_tblPointLot_user_status ON dbo.tblPointLot (pl_userId, pl_status) INCLUDE (pl_remain, pl_expireAt)
CREATE INDEX IX_tblPointLot_status_expire ON dbo.tblPointLot (pl_status, pl_expireAt) INCLUDE (pl_userId, pl_remain)

-- 이후 추가
--   pl_notify90At DATETIME NULL : 소멸 90일 전 알림 보낸 시각
--   pl_batchRef VARCHAR(40) NULL + 필터 인덱스 IX_tblPointLot_batchRef : 오픈 일괄 지급 회차 (OPEN-오픈일)
--   pl_status 값에 CHANGED (과정 변경 회수)`,
        },
      ],
      /* 화면 캡처 — size는 원본 [가로, 세로] (한 줄 안에서 높이를 맞추는 데 쓴다)
         회원 아이디 · 관리자 아이디 · 생년월일은 가렸다 */
      screens: {
        earn: {
          title: "적립 순간 — 강의 · 시험을 마치면 바로 뜨는 모달",
          rows: [
            [
              {
                src: "/media/point-player-pc.png",
                size: [1600, 761],
                caption: "PC 플레이어 · 12강 완료 +19P — 차시마다 관리자가 적은 문구가 함께 뜬다",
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
                caption: "2급 시험 합격 +300P — 시험 결과 화면 위",
              },
              {
                src: "/media/point-exam-modal-1.png",
                size: [975, 823],
                caption: "1급 합격 +400P — 자격증 발급 안내 모달 위에 겹쳐 뜬다",
              },
            ],
          ],
        },
        wallet: {
          title: "열정 통장 — 학습자가 보는 잔액 · 내역",
          rows: [
            [
              {
                src: "/media/point-wallet-pc.png",
                size: [1600, 763],
                caption: "PC — 내역마다 유효기간과 잔여 포인트, 오른쪽에 사용 조건 · 유효 기간 · 환불 규정 안내",
              },
              {
                src: "/media/point-wallet-mobile.png",
                size: [356, 797],
                caption: "모바일 열정 통장",
              },
              {
                src: "/media/point-mypage-mobile.png",
                size: [353, 794],
                caption: "모바일 마이페이지 — 보유 포인트 · 안 읽은 알림 수",
              },
            ],
          ],
        },
        notify: {
          title: "앱 푸시 · 알림함 — ph_pushYn이 실제로 남는 곳",
          rows: [
            [
              {
                src: "/media/point-push.jpg",
                size: [900, 1236],
                caption: "앱 푸시 — 시험 합격 적립",
              },
              {
                src: "/media/point-alarm-mobile.png",
                size: [357, 795],
                caption: "알림함 — 안 읽은 적립 알림",
              },
              {
                src: "/media/point-admin-member-push.png",
                size: [781, 663],
                caption: "관리자 회원 알림 — 앱 푸시 발송 완료 · 관리자 회수 건은 보내지 않음 · 알림함 읽음 여부",
              },
            ],
          ],
        },
        amount: {
          title: "적립 금액 설정 — 기준값과 맞는지 저장 전에 보여준다",
          rows: [
            [
              {
                src: "/media/point-admin-amount.png",
                size: [1600, 789],
                caption: "차시별 포인트 합이 강의 기준값 700P와 맞는지 바로 표시 · 차시 문구는 {차시} {포인트} {과정명}을 치환",
              },
            ],
          ],
        },
        recall: {
          title: "회수 — 사라질 포인트를 먼저 보여주고, 회수한 적립은 원장에 남긴다",
          rows: [
            [
              {
                src: "/media/point-course-change.png",
                size: [546, 612],
                caption: "과정 변경 확인 — 이 과정에서 받은 포인트 중 아직 쓰지 않은 800P가 회수된다고 먼저 알린다",
              },
              {
                src: "/media/point-admin-member.png",
                size: [780, 661],
                caption: "관리자 회원 원장 — 보유 · 소멸 예정 · 사용 · 회수 · 소멸 막대, 회수한 적립은 지우지 않고 취소선으로 남긴다",
              },
            ],
          ],
        },
        admin: {
          title: "운영 화면 — 오늘의 적립 현황",
          rows: [
            [
              {
                src: "/media/point-admin-live.png",
                size: [1600, 768],
                caption: "포인트 현황 — 오늘 적립 건수 · 금액을 유형별로 나누고, 이력은 10초마다 새로고침 · 회원 정보 가림",
              },
            ],
          ],
        },
      },
      security: [
        {
          label: "관리자 권한 · 감사 기록",
          desc: "지급 · 회수 · 설정 · 일괄 지급은 상위 관리자 레벨만 사용 가능. 관리자 지급 · 회수는 tblAdminAudit에, 설정 변경은 로그에 기록.",
          accent: "rgba(255, 80, 80, 0.5)",
        },
        {
          label: "적립 금액 기준값 검사",
          desc: "강의 과정 합계 700 · 2급 300 · 1급 400 · 앱 1,000을 기준값으로 두고 다르면 차이 표시. 기준 초과 시 화면 · 서버 양쪽에서 저장 차단, 고쳐야 할 칸으로 커서 이동.",
          accent: "rgba(255, 150, 50, 0.3)",
        },
        {
          label: "제외 회원 차단",
          desc: "평생교육이용권 회원처럼 포인트 대상이 아닌 회원은 적립 기록 자체를 남기지 않음. 결제 포인트 칸 · 마이페이지 · 알림함 · 앱 푸시 · 내역 접근까지 차단.",
          accent: "rgba(0, 242, 96, 0.3)",
        },
      ],
    },

    /* ── 열정 포인트: 결제 사용 ── */
    pointPayment: {
      issue: {
        label: "결제창에 가 있는 동안의 포인트",
        desc: "자격증 결제는 PG 결제창을 거치는 구조. 승인 뒤에 차감하면 그사이 같은 포인트로 다른 결제가 가능하고, 결제창 전에 확정하면 결제 실패 · 창 닫기 때 포인트가 사라짐. 카드 · 이체는 바로 끝나지만 가상계좌는 입금 전까지 결과를 알 수 없음.",
      },
      solution:
        "결제를 세 단계로 나눴다. 포인트를 적용하는 순간 로트에서 미리 빼 두는 HOLD, 승인되면 확정하는 CONFIRMED, 실패하거나 나가면 로트로 되돌리는 RELEASED다. 차감은 회원 잠금 안에서 잔액을 다시 확인한 뒤 금액을 과정별로 나누고, 과정마다 먼저 받은 로트부터 뺀다. 어느 로트 · 어느 과정에서 얼마가 빠졌는지 남기므로 과정 하나만 환불돼도 되돌릴 곳을 안다.",
      stats: [
        { value: "8", label: "결제 상태값" },
        { value: "4", label: "결제 수단" },
        { value: "1분", label: "가상계좌 입금 확인 주기" },
        { value: "10초", label: "결제창 이동 해제 유예", highlight: true },
      ],
      screens: {
        checkout: {
          title: "결제 화면 — 적용을 누르는 순간 보류된다",
          rows: [
            [
              {
                src: "/media/point-checkout.png",
                size: [1020, 540],
                caption: "보유 포인트 · 이번 결제 최대 사용액 · 사용 조건을 같이 보여주고, 적용하면 90,000원 → 85,000원처럼 최종 금액에 바로 반영",
              },
            ],
          ],
        },
        admin: {
          title: "통합 결제 관리 — 오픈 뒤 실제 결제",
          max: "780px",
          rows: [
            [
              {
                src: "/media/point-admin-payment.png",
                size: [1346, 162],
                caption: "12.01 결제 — 90,000원 과정에 5,000P를 써서 85,000원을 가상계좌로 입금 완료, 결제 금액 아래에 사용 포인트가 함께 찍힌다 · 회원 정보 열은 잘라냄",
              },
            ],
          ],
        },
        setting: {
          title: "포인트 기본 설정 — 결제 규칙은 관리자 설정값",
          rows: [
            [
              {
                src: "/media/point-admin-setting.png",
                size: [1600, 783],
                caption: "사용 단위 · 최소 사용 · 과정당 최대 5,000P, 최소 결제금액 1,000원, 카드 결제 대기 30분이 지나면 보류 자동 반환 · 항목마다 마지막 수정자와 시각 · 관리자 아이디 가림",
              },
            ],
          ],
        },
      },
      phases: [
        {
          badge: "01 · HOLD",
          title: "적용하는 순간 보류",
          desc: "포인트 적용 시 회원 잠금 안에서 잔액 · 이번 결제 최대 사용액을 다시 계산하고 로트에서 미리 차감.\n새 보류를 만들면 이전 보류는 해제, 설정값으로 둔 카드 결제 대기 시간 30분 안에 결제하지 않으면 자동 반환. 결제 실패 · 창 닫기에도 포인트 유실 없음.",
          accent: "rgba(255,160,60,0.6)",
        },
        {
          badge: "02 · CONFIRMED",
          title: "승인되면 확정",
          desc: "카드 · 계좌이체는 승인 직후 확정.\n가상계좌는 발급 뒤에도 보류를 유지하다 입금 확인 시 확정, 입금 기한 + 2시간 경과 시 반환. 입금 확인은 매분 크론과 화면 진입 시점 두 곳에서 반영.",
          accent: "rgba(0,242,96,0.6)",
        },
        {
          badge: "03 · RELEASED",
          title: "나가면 바로 되돌림",
          desc: "취소 · 창 닫기 · 페이지 이탈 · 승인 실패 · 응답 없음이면 빼 둔 포인트를 로트로 반환. 이탈은 sendBeacon으로 전송.\n결제 폼 제출 후 10초 안의 이탈은 결제창 이동으로 판단해 보류 유지. bfcache에 남은 뒤로가기 페이지가 다시 보이면 화면도 미적용 상태로 복원.",
          accent: "rgba(100,160,255,0.6)",
        },
      ],
      states: {
        intro:
          "오픈 뒤에는 포인트를 쓰지 않은 결제도 tblPointUse에 pu_useAmount = 0인 1줄로 남는다. 그래서 포인트 흐름인 HOLD · CONFIRMED · RELEASED와 일반 결제 흐름인 PAID · VBANK · FAIL이 같은 상태값 안에 있다.",
        lanes: [
          {
            label: "포인트 사용",
            steps: [
              { state: "READY" },
              { by: "포인트 적용", state: "HOLD" },
              { by: "승인 · 입금 확인", state: "CONFIRMED" },
              { by: "주문 삭제", state: "REFUNDED" },
            ],
            note: "카드 · 계좌이체는 승인 직후, 가상계좌는 입금 확인 시 확정. 가상계좌 발급 후에도 입금 전까지 HOLD 유지.",
          },
          {
            label: "보류 해제",
            steps: [{ state: "HOLD" }, { by: "취소 · 이탈 · 실패", state: "RELEASED" }],
            note: "사용 취소 · 결제창 닫기 · 페이지 이탈 · 다른 보류 생성 · 승인 실패 · 응답 없음 · 카드 결제 대기 시간 경과 · 가상계좌 입금 기한 + 2시간 경과",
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
          ["HOLD", "포인트를 로트에서 미리 빼 둔 상태"],
          ["CONFIRMED", "포인트 사용 확정"],
          ["RELEASED", "빼 둔 포인트를 로트로 되돌림"],
          ["PAID", "포인트 없이 결제 완료"],
          ["VBANK", "포인트 없이 가상계좌 입금 대기"],
          ["FAIL", "포인트 없는 주문의 결제 실패"],
          ["REFUNDED", "주문 삭제 · 환불 처리됨"],
        ],
      },
      /* 동작 설명용 예시 — 과정별 차감액(take)은 [과정 A, 과정 B] 순서 */
      fifo: {
        intro:
          "결제에 쓸 금액을 먼저 과정별로 나누고, 과정마다 적립일 · 로트 번호 순으로 남은 금액을 뺀다. 소멸일이 지난 로트는 건너뛴다. 유효기간이 모두 365일이라 먼저 받은 포인트가 먼저 소멸되므로, 먼저 쓰게 하면 소멸로 잃는 포인트가 가장 적다.",
        note: "숫자는 동작 설명용 예시",
        aside:
          "과정 B만 환불되면 로트 3에서 빠진 60P가 반환 대상. 환불 시 포인트 복구는 현재 정책상 꺼 두었고 설정으로 켤 수 있음.",
        courses: ["과정 A", "과정 B"],
        lots: [
          { id: 1, date: "11.30", event: "강의 차시", amount: 50, take: [50, 0] },
          { id: 2, date: "11.30", event: "강의 차시", amount: 50, take: [50, 0] },
          { id: 3, date: "12.01", event: "시험 합격", amount: 300, take: [20, 60] },
          { id: 4, date: "12.02", event: "앱 첫 로그인", amount: 1000, take: [0, 0] },
        ],
      },
      codes: [
        {
          lang: "VBScript",
          label: "결제 사용 차감 — 회원 잠금 → 잔액 재확인 → 과정별 FIFO 차감 (발췌)",
          code: `' 회원 잠금 (inc_reward_helper 와 같은 키 → 지급 · 회수 · 사용이 겹치지 않음)
Function PPY_Lock(ppy_u)
  PPY_Lock = False
  On Error Resume Next
  Set ppy_kc = RW_Cmd("SET NOCOUNT ON; DECLARE @u NVARCHAR(255); SET @u = N'RW_' + CAST(? AS NVARCHAR(100)); DECLARE @r INT; " & _
                      "EXEC @r = sp_getapplock @Resource = @u, @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 10000; " & _
                      "SELECT @r")
  Call RW_P(ppy_kc, 200, 30, ppy_u & "")
  Set ppy_kr = ppy_kc.Execute
  If Err.Number <> 0 Then Exit Function   ' Err 는 남겨 둠 → 호출한 쪽이 ROLLBACK
  ppy_lk = CLng(ppy_kr(0))
  ppy_kr.Close : Set ppy_kr = Nothing : Set ppy_kc = Nothing
  If Err.Number <> 0 Then Exit Function
  If ppy_lk >= 0 Then PPY_Lock = True
End Function

Do
  If Not RW_TxOpen() Then ppy_msg = "커넥션 실패 " & rw_txErr : Exit Do
  rw_txConn.Execute "SET XACT_ABORT ON; BEGIN TRANSACTION", , 129
  If Err.Number <> 0 Then Exit Do
  ppy_inTx = True
  If Not PPY_Lock(ppy_u) Then ppy_msg = "회원 잠금 실패" : Exit Do

  ' 잔액 확인은 잠금 안에서
  ppy_bal = PPY_Balance(ppy_u)
  ppy_mx  = PPY_MaxUse(ppy_bal, ppy_pay, ppy_list)
  If ppy_mx <= 0 Then
    ppy_code = "INSUFFICIENT" : ppy_msg = "사용할 수 있는 포인트가 없습니다. (보유 " & FormatNumber(ppy_bal, 0) & "P)"
    Exit Do
  End If
  If ppy_w > ppy_mx Then
    ppy_code = "INVALID" : ppy_msg = "이번 결제에는 최대 " & FormatNumber(ppy_mx, 0) & "P 까지 사용할 수 있습니다. (보유 " & FormatNumber(ppy_bal, 0) & "P)"
    Exit Do
  End If
  ppy_allocStr = PPY_Alloc(ppy_list, ppy_w)
  ppy_use   = ppy_allocSum
  If ppy_use <> ppy_w Then ppy_msg = "배분 오류 (" & ppy_use & "/" & ppy_w & ")" : Exit Do

  ppy_hMoid = PPY_NewMoid()
  ' …(생략) tblPointUse 에 HOLD 1줄 INSERT + SCOPE_IDENTITY 로 ppy_useId 받음

  ' 과정별로 만료 임박 적립 건부터 차감 + 상세 기록
  ppy_aItems = Split(ppy_allocStr, ",")
  For ppy_ai = 0 To UBound(ppy_aItems)
    If Trim(ppy_aItems(ppy_ai)) <> "" Then
      ppy_ap   = InStrRev(ppy_aItems(ppy_ai), "=")
      ppy_acd  = Left(ppy_aItems(ppy_ai), ppy_ap - 1)
      ppy_need = PPY_Num(Mid(ppy_aItems(ppy_ai), ppy_ap + 1))
      ppy_guard = 0
      Do While ppy_need > 0 And ppy_guard < 500
        ppy_guard = ppy_guard + 1
        Set ppy_lc = RW_Cmd("SELECT TOP 1 pl_lotId, pl_remain FROM tblPointLot WITH (UPDLOCK, ROWLOCK) " & _
                            "WHERE pl_userId = ? AND pl_status = 'ACTIVE' AND pl_remain > 0 AND pl_expireAt > GETDATE() " & _
                            "ORDER BY pl_earnedAt ASC, pl_lotId ASC")   ' 먼저 획득한 적립 건부터 차감
        Call RW_P(ppy_lc, 200, 30, ppy_u)
        Set ppy_lr = ppy_lc.Execute
        If Err.Number <> 0 Then Exit Do
        If ppy_lr.EOF Then ppy_msg = "적립 건 부족" : ppy_lr.Close : Exit Do
        ppy_lot = CDbl(ppy_lr("pl_lotId"))
        ppy_rem = CLng(ppy_lr("pl_remain"))
        ppy_lr.Close : Set ppy_lr = Nothing : Set ppy_lc = Nothing
        If ppy_rem < ppy_need Then ppy_take = ppy_rem Else ppy_take = ppy_need

        Set ppy_uc = RW_Cmd("SET NOCOUNT ON; UPDATE tblPointLot SET " & _
                            "  pl_status = CASE WHEN pl_remain - ? = 0 THEN 'USED' ELSE pl_status END, " & _
                            "  pl_remain = pl_remain - ? " & _
                            "WHERE pl_lotId = ? AND pl_status = 'ACTIVE' AND pl_remain >= ?; SELECT @@ROWCOUNT")
        Call RW_P(ppy_uc, 3, 0, ppy_take)
        Call RW_P(ppy_uc, 3, 0, ppy_take)
        Call RW_P(ppy_uc, 20, 0, ppy_lot)
        Call RW_P(ppy_uc, 3, 0, ppy_take)
        Set ppy_ur = ppy_uc.Execute
        If Err.Number <> 0 Then Exit Do
        If CLng(ppy_ur(0)) <> 1 Then ppy_msg = "적립 건 차감 실패" : ppy_ur.Close : Exit Do
        ppy_ur.Close : Set ppy_ur = Nothing : Set ppy_uc = Nothing

        Set ppy_dc2 = RW_Cmd("INSERT INTO tblPointUseDetail (pud_useId, pud_lotId, pud_amount, pud_courseCode) VALUES (?, ?, ?, ?)")
        Call RW_P(ppy_dc2, 20, 0, CDbl(ppy_useId))
        Call RW_P(ppy_dc2, 20, 0, ppy_lot)
        Call RW_P(ppy_dc2, 3, 0, ppy_take)
        Call RW_P(ppy_dc2, 200, 50, Left(ppy_acd, 50))
        ppy_dc2.Execute , , 128
        If Err.Number <> 0 Then Exit Do
        Set ppy_dc2 = Nothing
        ppy_need = ppy_need - ppy_take
      Loop
      If Err.Number <> 0 Or ppy_need > 0 Then
        If ppy_msg = "" Then ppy_msg = "차감 중 오류 " & Err.Description
        Exit Do
      End If
    End If
  Next

  rw_txConn.Execute "IF @@TRANCOUNT > 0 COMMIT TRANSACTION", , 129
  If Err.Number <> 0 Then Exit Do
  ppy_inTx = False
  ppy_code = "SUCCESS"
Loop While False

If ppy_inTx Then
  If ppy_msg = "" Then ppy_msg = Err.Description
  Err.Clear
  rw_txConn.Execute "IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION", , 129
  Err.Clear
End If
Call RW_TxClose()`,
        },
      ],
      security: [
        {
          label: "결제 금액은 서버가 다시 계산",
          desc: "화면에서 넘어온 금액은 쓰지 않고 DB에서 다시 조회. 결제 서명 데이터도 서버에서 생성하고, 승인 직전 금액 · 결제 수단을 대조해 다르면 망취소.",
          accent: "rgba(255, 80, 80, 0.5)",
        },
        {
          label: "사용 한도도 잠금 안에서 다시 계산",
          desc: "잔액 · 이번 결제 최대 사용액은 회원 잠금을 잡은 뒤 서버에서 계산. 요청액이 더 크면 INVALID, 쓸 포인트가 없으면 INSUFFICIENT로 차단.",
          accent: "rgba(255, 80, 80, 0.4)",
        },
        {
          label: "하나라도 어긋나면 전부 되돌림",
          desc: "SET XACT_ABORT ON으로 트랜잭션 시작. 과정별 배분 합계가 요청액과 다르거나, 로트 차감이 정확히 1행이 아니거나, DB 오류 시 ROLLBACK. 보류 기록 · 로트 차감 · 사용 상세는 항상 함께 반영되거나 함께 취소.",
          accent: "rgba(255, 150, 50, 0.4)",
        },
        {
          label: "환불 연동은 세 값이 모두 맞을 때만",
          desc: "통합 자격증 관리에서 주문 삭제 시 각 교육원 환불 API를 서버 간 호출. 교육원 코드 · 아이디 · 거래번호가 모두 일치할 때만 처리하고, 포인트를 복구하지 않은 건도 로그로 기록.",
          accent: "rgba(255, 150, 50, 0.3)",
        },
      ],
    },

    /* ── 열정 포인트: 4개 교육원 이식 · 오픈 ── */
    pointRollout: {
      issue: {
        label: "같은 기능을 서로 다른 4개 사이트에",
        desc: "교육원마다 DB가 따로이고, 같은 화면도 원본 파일 · 관리자 폴더 이름 · 들여쓰기가 조금씩 다름. 파일 인코딩도 EUC-KR과 UTF-8이 섞여 그대로 복사하면 한글 깨짐. 이 상태로 4곳을 같은 시각에 오픈해야 하는 상황.",
      },
      solution:
        "ILI에서 먼저 만들고 테스트한 뒤 나머지 3곳으로 옮겼다. 공통 파일은 그대로 복사하고, 원본이 다른 화면은 블록 단위로 이식했다. 파일을 올리면 바로 실서버에 반영되는 FTP 환경이라, 미리 올린 코드가 노출되지 않도록 날짜 조건으로 공개 시점을 걸어 두었다. 그래서 11월 30일 00시에 4곳이 같은 시각에 자동으로 열렸다.",
      stats: [
        { value: "4", label: "교육원 동시 오픈" },
        { value: "1일", label: "3개 교육원 이식" },
        { value: "30 · 29", label: "통째 복사 · 블록 이식" },
        { value: "약 1만 명", label: "오픈일 일괄 지급", highlight: true },
      ],
      flowSteps: [
        { label: "10.23", text: "설계 확정" },
        { label: "10.29 ~ 11.26", text: "ILI 구현 · 테스트" },
        { label: "11.26", text: "이식 준비 · 단계 공개" },
        { label: "11.27", text: "KPCP · LEI · KPEI 이식" },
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
          title: "오픈 일괄 지급 화면 — 실행과 회차 취소",
          max: "640px",
          rows: [
            [
              {
                src: "/media/point-admin-open-batch.png",
                size: [782, 531],
                caption: "교육원 1곳 화면 — 오픈일 기준 대상 2,018명, 4개 교육원 합계 약 1만 명 · 정규 수강 중인 회원에게 오픈 전에 끝낸 차시 · 합격 시험을 한 번에 지급, 다시 실행해도 받은 건은 건너뛴다. 아래는 회차 단위 취소",
              },
            ],
          ],
        },
      },
      strategy: [
        {
          label: "날짜 조건으로 단계 공개",
          desc: "파일마다 날짜 조건 3줄을 넣어 테스트 계정 1개 → 11.27 09:00 3개 → 11.30 00:00 전체 순으로 자동 공개. 사이트당 14파일 15곳에 적용.\ninclude 하나로 묶으면 함수 · 변수 이중 정의 오류가 나서 파일마다 직접 삽입.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "같은 파일 + 다른 점 목록",
          desc: "변경 파일을 스크립트로 분류해 통째로 복사할 30개와 블록만 옮길 29개로 구분.\n사이트별 원본을 대조해 덮어써도 되는지 판정하고, 관리자 폴더 이름이 다른 교육원은 파일 세트를 별도 구성.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "여러 번 실행해도 안전한 설치 SQL",
          desc: "테이블은 OBJECT_ID … IS NULL, 데이터는 IF NOT EXISTS로 감싸 이미 있으면 건너뜀. DROP · DELETE 미사용.\n이식용 SQL은 기준 교육원 DB의 설정값을 '비었을 때만 · 없는 키만' 복사하고 끝에 확인 쿼리 배치. 이식 후 구조 대조 SQL로 4개 DB 스키마 일치 확인.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "오픈 일괄 지급과 회차 단위 취소",
          desc: "오픈 전에 들은 강의 · 합격한 시험은 오픈일에 정규 수강 중인 건만 한 번에 지급, 4개 교육원 합계 약 1만 명. 20명씩 나눠 처리하고 앱 푸시는 미발송.\n회차 취소는 한 번도 쓰지 않은 로트와 그 내역만 한 트랜잭션으로 삭제, 결제에 쓴 건은 남겨 목록으로 표시. 중복 방지 키도 함께 사라져 날짜를 고친 뒤 같은 회차 재실행 가능.",
          accent: "rgba(255,80,80,0.3)",
        },
      ],
      codes: [
        {
          lang: "VBScript",
          label: "날짜 조건 단계 공개 — 파일마다 같은 3줄 (x_ 자리는 파일별 접두어)",
          code: `x_testOnly = (Now() < DateSerial(2026, 11, 30))
x_testIds = "|테스트계정A|"
If Now() >= DateSerial(2026, 11, 27) + TimeSerial(9, 0, 0) Then x_testIds = "|테스트계정A|테스트계정B|테스트계정C|"`,
        },
        {
          lang: "SQL",
          label: "재실행 안전 설치 SQL — 있으면 건너뛰고 지우지 않는다",
          code: `-- 1-1. 적립 원장 (잔액의 원본)
IF OBJECT_ID('dbo.tblPointLot', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.tblPointLot ( … )   -- 컬럼 정의는 Point System 탭의 설치 SQL 참고
    CREATE UNIQUE INDEX UX_tblPointLot_idemKey ON dbo.tblPointLot (pl_idemKey)
    CREATE INDEX IX_tblPointLot_user_status ON dbo.tblPointLot (pl_userId, pl_status) INCLUDE (pl_remain, pl_expireAt)
    CREATE INDEX IX_tblPointLot_status_expire ON dbo.tblPointLot (pl_status, pl_expireAt) INCLUDE (pl_userId, pl_remain)
END
GO

-- 3-4. 정책 : 시험 합격 (전 과정 공통) · 앱 설치
IF NOT EXISTS (SELECT 1 FROM dbo.tblRewardPolicy WHERE rp_eventType IN ('EXAM', 'APP_INSTALL') AND rp_regAdmin = 'SYSTEM')
BEGIN
    INSERT INTO dbo.tblRewardPolicy ( … ) VALUES ( … )
END
GO`,
        },
        {
          lang: "SQL",
          label: "오픈 일괄 지급 회차 취소 — 한 트랜잭션 (ASP 문자열 속 SQL을 줄만 나눠 옮김)",
          code: `SET NOCOUNT ON; SET XACT_ABORT ON;
DECLARE @b VARCHAR(40), @a VARCHAR(50); SET @b = ?; SET @a = ?;
DECLARE @t TABLE (id BIGINT PRIMARY KEY, amt INT);
BEGIN TRANSACTION;

INSERT INTO @t (id, amt) SELECT L.pl_lotId, L.pl_amount FROM tblPointLot L WITH (UPDLOCK)
  WHERE L.pl_batchRef = @b AND L.pl_remain = L.pl_amount
    AND NOT EXISTS (SELECT 1 FROM tblPointUseDetail D WHERE D.pud_lotId = L.pl_lotId);

DELETE H FROM tblPointHistory H INNER JOIN @t T ON T.id = H.ph_lotId;
DECLARE @nH INT; SET @nH = @@ROWCOUNT;

DELETE L FROM tblPointLot L INNER JOIN @t T ON T.id = L.pl_lotId;
DECLARE @nL INT, @pt INT, @nU INT, @nSkip INT; SET @nL = @@ROWCOUNT;
SET @pt = ISNULL((SELECT SUM(amt) FROM @t), 0);
SET @nSkip = (SELECT COUNT(*) FROM tblPointLot WHERE pl_batchRef = @b);

INSERT INTO tblRewardLog (rl_userId, rl_eventType, rl_refKey, rl_resultCode, rl_resultMsg, rl_amount, rl_createdAt)
  VALUES (NULL, 'OPEN_ROLLBACK', @b, 'DONE',
          N'admin=' + @a + N' 적립 건 ' + CAST(@nL AS NVARCHAR(10)) + N' · 내역 ' + CAST(@nH AS NVARCHAR(10)) + N'줄 · '
            + CAST(@pt AS NVARCHAR(12)) + N'P 삭제 · 결제에 써서 남긴 건 ' + CAST(@nSkip AS NVARCHAR(10)),
          @pt, GETDATE());

COMMIT TRANSACTION;
SELECT @nL, @pt, @nSkip;`,
        },
      ],
      troubles: [
        {
          label: "EUC-KR · UTF-8 혼재",
          desc: "회사 파일은 EUC-KR + CRLF이고 정해진 몇 개만 UTF-8. 편집 도구가 UTF-8로 바꾼 파일은 사이트에서 한글 깨짐 → 원래 인코딩으로 복원하고 UTF-8 예외 목록을 따로 관리.\nUTF-8 페이지에서 EUC-KR 파일을 include하면 깨져 Server.Execute로 분리 실행. 인코딩마다 값이 달라지던 한글 비교 문자열은 ChrW + nvarchar 파라미터로 통일.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "include 이중 정의 · 오류 처리 범위",
          desc: "같은 include가 두 번 들어가 이름 재정의 오류 발생. 함수는 ExecuteGlobal로 한 번만 정의하고 완료 플래그로 관리.\ninclude 안의 On Error GoTo 0이 페이지 전체 오류 처리까지 꺼 버린 사례가 있어, 오류 처리는 함수 안으로 한정.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "ADO 트랜잭션 대신 SQL 트랜잭션",
          desc: "ADO BeginTrans가 Classic ASP에서 '수동/분산 트랜잭션 모드' 오류 발생.\n트랜잭션을 SQL 안의 BEGIN TRAN ~ COMMIT으로 옮기고, 회원 단위 잠금도 같은 트랜잭션 안에서 획득.",
          accent: "rgba(190,120,255,0.3)",
        },
      ],
    },

    architecture: {
      screenshot: "/media/course-detail.jpg",
      screenshotCaption: "과정 상세 페이지 — 4개 DB 데이터를 단일 뷰로 통합",
      solution:
        "4개 DB에 흩어진 데이터를 Cross DB JOIN으로 묶었다. 외래키가 없는 레거시라 DB마다 과정명 키가 조금씩 달랐는데, REPLACE로 문자열을 정규화해 맞췄다. 스키마는 건드리지 않고 단일 쿼리로 과정 상세 전체를 조합한다.",
      issue: {
        label: "4개 DB 분산 구조",
        desc: "강의 DB · 자격증 DB · 결제 DB · 교육원 DB 각각 분리 운영 — 외래키 없는 레거시 환경에서 Cross DB JOIN 필수",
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
      codeBlock: `SELECT
  l.lec_lecName, l.lec_lecIntro,
  l.lec_tutorName, l.lec_img,
  t.lnum,
  c.li_manage, c.li_manageNum, c.li_profit,
  q.tqa_q1, q.tqa_a1
  -- ... q1~q10 / a1~a10

FROM GtblLectureInfo AS l

LEFT JOIN tblnumber t
  ON REPLACE(l.lec_lecName, '.', '')
   = REPLACE(t.lname, '.', '')

LEFT JOIN [license].dbo.GtblLicenseInfo AS c
  ON REPLACE(c.li_lecName, '.', '')
   = REPLACE(l.lec_lecName, '.', '')
  AND li_Opt = 1

LEFT JOIN [lei.or.kr].dbo.GtblLectureInfo AS d
  ON REPLACE(d.lec_lecName, '.', '')
   = REPLACE(l.lec_lecName, '.', '')

LEFT JOIN [lei.or.kr].dbo.tblTeacherQnA AS q
  ON d.lec_lecCode = q.tqa_leccode

WHERE l.lec_lecCode = :lec_lecCode`,
    },

    queryEngineering: {
      title: "Query Engineering — 7~8s → 1~2s",
      issue: {
        label: "게시판 응답 7~8초",
        desc: "구/신 게시판 이원화 + COUNT 별도 쿼리 분리 실행 구조 — 목록 로딩 7~8초, 검색 15초 이상 반복으로 전면 재설계 필요.",
      },
      before: "구/신 게시판 별도 조회 + COUNT 쿼리 분리 — 7~8초",
      solution:
        "구 · 신 게시판을 CTE 안에서 UNION ALL로 합치고, ROW_NUMBER와 COUNT(*) OVER()로 페이지 데이터와 전체 건수를 한 번에 가져오도록 바꿨다. 날짜가 '오후 8:50:20' 같은 VARCHAR라 그대로는 정렬이 안 돼서, CASE WHEN + CHARINDEX + SUBSTRING으로 24시간 형식으로 직접 파싱했다. 목록 조회가 7~8초에서 1~2초로 줄었다.",
      techniques: [
        {
          label: "CTE + UNION ALL",
          desc: "구 게시판 GtblQaABoard와 신 게시판 tblSukangReading을 WITH 절 안에서 통합. \n2번의 쿼리를 단일 실행으로 압축.",
        },
        {
          label: "VARCHAR DateTime 파싱",
          desc: 'brd_writeday가 "2025-12-12 오후 8:50:20" 형식의 VARCHAR로 저장되어 있어 UNION ALL 후 ORDER BY 불가. CASE WHEN + CHARINDEX + SUBSTRING으로 오전/오후 파싱 후 24시간 포맷으로 통일.',
        },
        {
          label: "ROW_NUMBER() 페이징",
          desc: "ROW_NUMBER() OVER(ORDER BY parsed_date DESC)로 오프셋 기반 페이징. \nOFFSET-FETCH 없이 레거시 환경에서도 동작.",
        },
        {
          label: "COUNT(*) OVER() 인라인 집계",
          desc: "전체 건수 조회를 위한 별도 COUNT 쿼리 제거. COUNT(*) OVER()를 \nSELECT 안에 포함해 단일 쿼리로 총 건수와 데이터를 동시 반환.",
        },
        {
          label: "NOLOCK + 복합 인덱스",
          desc: "읽기 전용 목록에 WITH(NOLOCK) 적용. brd_userId + brd_writeday, brd_isDeleted + brd_writeday 복합 인덱스 2개 추가로 필터링 성능 최적화.",
        },
      ],
      result: "리스트 조회 7~8초 → 1~2초 · 검색 15초 이상 → 1~2초",
      codeBlock: `WITH BoardCTE AS (
  -- 구 게시판
  SELECT
    brd_idx, brd_userId, brd_title, brd_content,
    brd_isDeleted,
    CONVERT(varchar(23), brd_writeday, 120) AS parsed_date,
    'legacy' AS board_type
  FROM GtblQaABoard WITH(NOLOCK)
  WHERE brd_isDeleted = 0

  UNION ALL

  -- 신 게시판 (VARCHAR datetime 파싱)
  SELECT
    brd_idx, brd_userId, brd_title, brd_content,
    brd_isDeleted,
    CASE
      WHEN CHARINDEX('오후', brd_writeday) > 0
        AND CONVERT(int, SUBSTRING(brd_writeday,12,2)) < 12
        THEN SUBSTRING(brd_writeday,1,11)
          + RIGHT('0'+CONVERT(varchar,CONVERT(int,SUBSTRING(brd_writeday,12,2))+12),2)
          + SUBSTRING(brd_writeday,14,9)
      WHEN CHARINDEX('오전', brd_writeday) > 0
        AND CONVERT(int, SUBSTRING(brd_writeday,12,2)) = 12
        THEN REPLACE(brd_writeday,'오전 12','00')
      ELSE REPLACE(REPLACE(brd_writeday,'오전 ',''),'오후 ','')
    END AS parsed_date,
    'new' AS board_type
  FROM tblSukangReading WITH(NOLOCK)
  WHERE brd_isDeleted = 0
),
Paged AS (
  SELECT *,
    ROW_NUMBER() OVER (ORDER BY parsed_date DESC) AS rn,
    COUNT(*) OVER ()                               AS total_cnt
  FROM BoardCTE
)
SELECT * FROM Paged
WHERE rn BETWEEN :offset AND :offset + :page_size - 1
ORDER BY rn`,
    },

    boardSystem: {
      background:
        "기존 1:1 게시판은 텍스트만 입력할 수 있었다. 수강생 화면 · 관리자 화면 · DB 쿼리까지 다시 설계해 성능과 사용성을 함께 손봤다. 외부 에디터는 레거시 ASP와 충돌하고 번들 제약이 있어 쓰지 않고, contentEditable + XHR로 에디터와 이미지 업로드를 직접 만들었다.",
      screenshots: [
        {
          src: "/media/board-write.png",
          caption: "새 글 작성 — 리치 에디터 + 글목록 패널",
        },
        {
          src: "/media/board-editor.png",
          caption: "에디터 동작 — 서식·이미지 첨부·글자 수 카운트",
        },
      ],
      editor: [
        {
          label: "라이브러리 없는 리치 에디터",
          desc: "Quill·TipTap 등 외부 에디터 없이 contentEditable + execCommand로 직접 구현. 폰트 패밀리·크기·굵기·색상·정렬·표 삽입까지 커버. 레거시 ASP 환경과의 충돌·번들 크기·커스터마이징 한계를 피하기 위한 선택.",
        },
        {
          label: "이미지 업로드 파이프라인 — 핵심 신규 기능",
          desc: "기존 텍스트 전용 게시판에 이미지 첨부 기능 추가. 타입 · 2MB · 최대 2개 클라이언트 사전 검증 → XHR 비동기 업로드 → 서버 저장 후 URL 반환 → AttachmentManager 상태 관리. \n드래그앤드롭·클립보드 붙여넣기도 동일 파이프라인 통과.",
        },
      ],
      legacyIntegration:
        "기존 GtblQaABoard 테이블의 구 게시글을 신규 UI에서 그대로 열람 가능하도록 legacy_mode=1 파라미터와 GetLegacyPost() 함수로 \n 하위 호환 처리. 신구 게시글이 하나의 글목록에 통합 표시되며, 구 게시글의 댓글은 cmt_brdIdx 기준 별도 조회로 정합성 유지.",
      security: [
        {
          label: "파라미터화 쿼리 — SQL Injection 방어",
          desc: "ADODB.Command + CreateParameter로 모든 INSERT/UPDATE/DELETE를 파라미터 바인딩 처리. 문자열 직접 접합 방식 완전 제거. 타입·길이 강제 지정으로 오버플로우 방어.",
          accent: "rgba(255, 80, 80, 0.5)",
        },
        {
          label: "작성자 전용 접근 제어",
          desc: "brd_writer와 Session userid를 서버에서 비교. 타인의 brd_idx로 직접 URL 접근 시 신규 작성 페이지로 강제 리다이렉트. 클라이언트 파라미터 조작으로 우회 불가.",
          accent: "rgba(255, 80, 80, 0.4)",
        },
        {
          label: "답변 존재 시 수정·삭제 잠금",
          desc: "HasComments() 함수가 tblComment를 조회해 관리자 답변 여부를 서버에서 확인. 답변이 달린 게시글은 수정·삭제 폼 자체를 서버에서 차단. 클라이언트에서도 버튼을 숨겨 이중 방어.",
          accent: "rgba(255, 150, 50, 0.4)",
        },
      ],
    },

    popupSystem: {
      issue: {
        label: "팝업 운영 구조 부재",
        desc: "신규 과정 개설 때마다 HTML 직접 수정 필요. 노출 기간 제어 · 클릭 집계가 안 되고 담당자가 매번 수동으로 개입하는 구조.",
      },
      solution:
        "HTML을 직접 고치던 팝업을 DB 기반 관리 화면으로 바꿨다. 관리자가 코드 수정 없이 팝업을 등록 · 수정 · 활성화하고, 노출 기간과 클릭 로그까지 한곳에서 관리한다. 클릭은 tblPopupLog에 따로 쌓고 pop_click_count는 조회용 캐시로만 둬서, 기간별 집계나 A/B 테스트로 넓힐 수 있게 했다.",
      features: [
        {
          label: "기간 기반 노출 쿼리",
          desc: "pop_start_date ≤ GETDATE() ≤ pop_end_date 조건으로 \n 자동 노출·만료. 관리자 등록만으로 지정 시간에 자동 활성화.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "클릭 로그 분리 설계",
          desc: "pop_click_count는 캐시 컬럼. 실 클릭은 tblPopupLog에 별도 적재해 \n기간별 집계·A/B 테스트 확장 가능한 구조.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "AJAX 상태 토글",
          desc: "XHR + popup_toggle.asp로 페이지 새로고침 없이 활성/비활성 즉시 반영. \nJSON 응답 파싱 후 DOM 클래스만 교체.",
          accent: "rgba(0,242,96,0.3)",
        },
      ],
      screenshots: {
        register: {
          src: "/media/popup-register.jpg",
          caption: "팝업 등록 — PC/모바일 이미지 분리 업로드 + 노출 기간 설정",
        },
        edit: {
          src: "/media/popup-edit.jpg",
          caption: "팝업 수정 — 기존 이미지 미리보기 + 선택적 교체 패턴",
        },
      },
    },

    templateSystem: {
      issue: {
        label: "반복 업무 비효율",
        desc: "1:1 게시판 답변 시 동일한 내용을 매번 직접 입력하는 비효율 반복. 배송일 안내, 환불 정책 등 유형이 정해진 답변임에도 별도 시스템 부재 — 담당자마다 내용이 달라지는 문제.",
      },
      solution:
        "자주 쓰는 답변을 카테고리별로 저장해 두고 클릭 한 번으로 복사하는 템플릿 관리 화면을 만들었다. \n인라인 편집, 권한별 수정 제한, 배송일 자동 치환까지 ASP + Vanilla JS 한 페이지에서 처리한다. 삭제는 실제로 지우지 않고 brd_isDeleted + brd_deleted_at으로 표시만 하는 방식으로, 게시판 · 팝업 · 템플릿에 똑같이 적용했다.",
      screenshots: [
        {
          src: "/media/template-list.png",
          caption: "기본 상태 — 카테고리 필터 + 템플릿 목록",
        },
        {
          src: "/media/template-edit.png",
          caption: "인라인 편집 — 클릭 즉시 편집, 편집중 badge 표시",
        },
        {
          src: "/media/template-nav.png",
          caption: "카테고리 네비게이션 — 서브 필터 + 빠른 이동",
        },
      ],
      highlights: [
        {
          label: "배송일 자동 계산 및 플레이스홀더 치환",
          desc: "ASP에서 license DB의 tb_sendDay를 조회해 배송일을 계산하고 JS 변수로 전달. \n고정 템플릿 내 [배송일1]·[배송일2]·[배송일3] 플레이스홀더를 실제 날짜로 자동 치환.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "contentEditable 인라인 편집",
          desc: "제목·내용 클릭 즉시 편집 모드 전환. \n 별도 편집 페이지 없이 DOM 내에서 처리하며 바깥 클릭 시 자동 취소.",
          accent: "rgba(100,160,255,0.3)",
        },
      ],
    },


    recruitCenter: {
      solution:
        "사람인 REST API에서 직무코드별로 채용 공고를 받아 저장하는 배치를 만들었다. Windows 작업 스케줄러가 batch_saramin.bat을 실행하고, bat이 msedge.exe로 배치 페이지를 바깥에서 호출해 서버 내부 대기 없이 돌아간다. 접속 도메인 HTTP_HOST로 교육원을 구분해 4곳이 코드 하나로 각자의 브랜드 테마를 쓴다.",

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
        desc: "12개 카테고리 × 1시간 간격 24회 = 288회/일 — 일 한도 500회의 57.6%만 사용",
      },

      flowSteps: [
        { label: "Windows 스케쥴러", text: "1시간 간격" },
        { label: "배치 실행", text: "batch_saramin.bat" },
        { label: "외부 호출", text: "msedge.exe" },
        { label: "ASP 배치", text: "batch_saramin.asp" },
        { label: "사람인 API", text: "oapi.saramin.co.kr" },
        { label: "DB 갱신", text: "tblAPIJobResult" },
      ],

      features: [
        {
          label: "배치 외부 호출 — 내부 지연 배제",
          desc: "ASP 자체 실행 대신 작업 스케쥴러 → bat 파일 → msedge.exe로 ASP 페이지 외부 호출. 서버 내부 응답 대기 없이 독립 실행 — 배치 지연 제거.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "도메인별 테마 자동 분기",
          desc: "HTTP_HOST로 kpcp·kpei·lei·ili 4개 도메인 감지 후 Primary 색상·로고 자동 전환. 단일 index.asp 코드베이스로 4개 기관 동시 운영.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "API 호출 최적화 — 일 288회",
          desc: "일 500회 제한 대비 12카테고리 × 24시간 = 최대 288회, 한도의 57.6%만 사용. grp_id 단위 DELETE → INSERT로 항상 최신 데이터 유지. 0건 응답 시 기존 데이터 보존.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "IP 제한 + 로그인 월",
          desc: "배치 페이지는 REMOTE_ADDR 화이트리스트로 외부 접근 차단. 채용 공고는 비로그인 사용자 카드 클릭 시 returnUrl을 담아 로그인 페이지로 리다이렉트.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "방문 추적 — IF EXISTS UPSERT",
          desc: "tblRecruitVisit: mem_id + site_id + device_type + visit_date 복합 조건으로 UPSERT. 당일 첫 방문 INSERT, 재방문은 daily_cnt +1. PC/모바일 User-Agent 자동 판별.",
          accent: "rgba(0,242,96,0.25)",
        },
        {
          label: "검색 · 정렬 · 페이징",
          desc: "직무 카테고리 필터 + 기업명·직무명 키워드 검색. 마감 빠른순/늦은순·등록일 최신순/오래된순 4가지 정렬. ROW_NUMBER() 페이징, 페이지당 21건.",
          accent: "rgba(100,160,255,0.25)",
        },
      ],

      tables: {
        group: {
          name: "tblAPICertGroup",
          role: "직무코드 그룹",
          rows: [
            ["grp_id", "int", "PK — 카테고리 ID"],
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
          label: "IP 화이트리스트 — 배치 페이지 접근 제한",
          desc: "REMOTE_ADDR로 허용 IP를 서버에서 검증. 미허용 IP는 'Access Denied' 즉시 반환. 배치 URL 외부 노출 시에도 인가된 서버에서만 실행 가능.",
          accent: "rgba(255, 80, 80, 0.5)",
        },
        {
          label: "비로그인 사용자 접근 차단",
          desc: "Session userid를 JS 변수 isLoggedIn으로 전달. 비로그인 카드 클릭 시 e.preventDefault() + 로그인 리다이렉트. returnUrl 파라미터로 로그인 후 원래 페이지 복귀.",
          accent: "rgba(255, 80, 80, 0.4)",
        },
      ],
    },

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
        detail: "신규 과정 개설 업무 숙지, Classic ASP 기술 숙련",
      },
      {
        date: "2025.02",
        content: "관리자 시스템 기능 확장",
        detail: "실습파일 관리, 마케팅 수신 동의 DB 연동, 시험 페이지 개선",
      },
      {
        date: "2025.04",
        content: "LEI 리뉴얼 착수",
        detail: "Classic ASP + React 연동 성공, IA 설계, 날씨 API 연동",
      },
      {
        date: "2025.07",
        content: "게시판 시스템 전면 개편",
        detail: "1:1 게시판 리뉴얼, 답변 템플릿 시스템 구축, 배송일 자동화",
      },
      {
        date: "2025.09",
        content: "KPCP 리뉴얼",
        detail: "메인 · 자격증 상세 전면 리뉴얼, 보안 강화 전 교육원 적용",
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
        content: "ILI 리뉴얼",
        detail: "메인 · 자격증 안내 · 자격증 상세 PC · 모바일 반응형 리뉴얼, 과정 목록 DB 연동",
      },
      {
        date: "2026.08",
        content: "나의강의실 리뉴얼",
        detail: "KPEI · LEI · KPCP 순차 적용, 시험 합격 후 자격증 신청 · 1급 바로 응시 동선 추가",
      },
      {
        date: "2026.10",
        content: "열정 포인트 설계 · 적립 구현",
        detail: "포인트 적립 · 사용 구조 설계, 중복 지급 · 동시 사용 방지, 강의 차시 적립과 플레이어 연동",
      },
      {
        date: "2026.11",
        content: "열정 포인트 4개 교육원 동시 오픈",
        detail: "앱 푸시 · 결제 사용 · 환불 연동 · 소멸 배치 구현, 11.27 3개 교육원 이식, 11.30 00시 자동 공개",
      },
    ],
  },

  /* ─────────────────────────────────────────────── */
  /*  id: 2 — 마이크로레이더 (MicroRadar)            */
  /* ─────────────────────────────────────────────── */
  {
    id: 2,
    /* 카드 목록 뷰 필드 */
    img: "/media/card-microradar.webp", /* 카드용 축소본 (원본 microradar-main-pc.png) */
    github: null,
    live: "https://microradar.kr",
    desc: "나스닥 마이크로캡 실시간 뉴스·SEC 공시 서비스. 수집 파이프라인부터 AI 등급 분석·SSE 스트리밍·서버 배포까지 혼자 설계하고 운영 비용 $0로 상시 가동 중입니다.",
    stack: ["Node.js", "React", "MySQL", "Redis", "SSE", "Gemini API"],

    /* 상세 뷰 필드 */
    title: "마이크로레이더",
    titleHighlight: "더",
    period: "2026.06 — 현재",
    tag: "LIVE SERVICE",
    heroNote: "개인 프로젝트 · 1인 개발",
    heroCodeLang: "js",
    tagline:
      "나스닥 마이크로캡 뉴스 · SEC 공시를 수집 · AI 분석 · 실시간 스트리밍까지 혼자 설계하고 무료 티어 조합만으로 상시 운영하는 실서비스",
    /* 상단 핵심 성과 한 줄 */
    highlight: "1차 보도자료 30초 주기 수집 · AI 큐 정지 517건 전량 복원 · 월 운영비 $0",
    role: "1인 개발 · 기획 · 백엔드 · 프론트엔드 · 인프라",
    environment: "Node.js · React · MySQL · Redis · OCI",
    scale: "실서비스 운영 중 · microradar.kr",

    /* Overview 탭 — 대표 화면 · 배경 · 내가 한 일 TOP 3 · 배운 점 */
    overview: {
      cover: {
        title: "대표 화면 — microradar.kr · 2026.12.03 캡처",
        rows: [
          [
            { src: "/media/microradar-main-pc.png", size: [1600, 1000], caption: "PC 메인 — 관심종목 · AI 등급 S~D 실시간 피드 · 종목 상세 3열 구성" },
            { src: "/media/microradar-main-mobile.png", size: [520, 1125], caption: "모바일 — 등급 필터 · 하단 메뉴바" },
          ],
        ],
      },
      background: [
        ["문제", "시총 5억 달러 이하 나스닥 종목은 호재 · 공시가 나와도 Benzinga · Yahoo 같은 2차 매체가 받아쓴 뒤에야 보인다. 원문보다 늦고, 노이즈 기사에 묻힌다."],
        ["제약", "1인 개발에 도메인 외 고정비 0. 프리티어 1GB VM 한 대에서 수집 · AI 분석 · 실시간 전송을 모두 돌리고, 외부 API는 무료 한도 안에서만 쓴다."],
        ["역할", "기획 · 백엔드 · 프론트엔드 · 인프라 · 운영 전부. 아키텍처 · DB 스키마 · API 명세를 코드보다 먼저 문서로 썼다."],
      ],
      topWorks: [
        {
          tab: "collect",
          title: "1차 보도자료 직수집 파이프라인",
          desc: "PR 와이어 3곳과 SEC 공시를 직접 폴링해 2차 매체보다 먼저 원문 확보. 시총 게이트를 SEC 본문 다운로드 앞에 두어 대형주를 미리 걸러내고, 집단소송 광고 · 시황 기사 같은 노이즈는 수집 단계에서 제외.",
        },
        {
          tab: "ai",
          title: "Gemini 등급 분석 큐",
          desc: "멈춘 큐의 원인을 셋으로 나눠 해결. 모델 별칭 대신 명시 버전 고정, 한도 카운터를 UTC에서 태평양 시간 리셋 기준으로 정정, 429 뒤 정지 6시간 → 1시간 단축. 밀린 517건 전량 복원.",
        },
        {
          tab: "systemArch",
          title: "1GB VM 한 대 위의 실시간 서비스",
          desc: "Cloudflare로 오리진 은닉, Nginx는 SSE 경로만 버퍼링 해제, Redis는 중복 제거 · 카운터 · 캐시 전용. 폴링 주기는 외부 API 한도에서 역산해 월 운영비 $0 유지.",
        },
      ],
      lessons: [
        "무료 API만 쓰다 보니 한도에 걸려 분석이 멈추는 일이 잦았다. 한도를 피해 가는 방법을 찾기보다, 하루에 쓸 수 있는 양에 맞춰 수집 주기를 처음부터 다시 계산하는 게 답이었다.",
        "AI 모델을 \"최신 버전\"으로 지정해 뒀다가, 구글이 예고 없이 모델을 바꾸면서 분석이 멈춘 적이 있다. 내 코드는 그대로인데 서비스가 멈출 수 있다는 걸 그때 알았고, 지금은 외부 서비스는 버전을 꼭 고정해서 쓴다.",
        "처음엔 AI 분석이 끝난 뒤에 뉴스를 띄웠더니 화면에 늦게 떴다. 제목부터 먼저 보여 주고 등급은 분석이 끝나면 채우도록 바꾸니, 처리 시간은 같은데 훨씬 빠르게 느껴졌다.",
      ],
    },

    metrics: [
      {
        before: "뉴스 소스가 Benzinga · Yahoo 2차 매체 하나",
        arrow: "2차 매체 → 1차 보도자료",
        value: "30초",
        desc: "GlobeNewswire·PRNewswire·Newsfile 3개 PR 와이어를 직수집. 2차 매체가 받아쓰기 전 원문을 30초 주기로 먼저 잡는 구조로 전환",
      },
      {
        before: "AI 분석 큐가 429로 멈춰 백로그 적체",
        arrow: "무기한 정지 → 전량 복원",
        value: "517건",
        desc: "원인 3중 — 모델 별칭의 조용한 이동 · 429 후 6시간 과잉 정지 · 일일 카운터 UTC 기준. 명시 모델 고정 + PT 리셋 정렬 + 정지 1시간 단축으로 밀린 517건 전량 해소",
      },
      {
        before: "서버 · 데이터 · AI 월 운영비",
        arrow: "유료 스택 → 무료 티어 조합",
        value: "$0",
        desc: "OCI 1GB 프리티어 + Cloudflare + SEC·Finnhub·FINRA·Gemini 무료 티어. 도메인 외 고정비 없이 실서비스 상시 가동",
      },
    ],

    /* ── 시스템 아키텍처 ── */
    systemArch: {
      issue: {
        label: "1GB 단일 VM · 무료 티어 제약",
        desc: "프리티어 1GB VM 한 대에 API · DB · 캐시 · 워커 13종을 전부 올려야 하는 구조. 메모리 여유 · 외부 API 호출 한도 · 오리진 노출까지 한 번에 고려해야 하는 상황.",
      },
      solution:
        "역할별로 계층을 나누고, 계층마다 새는 자원을 막는 방식으로 설계했다. Cloudflare가 오리진을 가리고 트래픽을 흡수하며, Nginx는 SSE만 버퍼링을 끄고 나머지는 정적 캐시로 처리한다. Node는 단일 프로세스에 워커를 올리되 폴링 주기를 외부 API 한도에서 역산했고, Redis는 영구 저장이 아니라 중복 제거 · 카운터 · 캐시 전용으로만 쓴다.",
      layers: [
        {
          tier: "CLIENT",
          name: "React SPA · Vite",
          desc: "TanStack Query 무한스크롤 + EventSource 실시간 갱신. 관심종목은 서버 없이 localStorage",
          accent: "rgba(100,160,255,0.6)",
        },
        {
          tier: "EDGE",
          name: "Cloudflare",
          desc: "Universal SSL · DDoS 흡수 · 오리진 IP 은닉. 프록시 ON 고정, OFF면 Origin Cert 무효",
          accent: "rgba(255,160,60,0.6)",
        },
        {
          tier: "WEB",
          name: "Nginx :443",
          desc: "Origin Certificate · /api 리버스 프록시 · /api/stream 만 proxy_buffering off · SPA 폴백",
          accent: "rgba(0,242,96,0.6)",
        },
        {
          tier: "APP",
          name: "Node.js + Express · PM2 :4000",
          desc: "REST · SSE 브로드캐스터 · 수집 · AI 큐 · 텔레그램 봇 · 배치 등 백그라운드 워커 13종. 127.0.0.1 바인딩으로 Nginx만 접근",
          accent: "rgba(0,242,96,0.6)",
        },
        {
          tier: "DATA",
          name: "MySQL 8 · Redis",
          desc: "MySQL은 테이블 12개 영구 저장 · Redis는 중복 제거·카운터·캐시 전용. 둘 다 127.0.0.1 바인딩",
          accent: "rgba(190,120,255,0.6)",
        },
        {
          tier: "EXTERNAL",
          name: "SEC EDGAR · PR 와이어 · Finnhub · FINRA · Gemini · Telegram",
          desc: "전부 무료 티어 — 각 API의 한도가 곧 폴링 주기 설계 제약",
          accent: "rgba(255,80,80,0.6)",
        },
      ],
      workers: [
        ["prWirePoller", "30초", "GlobeNewswire·PRNewswire·Newsfile 1차 보도자료"],
        ["finnhubPoller", "1분", "종목 뉴스 + 시총·플로트 메타 갱신"],
        ["secPoller", "2분", "SEC 8-K·S-1·S-3·424B·SC 13D 공시 감지"],
        ["aiQueue", "72초", "Gemini 분석 큐 · 뉴스와 공시를 발행 최신순 한 줄로"],
        ["haltPoller", "1분", "나스닥 RSS 거래정지 감지"],
        ["telegramBot", "롱폴링", "S · A 등급 즉시 알림 · /start · /stop 구독"],
        ["translitSync", "30분", "기업명 한글 음역 · 티커당 1회 후 영구 저장"],
        ["cikSync · retryBatch", "일 1회", "CIK↔티커 매핑 동기화 · 스킵분 재처리"],
      ],
      cache: [
        ["dedup:news:{url}", "뉴스 URL 중복 제거", "7일"],
        ["dedup:filing:{url}", "공시 URL 중복 제거", "7일"],
        ["meta:{ticker}", "종목 메타 캐시", "30분"],
        ["cik:{cik}", "CIK → 티커 매핑", "24시간"],
        ["gemini:rpd:{PT날짜}", "AI 일일 호출 카운터", "PT 자정"],
        ["ipban:{ip}", "남용 IP 자동 차단", "15분"],
      ],
      codeLang: "nginx",
      codeBlock: `# SSE — 버퍼링을 끄지 않으면 이벤트가 Nginx 버퍼에 갇혀
# 실시간이 아니게 된다. 일반 /api 블록과 반드시 분리한다.
location /api/stream {
  proxy_pass http://127.0.0.1:4000;
  proxy_http_version 1.1;
  proxy_set_header Connection '';

  proxy_buffering off;
  proxy_cache off;
  proxy_read_timeout 24h;
  chunked_transfer_encoding on;
}

location /api/ {
  proxy_pass http://127.0.0.1:4000;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}

location / {
  root /var/www/microradar;
  try_files $uri /index.html;      # SPA 폴백
}`,
    },

    /* ── 수집 파이프라인 ── */
    collect: {
      issue: {
        label: "\"우리만 없는 뉴스\"가 생기는 구조",
        desc: "뉴스 소스가 Benzinga · Yahoo 등 2차 매체를 모은 Finnhub 무료 하나뿐이라 마이크로캡의 1차 보도자료를 통째로 누락. 공시도 8-K · S-1 두 종뿐이라 증자 · 행동주의 지분 공시까지 누락.",
      },
      solution:
        "소스를 1차 보도자료까지 끌어올리고, 들어오는 양이 늘어난 만큼 게이트를 앞단으로 옮겼다. PR 와이어 3곳을 직접 폴링해 원문을 먼저 잡고, 폼타입을 5종으로 넓히되 시총 게이트를 SEC 본문 다운로드 이전에 걸어 대형주 공시가 파이프라인에 들어오기 전에 잘라낸다.",
      sources: [
        {
          key: "PR WIRE ×3",
          name: "GlobeNewswire · PRNewswire · Newsfile",
          cycle: "30초",
          color: "#00f260",
          desc: "1차 보도자료 원문. 와이어마다 티커 확보 방식이 달라 전략을 분리 — GlobeNewswire는 RSS category의 Nasdaq:XXXX, PRNewswire · Newsfile은 본문 관용구 NASDAQ: XXXX를 정규식으로 추출",
        },
        {
          key: "SEC EDGAR",
          name: "8-K · S-1 · S-3 · 424B · SC 13D",
          cycle: "2분",
          color: "#64a0ff",
          desc: "company_tickers.json을 일 1회 받아 CIK↔티커를 미리 매핑 — 공시 건별 API 조회 0회. 본문과 EX-99.1 보도자료를 Range 다운로드로 추출",
        },
        {
          key: "FINNHUB",
          name: "종목 뉴스 · 시총 · 플로트 · 섹터",
          cycle: "1분",
          color: "#ffa03c",
          desc: "무료 60req/분을 1.1초 간격 전역 슬롯으로 직렬화. 여러 워커가 동시에 부르면 한도가 터지므로 호출을 한 줄로 직렬화",
        },
        {
          key: "FINRA · SEC FTD",
          name: "공매도 잔고 · 일별 비율 · 인도실패",
          cycle: "일 1회",
          color: "#be78ff",
          desc: "잔고가 3주씩 묵고 평상시에도 63% 종목에 경고색이 떠서 화면 표시는 2026.09에 제거, 수집은 유지 — 유일한 거래량 시계열이라 AI 등급 검증 분석에 사용. 압축 파일은 외부 의존성 없이 zlib으로 직접 해제",
        },
      ],
      flowSteps: [
        { label: "수집", text: "PR · SEC · Finnhub" },
        { label: "중복 제거", text: "URL · 스토리 · 언어" },
        { label: "게이트", text: "시총 ≤ $500M" },
        { label: "저장", text: "MySQL" },
        { label: "1차 송출", text: "SSE 제목 먼저" },
        { label: "AI 큐", text: "등급 분석" },
      ],

      screenshot: {
        src: "/media/microradar-stock.png",
        caption:
          "종목 상세 — 시총 · 유통주식수 · 섹터 · 거래소 같은 Finnhub 메타와 보도자료 · 매체 뉴스 · SEC 공시가 AI 등급 · 한국어 요약과 함께 한 종목으로 모인 화면",
      },
      dedup: [
        {
          badge: "01 · URL",
          title: "URL 중복 — Redis SET",
          desc: "가장 기본 단계. 같은 링크는 7일간 재수집하지 않음.\n소스가 늘어도 하나의 네임스페이스를 공유해 교차 중복까지 차단.",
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
          title: "다국어 동시 송출 — 실측 9건 → 1건",
          desc: "와이어가 같은 PR을 8개 언어로 뿌리는데 URL이 전부 달라 1 · 2단계를 그대로 통과.\n문자셋 검사 + 감지 언어 조합으로 영어 원문 1건만 통과.",
          accent: "rgba(255,80,80,0.6)",
        },
      ],
      features: [
        {
          label: "시총 게이트를 본문 요청 *이전*에",
          desc: "Finnhub 시총 단위는 백만달러, DB는 천달러 — ×1000 변환이 빠지면 게이트가 통째로 무력화.\n대형주를 SEC 본문 다운로드 전에 잘라내 실측 한 사이클 23건 차단 = AI 23건·SEC 요청 23건 절감.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "제목이 아니라 본문을 읽는다",
          desc: "8-K 제목은 \"8-K - COMPANY (CIK) (Filer)\"가 전부라 제목만 넣으면 AI가 \"특별한 내용 없음\"만 반환.\n공시 index에서 본문 + EX-99.1 보도자료를 추출해 분석 입력으로 사용.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "집계성 노이즈 배제",
          desc: "\"오늘의 급등락 종목 리스트\" · Nasdaq/Dow/S&P/Gold 매크로 시황 기사는 특정 종목의 사건이 아님.\n피드를 덮는 주범이라 수집 단계에서 제외 — 실측 69건 정리.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "로펌 집단소송 광고 차단",
          desc: "PR 와이어 최대 노이즈. 실측 PRNewswire 티커 보유 건 12/12가 전부 집단소송 광고.\n한 종목에 로펌마다 수십 건씩 뿌려 피드를 점거하므로 전량 제외.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "거래 불가 종목 제외",
          desc: "티커 매핑에 실패하는 공시는 대개 CMBS 신탁·부동산 펀드처럼 개인이 거래할 수 없는 대상.\n매핑 실패 시 저장하지 않고 폐기 — 실측 79건 정리.",
          accent: "rgba(190,120,255,0.3)",
        },
        {
          label: "티커 선택 우선순위",
          desc: "한 CIK에 보통주와 우선주 티커가 함께 잡혀 우선주로 덮이는 문제. GL이 GL-PD로 표시되던 사례.\n하이픈 없는 보통주 티커를 우선 선택 — 하이픈 티커 541건 → 20건.",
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
            ["url", "varchar ascii", "UNIQUE — 중복 방지"],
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
      codeBlock: `// ── 3단 중복 제거 ──────────────────────────────
// 1) URL — 같은 링크는 7일간 재수집하지 않는다
const fresh = await redis.set('dedup:news:' + url, 1, 'NX', 'EX', WEEK);
if (!fresh) return null;

// 2) 스토리 — 같은 보도자료를 URL만 바꿔 재송출하는 케이스
const storyKey = title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 120);
if (!(await redis.set('dedup:story:' + storyKey, 1, 'NX', 'EX', WEEK))) return null;

// 3) 언어 — 와이어가 같은 PR을 8개 언어로 뿌리는데 URL이 전부 다르다.
//    문자셋만으로는 부족했다. 중국어 제목에 섞인 영문 단어 때문에
//    구글 언어감지가 en으로 오답을 내는 케이스가 있어 두 판정을 조합한다.
if (hasNonLatinScript(title)) return null;          // 한글 · 가나 · 한자
if (await detectLang(title) !== 'en') return null;  // 힌디 · 말레이 등 라틴 표기

// ── 시총 게이트 (본문 요청 이전) ────────────────
// Finnhub 단위: 백만달러 / DB 단위: 천달러  ->  x1000 변환 필수
const meta = await getMeta(ticker);
if (!meta.marketCap || meta.marketCap > CAP_LIMIT) return null;  // > $500M

// 여기까지 통과한 것만 SEC 본문을 내려받는다
const body = await fetchFilingBody(url);`,
    },

    /* ── AI 분석 파이프라인 ── */
    ai: {
      issue: {
        label: "AI 분석 큐 정지 · 백로그 517건",
        desc: "무료 한도 안에서 돌던 분석 큐가 429로 멈춘 뒤 재개되지 않음. 원인은 하나가 아니라 모델 별칭 · 정지 시간 · 카운터 기준 세 곳에 동시에 존재.",
      },
      solution:
        "429를 \"한도 초과\" 한 덩어리로 보지 않고 원인을 셋으로 분해해 각각 고쳤다. 분석과 기업명 음역이 같은 모델의 하루 500건을 나눠 쓰므로, 음역은 티커당 1회만 호출해 영구 저장하고 이슈 · 실적 탭은 이미 붙은 등급 · 분류를 재활용해 AI 호출을 한 건도 늘리지 않는다.",
      rootCauses: [
        {
          badge: "01 · MODEL",
          title: "별칭이 조용히 이동했다",
          desc: "`-latest` 별칭을 구글이 다른 모델로 옮겼고,\n옮겨간 모델의 소진된 한도를 그대로 물려받아 429.\n→ 명시 버전으로 고정.",
          accent: "rgba(255,80,80,0.6)",
        },
        {
          badge: "02 · BACKOFF",
          title: "정지 6시간이 너무 길었다",
          desc: "그 사이 백로그가 폭증하고, 리셋 시각이 지나도\n깨어나지 않아 쓸 수 있는 한도를 낭비.\n→ 1시간으로 단축.",
          accent: "rgba(255,160,60,0.6)",
        },
        {
          badge: "03 · COUNTER",
          title: "카운터 기준이 어긋났다",
          desc: "일일 카운터가 UTC 날짜인데 구글 리셋은 PT 자정.\n7~8시간 어긋나 리셋 전에 먼저 차단.\n→ PT 날짜로 정정.",
          accent: "rgba(100,160,255,0.6)",
        },
      ],
      quota: [
        { value: "500", label: "무료 RPD / 모델" },
        { value: "0", label: "이슈 탭 추가 호출" },
        { value: "330", label: "실사용 / 일" },
        { value: "$0", label: "AI 비용", highlight: true },
      ],
      grades: [
        { grade: "S", color: "#8B5CF6", desc: "주가 급등락 가능 — FDA 승인·거절, 대형 계약, 기관 대량매수" },
        { grade: "A", color: "#10B981", desc: "명확한 호재/악재 — 실적 개선, 파트너십, 내부자 대량매수" },
        { grade: "B", color: "#6B7280", desc: "약한 호재/악재 또는 중립" },
        { grade: "C", color: "#F59E0B", desc: "약한 악재" },
        { grade: "D", color: "#EF4444", desc: "주가 급락 가능 — 상장폐지 경고, 대형 소송, 실적 쇼크" },
      ],
      features: [
        {
          label: "thinkingBudget: 0 은 선택이 아니라 필수",
          desc: "flash 계열은 thinking 모드가 기본 ON.\n끄지 않으면 추론 토큰만 소진하고 본문이 빈 채로 MAX_TOKENS 종료 — 호출은 나갔는데 결과는 없음.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "`-latest` 별칭 금지",
          desc: "별칭은 구글이 예고 없이 다른 모델로 이동.\n옮겨간 모델의 한도가 이미 소진된 상태라 정상 사용량에서도 429 발생 — 명시 버전으로 고정.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "카운터는 PT 날짜 기준",
          desc: "구글 한도 리셋은 태평양 자정.\nUTC로 세면 7~8시간 어긋나 리셋 직후 한도를 못 쓰고, 리셋 전에 먼저 차단.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "429는 한 덩어리가 아니다",
          desc: "분당 한도 RPM은 지수 백오프 재시도, 일일 한도 RPD는 -1 스킵 후 새벽 배치 복원, 지출 상한은 큐 일시정지.\n하나로 묶으면 무한 재시도에 빠져 3일간 같은 항목을 재시도한 사고 발생. 두 한도는 같은 문구로 오므로 응답의 quotaId 값 PerDay · PerMinute로 구분 — 문구로 가르다 분당 초과를 하루 소진으로 오판해 큐를 1시간 세운 사례 있음.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "뉴스 · 공시를 발행 최신순 한 줄로",
          desc: "오래된 것부터 처리하면 방금 들어온 뉴스가 큐 맨 뒤에서 대기.\n뉴스를 다 소화한 뒤에야 공시를 집던 구조라 가장 빠른 신호인 SEC 공시가 평균 7.3시간 지연 → 둘을 발행 최신순 한 줄로 합쳐 신선한 쪽부터 처리, 추가 호출 0.",
          accent: "rgba(0,242,96,0.25)",
        },
        {
          label: "기업명 한글 음역 분리",
          desc: "무료 번역기는 High Tide를 \"바닷물\"로 옮기듯 브랜드명을 뜻으로 번역.\n분석과 같은 모델의 한도를 나눠 쓰므로 티커당 1회만 호출해 영구 저장 — 1,191종목 일괄 백필.",
          accent: "rgba(190,120,255,0.3)",
        },
      ],
      reuse: {
        label: "AI 추가 호출 없는 재활용 — 이슈 탭",
        desc: "이미 붙은 등급 · 분류를 종목별로 묶어 주식 병합 · 인수합병 · 티커 변경 · 실적 · 어닝콜 탭 구성. 병합 비율 · 효력일 · 티커 변경은 규칙으로 추출하고 단위 테스트 123건으로 검증, 티커 변경은 정답 51건과 대조해 새 기호 41/42 · 오탐 0 확인.",
        screenshot: {
          src: "/media/microradar-issues.png",
          caption: "이슈 탭 — 주식 병합 · 인수합병 · 티커 변경 · 실적 · 어닝콜 · D-day · 비율 · 원문 근거",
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
      codeLang: "js",
      codeBlock: `// 모델은 명시 버전으로 고정 — '-latest' 별칭은 구글이 조용히
// 다른 모델로 옮겨서, 그 모델의 소진된 한도를 그대로 물려받는다.
const MODEL = 'gemini-3.1-flash-lite';

// 일일 카운터는 PT(태평양) 자정 기준 — 구글 리셋 시각과 맞춘다
const key = 'gemini:rpd:' + todayPT();
const used = await redis.incr(key);
if (used === 1) await redis.expireat(key, nextMidnightPT());
if (used > DAILY_BUDGET) return { skip: 'RPD' };

const res = await callGemini(MODEL, {
  contents: [{ role: 'user', parts: [{ text: buildPrompt(item) }] }],
  generationConfig: {
    temperature: 0,                        // 같은 입력 -> 같은 등급
    maxOutputTokens: 500,
    responseMimeType: 'application/json',
    thinkingConfig: { thinkingBudget: 0 }, // 안 끄면 추론 토큰만 쓰고 빈 응답
  },
});

// 429를 한 덩어리로 처리하면 무한 재시도에 빠진다 — 원인별로 분기
if (res.status === 429) {
  if (isRpm(res)) return retryWithBackoff();   // 분당 한도: 1s -> 2s -> 4s
  if (isRpd(res)) return markSkipped(item);    // 일일 한도: isProcessed = -1
  return pauseQueue(ONE_HOUR);                 // 지출 상한: 큐 일시정지
}`,
    },

    /* ── 실시간 스트리밍 ── */
    realtime: {
      issue: {
        label: "등급을 기다리면 뉴스가 늦게 뜬다",
        desc: "AI 분석은 큐를 거쳐 수십 초 소요. 분석이 끝난 뒤에야 화면에 올리면 속보성이 사라지고, 사용자는 새로고침을 눌러야 새 뉴스 확인 가능.",
      },
      solution:
        "노출을 2단계로 쪼갰다. 1차로 수집 즉시 제목과 원문 링크를 SSE로 먼저 내보내고, 2차로 AI 분석이 끝나면 같은 id에 등급 · 요약만 patch 이벤트로 덧씌운다. 사용자는 뉴스를 바로 보고, 등급 배지는 잠시 뒤 카드 위에서 채워진다.",
      flowSteps: [
        { label: "수집", text: "워커 INSERT" },
        { label: "1차 송출", text: "news / filing" },
        { label: "화면", text: "제목 · 원문링크" },
        { label: "AI 완료", text: "grade_update" },
        { label: "패치", text: "등급 · 요약" },
        { label: "유지", text: "heartbeat 30s" },
      ],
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
            "실시간 피드 — 좌 관심종목 · 중앙 등급 · 방향 · 카테고리 · 출처를 담은 시간 열 타임라인 피드 · 우 인라인 종목 상세",
          h: "470px",
        },
        {
          src: "/media/microradar-mobile.png",
          caption: "모바일 — 피드 · 이슈 · 관심 · 가이드 · 알림 하단 메뉴바 · 더보기 접기",
          h: "470px",
        },
      ],
      features: [
        {
          label: "모바일 백그라운드 복귀 재연결",
          desc: "다른 앱에 갔다 오면 피드가 최신이 아닌 문제. 원인은 두 겹 — 포커스 복귀 시 재요청이 꺼져 있었고,\n더 근본적으로 OS가 SSE를 끊는데 브라우저 자동 재연결은 화면이 켜진 뒤에야 동작.\nvisibilitychange·online 시점에 연결이 OPEN이 아니면 강제 재연결.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "탭 배지는 발행 시각 기준",
          desc: "다른 탭에 가 있는 동안 쌓인 건수를 탭 제목에 (3)으로 표시.\n수집 시각으로 세면 발행된 지 6~21시간 지난 2차 매체 기사까지 +1 되어 배지 숫자와 피드가 어긋남.\n마지막으로 본 시점 이후 *발행된* 것만 집계.",
          accent: "rgba(100,160,255,0.3)",
        },
        {
          label: "클라이언트 필터 재검사",
          desc: "SSE 항목은 서버 필터를 우회해 피드 맨 앞에 꽂히는 경로.\n검사가 없으면 \"등급 S만 보는 중인데 grade=null 항목이 올라오는\" 현상 발생. 반대로 걸러진 항목은 나중에 등급이 붙어도 고칠 대상이 없어 누락 → 목록에 없는 id의 등급 갱신이 오면 맨 위 한 페이지를 4초 묶음으로 다시 받아 삽입.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "스트림 1개로 통합",
          desc: "브라우저는 도메인당 SSE 연결을 6개로 제한.\n뉴스·공시를 따로 열지 않고 이벤트 타입으로 구분하는 단일 스트림으로 통합. rate limit 카운트에서도 제외.",
          accent: "rgba(190,120,255,0.3)",
        },
      ],
      codeLang: "js",
      codeBlock: `// ── 서버: 2단계 노출 ───────────────────────────
// 1차 — 수집 즉시 제목·원문 링크부터 내보낸다 (등급을 기다리지 않는다)
if (result.affectedRows) broadcast('news', row);   // INSERT IGNORE -> 실제 신규만

// 2차 — 분석이 끝나면 같은 id에 등급·요약만 덧씌운다
broadcast('grade_update', {
  id, grade, direction, summary, category, isProcessed: 1,
});

// ── 클라이언트: 모바일 복귀 재연결 ─────────────
// OS가 백그라운드에서 SSE를 끊는데, 브라우저 자동 재연결은
// 화면이 다시 켜진 뒤에야 깨어난다 -> 그 공백을 직접 메운다
const revive = () => {
  if (esRef.current?.readyState !== EventSource.OPEN) connect();
};
document.addEventListener('visibilitychange', revive);
window.addEventListener('online', revive);`,
    },

    /* ── 보안 · 운영 ── */
    security: {
      issue: {
        label: "인증 없는 공개 서비스",
        desc: "로그인이 없어 계정 탈취 위험은 없지만, 누구나 API를 그대로 호출 가능. 오리진 서버 노출 · 크롤러 남용 · 관리자 페이지 존재 노출이 실제 위협.",
      },
      solution:
        "지킬 대상을 자산이 아니라 가용성과 비용으로 잡았다. Cloudflare 뒤에 오리진을 완전히 숨기고, 남용 트래픽은 애플리케이션에 닿기 전에 끊고, 관리자 영역은 인증 실패가 아니라 \"존재하지 않음\"으로 응답한다.",
      features: [
        {
          label: "Cloudflare IP 대역만 허용",
          desc: "iptables에서 80/443을 Cloudflare 공식 IP 대역 15개에만 열고 그 외 직접 접근은 차단.\n오리진 IP를 알아내도 우회 접속 불가 — 프록시 OFF 상태 운영은 금지.",
          accent: "rgba(0,242,96,0.3)",
        },
        {
          label: "관리자 영역 존재 은닉",
          desc: "키가 없거나 틀리면 API는 401이 아니라 404, 페이지는 메인으로 리다이렉트 — 존재 자체를 은닉.\nrobots.txt에도 관리자 경로를 일부러 미기재. Disallow가 오히려 위치를 광고하는 꼴이라 은닉 전략과 충돌.",
          accent: "rgba(255,80,80,0.3)",
        },
        {
          label: "남용 IP 자동 차단 · 2단 Rate Limit",
          desc: "버스트 10초 30건 + 지속 1분 60건의 2단 Rate Limit. 사람이 낼 수 없는 속도인 10초 100건을 넘기면 15분 밴. 실 클라이언트 IP는 CF-Connecting-IP 기준.\nRedis 장애 시에는 fail-open — 캐시가 죽었다고 전체 트래픽을 막으면 장애가 곧 서비스 중단.",
          accent: "rgba(255,160,60,0.3)",
        },
        {
          label: "비밀키 격리",
          desc: ".env는 웹 비공개 경로에 chmod 600, 웹 루트에는 빌드 산출물만 배포하고 소스 · 문서 · .env는 미배포.\n관리자 경로는 nginx access_log off — 쿼리스트링의 키가 접근 로그에 남지 않게.",
          accent: "rgba(0,242,96,0.25)",
        },
      ],
      items: [
        {
          label: "관리자 인증 — 고정 시간 비교",
          desc: "환경변수 키를 timingSafeEqual로 비교해 응답 시간 차이로 키를 추측하는 경로 차단. 과거 로그에 남았을 가능성이 있는 키는 즉시 rotate.",
          accent: "rgba(255, 80, 80, 0.5)",
        },
        {
          label: "보안 헤더 · soft 404 차단",
          desc: "Nginx에 CSP · HSTS · Referrer-Policy · Permissions-Policy 추가로 외부 스캔 High 2 · Low 2 해소. 없는 경로에도 index.html로 200을 돌려주던 SPA soft 404를 허용 경로 화이트리스트로 실제 404 처리.",
          accent: "rgba(255, 150, 50, 0.3)",
        },
      ],
    },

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
        content: "1차 보도자료 직수집",
        detail: "PR 와이어 3곳 추가, 공시에도 시총 게이트 적용, 단일 페이지 통합 · SEO 정비",
      },
      {
        date: "2026.07.20",
        content: "대시보드 · 종목 상세 고도화",
        detail: "3열 레이아웃 · 인라인 종목 상세, Newsfile 보도자료 소스 추가, 관심종목 동선 정리",
      },
      {
        date: "2026.07.23",
        content: "AI 큐 정지 사고 해결",
        detail: "모델 고정 · PT 리셋 정렬 · 정지 단축으로 백로그 517건 해소, 다국어 중복 차단",
      },
      {
        date: "2026.08.24",
        content: "텔레그램 알림 봇",
        detail: "회원가입 없이 chat_id로 구독하는 S · A 등급 즉시 푸시, CSP · HSTS 보안 헤더 적용",
      },
      {
        date: "2026.09.16",
        content: "이슈 탭 · UI 전면 개편",
        detail: "주식 병합 · 인수합병 · 티커 변경 탭을 AI 추가 호출 없이 구성, 시간 열 피드 · 모바일 하단 메뉴바",
      },
      {
        date: "2026.09.23",
        content: "AI 큐 · 피드 정합성",
        detail: "뉴스 · 공시 발행 최신순 단일 큐로 공시 대기 평균 7.3시간 해소, 429 종류 quotaId로 분류",
      },
      {
        date: "2026.09.29",
        content: "검색 노출 · 실적 탭",
        detail: "크롤러용 사전 렌더링 · 동적 사이트맵 2,772개, 늦게 도착한 뉴스 473건 복구, 실적 · 어닝콜 탭",
      },
      {
        date: "2026.12 현재",
        content: "상시 운영",
        detail: "실시간 피드 무중단 가동, 운영 비용 $0 유지",
      },
    ],
  },
];
