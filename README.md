<div align="center">

# Snoer Works

실서비스에서 부딪힌 문제를 **문제 → 해결 → 구조 → 결과** 흐름으로 정리한 개발 포트폴리오입니다.

![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=flat-square&logo=vite&logoColor=white)
![styled-components](https://img.shields.io/badge/styled--components_6-DB7093?style=flat-square&logo=styledcomponents&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router_7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)

</div>

<br />

## Projects

### 한국교육평가원 &nbsp;`PRODUCTION`

> 4개 교육원 실서비스를 레거시 Classic ASP · MSSQL 환경에서 운영하며 리워드 포인트 시스템 설계와 동시 오픈, 쿼리 최적화, 외부 API 배치 자동화까지 담당한 풀스택 업무

**재직 · 2024.12 — 현재** &nbsp;|&nbsp; 풀스택 개발 · DB 설계 · 성능 최적화

| 지표 | 내용 |
| :-- | :-- |
| **4곳 동시 오픈** | 열정 포인트를 4개 교육원에 자정 자동 공개, 오픈일 약 1만 명 일괄 지급 |
| **7~8s → 1~2s** | 1:1 게시판 조회 — CTE 통합 쿼리와 복합 인덱스로 5배 단축 |
| **4DB → 1Query** | 외래키 없는 4개 분산 DB를 스키마 변경 없이 Cross DB JOIN 단일 쿼리로 통합 |
| **288회/일** | 사람인 REST API × Windows 스케줄러 배치로 12개 직무 카테고리를 1시간마다 자동 수집 |

**주요 작업** &nbsp;열정 포인트 · 1:1 게시판 리뉴얼 · 취업정보센터 · 팝업 관리 · 답변 템플릿

`Classic ASP` `MSSQL` `사람인 REST API` `Windows Scheduler` `JavaScript`

<br />

### 마이크로레이더 &nbsp;`LIVE SERVICE`

> 시총 5억 달러 이하 미국 소형주의 뉴스와 SEC 공시를 수집해, 티커빔 · 인수합병 같은 호재 신호를 AI가 등급으로 매기고 실시간으로 보여주는 뉴스매매 서비스

**개인 프로젝트 · 2026.06 — 현재** &nbsp;|&nbsp; 기획 · 풀스택 · 인프라 1인 개발 &nbsp;|&nbsp; [microradar.kr](https://microradar.kr)

| 지표 | 내용 |
| :-- | :-- |
| **$0** | 서버 · 데이터 · AI 월 운영비 — 메모리 1GB 무료 서버 한 대에 DB · 캐시 · 수집 · 알림 프로그램 13종, 도메인 외 고정비 0 |
| **30초** | 보도자료 배포처 3곳 · SEC 공시를 직접 수집하는 주기 — 2차 매체보다 먼저 원문 확보 |
| **517건** | 구글의 모델 교체로 AI 분석이 멈춘 사이 밀린 뉴스 — 모델 버전 고정 · 쉬는 시간 6시간 → 1시간으로 모두 분석 |

`Node.js` `React` `MySQL` `Redis` `SSE` `Gemini API`

<br />

## 페이지 구성

| 경로 | 화면 |
| :-- | :-- |
| `/` | 프로젝트 카드 목록 · Contact 모달 |
| `/projects/:id` | 프로젝트 상세 — 핵심 작업과 결과 숫자, 아키텍처, 시스템별 설계, 기술 스택, 타임라인을 탭으로 전환 |

## 구조

```
Works/
├── public/media/            # 상세 페이지 스크린샷
└── src/
    ├── data/projects.js     # 카드 목록 · 상세 페이지 공용 데이터 · 단일 출처
    ├── pages/
    │   ├── Projects.jsx         # 카드 목록
    │   └── ProjectDetail.jsx    # 상세 — 데이터에 있는 섹션만 탭으로 노출
    ├── components/common/   # Navbar · ContactModal
    └── styles/              # GlobalStyle · theme
```

프로젝트 내용은 `projects.js` 한 곳에서 관리하며, 목록과 상세 페이지가 같은 데이터를 읽습니다.

## 실행

> Vite 7 요구 사항 · Node.js 20.19 이상 또는 22.12 이상

```bash
cd Works
npm install
npm run dev      # 개발 서버
npm run build    # 프로덕션 빌드
```

## Contact

[![GitHub](https://img.shields.io/badge/GitHub-SnowsFE-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/SnowsFE)
