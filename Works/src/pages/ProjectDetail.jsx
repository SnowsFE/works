import { Fragment, useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import styled, { keyframes, css } from "styled-components";
import { projects } from "../data/projects";

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   내비게이션
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const NAV_ITEMS = [
  { id: "metrics",      label: "Overview",           key: "metrics" },
  { id: "point",        label: "Point System",       key: "pointSystem" },
  { id: "pointPay",     label: "Point Payment",      key: "pointPayment" },
  { id: "rollout",      label: "Point Rollout",      key: "pointRollout" },
  { id: "architecture", label: "Architecture",       key: "architecture" },
  { id: "systemArch",   label: "System Design",      key: "systemArch" },
  { id: "collect",      label: "Data Collection",    key: "collect" },
  { id: "ai",           label: "AI Pipeline",        key: "ai" },
  { id: "realtime",     label: "Realtime SSE",       key: "realtime" },
  { id: "security",     label: "Security & Ops",     key: "security" },
  { id: "recruit",      label: "Recruit Center",     key: "recruitCenter" },
  { id: "board",        label: "Board System",       key: "boardSystem" },
  { id: "popup",        label: "Popup System",       key: "popupSystem" },
  { id: "template",     label: "Template System",    key: "templateSystem" },
  { id: "kpcp",         label: "Stats Query",        key: "kpcpRenewal" },
  { id: "stack",        label: "Tech Stack",         key: "stackGroups" },
  { id: "timeline",     label: "Timeline",           key: "timeline" },
];

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   애니메이션
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const fadeUp = keyframes`from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}`;
const fadeIn = keyframes`from{opacity:0}to{opacity:1}`;
const scaleIn = keyframes`from{opacity:0;transform:scale(0.93)}to{opacity:1;transform:scale(1)}`;
const slideDown = keyframes`from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}`;
const codeScroll = keyframes`
  from { transform: translateY(0); }
  to   { transform: translateY(-50%); }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   디자인 토큰
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const C = {
  green: "#00f260",
  greenDim: "rgba(0,242,96,0.6)",
  greenFaint: "rgba(0,242,96,0.3)",
  greenBg: "rgba(0,242,96,0.04)",
  greenBorder: "rgba(0,242,96,0.15)",
  red: "rgba(255,80,80,0.45)",
  redBg: "rgba(255,60,60,0.04)",
  redBorder: "rgba(255,60,60,0.12)",
  border: "rgba(255,255,255,0.07)",
  text: "#e8e8e8",
  textDim: "rgba(255,255,255,0.45)",
  textFaint: "rgba(255,255,255,0.3)",
  bg: "#080808",
  bgCard: "#0f0f0f",
  bgDeep: "#060606",
  mono: `"JetBrains Mono","Fira Code",monospace`,
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   흐르는 코드 배경
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const HERO_CODE_LINES = [
  `WITH BoardCTE AS (`,
  `  SELECT brd_idx, brd_userId,`,
  `    CONVERT(varchar(23), brd_writeday, 120)`,
  `    AS parsed_date`,
  `  FROM GtblQaABoard WITH(NOLOCK)`,
  `  WHERE brd_isDeleted = 0`,
  `  UNION ALL`,
  `  SELECT brd_idx, brd_userId,`,
  `    CASE WHEN CHARINDEX('오후', brd_writeday) > 0`,
  `      THEN ... END AS parsed_date`,
  `  FROM tblSukangReading WITH(NOLOCK)`,
  `),`,
  `Paged AS (`,
  `  SELECT *,`,
  `    ROW_NUMBER() OVER (`,
  `      ORDER BY parsed_date DESC`,
  `    ) AS rn,`,
  `    COUNT(*) OVER() AS total_cnt`,
  `  FROM BoardCTE`,
  `)`,
  `SELECT * FROM Paged`,
  `WHERE rn BETWEEN :offset`,
  `  AND :offset + :page_size - 1`,
  `-- ─────────────────────────────────`,
  `SELECT l.lec_lecName, t.lnum,`,
  `  c.li_manage, q.tqa_q1`,
  `FROM GtblLectureInfo AS l`,
  `LEFT JOIN tblnumber t`,
  `  ON REPLACE(l.lec_lecName,'.',''`,
  `   = REPLACE(t.lname,'.','')`,
  `LEFT JOIN [license].dbo.GtblLicenseInfo c`,
  `  ON REPLACE(c.li_lecName,'.',''`,
  `   = REPLACE(l.lec_lecName,'.','')`,
  `LEFT JOIN [lei.or.kr].dbo.tblTeacherQnA q`,
  `  ON d.lec_lecCode = q.tqa_leccode`,
  `WHERE l.lec_lecCode = :code`,
  `-- ─────────────────────────────────`,
  `WITH AgeStats AS (`,
  `  SELECT loi_licenseCode,`,
  `    CASE WHEN age BETWEEN 29 AND 38`,
  `      THEN '30대' ... END AS AgeGroup,`,
  `    COUNT(*) AS cnt`,
  `  FROM GtblLicenseOrderInfo`,
  `  GROUP BY loi_licenseCode, AgeGroup`,
  `)`,
];

/* 마이크로레이더 — Node.js 수집/분석 파이프라인 배경 */
const HERO_CODE_LINES_JS = [
  `// prWirePoller — 1차 보도자료 30초 폴링`,
  `setInterval(pollWires, 30_000);`,
  ``,
  `async function pollWires() {`,
  `  const feeds = await Promise.allSettled([`,
  `    fetchFeed(GLOBE_NEWSWIRE),`,
  `    fetchFeed(PR_NEWSWIRE),`,
  `    fetchFeed(NEWSFILE),`,
  `  ]);`,
  `  for (const item of flatten(feeds)) {`,
  `    const ticker = extractTicker(item);`,
  `    if (!ticker) continue;`,
  ``,
  `    const fresh = await redis.set(`,
  `      'dedup:news:' + item.url,`,
  `      1, 'NX', 'EX', WEEK`,
  `    );`,
  `    if (!fresh) continue;`,
  ``,
  `    const meta = await getMeta(ticker);`,
  `    if (meta.marketCap > CAP_LIMIT) continue;`,
  ``,
  `    const row = await saveNews(item, meta);`,
  `    broadcast('news', row);   // 1차 송출`,
  `  }`,
  `}`,
  `// ─────────────────────────────────`,
  `// aiQueue — 72초 간격, 최신순 처리`,
  `const key = 'gemini:rpd:' + todayPT();`,
  `const used = await redis.incr(key);`,
  `if (used > DAILY_BUDGET) return skip('RPD');`,
  ``,
  `const res = await callGemini(MODEL, {`,
  `  generationConfig: {`,
  `    temperature: 0,`,
  `    responseMimeType: 'application/json',`,
  `    thinkingConfig: { thinkingBudget: 0 },`,
  `  },`,
  `});`,
  ``,
  `if (res.status === 429) {`,
  `  if (isRpm(res)) return retryWithBackoff();`,
  `  if (isRpd(res)) return markSkipped(item);`,
  `  return pauseQueue(ONE_HOUR);`,
  `}`,
  ``,
  `await updateGrade(item.id, res.json);`,
  `broadcast('grade_update', {   // 2차 패치`,
  `  id: item.id, grade, summary,`,
  `});`,
];

const HERO_CODE_SETS = {
  sql: HERO_CODE_LINES,
  js: HERO_CODE_LINES_JS,
};

/* 배경 레이어 — 상하 fade, 우측 배치 */
const CodeBgWrap = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0.11;
  mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    rgba(0, 0, 0, 0.7) 15%,
    rgba(0, 0, 0, 0.7) 80%,
    transparent 100%
  );
`;

/* 실제로 흐르는 트랙 */
const CodeBgTrack = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  width: 44%;
  animation: ${codeScroll} 30s linear infinite;
  font-family: ${C.mono};
  font-size: 0.7rem;
  line-height: 2.1;
  color: rgba(0, 242, 96, 0.9);
  user-select: none;
  white-space: pre;
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   디자인 시스템 — 공용 기본 컴포넌트
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const Wrapper = styled.div`
  background: ${C.bg};
  min-height: 100vh;
  color: ${C.text};
  position: relative;
  overflow-x: hidden;
  /* hidden은 스크롤 컨테이너를 만들어 내부 sticky(탭 내비)가 동작하지 않음 → clip */
  overflow-x: clip;
`;

const Content = styled.div`
  position: relative;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 4rem 5rem;
  @media (max-width: 768px) {
    padding: 0 1.5rem 3.5rem;
  }
`;

const PanelLayout = styled.div`
  display: flex;
  gap: 3rem;
  max-width: 1400px;
  margin: 0 auto;
  padding: 3.5rem 4rem 6rem;
  align-items: flex-start;
  @media (max-width: 1024px) {
    flex-direction: column;
    /* flex-start면 본문이 긴 코드 줄 길이만큼 넓어져 화면 밖으로 잘림 → 폭 고정 */
    align-items: stretch;
    padding: 2.5rem 1.5rem 4rem;
    gap: 2rem;
  }
`;

const TabNav = styled.nav`
  width: 260px;
  flex-shrink: 0;
  position: sticky;
  top: 5rem; /* 고정 BACK 버튼과 겹치지 않는 높이 */
  display: flex;
  flex-direction: column;
  gap: 4px;
  /* 태블릿·모바일 — 상단 고정 가로 스크롤 탭바 */
  @media (max-width: 1024px) {
    top: 0;
    z-index: 30;
    width: calc(100% + 3rem);
    margin: 0 -1.5rem;
    padding: 0.75rem 1.5rem;
    flex-direction: row;
    flex-wrap: nowrap;
    gap: 0.5rem;
    overflow-x: auto;
    scrollbar-width: none;
    background: rgba(8, 8, 8, 0.92);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border-bottom: 1px solid ${C.border};
    mask-image: linear-gradient(
      to right,
      transparent 0,
      #000 1.5rem,
      #000 calc(100% - 1.5rem),
      transparent 100%
    );
    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

const ContentPanel = styled.div`
  flex: 1;
  min-width: 0;
`;

const AnimatedContent = styled.div`
  animation: ${fadeUp} 0.32s cubic-bezier(0.25, 1, 0.3, 1) both;
`;

const Section = styled.section`
  margin-bottom: 4.5rem;
`;

const TwoColGrid = styled.div`
  display: grid;
  grid-template-columns: ${({ cols }) => cols || "1fr 1fr"};
  gap: ${({ gap }) => gap || "1rem"};
  @media (max-width: ${({ bp }) => bp || "900px"}) {
    grid-template-columns: 1fr;
  }
`;

const SubLabel = styled.div`
  font-size: 0.75rem;
  color: ${({ variant }) =>
    variant === "orange"
      ? "rgba(255,160,60,0.75)"
      : variant === "red"
        ? "rgba(255,120,120,0.7)"
        : C.greenDim};
  letter-spacing: 3px;
  text-transform: uppercase;
  margin-bottom: ${({ mb }) => mb || "1rem"};
  font-family: ${C.mono};
  @media (max-width: 600px) {
    letter-spacing: 1.5px;
    line-height: 1.6;
  }
  ${({ $withLine }) =>
    $withLine &&
    css`
      display: flex;
      align-items: center;
      gap: 1rem;
      &::after {
        content: "";
        flex: 1;
        height: 1px;
        background: ${C.border};
        max-width: 200px;
      }
    `}
`;

const ProseText = styled.p`
  font-size: ${({ size }) => size || "0.9rem"};
  color: ${C.textDim};
  line-height: 1.9;
  margin: ${({ m }) => m || "0"};
  white-space: pre-line;
`;

const IssueRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.8rem;
  align-items: stretch;
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const SecurityInlineWrap = styled.div`
  margin-top: 2rem;
  border-top: 1px solid rgba(255, 80, 80, 0.1);
  padding-top: 2rem;
`;

const SecurityInlineHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 1.2rem;
`;

const SecurityInlineLabel = styled.div`
  font-size: 0.68rem;
  letter-spacing: 2.5px;
  text-transform: uppercase;
  font-family: ${C.mono};
  color: rgba(255, 100, 100, 0.55);
`;

const SecurityInlineGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
`;

const SecurityInlineCard = styled.div`
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-left: 2px solid ${({ accent }) => accent || "rgba(255,80,80,0.4)"};
  padding: 0.9rem 1.2rem;
  border-radius: 0 4px 4px 0;
  transition: background 0.2s;
  &:hover {
    background: rgba(255, 255, 255, 0.02);
  }
`;

const SecurityInlineCardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.35rem;
`;

const SecurityInlineCardTitle = styled.div`
  font-size: 0.78rem;
  font-weight: 700;
  color: #fff;
`;

const ServerBadge = styled.span`
  font-size: 0.52rem;
  padding: 0.12rem 0.45rem;
  background: rgba(255, 80, 80, 0.08);
  border: 1px solid rgba(255, 80, 80, 0.2);
  color: rgba(255, 120, 120, 0.7);
  border-radius: 2px;
  letter-spacing: 1px;
  font-family: ${C.mono};
`;

const SecurityInlineCardDesc = styled.div`
  font-size: 0.74rem;
  color: rgba(255, 255, 255, 0.38);
  line-height: 1.7;
  white-space: pre-line;
`;

const SecurityInlineBlock = ({ items, title = "Security" }) => (
  <SecurityInlineWrap>
    <SecurityInlineHeader>
      <SecurityInlineLabel>{title}</SecurityInlineLabel>
    </SecurityInlineHeader>
    <SecurityInlineGrid>
      {items.map((item, i) => (
        <SecurityInlineCard key={i} accent={item.accent}>
          <SecurityInlineCardHeader>
            <SecurityInlineCardTitle>{item.label}</SecurityInlineCardTitle>
            <ServerBadge>SERVER ENFORCED</ServerBadge>
          </SecurityInlineCardHeader>
          <SecurityInlineCardDesc>{item.desc}</SecurityInlineCardDesc>
        </SecurityInlineCard>
      ))}
    </SecurityInlineGrid>
  </SecurityInlineWrap>
);

const SideBanner = styled.div`
  background: ${({ variant }) => (variant === "red" ? C.redBg : C.greenBg)};
  border: 1px solid
    ${({ variant }) => (variant === "red" ? C.redBorder : C.greenBorder)};
  border-left: 3px solid
    ${({ variant }) =>
      variant === "red"
        ? C.red
        : variant === "orange"
          ? "rgba(255,160,60,0.5)"
          : "rgba(0,242,96,0.5)"};
  border-radius: 0 4px 4px 0;
  padding: 1.2rem 1.6rem;
`;

const BorderCard = styled.div`
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-left: 2px solid ${({ accent }) => accent || C.greenFaint};
  padding: ${({ p }) => p || "1rem 1.2rem"};
  border-radius: 0 4px 4px 0;
  margin-bottom: ${({ mb }) => mb || "0"};
  transition: background 0.2s;
  &:hover {
    background: rgba(255, 255, 255, 0.02);
  }
`;

const ImgClickWrap = styled.div`
  position: relative;
  cursor: zoom-in;
  &::after {
    content: "⤢";
    position: absolute;
    bottom: 0.6rem;
    right: 0.6rem;
    width: 26px;
    height: 26px;
    line-height: 26px;
    text-align: center;
    font-size: 0.85rem;
    background: rgba(0, 0, 0, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 3px;
    color: rgba(255, 255, 255, 0.6);
    opacity: 0;
    transition: opacity 0.2s;
    pointer-events: none;
  }
  &:hover::after {
    opacity: 1;
  }
`;

const ScreenshotBox = styled.div`
  border: 1px solid
    ${({ $highlight }) => ($highlight ? "rgba(0,242,96,0.3)" : C.border)};
  border-radius: 4px;
  overflow: hidden;
  background: ${C.bgCard};
  transition: border-color 0.3s;
  &:hover {
    border-color: ${({ $highlight }) =>
      $highlight ? "rgba(0,242,96,0.6)" : "rgba(255,255,255,0.15)"};
  }
`;

const ScrollBox = styled.div`
  height: ${({ h }) => h || "320px"};
  overflow-y: auto;
  /* 휴대폰 — 가로로 긴 캡처는 실제 높이만큼만 차지(빈 공간 제거), 세로로 긴 캡처는 기존 높이에서 스크롤 */
  @media (max-width: 768px) {
    height: auto;
    max-height: ${({ h }) => h || "320px"};
  }
  &::-webkit-scrollbar {
    width: 3px;
  }
  &::-webkit-scrollbar-thumb {
    background: ${C.greenFaint};
    border-radius: 2px;
  }
`;

const ScreenshotImg = styled.img`
  width: 100%;
  display: block;
  opacity: 0.88;
  transition: opacity 0.3s;
  &:hover {
    opacity: 1;
  }
`;

const ScreenshotCaption = styled.div`
  padding: ${({ p }) => p || "0.6rem 0.8rem"};
  font-size: 0.62rem;
  color: ${C.textFaint};
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  font-family: ${C.mono};
  letter-spacing: 0.5px;
`;

const DBTableBox = styled.div`
  border: 1px solid
    ${({ $highlight }) => ($highlight ? "rgba(0,242,96,0.2)" : C.border)};
  border-radius: 4px;
  overflow: hidden;
  background: #0a0a0a;
`;

const DBTableHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.7rem 1rem;
  background: ${({ $highlight }) =>
    $highlight ? "rgba(0,242,96,0.05)" : "rgba(255,255,255,0.02)"};
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
`;

const DBTableName = styled.div`
  font-size: 0.75rem;
  font-weight: 700;
  font-family: ${C.mono};
  color: ${({ $highlight }) => ($highlight ? "rgba(0,242,96,0.9)" : C.text)};
`;

const DBTableRole = styled.div`
  font-size: 0.58rem;
  color: rgba(255, 255, 255, 0.25);
  letter-spacing: 1.5px;
  text-transform: uppercase;
`;

const DBTableRow = styled.div`
  display: grid;
  grid-template-columns: ${({ $cols }) => $cols || "1.6fr 0.85fr 1fr"};
  /* 열 비율을 직접 준 표는 설명이 길어 열 사이 여백을 둔다 */
  ${({ $cols }) => $cols && "column-gap: 0.75rem;"}
  padding: 0.45rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  &:last-child {
    border-bottom: none;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.02);
  }
  & > * {
    min-width: 0;
  }
  /* 휴대폰 — 이름·타입 한 줄, 설명은 아래 전체 폭 */
  @media (max-width: 600px) {
    grid-template-columns: 1fr auto;
    gap: 0.2rem 0.75rem;
    padding: 0.6rem 1rem;
    & > :nth-child(3) {
      grid-column: 1 / -1;
    }
  }
`;

const DBColText = styled.div`
  font-size: 0.67rem;
  font-family: ${C.mono};
  color: ${({ $dim }) => ($dim ? C.textFaint : C.text)};
`;

const DBTypeText = styled.div`
  font-size: 0.62rem;
  font-family: ${C.mono};
  color: rgba(130, 170, 255, 0.65);
`;

const FieldTag = styled.span`
  font-size: 0.6rem;
  padding: 0.15rem 0.5rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.4);
  border-radius: 2px;
  font-family: ${C.mono};
`;

const SectionTag = styled.span`
  font-size: 0.58rem;
  padding: 0.15rem 0.5rem;
  background: rgba(0, 242, 96, 0.08);
  border: 1px solid rgba(0, 242, 96, 0.15);
  color: rgba(0, 242, 96, 0.6);
  border-radius: 2px;
  margin-left: auto;
  flex-shrink: 0;
  align-self: center;
`;

const JoinBadge = styled.span`
  font-size: 0.55rem;
  padding: 0.1rem 0.4rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.25);
  border-radius: 2px;
  font-family: ${C.mono};
  letter-spacing: 0.5px;
`;

const CompatBadge = styled.span`
  font-size: 0.55rem;
  padding: 0.12rem 0.5rem;
  background: rgba(100, 160, 255, 0.1);
  border: 1px solid rgba(100, 160, 255, 0.25);
  color: rgba(130, 170, 255, 0.7);
  border-radius: 2px;
  letter-spacing: 1px;
  font-family: ${C.mono};
`;

const ResultChip = styled.div`
  display: inline-block;
  padding: 0.6rem 1.2rem;
  background: rgba(0, 242, 96, 0.08);
  border: 1px solid rgba(0, 242, 96, 0.25);
  color: ${C.green};
  font-size: 0.8rem;
  border-radius: 2px;
  font-weight: 700;
  margin-top: 1.5rem;
`;

const FlowArrow = styled.div`
  font-size: 0.85rem;
  color: ${C.greenFaint};
  flex-shrink: 0;
`;

const FlowStep = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const FlowStepLabel = styled.div`
  font-size: 0.55rem;
  color: rgba(0, 242, 96, 0.5);
  letter-spacing: 2px;
  text-transform: uppercase;
  font-family: ${C.mono};
`;

const FlowStepText = styled.div`
  font-size: 0.76rem;
  font-weight: 700;
  color: ${C.text};
  white-space: nowrap;
`;

const DBLogNote = styled.div`
  padding: 0.8rem 1rem;
  border-top: 1px solid rgba(0, 242, 96, 0.08);
  font-size: 0.68rem;
  color: rgba(0, 242, 96, 0.55);
  line-height: 1.65;
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   라이트박스
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const LightboxOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.93);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  animation: ${fadeIn} 0.2s ease both;
  cursor: zoom-out;
`;

const LightboxInner = styled.div`
  position: relative;
  max-width: min(90vw, 1200px);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: ${scaleIn} 0.25s ease both;
  cursor: default;
`;

const LightboxImg = styled.img`
  max-width: 100%;
  max-height: calc(90vh - 64px);
  object-fit: contain;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 4px;
  display: block;
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.6);
`;

const LightboxCaption = styled.div`
  margin-top: 1rem;
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.35);
  letter-spacing: 1.5px;
  font-family: ${C.mono};
  text-align: center;
`;

const LightboxClose = styled.button`
  position: fixed;
  top: 1.5rem;
  right: 2rem;
  z-index: 10000;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 2px;
  color: rgba(255, 255, 255, 0.55);
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.2s;
  &:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
    border-color: rgba(255, 255, 255, 0.3);
  }
`;

const LightboxHint = styled.div`
  position: fixed;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.6rem;
  color: rgba(255, 255, 255, 0.18);
  letter-spacing: 2.5px;
  text-transform: uppercase;
  pointer-events: none;
  white-space: nowrap;
`;

const Lightbox = ({ src, caption, onClose }) => {
  useEffect(() => {
    const h = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <LightboxOverlay onClick={onClose}>
      <LightboxClose onClick={onClose}>✕</LightboxClose>
      <LightboxInner onClick={(e) => e.stopPropagation()}>
        <LightboxImg src={src} alt={caption} />
        {caption && <LightboxCaption>↑ {caption}</LightboxCaption>}
      </LightboxInner>
      <LightboxHint>ESC 또는 바깥 영역 클릭으로 닫기</LightboxHint>
    </LightboxOverlay>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   코드 펼치기/접기
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const ToggleWrap = styled.div`
  border: 1px solid ${C.border};
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 1rem;
`;

const ToggleBtn = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.85rem 1.4rem;
  background: rgba(255, 255, 255, 0.02);
  border: none;
  border-bottom: ${({ $open }) => ($open ? `1px solid ${C.border}` : "none")};
  cursor: pointer;
  transition: background 0.2s;
  &:hover {
    background: rgba(0, 242, 96, 0.04);
  }
  @media (max-width: 600px) {
    padding: 0.8rem 1rem;
    gap: 0.75rem;
    text-align: left;
  }
`;

const ToggleLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  min-width: 0;
  @media (max-width: 600px) {
    flex-wrap: wrap;
    gap: 0.2rem 0.6rem;
  }
`;

const ToggleDots = styled.div`
  display: flex;
  gap: 6px;
  span {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
  }
  @media (max-width: 600px) {
    display: none;
  }
`;

const ToggleLang = styled.span`
  font-size: 0.62rem;
  color: rgba(0, 242, 96, 0.55);
  letter-spacing: 2px;
  text-transform: uppercase;
  font-family: ${C.mono};
  white-space: nowrap;
  @media (max-width: 600px) {
    letter-spacing: 1px;
  }
`;

const ToggleLabel = styled.span`
  font-size: 0.7rem;
  color: ${C.textFaint};
  font-family: ${C.mono};
  @media (max-width: 600px) {
    font-size: 0.66rem;
    line-height: 1.5;
  }
`;

const ToggleChevron = styled.span`
  font-size: 0.65rem;
  color: rgba(0, 242, 96, 0.45);
  transition: transform 0.25s ease;
  transform: ${({ $open }) => ($open ? "rotate(180deg)" : "rotate(0deg)")};
`;

const ToggleBody = styled.div`
  display: ${({ $open }) => ($open ? "block" : "none")};
  animation: ${({ $open }) =>
    $open
      ? css`
          ${slideDown} 0.2s ease both
        `
      : "none"};
`;

const CodeBlockBody = styled.pre`
  padding: 1.8rem 2rem;
  font-family: ${C.mono};
  font-size: 0.75rem;
  line-height: 1.9;
  color: rgba(255, 255, 255, 0.55);
  overflow-x: auto;
  margin: 0;
  background: ${C.bgDeep};
  @media (max-width: 600px) {
    padding: 1.2rem 1rem;
    font-size: 0.7rem;
  }
  .kw {
    color: #c792ea;
  }
  .cm {
    color: rgba(255, 255, 255, 0.22);
    font-style: italic;
  }
  .str {
    color: rgba(240, 190, 120, 0.75);
  }
  .hi {
    color: ${C.green};
    font-weight: 700;
  }
  .bad {
    color: rgba(255, 100, 100, 0.7);
  }
`;

const CodeToggle = ({ lang, label, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <ToggleWrap>
      <ToggleBtn $open={open} onClick={() => setOpen((o) => !o)}>
        <ToggleLeft>
          <ToggleDots>
            <span />
            <span />
            <span />
          </ToggleDots>
          <ToggleLang>{lang}</ToggleLang>
          {label && <ToggleLabel>— {label}</ToggleLabel>}
        </ToggleLeft>
        <ToggleChevron $open={open}>▼</ToggleChevron>
      </ToggleBtn>
      <ToggleBody $open={open}>{children}</ToggleBody>
    </ToggleWrap>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   사이드 내비게이션
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const SideNavBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 0.85rem;
  background: none;
  border: none;
  cursor: pointer;
  padding: 9px 0;
  .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
    background: ${({ $active }) =>
      $active ? C.green : "rgba(255,255,255,0.2)"};
    transition:
      background 0.25s,
      transform 0.25s;
    transform: ${({ $active }) => ($active ? "scale(1.3)" : "scale(1)")};
  }
  .label {
    font-size: 0.82rem;
    color: ${({ $active }) =>
      $active ? "rgba(0,242,96,0.95)" : "rgba(255,255,255,0.4)"};
    letter-spacing: 1.5px;
    text-transform: uppercase;
    font-family: ${C.mono};
    white-space: nowrap;
    transition: color 0.25s;
    pointer-events: none;
    line-height: 1;
    font-weight: ${({ $active }) => ($active ? 700 : 400)};
  }
  &:hover .dot {
    background: rgba(255, 255, 255, 0.6);
  }
  &:hover .label {
    color: rgba(255, 255, 255, 0.7);
  }
  @media (max-width: 1024px) {
    flex-shrink: 0;
    padding: 0.55rem 0.9rem;
    border: 1px solid ${({ $active }) =>
      $active ? C.greenBorder : "rgba(255,255,255,0.08)"};
    border-radius: 4px;
    background: ${({ $active }) =>
      $active ? "rgba(0,242,96,0.06)" : "transparent"};
    .dot {
      display: none;
    }
    .label {
      font-size: 0.74rem;
      letter-spacing: 1px;
    }
  }
`;

const PageSideNav = ({ activeSection, onSelect, items }) => {
  const navRef = useRef(null);

  // 가로 스크롤 탭바일 때 선택된 탭을 가운데로
  useEffect(() => {
    const nav = navRef.current;
    const btn = nav?.querySelector('[aria-current="true"]');
    if (!nav || !btn || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({
      left: btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [activeSection]);

  return (
    <TabNav ref={navRef}>
      {items.map((item) => (
        <SideNavBtn
          key={item.id}
          $active={activeSection === item.id}
          aria-current={activeSection === item.id}
          onClick={() => onSelect(item.id)}
        >
          <span className="dot" />
          <span className="label">{item.label}</span>
        </SideNavBtn>
      ))}
    </TabNav>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   히어로
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const BackBtn = styled.button`
  position: fixed;
  top: 1.5rem;
  left: 2rem;
  z-index: 100;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.4);
  letter-spacing: 2px;
  text-transform: uppercase;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.3s;
  &:hover {
    color: ${C.green};
  }
  svg {
    width: 16px;
    height: 16px;
  }
  /* 모바일은 상단 고정 탭바와 겹치므로 히어로에만 붙여 둔다 */
  @media (max-width: 1024px) {
    position: absolute;
    left: 1.5rem;
  }
`;

/* 첫 화면에 Overview 탭(역할 · 대표 화면)이 걸쳐 보이도록 높이를 화면의 2/3 정도로 둔다 */
const Hero = styled.section`
  position: relative;
  min-height: 66vh;
  min-height: 66svh;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 7rem 4rem 3.5rem;
  overflow: hidden;
  @media (max-width: 768px) {
    min-height: 0;
    padding: 6rem 1.5rem 3rem;
  }
`;

const HeroBg = styled.div`
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      ellipse 60% 50% at 80% 30%,
      rgba(0, 242, 96, 0.06) 0%,
      transparent 70%
    ),
    radial-gradient(
      ellipse 40% 40% at 20% 70%,
      rgba(0, 68, 255, 0.04) 0%,
      transparent 60%
    );
`;

const HeroLine = styled.div`
  position: absolute;
  top: 0;
  left: 4rem;
  width: 1px;
  height: 100%;
  background: linear-gradient(to bottom, transparent, #00f260, transparent);
  opacity: 0.12;
  @media (max-width: 768px) {
    left: 0.75rem;
  }
`;

const HeroMeta = styled.div`
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.5rem;
  margin-bottom: 2rem;
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.4);
  letter-spacing: 3px;
  text-transform: uppercase;
  animation: ${fadeUp} 0.8s ease both;
  & > * {
    white-space: nowrap;
  }
  @media (max-width: 768px) {
    gap: 0.6rem 1rem;
    margin-bottom: 1.5rem;
    font-size: 0.68rem;
    letter-spacing: 1.5px;
  }
`;

/* 메타 구분점 — 줄이 바뀌는 모바일에서는 줄 머리에 남지 않게 숨김 */
const HeroSep = styled.span`
  @media (max-width: 768px) {
    display: none;
  }
`;

const HeroTag = styled.span`
  padding: 0.3rem 0.8rem;
  border: 1px solid ${C.green};
  color: ${C.green};
  border-radius: 2px;
  font-size: 0.65rem;
`;

const HeroLiveLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: ${C.green};
  letter-spacing: 2px;
  text-decoration: none;
  border-bottom: 1px solid rgba(0, 242, 96, 0.3);
  transition:
    color 0.25s,
    border-color 0.25s;
  &::after {
    content: "↗";
    font-size: 0.85em;
    opacity: 0.7;
  }
  &:hover {
    color: #fff;
    border-color: rgba(255, 255, 255, 0.5);
  }
`;

const HeroTitle = styled.h1`
  position: relative;
  font-size: clamp(3rem, 7.5vw, 7rem);
  font-weight: 900;
  line-height: 0.9;
  letter-spacing: -2px;
  color: #fff;
  animation: ${fadeUp} 0.8s 0.1s ease both;
  span {
    color: ${C.green};
  }
  /* 7글자 제목이 한 줄에 들어가도록 화면 폭에 맞춰 축소 */
  @media (max-width: 768px) {
    font-size: clamp(2.25rem, 11.5vw, 5rem);
    letter-spacing: -1px;
  }
`;

const HeroSubtitle = styled.p`
  margin-top: 1.6rem;
  max-width: 48rem;
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.8;
  text-wrap: balance;
  animation: ${fadeUp} 0.8s 0.2s ease both;
  @media (max-width: 768px) {
    margin-top: 1.5rem;
    font-size: 0.8rem;
  }
`;

const HeroTagline = styled.div`
  margin-top: 1.2rem;
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.6rem 1.2rem;
  border: 1px solid rgba(0, 242, 96, 0.3);
  background: rgba(0, 242, 96, 0.05);
  border-radius: 2px;
  font-size: 0.82rem;
  color: ${C.green};
  letter-spacing: 0.5px;
  animation: ${fadeUp} 0.8s 0.3s ease both;
  width: fit-content;
  &::before {
    content: "→";
    opacity: 0.6;
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   프로젝트 메타 정보 줄
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const MetaStrip = styled.div`
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 2rem;
  margin-bottom: 3rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid ${C.border};
`;

const MetaStripItem = styled.div`
  border-left: 2px solid ${C.green};
  padding-left: 1.2rem;
`;

const MetaStripLabel = styled.div`
  font-size: 0.65rem;
  color: ${C.green};
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 0.3rem;
  font-family: ${C.mono};
`;

const MetaStripValue = styled.div`
  font-size: 0.9rem;
  color: ${C.text};
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   코드 하이라이터 — SQL · JS · Nginx conf · VBScript
   모두 HTML 이스케이프를 먼저 하고, 주석은 라인 단위로 잘라
   코드 부분에만 키워드를 칠한다.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ── SQL ─────────────────────────────────────────── */

const SQL_KEYWORDS = [
  "SELECT", "FROM", "WHERE", "AND", "OR", "ON", "AS", "IN", "BETWEEN", "TOP",
  "DESC", "ASC", "IS NULL", "IS NOT NULL", "NOT NULL", "NULL", "NOT EXISTS", "EXISTS",
  "LEFT JOIN", "INNER JOIN", "UNION ALL", "WITH", "OVER", "PARTITION BY", "ORDER BY",
  "GROUP BY", "CASE", "WHEN", "THEN", "ELSE", "END", "IF", "BEGIN",
  "INSERT INTO", "INSERT", "UPDATE", "DELETE", "VALUES", "SET", "DECLARE", "TABLE",
  "CREATE TABLE", "CREATE UNIQUE INDEX", "CREATE INDEX", "INCLUDE", "CONSTRAINT",
  "PRIMARY KEY", "CLUSTERED", "DEFAULT", "CHECK", "IDENTITY",
  "BEGIN TRANSACTION", "BEGIN TRAN", "COMMIT TRANSACTION", "COMMIT",
  "ROLLBACK TRANSACTION", "EXEC", "GO", "NOCOUNT", "XACT_ABORT", "UPDLOCK", "ROWLOCK",
  "COUNT", "SUM", "ISNULL", "CAST", "CONVERT", "REPLACE", "ROW_NUMBER", "OBJECT_ID",
  "SCOPE_IDENTITY", "DATEADD", "GETDATE", "YEAR", "DAY", "MINUTE",
  "BIGINT", "INT", "NVARCHAR", "VARCHAR", "CHAR", "DATETIME", "DATE",
];

/* 긴 키워드부터 한 번에 찾는다. ORDER BY 안의 BY나
   CREATE UNIQUE INDEX 안의 INDEX가 따로 한 번 더 칠해지지 않는다. */
const SQL_KW_RE = new RegExp(
  `(?<![\\w@])(?:${[...SQL_KEYWORDS].sort((a, b) => b.length - a.length).join("|")})(?!\\w)`,
  "g",
);

const paintSQL = (text) =>
  escapeHtml(text).replace(SQL_KW_RE, `<span class="kw">$&</span>`);

/* -- 뒤는 주석 */
const highlightSQL = (code) =>
  code
    .split("\n")
    .map((line) => {
      const at = line.indexOf("--");
      if (at === -1) return paintSQL(line);
      return `${paintSQL(line.slice(0, at))}<span class="cm">${escapeHtml(line.slice(at))}</span>`;
    })
    .join("\n");

/* ── JS / Nginx conf ─────────────────────────────────
   주석은 라인 단위로 잘라내고 코드 부분에만 키워드를 칠한다
   (그래야 class="kw" 안의 class 같은 토큰이 재치환되지 않는다).
─────────────────────────────────────────────────── */

/* 치환 중간 단계를 표시하는 마커.
   사설 사용 영역(U+E000~) 문자라 소스 코드 텍스트에 등장할 일이 없다.
   제어문자(\x00)를 쓰면 정규식 린트(no-control-regex)에 걸린다. */
const MARK_OPEN = "\uE000";
const MARK_CLOSE = "\uE001";

const JS_KEYWORDS = [
  "const", "let", "var", "async", "await", "function", "return", "if", "else",
  "for", "of", "in", "new", "try", "catch", "throw", "class", "export",
  "import", "from", "typeof", "null", "true", "false", "continue", "break",
];

/* 마커를 span으로 바꾸는 시점이 키워드 치환 이후라
   class="kw" 안의 class 같은 토큰이 다시 매칭되지 않는다. */
const markKeywords = (text, keywords) => {
  let out = escapeHtml(text);
  keywords.forEach((kw) => {
    const edge = `[\\w$${MARK_OPEN}${MARK_CLOSE}]`;
    out = out.replace(
      new RegExp(`(?<!${edge})${kw}(?!${edge})`, "g"),
      `${MARK_OPEN}${kw}${MARK_CLOSE}`,
    );
  });
  return out
    .split(MARK_OPEN)
    .join(`<span class="kw">`)
    .split(MARK_CLOSE)
    .join(`</span>`);
};

/* 주석 토큰(// 또는 #) 기준으로 라인을 쪼개 각각 처리 */
const highlightLineComment = (code, token, keywords) =>
  code
    .split("\n")
    .map((line) => {
      const at = line.indexOf(token);
      const codePart = at === -1 ? line : line.slice(0, at);
      const commentPart = at === -1 ? "" : line.slice(at);
      const head = markKeywords(codePart, keywords);
      return commentPart
        ? `${head}<span class="cm">${escapeHtml(commentPart)}</span>`
        : head;
    })
    .join("\n");

const highlightJS = (code) => highlightLineComment(code, "//", JS_KEYWORDS);

const CONF_KEYWORDS = ["location", "server", "proxy_pass", "root", "try_files"];

const highlightConf = (code) =>
  highlightLineComment(code, "#", CONF_KEYWORDS);

/* ── VBScript (Classic ASP) ──────────────────────────
   ' 뒤가 주석이지만 문자열 안의 ' ('ACTIVE' 같은 SQL 값)는 주석이 아니다.
   문자열 밖에서 처음 나온 ' 부터 주석으로 자른다.
   문자열 안은 대부분 SQL이라 SQL 키워드를 칠한다.
─────────────────────────────────────────────────── */

const VB_KEYWORDS = [
  "Function", "Sub", "End", "Exit", "If", "Then", "Else", "ElseIf", "Do", "Loop",
  "While", "For", "To", "Next", "Set", "Call", "Dim", "Not", "And", "Or", "Is",
  "Nothing", "True", "False", "On", "Error", "Resume",
];

/* 문자열 밖에서 처음 나온 ' 위치. 문자열 안의 "" 는 따옴표 두 번이라 상태가 그대로 돌아온다 */
const vbCommentAt = (line) => {
  let inString = false;
  for (let i = 0; i < line.length; i += 1) {
    if (line[i] === '"') inString = !inString;
    else if (line[i] === "'" && !inString) return i;
  }
  return -1;
};

const highlightVB = (code) =>
  code
    .split("\n")
    .map((line) => {
      const at = vbCommentAt(line);
      const head = (at === -1 ? line : line.slice(0, at))
        .split(/("(?:[^"]|"")*")/)
        .map((part, i) =>
          i % 2
            ? `<span class="str">${paintSQL(part)}</span>`
            : markKeywords(part, VB_KEYWORDS),
        )
        .join("");
      return at === -1
        ? head
        : `${head}<span class="cm">${escapeHtml(line.slice(at))}</span>`;
    })
    .join("\n");

const highlightCode = (code, lang = "") => {
  const l = lang.toLowerCase();
  if (l.includes("nginx") || l.includes("conf")) return highlightConf(code);
  if (l.includes("js") || l.includes("node")) return highlightJS(code);
  if (l.includes("vb") || l.includes("asp")) return highlightVB(code);
  return highlightSQL(code);
};

/* CodeToggle + 하이라이팅을 한 번에 묶은 헬퍼 */
const CodeBlock = ({ lang, label, code, highlightAs }) => (
  <CodeToggle lang={lang} label={label}>
    <CodeBlockBody
      dangerouslySetInnerHTML={{ __html: highlightCode(code, highlightAs ?? lang) }}
    />
  </CodeToggle>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 핵심 지표
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(${({ $count }) => ($count === 4 ? 2 : 3)}, 1fr);
  gap: 1px;
  background: ${C.border};
  border: 1px solid ${C.border};
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const MetricCard = styled.div`
  background: ${C.bgCard};
  padding: 1.8rem 1.6rem;
  position: relative;
  overflow: hidden;
  transition: background 0.3s;
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background: ${C.green};
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.4s ease;
  }
  &:hover::before {
    transform: scaleX(1);
  }
  &:hover {
    background: rgba(0, 242, 96, 0.03);
  }
`;

const MetricBefore = styled.div`
  font-size: 0.75rem;
  color: ${C.textDim};
  margin-bottom: 0.5rem;
`;
const MetricArrow = styled.div`
  font-size: 0.7rem;
  color: rgba(0, 242, 96, 0.5);
  margin-bottom: 0.3rem;
`;
const MetricValue = styled.div`
  font-size: ${({ $long }) => ($long ? "2rem" : "3.5rem")};
  font-weight: 900;
  color: ${C.green};
  line-height: 1;
  margin-bottom: 0.5rem;
  text-shadow: 0 0 30px rgba(0, 242, 96, 0.3);
`;
const MetricDesc = styled.div`
  font-size: 0.82rem;
  color: ${C.textDim};
  line-height: 1.5;
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 쿼리 엔지니어링
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const IssueBanner = styled(SideBanner)`
  display: flex;
  gap: 1rem;
  align-items: center;
`;
const IssueLabel = styled.div`
  font-size: 0.8rem;
  color: rgba(255, 140, 140, 0.9);
  font-weight: 700;
  margin-bottom: 0.3rem;
`;
const IssueDesc = styled.div`
  font-size: 0.78rem;
  color: ${C.textDim};
  line-height: 1.65;
  white-space: pre-line;
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 아키텍처
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const DiagramMain = styled.div`
  background: rgba(0, 242, 96, 0.06);
  border: 1px solid rgba(0, 242, 96, 0.3);
  border-radius: 4px;
  padding: 1rem 1.4rem;
  margin-bottom: 0.8rem;
`;
const DiagramMainLabel = styled.div`
  font-size: 0.58rem;
  color: ${C.green};
  letter-spacing: 3px;
  text-transform: uppercase;
  margin-bottom: 0.3rem;
  opacity: 0.7;
`;
const DiagramMainName = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  color: #fff;
  font-family: ${C.mono};
  margin-bottom: 0.5rem;
`;
const FieldRow = styled.div`
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
`;
const DiagramChildRow = styled.div`
  display: flex;
  gap: 0.8rem;
  align-items: stretch;
  margin-bottom: 0.6rem;
`;
const DiagramConnector = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-left: 1rem;
  min-width: 24px;
`;
const ConnectLine = styled.div`
  width: 1px;
  flex: 1;
  background: rgba(0, 242, 96, 0.2);
`;
const ConnectDot = styled.div`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  border: 1px solid rgba(0, 242, 96, 0.4);
  flex-shrink: 0;
`;
const DiagramChildCard = styled(BorderCard)`
  flex: 1;
  border-left: 2px solid rgba(0, 242, 96, 0.25);
  border-radius: 0 4px 4px 0;
`;
const DiagramChildHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.4rem;
`;
const DiagramChildName = styled.span`
  font-size: 0.78rem;
  font-weight: 700;
  color: ${C.text};
  font-family: ${C.mono};
`;
const DiagramChildRole = styled.div`
  font-size: 0.7rem;
  color: ${C.textDim};
  margin-bottom: 0.4rem;
`;

const ArchitectureSection = ({ arch, onImgClick }) => (
  <Section id="architecture">
    <SubLabel $withLine mb="1.5rem">
      Data Architecture
    </SubLabel>

    {arch.issue && (
      <IssueRow>
        <IssueBanner variant="red">
          <div>
            <IssueLabel>{arch.issue.label}</IssueLabel>
            <IssueDesc>{arch.issue.desc}</IssueDesc>
          </div>
        </IssueBanner>
        <SideBanner>
          <SubLabel mb="0.6rem">Solution</SubLabel>
          <ProseText size="0.88rem">{arch.solution}</ProseText>
        </SideBanner>
      </IssueRow>
    )}

    <TwoColGrid
      gap="2rem"
      style={{ marginBottom: "1.5rem", alignItems: "start" }}
    >
      <ScreenshotBox>
        <ScrollBox h="420px">
          <ImgClickWrap
            onClick={() => onImgClick(arch.screenshot, arch.screenshotCaption)}
          >
            <ScreenshotImg src={arch.screenshot} alt="과정 상세 페이지" />
          </ImgClickWrap>
        </ScrollBox>
        <ScreenshotCaption p="0.75rem 1rem">
          ↑ {arch.screenshotCaption}
        </ScreenshotCaption>
      </ScreenshotBox>

      <div>
        <DiagramMain>
          <DiagramMainLabel>MAIN TABLE</DiagramMainLabel>
          <DiagramMainName>{arch.tables[0].name}</DiagramMainName>
          <FieldRow>
            {arch.tables[0].fields.map((f) => (
              <FieldTag key={f}>{f}</FieldTag>
            ))}
            <SectionTag>{arch.tables[0].section}</SectionTag>
          </FieldRow>
        </DiagramMain>

        {arch.tables.slice(1).map((table, i) => (
          <DiagramChildRow key={i}>
            <DiagramConnector>
              <ConnectLine />
              <ConnectDot />
              <ConnectLine style={{ flex: "none", height: "8px" }} />
            </DiagramConnector>
            <DiagramChildCard>
              <DiagramChildHeader>
                <DiagramChildName>{table.name}</DiagramChildName>
                <JoinBadge>{table.join}</JoinBadge>
              </DiagramChildHeader>
              <DiagramChildRole>
                {table.role} · {table.joinKey}
              </DiagramChildRole>
              <FieldRow>
                {table.fields.map((f) => (
                  <FieldTag key={f}>{f}</FieldTag>
                ))}
                <SectionTag>{table.section}</SectionTag>
              </FieldRow>
            </DiagramChildCard>
          </DiagramChildRow>
        ))}
      </div>
    </TwoColGrid>
    <CodeToggle lang="SQL" label="단일 쿼리로 4개 DB 통합">
      <CodeBlockBody
        dangerouslySetInnerHTML={{ __html: highlightSQL(arch.codeBlock) }}
      />
    </CodeToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 게시판 시스템 (게시판 리뉴얼 + 쿼리 최적화 통합)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const BoardWithQuerySection = ({ board, qe, onImgClick }) => (
  <Section id="board">
    <SubLabel $withLine mb="1.5rem">
      Board System — 게시판 리뉴얼 · 쿼리 최적화
    </SubLabel>

    {/* 배경 + 문제 */}
    <IssueRow>
      <IssueBanner variant="red">
        <div>
          <IssueLabel>{qe.issue.label}</IssueLabel>
          <IssueDesc>{qe.issue.desc}</IssueDesc>
        </div>
      </IssueBanner>
      <SideBanner>
        <SubLabel mb="0.6rem">배경</SubLabel>
        <ProseText size="0.88rem">{board.background}</ProseText>
      </SideBanner>
    </IssueRow>

    {/* 해결 + 결과 */}
    <SideBanner style={{ marginBottom: "1rem" }}>
      <SubLabel mb="0.5rem">Solution</SubLabel>
      <ProseText size="0.88rem">{qe.solution}</ProseText>
    </SideBanner>
    <ResultChip>✓ {qe.result}</ResultChip>

    <CodeToggle lang="SQL" label="CTE + UNION ALL + ROW_NUMBER 전체 쿼리">
      <CodeBlockBody
        dangerouslySetInnerHTML={{ __html: highlightSQL(qe.codeBlock) }}
      />
    </CodeToggle>

    {/* 스크린샷 2개 */}
    <SubLabel style={{ marginTop: "2.5rem" }}>에디터 · 게시판 화면</SubLabel>
    <TwoColGrid style={{ marginBottom: "2rem" }}>
      {board.screenshots.map((s, i) => (
        <ScreenshotBox key={i}>
          <ScrollBox h="320px">
            <ImgClickWrap onClick={() => onImgClick(s.src, s.caption)}>
              <ScreenshotImg src={s.src} alt={s.caption} />
            </ImgClickWrap>
          </ScrollBox>
          <ScreenshotCaption>↑ {s.caption}</ScreenshotCaption>
        </ScreenshotBox>
      ))}
    </TwoColGrid>

    {/* 에디터 + 이미지 업로드 파이프라인 */}
    <SubLabel>구현 — 에디터 · 이미지 업로드 파이프라인</SubLabel>
    {board.editor.map((item, i) => (
      <BorderCard
        key={i}
        accent="rgba(0,242,96,0.3)"
        p="1rem 1.2rem"
        mb="0.8rem"
      >
        <EditorCardTitle>{item.label}</EditorCardTitle>
        <EditorCardDesc>{item.desc}</EditorCardDesc>
      </BorderCard>
    ))}

    {/* 하위 호환 */}
    {board.legacyIntegration && (
      <div style={{ marginTop: "1.5rem" }}>
        <LegacyHeader>
          <SubLabel mb="1rem">Legacy Integration</SubLabel>
          <CompatBadge style={{ marginBottom: "1rem" }}>BACKWARD COMPAT</CompatBadge>
        </LegacyHeader>
        <LegacyBanner accent="rgba(100,160,255,0.4)" p="1.2rem 1.6rem">
          {board.legacyIntegration}
        </LegacyBanner>
      </div>
    )}

    {/* 보안 */}
    {board.security?.length > 0 && (
      <SecurityInlineBlock
        items={board.security}
        title="Security — Board System"
      />
    )}
  </Section>
);

const EditorCardTitle = styled.div`
  font-size: 0.78rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 0.35rem;
`;
const EditorCardDesc = styled.div`
  font-size: 0.77rem;
  color: ${C.textDim};
  line-height: 1.7;
  white-space: pre-line;
`;
const LegacyBanner = styled(BorderCard)`
  border-left-width: 3px;
  font-size: 0.85rem;
  color: ${C.textDim};
  line-height: 1.85;
  white-space: pre-line;
`;
const LegacyHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 팝업 시스템
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const PopupArchGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  background: ${C.border};
  border: 1px solid ${C.border};
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 1.8rem;
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;
const PopupArchCard = styled.div`
  background: ${C.bgCard};
  padding: 1.6rem 1.8rem;
  position: relative;
  overflow: hidden;
  transition: background 0.25s;
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background: ${({ accent }) => accent || C.green};
    opacity: 0.7;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.025);
  }
`;
const PopupArchBadge = styled.div`
  font-size: 0.58rem;
  letter-spacing: 3px;
  text-transform: uppercase;
  font-family: ${C.mono};
  margin-bottom: 0.5rem;
  color: ${({ accent }) => accent};
`;
const PopupArchTitle = styled.div`
  font-size: 0.88rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 0.5rem;
`;
const PopupArchDesc = styled.div`
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.38);
  line-height: 1.7;
  white-space: pre-line;
`;
const FlowRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 1.2rem 1.6rem;
  background: #0a0a0a;
  border: 1px solid ${C.border};
  border-radius: 4px;
  margin-bottom: 1.8rem;
  flex-wrap: wrap;
  /* 휴대폰 — 화살표가 줄 끝에 걸리지 않게 번호 붙은 2열 그리드로 */
  @media (max-width: 600px) {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.9rem 1rem;
    padding: 1rem 1.2rem;
    counter-reset: flow;
    ${FlowArrow} {
      display: none;
    }
    ${FlowStep} {
      counter-increment: flow;
      min-width: 0;
    }
    ${FlowStepLabel}::before {
      content: counter(flow, decimal-leading-zero) " ";
      color: ${C.green};
    }
    ${FlowStepText} {
      white-space: normal;
    }
  }
`;

/* 좌→우 플로우 스트립 — 단계 사이에 화살표를 끼워 넣는다.
   프래그먼트에 key 가 필요해서 <> 대신 Fragment 를 쓴다. */
const FlowStrip = ({ steps }) => (
  <FlowRow>
    {steps.map((step, i) => (
      <Fragment key={i}>
        <FlowStep>
          <FlowStepLabel>{step.label}</FlowStepLabel>
          <FlowStepText>{step.text}</FlowStepText>
        </FlowStep>
        {i < steps.length - 1 && <FlowArrow>→</FlowArrow>}
      </Fragment>
    ))}
  </FlowRow>
);

const ScreenshotTopBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.65rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.02);
  font-size: 0.6rem;
  letter-spacing: 2px;
  text-transform: uppercase;
  font-family: ${C.mono};
  color: ${({ $highlight }) => ($highlight ? "rgba(0,242,96,0.7)" : C.textFaint)};
`;
const ScreenshotDots = styled.div`
  display: flex;
  gap: 4px;
  span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
    display: inline-block;
  }
`;
const FeatureCardTitle = styled.div`
  font-size: 0.78rem;
  font-weight: 700;
  color: ${C.text};
  margin-bottom: 0.3rem;
`;
const FeatureCardDesc = styled.div`
  font-size: 0.74rem;
  color: ${C.textDim};
  line-height: 1.65;
  white-space: pre-line;
`;
const FeatureCardInner = styled.div``;

const PopupManagementSection = ({ data, onImgClick }) => (
  <Section id="popup">
    <SubLabel $withLine mb="1.5rem">
      Time-based Campaign Popup System
    </SubLabel>

    <IssueRow>
      <IssueBanner variant="red">
        <div>
          <IssueLabel>팝업 운영 구조 부재</IssueLabel>
          <IssueDesc>
            신규 과정 개설 시 HTML 직접 수정 필요 — 노출 기간 제어·클릭 통계
            집계 불가, 담당자 수동 개입 구조
          </IssueDesc>
        </div>
      </IssueBanner>
      <SideBanner>
        <SubLabel mb="0.6rem">Solution</SubLabel>
        <ProseText size="0.88rem">{data.solution}</ProseText>
      </SideBanner>
    </IssueRow>

    {data.outcome && (
      <SideBanner style={{ marginBottom: "1.8rem" }}>
        <SubLabel mb="0.5rem">도입 효과</SubLabel>
        <ProseText size="0.88rem">{data.outcome}</ProseText>
      </SideBanner>
    )}

    <SubLabel>System Architecture — 3 Layers</SubLabel>
    <PopupArchGrid>
      {data.archCards.map((card, i) => (
        <PopupArchCard key={i} accent={card.accent}>
          <PopupArchBadge accent={card.accent}>{card.badge}</PopupArchBadge>
          <PopupArchTitle>{card.title}</PopupArchTitle>
          <PopupArchDesc>{card.desc}</PopupArchDesc>
        </PopupArchCard>
      ))}
    </PopupArchGrid>

    <SubLabel>Data Flow</SubLabel>
    <FlowStrip steps={data.flowSteps} />

    <SubLabel>Admin Interface — 등록 · 수정</SubLabel>
    <TwoColGrid style={{ marginBottom: "2rem" }}>
      {[
        {
          key: "register",
          label: "팝업 등록 — popup_write.asp",
          shot: data.screenshots.register,
          highlight: false,
        },
        {
          key: "edit",
          label: "팝업 수정 — popup_edit.asp",
          shot: data.screenshots.edit,
          highlight: true,
        },
      ].map(({ key, label, shot, highlight }) => (
        <ScreenshotBox key={key} $highlight={highlight}>
          <ScreenshotTopBar $highlight={highlight}>
            <ScreenshotDots>
              <span />
              <span />
              <span />
            </ScreenshotDots>
            {label}
          </ScreenshotTopBar>
          <ScrollBox h="560px">
            <ImgClickWrap onClick={() => onImgClick(shot.src, shot.caption)}>
              <ScreenshotImg src={shot.src} alt={shot.caption} />
            </ImgClickWrap>
          </ScrollBox>
          <ScreenshotCaption>↑ {shot.caption}</ScreenshotCaption>
        </ScreenshotBox>
      ))}
    </TwoColGrid>

    <SubLabel>Key Features</SubLabel>
    <TwoColGrid style={{ marginBottom: "2rem" }}>
      {data.features.map((feat, i) => (
        <BorderCard
          key={i}
          accent={feat.accent}
          p="1rem 1.2rem"
          style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}
        >
          <FeatureCardInner>
            <FeatureCardTitle>{feat.label}</FeatureCardTitle>
            <FeatureCardDesc>{feat.desc}</FeatureCardDesc>
          </FeatureCardInner>
        </BorderCard>
      ))}
    </TwoColGrid>

    <SubLabel>DB Schema — 로그 분리 설계</SubLabel>
    <TwoColGrid style={{ marginBottom: "1.5rem" }}>
      <DBTableBox>
        <DBTableHeader>
          <DBTableName>{data.tables.main.name}</DBTableName>
          <DBTableRole>{data.tables.main.role}</DBTableRole>
        </DBTableHeader>
        {data.tables.main.rows.map(([col, type, desc], i) => (
          <DBTableRow key={i}>
            <DBColText>{col}</DBColText>
            <DBTypeText>{type}</DBTypeText>
            <DBColText $dim>{desc}</DBColText>
          </DBTableRow>
        ))}
      </DBTableBox>
      <DBTableBox $highlight>
        <DBTableHeader $highlight>
          <DBTableName $highlight>{data.tables.log.name}</DBTableName>
          <DBTableRole>{data.tables.log.role}</DBTableRole>
        </DBTableHeader>
        {data.tables.log.rows.map(([col, type, desc], i) => (
          <DBTableRow key={i}>
            <DBColText>{col}</DBColText>
            <DBTypeText>{type}</DBTypeText>
            <DBColText $dim>{desc}</DBColText>
          </DBTableRow>
        ))}
        <DBLogNote>
          → pop_idx 기준 기간별 집계 가능
          <br />→ A/B 테스트 · CTR 분석 확장 설계
        </DBLogNote>
      </DBTableBox>
    </TwoColGrid>

    <SubLabel>사용자 페이지 연동 — 노출 쿼리</SubLabel>
    <SideBanner style={{ marginBottom: "1.5rem" }}>
      <SubLabel mb="0.4rem">Logic</SubLabel>
      <ProseText size="0.85rem">{data.queryDesc}</ProseText>
    </SideBanner>
    <CodeToggle lang="SQL" label="기간 기반 팝업 노출 쿼리 (사용자 페이지)">
      <CodeBlockBody
        dangerouslySetInnerHTML={{ __html: highlightSQL(data.queryCode) }}
      />
    </CodeToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 답변 템플릿 시스템
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const SchemaTable = styled.div`
  border: 1px solid ${C.border};
  border-radius: 4px;
  overflow: hidden;
`;
const SchemaHeaderRow = styled.div`
  display: grid;
  grid-template-columns: 1.4fr 0.8fr 1fr;
  padding: 0.6rem 1rem;
  background: rgba(0, 242, 96, 0.05);
  border-bottom: 1px solid ${C.border};
  font-size: 0.6rem;
  color: ${C.greenDim};
  letter-spacing: 2px;
  text-transform: uppercase;
  @media (max-width: 600px) {
    grid-template-columns: 1fr auto;
    & > :nth-child(3) {
      display: none;
    }
  }
`;
const SchemaDataRow = styled.div`
  display: grid;
  grid-template-columns: 1.4fr 0.8fr 1fr;
  padding: 0.55rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  &:last-child {
    border-bottom: none;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.02);
  }
  & > * {
    min-width: 0;
  }
  @media (max-width: 600px) {
    grid-template-columns: 1fr auto;
    gap: 0.2rem 0.75rem;
    & > :nth-child(3) {
      grid-column: 1 / -1;
    }
  }
`;
const SchemaCol = styled.div`
  font-family: ${C.mono};
  font-size: 0.72rem;
  color: ${C.text};
`;
const SchemaType = styled.div`
  font-family: ${C.mono};
  font-size: 0.65rem;
  color: rgba(130, 170, 255, 0.7);
`;
const SchemaDesc = styled.div`
  font-size: 0.65rem;
  color: ${C.textFaint};
`;
const HighlightCardTitle = styled.div`
  font-size: 0.78rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 0.4rem;
`;
const HighlightCardDesc = styled.div`
  font-size: 0.78rem;
  color: ${C.textDim};
  line-height: 1.7;
  white-space: pre-line;
`;

const TemplateSystemSection = ({ tpl, onImgClick }) => (
  <Section id="template">
    <SubLabel $withLine mb="1.5rem">
      Template System
    </SubLabel>

    <IssueRow>
      <IssueBanner variant="red">
        <div>
          <IssueLabel>반복 업무 비효율</IssueLabel>
          <IssueDesc>{tpl.background}</IssueDesc>
        </div>
      </IssueBanner>
      <SideBanner>
        <SubLabel mb="0.6rem">Solution</SubLabel>
        <ProseText size="0.88rem">{tpl.solution}</ProseText>
      </SideBanner>
    </IssueRow>

    {tpl.outcome && (
      <SideBanner style={{ marginBottom: "1.8rem" }}>
        <SubLabel mb="0.5rem">도입 효과</SubLabel>
        <ProseText size="0.88rem">{tpl.outcome}</ProseText>
      </SideBanner>
    )}

    <TwoColGrid
      cols="repeat(3, 1fr)"
      gap="1rem"
      bp="768px"
      style={{ marginBottom: "2rem" }}
    >
      {tpl.screenshots.map((s, i) => (
        <ScreenshotBox key={i}>
          <ScrollBox h="280px">
            <ImgClickWrap onClick={() => onImgClick(s.src, s.caption)}>
              <ScreenshotImg
                src={s.src}
                alt={s.caption}
                style={{ opacity: 0.85 }}
              />
            </ImgClickWrap>
          </ScrollBox>
          <ScreenshotCaption>↑ {s.caption}</ScreenshotCaption>
        </ScreenshotBox>
      ))}
    </TwoColGrid>

    <TwoColGrid gap="2rem" style={{ alignItems: "start" }}>
      <div>
        <SubLabel>DB Schema — tblBoardAnswerTemplate</SubLabel>
        <SchemaTable>
          <SchemaHeaderRow>
            <div>Column</div>
            <div>Type</div>
            <div>Description</div>
          </SchemaHeaderRow>
          {tpl.schema.map((row) => (
            <SchemaDataRow key={row.column}>
              <SchemaCol>{row.column}</SchemaCol>
              <SchemaType>{row.type}</SchemaType>
              <SchemaDesc>{row.desc}</SchemaDesc>
            </SchemaDataRow>
          ))}
        </SchemaTable>
      </div>
      <div>
        <SubLabel>Key Points</SubLabel>
        {tpl.highlights.map((h, i) => (
          <BorderCard
            key={i}
            accent="rgba(0,242,96,0.3)"
            p="1rem 1.2rem"
            mb="0.8rem"
          >
            <HighlightCardTitle>{h.label}</HighlightCardTitle>
            <HighlightCardDesc>{h.desc}</HighlightCardDesc>
          </BorderCard>
        ))}
      </div>
    </TwoColGrid>

    {tpl.security && tpl.security.length > 0 && (
      <SecurityInlineBlock
        items={tpl.security}
        title="Security & Access Control — Template System"
      />
    )}
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 연령대 통계 쿼리
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const AgeQueryOutputBox = styled.div`
  margin-top: 1.5rem;
  padding: 1rem 1.5rem;
  background: ${C.bgDeep};
  border: 1px solid ${C.border};
  border-radius: 4px;
  font-size: 0.78rem;
  color: ${C.textDim};
  line-height: 1.7;
`;
const AgeQueryOutputLabel = styled.span`
  font-size: 0.6rem;
  color: rgba(0, 242, 96, 0.5);
  letter-spacing: 2px;
  text-transform: uppercase;
  display: block;
  margin-bottom: 0.5rem;
  font-family: ${C.mono};
`;
const AgeQueryHighlight = styled.span`
  color: rgba(0, 242, 96, 0.9);
  font-weight: 700;
`;

const KpcpRenewalSection = ({ renewal, onImgClick }) => (
  <Section id="kpcp">
    <SubLabel $withLine mb="1.5rem">
      Certification Personalization — 실 결제 DB 기반 연령대 통계
    </SubLabel>
    <ProseText m="0 0 1.5rem">{renewal.desc}</ProseText>

    {renewal.screenshot && (
      <ScreenshotBox style={{ marginBottom: "1.5rem" }}>
        <ScrollBox h="320px">
          <ImgClickWrap
            onClick={() =>
              onImgClick(renewal.screenshot.src, renewal.screenshot.caption)
            }
          >
            <ScreenshotImg
              src={renewal.screenshot.src}
              alt={renewal.screenshot.caption}
              style={{ opacity: 0.88 }}
            />
          </ImgClickWrap>
        </ScrollBox>
        <ScreenshotCaption>↑ {renewal.screenshot.caption}</ScreenshotCaption>
      </ScreenshotBox>
    )}

    <TwoColGrid style={{ marginBottom: "1.5rem" }}>
      {renewal.ageQuery.points.map((p, i) => (
        <BorderCard key={i} accent="rgba(0,242,96,0.3)" p="1rem 1.2rem">
          <HighlightCardTitle>{p.label}</HighlightCardTitle>
          <HighlightCardDesc>{p.desc}</HighlightCardDesc>
        </BorderCard>
      ))}
    </TwoColGrid>

    <CodeToggle lang="SQL (CTE)" label="자격증별 나이대 TOP 2 추출">
      <CodeBlockBody
        dangerouslySetInnerHTML={{
          __html: highlightSQL(renewal.ageQuery.codeBlock),
        }}
      />
    </CodeToggle>
    <CodeToggle lang="Classic ASP" label="결과 가공 및 표시 문자열 조합">
      <CodeBlockBody
        dangerouslySetInnerHTML={{
          __html: highlightVB(renewal.ageQuery.aspResult),
        }}
      />
    </CodeToggle>
    <AgeQueryOutputBox>
      <AgeQueryOutputLabel>Output Example</AgeQueryOutputLabel>
      *본원 통계 결과 <AgeQueryHighlight>30대, 40대</AgeQueryHighlight>에서 가장
      많이 취득한 자격증입니다
    </AgeQueryOutputBox>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 채용센터
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const OrgThemeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: ${C.border};
  border: 1px solid ${C.border};
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 1.8rem;
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const OrgThemeCard = styled.div`
  background: ${C.bgCard};
  padding: 1.2rem 1.4rem;
  position: relative;
  overflow: hidden;
  transition: background 0.2s;
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background: ${({ $color }) => $color};
  }
  &:hover {
    background: rgba(255, 255, 255, 0.025);
  }
`;

const OrgKey = styled.div`
  font-size: 0.6rem;
  letter-spacing: 3px;
  text-transform: uppercase;
  font-family: ${C.mono};
  color: ${({ $color }) => $color};
  margin-bottom: 0.4rem;
  opacity: 0.85;
`;

const OrgName = styled.div`
  font-size: 0.8rem;
  font-weight: 700;
  color: ${C.text};
`;

const ApiQuotaGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: ${C.border};
  border: 1px solid ${C.border};
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 1.8rem;
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const ApiQuotaItem = styled.div`
  background: ${C.bgCard};
  padding: 1.4rem 1.2rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  transition: background 0.2s;
  &:hover {
    background: rgba(255, 255, 255, 0.02);
  }
`;

const ApiQuotaValue = styled.div`
  font-size: ${({ $large }) => ($large ? "1.8rem" : "2.6rem")};
  font-weight: 900;
  color: ${({ $highlight }) => ($highlight ? C.green : C.text)};
  line-height: 1;
  margin-bottom: 0.4rem;
  ${({ $highlight }) =>
    $highlight && `text-shadow: 0 0 20px rgba(0,242,96,0.3);`}
`;

const ApiQuotaLabel = styled.div`
  font-size: 0.6rem;
  color: ${C.textFaint};
  letter-spacing: 2px;
  text-transform: uppercase;
`;

const RecruitCenterSection = ({ data }) => (
  <Section id="recruit">
    <SubLabel $withLine mb="1.5rem">
      Recruit Center — 사람인 API 취업정보센터
    </SubLabel>

    <IssueRow>
      <IssueBanner variant="red">
        <div>
          <IssueLabel>정적 취업 정보 운영 구조</IssueLabel>
          <IssueDesc>
            교육원별 최신 채용 정보를 수작업 관리 — 담당자가 매번 수동
            업데이트 필요, 직무별 카테고리 분류 불가
          </IssueDesc>
        </div>
      </IssueBanner>
      <SideBanner>
        <SubLabel mb="0.6rem">Solution</SubLabel>
        <ProseText size="0.88rem">{data.solution}</ProseText>
      </SideBanner>
    </IssueRow>

    <SubLabel>4개 교육원 — 도메인 기반 테마 분기</SubLabel>
    <OrgThemeGrid>
      {data.orgThemes.map((org) => (
        <OrgThemeCard key={org.key} $color={org.color}>
          <OrgKey $color={org.color}>{org.domain}</OrgKey>
          <OrgName>{org.name}</OrgName>
        </OrgThemeCard>
      ))}
    </OrgThemeGrid>

    <SubLabel>API 호출 현황 — 일 500회 한도</SubLabel>
    <ApiQuotaGrid>
      <ApiQuotaItem>
        <ApiQuotaValue>500</ApiQuotaValue>
        <ApiQuotaLabel>일 제한</ApiQuotaLabel>
      </ApiQuotaItem>
      <ApiQuotaItem>
        <ApiQuotaValue>12</ApiQuotaValue>
        <ApiQuotaLabel>카테고리 수</ApiQuotaLabel>
      </ApiQuotaItem>
      <ApiQuotaItem>
        <ApiQuotaValue>288</ApiQuotaValue>
        <ApiQuotaLabel>최대 사용량 / 일</ApiQuotaLabel>
      </ApiQuotaItem>
      <ApiQuotaItem>
        <ApiQuotaValue $highlight $large>
          {data.apiQuota.efficiency}
        </ApiQuotaValue>
        <ApiQuotaLabel>한도 사용률</ApiQuotaLabel>
      </ApiQuotaItem>
    </ApiQuotaGrid>

    <SubLabel>배치 수집 플로우</SubLabel>
    <FlowStrip steps={data.flowSteps} />

    <SubLabel>Key Features</SubLabel>
    <TwoColGrid style={{ marginBottom: "2rem" }}>
      {data.features.map((feat, i) => (
        <BorderCard
          key={i}
          accent={feat.accent}
          p="1rem 1.2rem"
          style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}
        >
          <FeatureCardInner>
            <FeatureCardTitle>{feat.label}</FeatureCardTitle>
            <FeatureCardDesc>{feat.desc}</FeatureCardDesc>
          </FeatureCardInner>
        </BorderCard>
      ))}
    </TwoColGrid>

    <SubLabel>DB Schema — 3개 테이블</SubLabel>
    <TwoColGrid
      cols="1fr 1.6fr 1.2fr"
      gap="1rem"
      bp="768px"
      style={{ marginBottom: "1.5rem" }}
    >
      {[data.tables.group, data.tables.result, data.tables.visit].map(
        (table, ti) => (
          <DBTableBox key={ti} $highlight={ti === 1}>
            <DBTableHeader $highlight={ti === 1}>
              <DBTableName $highlight={ti === 1}>{table.name}</DBTableName>
              <DBTableRole>{table.role}</DBTableRole>
            </DBTableHeader>
            {table.rows.map(([col, type, desc], i) => (
              <DBTableRow key={i}>
                <DBColText>{col}</DBColText>
                <DBTypeText>{type}</DBTypeText>
                <DBColText $dim>{desc}</DBColText>
              </DBTableRow>
            ))}
          </DBTableBox>
        ),
      )}
    </TwoColGrid>

    {data.security && data.security.length > 0 && (
      <SecurityInlineBlock
        items={data.security}
        title="Security — Recruit Center"
      />
    )}
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   기술 스택
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const StackGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;
  margin-bottom: 3.5rem;
  & > * {
    min-width: 0;
  }
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    gap: 1.75rem;
  }
`;
const StackGroup = styled.div``;
const StackGroupLabel = styled.div`
  font-size: 0.6rem;
  color: rgba(0, 242, 96, 0.5);
  letter-spacing: 3px;
  text-transform: uppercase;
  font-family: ${C.mono};
  margin-bottom: 0.8rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(0, 242, 96, 0.1);
`;
const StackTagList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;
const StackTag = styled.span`
  font-size: 0.75rem;
  padding: 0.5rem 1rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  color: ${C.textDim};
  letter-spacing: 0.5px;
  transition: all 0.3s;
  cursor: default;
  &:hover {
    border-color: ${C.green};
    color: ${C.green};
    background: rgba(0, 242, 96, 0.08);
  }
`;

const TechStackSection = ({ stackGroups }) => (
  <Section id="stack">
    <SubLabel $withLine mb="1.5rem">
      Tech Stack
    </SubLabel>
    <StackGrid>
      {stackGroups.map((group) => (
        <StackGroup key={group.category}>
          <StackGroupLabel>{group.category}</StackGroupLabel>
          <StackTagList>
            {group.items.map((item) => (
              <StackTag key={item}>{item}</StackTag>
            ))}
          </StackTagList>
        </StackGroup>
      ))}
    </StackGrid>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   타임라인
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const TimelineItem = styled.div`
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 2rem;
  padding: 1.5rem 0;
  border-bottom: 1px solid ${C.border};
  /* 휴대폰 — 날짜를 위로 올려 본문 폭 확보 */
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 0.4rem;
    padding: 1.2rem 0;
  }
`;
const TimelineDate = styled.div`
  font-size: 0.68rem;
  color: ${C.textFaint};
  letter-spacing: 1px;
  padding-top: 0.15rem;
`;
const TimelineContent = styled.div`
  font-size: 0.85rem;
  color: ${C.textDim};
  line-height: 1.7;
`;
const TimelineTitle = styled.strong`
  color: ${C.text};
  font-weight: 700;
`;

const TimelineSection = ({ timeline }) => (
  <Section id="timeline">
    <SubLabel $withLine mb="1.5rem">
      Major Milestones
    </SubLabel>
    {timeline.map((t, i) => (
      <TimelineItem key={i}>
        <TimelineDate>{t.date}</TimelineDate>
        <TimelineContent>
          <TimelineTitle>{t.content}</TimelineTitle> — {t.detail}
        </TimelineContent>
      </TimelineItem>
    ))}
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   공용 조각 — 마이크로레이더 · 열정 포인트 섹션에서 같이 쓴다
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 문제 / 해결 2단 배너 */
const IssueSolution = ({ issue, solution }) => (
  <IssueRow>
    <IssueBanner variant="red">
      <div>
        <IssueLabel>{issue.label}</IssueLabel>
        <IssueDesc>{issue.desc}</IssueDesc>
      </div>
    </IssueBanner>
    <SideBanner>
      <SubLabel mb="0.6rem">Solution</SubLabel>
      <ProseText size="0.88rem">{solution}</ProseText>
    </SideBanner>
  </IssueRow>
);

/* 아이콘 + 제목 + 설명 카드 2열 */
const FeatureCards = ({ items, mb = "2rem" }) => (
  <TwoColGrid style={{ marginBottom: mb }}>
    {items.map((feat, i) => (
      <BorderCard
        key={i}
        accent={feat.accent}
        p="1rem 1.2rem"
        style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}
      >
        <FeatureCardInner>
          <FeatureCardTitle>{feat.label}</FeatureCardTitle>
          <FeatureCardDesc>{feat.desc}</FeatureCardDesc>
        </FeatureCardInner>
      </BorderCard>
    ))}
  </TwoColGrid>
);

/* 배지 3열 카드 (원인 분해 · 중복 제거 단계) */
const BadgeCards = ({ items }) => (
  <PopupArchGrid>
    {items.map((card, i) => (
      <PopupArchCard key={i} accent={card.accent}>
        <PopupArchBadge accent={card.accent}>{card.badge}</PopupArchBadge>
        <PopupArchTitle>{card.title}</PopupArchTitle>
        <PopupArchDesc>{card.desc}</PopupArchDesc>
      </PopupArchCard>
    ))}
  </PopupArchGrid>
);

/* [항목, 값, 설명] 3열 테이블 — 워커 · 캐시 · 이벤트 · 스키마 공용
   cols를 주면 열 비율을 바꾼다 (설명이 긴 표용) */
const InfoTable = ({ name, role, rows, highlight, cols }) => (
  <DBTableBox $highlight={highlight}>
    <DBTableHeader $highlight={highlight}>
      <DBTableName $highlight={highlight}>{name}</DBTableName>
      <DBTableRole>{role}</DBTableRole>
    </DBTableHeader>
    {rows.map(([col, type, desc], i) => (
      <DBTableRow key={i} $cols={cols}>
        <DBColText>{col}</DBColText>
        <DBTypeText>{type}</DBTypeText>
        <DBColText $dim>{desc}</DBColText>
      </DBTableRow>
    ))}
  </DBTableBox>
);

/* 스크린샷 박스 — 클릭 시 라이트박스 */
const ShotBox = ({ shot, onImgClick }) => (
  <ScreenshotBox>
    <ScrollBox h={shot.h || "480px"}>
      <ImgClickWrap onClick={() => onImgClick(shot.src, shot.caption)}>
        <ScreenshotImg src={shot.src} alt={shot.caption} />
      </ImgClickWrap>
    </ScrollBox>
    <ScreenshotCaption p="0.75rem 1rem">↑ {shot.caption}</ScreenshotCaption>
  </ScreenshotBox>
);

/* 스크린샷 한 줄 — 원본 비율만큼 열 너비를 나눠 높이를 맞춘다 (잘림 없음)
   휴대폰 폭에서는 가로 캡처는 한 줄 전체, 세로 캡처는 두 개씩 */
const ShotRowGrid = styled.div`
  display: grid;
  grid-template-columns: ${({ $cols }) => $cols};
  gap: 0.8rem;
  align-items: start;
  margin-bottom: 0.8rem;
  @media (max-width: 700px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const ShotCell = styled(ScreenshotBox)`
  @media (max-width: 700px) {
    grid-column: ${({ $wide }) => ($wide ? "1 / -1" : "auto")};
  }
`;

const ShotRow = ({ shots, onImgClick }) => (
  <ShotRowGrid
    $cols={shots
      .map(({ size: [w, h] }) => `minmax(0, ${(w / h).toFixed(3)}fr)`)
      .join(" ")}
  >
    {shots.map((s) => (
      <ShotCell key={s.src} $wide={s.size[0] > s.size[1]}>
        <ImgClickWrap onClick={() => onImgClick(s.src, s.caption)}>
          <ScreenshotImg
            src={s.src}
            alt={s.caption}
            style={{ aspectRatio: `${s.size[0]} / ${s.size[1]}` }}
          />
        </ImgClickWrap>
        <ScreenshotCaption>{s.caption}</ScreenshotCaption>
      </ShotCell>
    ))}
  </ShotRowGrid>
);

/* 제목 + 스크린샷 여러 줄 — max를 주면 원본보다 크게 늘어나지 않게 폭을 제한 */
const ShotGallery = ({ group, onImgClick }) =>
  group ? (
    <div style={{ marginBottom: "1.8rem", maxWidth: group.max }}>
      <SubLabel>{group.title}</SubLabel>
      {group.rows.map((row) => (
        <ShotRow key={row[0].src} shots={row} onImgClick={onImgClick} />
      ))}
    </div>
  ) : null;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — Overview
   대표 화면 → 배경 → 내가 한 일 TOP 3 → 성과 → 배운 점
   TOP 3 카드는 누르면 해당 탭으로 이동한다.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const OverviewBlock = styled.div`
  margin-bottom: 3.2rem;
`;

const BgRow = styled.div`
  display: grid;
  grid-template-columns: 4.5rem 1fr;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid ${C.border};
  &:first-of-type {
    border-top: 1px solid ${C.border};
  }
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 0.35rem;
  }
`;

const BgLabel = styled.div`
  font-family: ${C.mono};
  font-size: 0.75rem;
  color: ${C.green};
  letter-spacing: 1px;
  padding-top: 0.2rem;
`;

const BgText = styled.div`
  font-size: 0.92rem;
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.8;
  text-wrap: pretty;
`;

const TopWorkGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
`;

const TopWorkCard = styled.button`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  text-align: left;
  font: inherit;
  color: inherit;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-top: 2px solid ${C.greenFaint};
  border-radius: 0 0 4px 4px;
  padding: 1.4rem 1.4rem 1.2rem;
  cursor: pointer;
  transition:
    background 0.2s,
    border-color 0.2s;
  &:hover {
    background: rgba(0, 242, 96, 0.03);
    border-top-color: ${C.green};
  }
  &:focus-visible {
    outline: 1px solid ${C.green};
    outline-offset: 2px;
  }
`;

const TopWorkNum = styled.div`
  font-family: ${C.mono};
  font-size: 0.72rem;
  color: ${C.greenDim};
  letter-spacing: 2px;
`;

const TopWorkTitle = styled.div`
  font-size: 1.05rem;
  font-weight: 700;
  color: #fff;
  line-height: 1.45;
`;

const TopWorkDesc = styled.div`
  flex: 1;
  font-size: 0.85rem;
  color: ${C.textDim};
  line-height: 1.75;
  text-wrap: pretty;
`;

const TopWorkLink = styled.div`
  font-family: ${C.mono};
  font-size: 0.7rem;
  color: ${C.textFaint};
  letter-spacing: 1px;
  ${TopWorkCard}:hover & {
    color: ${C.green};
  }
`;

const LessonList = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  counter-reset: lesson;
`;

const LessonItem = styled.li`
  counter-increment: lesson;
  position: relative;
  padding: 0.9rem 0 0.9rem 2.6rem;
  border-bottom: 1px solid ${C.border};
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.8;
  text-wrap: pretty;
  &::before {
    content: counter(lesson, decimal-leading-zero);
    position: absolute;
    left: 0;
    top: 1.05rem;
    font-family: ${C.mono};
    font-size: 0.72rem;
    color: ${C.greenDim};
  }
`;

/* 구분점(·)이 줄 머리에 오지 않도록 앞 단어에 붙인다 */
const keepDot = (s) => s.replace(/ · /g, " · ");

const OverviewSection = ({ project, onImgClick, onSelect }) => {
  const { overview, metrics, role, environment, scale } = project;
  const tabLabel = (id) => NAV_ITEMS.find((n) => n.id === id)?.label ?? id;
  return (
    <Section id="metrics">
      <MetaStrip>
        {[
          ["Role", role],
          ["Environment", environment],
          ["Scale", scale],
        ].map(([label, value]) => (
          <MetaStripItem key={label}>
            <MetaStripLabel>{label}</MetaStripLabel>
            <MetaStripValue>{value}</MetaStripValue>
          </MetaStripItem>
        ))}
      </MetaStrip>

      {overview && (
        <>
          <ShotGallery group={overview.cover} onImgClick={onImgClick} />

          <OverviewBlock>
            <SubLabel $withLine mb="1rem">Background</SubLabel>
            {overview.background.map(([label, text]) => (
              <BgRow key={label}>
                <BgLabel>{label}</BgLabel>
                <BgText>{keepDot(text)}</BgText>
              </BgRow>
            ))}
          </OverviewBlock>

          <OverviewBlock>
            <SubLabel $withLine mb="1.2rem">What I Did — Top 3</SubLabel>
            <TopWorkGrid>
              {overview.topWorks.map((w, i) => (
                <TopWorkCard key={w.tab} type="button" onClick={() => onSelect(w.tab)}>
                  <TopWorkNum>{String(i + 1).padStart(2, "0")}</TopWorkNum>
                  <TopWorkTitle>{keepDot(w.title)}</TopWorkTitle>
                  <TopWorkDesc>{keepDot(w.desc)}</TopWorkDesc>
                  <TopWorkLink>{tabLabel(w.tab)} 탭에서 자세히 보기 →</TopWorkLink>
                </TopWorkCard>
              ))}
            </TopWorkGrid>
          </OverviewBlock>
        </>
      )}

      <OverviewBlock>
        <SubLabel $withLine mb="1.5rem">Results</SubLabel>
        <MetricsGrid $count={metrics.length}>
          {metrics.map((m, i) => (
            <MetricCard key={i}>
              <MetricBefore>{m.before}</MetricBefore>
              <MetricArrow>{m.arrow}</MetricArrow>
              <MetricValue $long={m.value.length > 6}>{m.value}</MetricValue>
              <MetricDesc>{m.desc}</MetricDesc>
            </MetricCard>
          ))}
        </MetricsGrid>
      </OverviewBlock>

      {overview?.lessons && (
        <OverviewBlock>
          <SubLabel $withLine mb="0.6rem">Lessons</SubLabel>
          <LessonList>
            {overview.lessons.map((l) => (
              <LessonItem key={l}>{keepDot(l)}</LessonItem>
            ))}
          </LessonList>
        </OverviewBlock>
      )}
    </Section>
  );
};

/* 숫자 지표 4칸 */
const StatRow = ({ items }) => (
  <ApiQuotaGrid>
    {items.map((it, i) => (
      <ApiQuotaItem key={i}>
        <ApiQuotaValue $highlight={it.highlight} $large={it.value.length > 4}>
          {it.value}
        </ApiQuotaValue>
        <ApiQuotaLabel>{it.label}</ApiQuotaLabel>
      </ApiQuotaItem>
    ))}
  </ApiQuotaGrid>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 시스템 설계 (계층 다이어그램)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const LayerStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-bottom: 1.8rem;
`;

const LayerCard = styled.div`
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 1.2rem;
  align-items: center;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-left: 3px solid ${({ accent }) => accent || C.greenFaint};
  border-radius: 0 4px 4px 0;
  padding: 1rem 1.4rem;
  transition: background 0.2s;
  &:hover {
    background: rgba(255, 255, 255, 0.02);
  }
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 0.4rem;
  }
`;

const LayerTier = styled.div`
  font-size: 0.6rem;
  letter-spacing: 2.5px;
  text-transform: uppercase;
  font-family: ${C.mono};
  color: ${({ accent }) => accent || C.greenDim};
`;

const LayerName = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  color: #fff;
  font-family: ${C.mono};
  margin-bottom: 0.3rem;
`;

const LayerDesc = styled.div`
  font-size: 0.74rem;
  color: ${C.textDim};
  line-height: 1.65;
`;

const LayerLink = styled.div`
  text-align: center;
  font-size: 0.8rem;
  color: ${C.greenFaint};
  line-height: 1;
  padding: 0.35rem 0;
`;

const SystemArchSection = ({ data }) => (
  <Section id="systemArch">
    <SubLabel $withLine mb="1.5rem">
      System Design — 무료 티어 위에 올린 실서비스
    </SubLabel>

    <IssueSolution issue={data.issue} solution={data.solution} />

    <SubLabel>계층 구조 — 6 Tiers</SubLabel>
    <LayerStack>
      {data.layers.map((layer, i) => (
        <Fragment key={layer.tier}>
          <LayerCard accent={layer.accent}>
            <LayerTier accent={layer.accent}>{layer.tier}</LayerTier>
            <div>
              <LayerName>{layer.name}</LayerName>
              <LayerDesc>{layer.desc}</LayerDesc>
            </div>
          </LayerCard>
          {i < data.layers.length - 1 && <LayerLink>↓</LayerLink>}
        </Fragment>
      ))}
    </LayerStack>

    <SubLabel>워커 구성 — 주기는 외부 API 한도에서 역산</SubLabel>
    <div style={{ marginBottom: "1.8rem" }}>
      <InfoTable
        name="workers"
        role="폴링 · 배치"
        rows={data.workers}
        highlight
      />
    </div>

    <SubLabel>Redis — 영구 저장이 아니라 중복 제거 · 카운터 · 캐시 전용</SubLabel>
    <div style={{ marginBottom: "1.5rem" }}>
      <InfoTable name="redis keys" role="key · 용도 · TTL" rows={data.cache} />
    </div>

    <CodeBlock
      lang="Nginx"
      label="SSE만 버퍼링을 끄는 이유"
      code={data.codeBlock}
      highlightAs={data.codeLang}
    />
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 데이터 수집
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const SourceGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  background: ${C.border};
  border: 1px solid ${C.border};
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 1.8rem;
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const SourceCard = styled.div`
  background: ${C.bgCard};
  padding: 1.4rem 1.6rem;
  position: relative;
  transition: background 0.2s;
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background: ${({ $color }) => $color};
    opacity: 0.75;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.025);
  }
`;

const SourceHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  margin-bottom: 0.5rem;
`;

const SourceKey = styled.div`
  font-size: 0.62rem;
  letter-spacing: 2.5px;
  text-transform: uppercase;
  font-family: ${C.mono};
  color: ${({ $color }) => $color};
`;

const CycleChip = styled.span`
  font-size: 0.58rem;
  padding: 0.15rem 0.5rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.4);
  color: rgba(255, 255, 255, 0.5);
  border-radius: 2px;
  font-family: ${C.mono};
  white-space: nowrap;
`;

const SourceName = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 0.45rem;
`;

const SourceDesc = styled.div`
  font-size: 0.74rem;
  color: ${C.textDim};
  line-height: 1.7;
`;

const CollectionSection = ({ data, onImgClick }) => (
  <Section id="collect">
    <SubLabel $withLine mb="1.5rem">
      Data Collection — 1차 보도자료까지 끌어올린 수집 파이프라인
    </SubLabel>

    <IssueSolution issue={data.issue} solution={data.solution} />

    {data.screenshot && (
      <div style={{ marginBottom: "2rem" }}>
        <ShotBox shot={data.screenshot} onImgClick={onImgClick} />
      </div>
    )}

    <SubLabel>수집 소스 4계열 — 와이어마다 티커 확보 전략이 다르다</SubLabel>
    <SourceGrid>
      {data.sources.map((s) => (
        <SourceCard key={s.key} $color={s.color}>
          <SourceHead>
            <SourceKey $color={s.color}>{s.key}</SourceKey>
            <CycleChip>{s.cycle}</CycleChip>
          </SourceHead>
          <SourceName>{s.name}</SourceName>
          <SourceDesc>{s.desc}</SourceDesc>
        </SourceCard>
      ))}
    </SourceGrid>

    <SubLabel>Pipeline</SubLabel>
    <FlowStrip steps={data.flowSteps} />

    <SubLabel>중복 제거 3단 — 단계마다 통과하는 중복이 다르다</SubLabel>
    <BadgeCards items={data.dedup} />

    <SubLabel>노이즈 필터 — 무엇을 버리는지가 피드 품질을 만든다</SubLabel>
    <FeatureCards items={data.features} />

    <SubLabel>DB Schema — 뉴스 · 공시</SubLabel>
    <TwoColGrid gap="1rem" style={{ marginBottom: "1.5rem" }}>
      <InfoTable {...data.tables.news} highlight />
      <InfoTable {...data.tables.filings} />
    </TwoColGrid>

    <CodeBlock
      lang="JavaScript"
      label="중복 제거 3단 + 시총 게이트"
      code={data.codeBlock}
      highlightAs={data.codeLang}
    />
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — AI 파이프라인
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const GradeList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin-bottom: 1.8rem;
`;

const GradeRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-left: 3px solid ${({ $color }) => $color};
  border-radius: 0 4px 4px 0;
  padding: 0.75rem 1.2rem;
  transition: background 0.2s;
  &:hover {
    background: rgba(255, 255, 255, 0.02);
  }
`;

const GradeBadge = styled.div`
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 3px;
  font-size: 0.85rem;
  font-weight: 900;
  color: #fff;
  background: ${({ $color }) => $color};
  box-shadow: 0 0 18px ${({ $color }) => $color}55;
`;

const GradeDesc = styled.div`
  font-size: 0.78rem;
  color: ${C.textDim};
  line-height: 1.6;
`;

const SampleCard = styled.div`
  background: ${C.bgDeep};
  border: 1px solid ${C.border};
  border-left: 3px solid ${({ $color }) => $color};
  border-radius: 0 4px 4px 0;
  padding: 1.1rem 1.3rem;
  transition: background 0.2s;
  &:hover {
    background: rgba(255, 255, 255, 0.018);
  }
`;

const SampleHead = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.6rem;
  flex-wrap: wrap;
`;

const SampleTicker = styled.span`
  font-size: 0.8rem;
  font-weight: 900;
  color: #fff;
  font-family: ${C.mono};
`;

const SampleNameKo = styled.span`
  font-size: 0.72rem;
  color: ${C.textFaint};
`;

const SampleGrade = styled.span`
  font-size: 0.62rem;
  font-weight: 900;
  padding: 0.12rem 0.45rem;
  border-radius: 2px;
  color: #fff;
  background: ${({ $color }) => $color};
  font-family: ${C.mono};
`;

const SampleCategory = styled.span`
  font-size: 0.58rem;
  padding: 0.14rem 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.45);
  border-radius: 2px;
  margin-left: auto;
`;

const SampleSummary = styled.div`
  font-size: 0.78rem;
  color: ${C.text};
  line-height: 1.7;
  margin-bottom: 0.5rem;
`;

const SampleReason = styled.div`
  font-size: 0.7rem;
  color: ${C.textFaint};
  line-height: 1.6;
  padding-top: 0.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  &::before {
    content: "근거 · ";
    color: rgba(0, 242, 96, 0.5);
    font-family: ${C.mono};
  }
`;

const DisclaimerNote = styled.div`
  margin-top: 1rem;
  font-size: 0.68rem;
  color: ${C.textFaint};
  line-height: 1.7;
  font-family: ${C.mono};
`;

const AiPipelineSection = ({ data, onImgClick }) => (
  <Section id="ai">
    <SubLabel $withLine mb="1.5rem">
      AI Pipeline — 무료 한도 안에서 매일 돌리는 등급 분석
    </SubLabel>

    <IssueSolution issue={data.issue} solution={data.solution} />

    <SubLabel>원인 분해 — 429 하나에 원인이 셋 있었다</SubLabel>
    <BadgeCards items={data.rootCauses} />

    <SubLabel>한도 운영 현황</SubLabel>
    <StatRow items={data.quota} />

    <SubLabel>등급 체계 — S ~ D</SubLabel>
    <GradeList>
      {data.grades.map((g) => (
        <GradeRow key={g.grade} $color={g.color}>
          <GradeBadge $color={g.color}>{g.grade}</GradeBadge>
          <GradeDesc>{g.desc}</GradeDesc>
        </GradeRow>
      ))}
    </GradeList>

    <SubLabel>운영에서 얻은 규칙</SubLabel>
    <FeatureCards items={data.features} />

    {data.reuse && (
      <>
        <SubLabel>{data.reuse.label}</SubLabel>
        <ProseText size="0.88rem" m="0 0 1.2rem">
          {data.reuse.desc}
        </ProseText>
        <div style={{ marginBottom: "2rem" }}>
          <ShotBox shot={data.reuse.screenshot} onImgClick={onImgClick} />
        </div>
      </>
    )}

    <SubLabel>실제 서비스 출력</SubLabel>
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.8rem",
        marginBottom: "0.5rem",
      }}
    >
      {data.samples.map((s) => (
        <SampleCard key={s.ticker} $color={s.color}>
          <SampleHead>
            <SampleTicker>{s.ticker}</SampleTicker>
            <SampleNameKo>{s.nameKo}</SampleNameKo>
            <SampleGrade $color={s.color}>{s.grade}</SampleGrade>
            <SampleCategory>{s.category}</SampleCategory>
          </SampleHead>
          <SampleSummary>{s.summary}</SampleSummary>
          <SampleReason>{s.reason}</SampleReason>
        </SampleCard>
      ))}
    </div>
    {data.sampleNote && <DisclaimerNote>※ {data.sampleNote}</DisclaimerNote>}

    <div style={{ marginTop: "2rem" }}>
      <CodeBlock
        lang="JavaScript"
        label="모델 고정 · PT 카운터 · 429 3분기"
        code={data.codeBlock}
        highlightAs={data.codeLang}
      />
    </div>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 실시간 SSE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const RealtimeSection = ({ data, onImgClick }) => (
  <Section id="realtime">
    <SubLabel $withLine mb="1.5rem">
      Realtime SSE — 등급을 기다리지 않는 2단계 노출
    </SubLabel>

    <IssueSolution issue={data.issue} solution={data.solution} />

    {data.screenshots?.length > 0 && (
      <TwoColGrid
        cols="1.75fr 1fr"
        gap="1rem"
        bp="900px"
        style={{ marginBottom: "2rem", alignItems: "start" }}
      >
        {data.screenshots.map((s) => (
          <ShotBox key={s.src} shot={s} onImgClick={onImgClick} />
        ))}
      </TwoColGrid>
    )}

    <SubLabel>노출 순서</SubLabel>
    <FlowStrip steps={data.flowSteps} />

    <SubLabel>이벤트 타입 — 통합 스트림 1개</SubLabel>
    <div style={{ marginBottom: "1.8rem" }}>
      <InfoTable
        name="GET /api/stream"
        role="event · 발생 시점 · payload"
        rows={data.events}
        highlight
      />
    </div>

    <SubLabel>실제로 어려웠던 지점</SubLabel>
    <FeatureCards items={data.features} />

    <CodeBlock
      lang="JavaScript"
      label="2단계 브로드캐스트 + 모바일 복귀 재연결"
      code={data.codeBlock}
      highlightAs={data.codeLang}
    />
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 보안 및 운영
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const SecurityOpsSection = ({ data }) => (
  <Section id="security">
    <SubLabel $withLine mb="1.5rem">
      Security & Ops — 인증 없는 공개 서비스를 지키는 방법
    </SubLabel>

    <IssueSolution issue={data.issue} solution={data.solution} />

    <SubLabel>방어 레이어</SubLabel>
    <FeatureCards items={data.features} mb="0" />

    {data.items?.length > 0 && (
      <SecurityInlineBlock items={data.items} title="Security — 서버 강제" />
    )}
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 열정 포인트 (원장 설계)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const PointSystemSection = ({ data, onImgClick }) => (
  <Section id="point">
    <SubLabel $withLine mb="1.5rem">
      Point System — 4개 교육원 공통 리워드 포인트
    </SubLabel>

    <ProseText m="0 0 1.8rem">{data.intro}</ProseText>

    <IssueSolution issue={data.issue} solution={data.solution} />

    <StatRow items={data.stats} />

    <SubLabel>기능 범위</SubLabel>
    <div style={{ marginBottom: "1.8rem" }}>
      <InfoTable
        name="열정 포인트"
        role="영역 · 대상 · 내용"
        rows={data.scope}
        cols="0.6fr 0.95fr 2.6fr"
        highlight
      />
    </div>

    <SubLabel>적립 흐름 — 모든 적립이 같은 함수를 지난다</SubLabel>
    <FlowStrip steps={data.earnFlow} />

    <ShotGallery group={data.screens?.earn} onImgClick={onImgClick} />
    <ShotGallery group={data.screens?.wallet} onImgClick={onImgClick} />

    <SubLabel>핵심 설계</SubLabel>
    <FeatureCards items={data.design} />

    <ShotGallery group={data.screens?.amount} onImgClick={onImgClick} />

    <SubLabel>DB Schema — 원장과 테이블 구성</SubLabel>
    <TwoColGrid
      gap="1rem"
      style={{ marginBottom: "1.8rem", alignItems: "start" }}
    >
      <InfoTable {...data.tables.lot} highlight />
      <InfoTable {...data.tables.list} />
    </TwoColGrid>

    <SubLabel>지급 기록 — 결과 코드 · 앱 푸시 상태</SubLabel>
    <TwoColGrid
      gap="1rem"
      style={{ marginBottom: "1.8rem", alignItems: "start" }}
    >
      <InfoTable {...data.logs.result} />
      <InfoTable {...data.logs.push} />
    </TwoColGrid>

    <ShotGallery group={data.screens?.notify} onImgClick={onImgClick} />
    <ShotGallery group={data.screens?.recall} onImgClick={onImgClick} />

    <SubLabel>처음 설계에서 뺀 것</SubLabel>
    <div style={{ marginBottom: "1.5rem" }}>
      <InfoTable
        name="removed"
        role="처음 설계 · 대체 · 이유"
        rows={data.removed}
        cols="1.3fr 0.8fr 1.7fr"
      />
    </div>

    {data.codes.map((c) => (
      <CodeBlock key={c.label} {...c} />
    ))}

    <ShotGallery group={data.screens?.admin} onImgClick={onImgClick} />

    <SecurityInlineBlock
      items={data.security}
      title="Security — 관리자 · 적립 기준 · 제외 회원"
    />
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 열정 포인트 (결제 사용)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 상태 칩 색 — [글자, 테두리, 배경] */
const TONES = {
  neutral: ["rgba(255,255,255,0.6)", "rgba(255,255,255,0.14)", "rgba(255,255,255,0.03)"],
  orange: ["rgba(255,170,80,0.9)", "rgba(255,160,60,0.35)", "rgba(255,160,60,0.06)"],
  green: ["rgba(0,242,96,0.85)", "rgba(0,242,96,0.3)", "rgba(0,242,96,0.05)"],
  blue: ["rgba(130,170,255,0.9)", "rgba(100,160,255,0.35)", "rgba(100,160,255,0.06)"],
  purple: ["rgba(200,150,255,0.85)", "rgba(190,120,255,0.35)", "rgba(190,120,255,0.06)"],
  red: ["rgba(255,110,110,0.85)", "rgba(255,80,80,0.35)", "rgba(255,80,80,0.06)"],
  dim: ["rgba(255,255,255,0.38)", "rgba(255,255,255,0.1)", "transparent"],
};

/* 포인트를 쥐고 있으면 주황, 끝나면 초록, 되돌리면 파랑 */
const STATE_TONE = {
  READY: "neutral",
  HOLD: "orange",
  CONFIRMED: "green",
  PAID: "green",
  VBANK: "purple",
  RELEASED: "blue",
  FAIL: "red",
  REFUNDED: "dim",
};

const StateBox = styled.div`
  background: #0a0a0a;
  border: 1px solid ${C.border};
  border-radius: 4px;
  margin-bottom: 1.8rem;
`;

const StateLane = styled.div`
  display: grid;
  grid-template-columns: 8rem 1fr;
  gap: 1rem;
  align-items: center;
  padding: 0.95rem 1.4rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 0.6rem;
    padding: 0.9rem 1rem;
  }
`;

const StateLaneLabel = styled.div`
  font-size: 0.7rem;
  font-weight: 700;
  color: ${C.text};
`;

const StateChain = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.6rem;
  /* 휴대폰 — 위에서 아래로 */
  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.3rem;
  }
`;

const StateChip = styled.span`
  font-family: ${C.mono};
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 1px;
  padding: 0.28rem 0.6rem;
  border-radius: 2px;
  white-space: nowrap;
  color: ${({ $tone }) => TONES[$tone][0]};
  border: 1px solid ${({ $tone }) => TONES[$tone][1]};
  background: ${({ $tone }) => TONES[$tone][2]};
`;

/* 전이 조건 — 데스크톱은 글자 아래 →, 휴대폰은 ↓ 옆에 글자 */
const StateEdge = styled.span`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  max-width: 9rem;
  font-size: 0.58rem;
  line-height: 1.35;
  text-align: center;
  color: ${C.textFaint};
  &::after {
    content: "→";
    font-size: 0.8rem;
    line-height: 1.1;
    color: ${C.greenFaint};
  }
  @media (max-width: 600px) {
    flex-direction: row-reverse;
    gap: 0.5rem;
    max-width: none;
    padding-left: 0.6rem;
    text-align: left;
    &::after {
      content: "↓";
    }
  }
`;

const StateNote = styled.div`
  margin-top: 0.55rem;
  font-size: 0.66rem;
  line-height: 1.6;
  color: ${C.textFaint};
`;

const StateLegend = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.7rem 1rem;
  padding: 1rem 1.4rem;
  background: rgba(255, 255, 255, 0.015);
  @media (max-width: 900px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    padding: 0.9rem 1rem;
  }
`;

const StateLegendItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  font-size: 0.66rem;
  line-height: 1.5;
  color: ${C.textDim};
  ${StateChip} {
    flex-shrink: 0;
    font-size: 0.55rem;
    padding: 0.12rem 0.4rem;
  }
`;

/* 결제 상태 전이 — 시나리오 한 줄에 상태 칩과 전이 조건을 잇는다 */
const PayStateMap = ({ lanes, legend }) => (
  <StateBox>
    {lanes.map((lane) => (
      <StateLane key={lane.label}>
        <StateLaneLabel>{lane.label}</StateLaneLabel>
        <div>
          <StateChain>
            {lane.steps.map((step, i) => (
              <Fragment key={i}>
                {step.by && <StateEdge>{step.by}</StateEdge>}
                <StateChip $tone={STATE_TONE[step.state]}>{step.state}</StateChip>
              </Fragment>
            ))}
          </StateChain>
          {lane.note && <StateNote>{lane.note}</StateNote>}
        </div>
      </StateLane>
    ))}
    <StateLegend>
      {legend.map(([state, desc]) => (
        <StateLegendItem key={state}>
          <StateChip $tone={STATE_TONE[state]}>{state}</StateChip>
          <span>{desc}</span>
        </StateLegendItem>
      ))}
    </StateLegend>
  </StateBox>
);

/* FIFO 차감 예시 — 과정별 색, 남은 금액은 초록 */
const FIFO_COLORS = ["rgba(255,160,60,0.75)", "rgba(190,120,255,0.75)"];
const FIFO_REMAIN = "rgba(0,242,96,0.28)";
const pts = (n) => `${n.toLocaleString("ko-KR")}P`;

const FifoBox = styled.div`
  background: #0a0a0a;
  border: 1px solid ${C.border};
  border-radius: 4px;
  overflow: hidden;
`;

const FifoHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  padding: 0.75rem 1.2rem;
  background: rgba(255, 255, 255, 0.02);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
`;

const FifoTitle = styled.div`
  font-size: 0.72rem;
  font-weight: 700;
  color: ${C.text};
`;

const FifoLegend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 0.9rem;
  font-size: 0.6rem;
  font-family: ${C.mono};
  color: ${C.textFaint};
`;

const Swatch = styled.span`
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 0.35rem;
  border-radius: 1px;
  background: ${({ $color }) => $color};
`;

const FifoRow = styled.div`
  display: grid;
  grid-template-columns: 9.5rem 1fr 5rem;
  gap: 1rem;
  align-items: center;
  padding: 0.75rem 1.2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  /* 휴대폰 — 로트 정보 · 남은 금액 한 줄, 막대는 아래 전체 폭 */
  @media (max-width: 600px) {
    grid-template-columns: 1fr auto;
    gap: 0.45rem 0.75rem;
    padding: 0.75rem 1rem;
    & > :nth-child(2) {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
`;

const LotName = styled.div`
  font-size: 0.6rem;
  font-family: ${C.mono};
  letter-spacing: 1px;
  color: rgba(0, 242, 96, 0.55);
`;

const LotEvent = styled.div`
  margin-top: 0.15rem;
  font-size: 0.72rem;
  color: ${C.text};
`;

const LotBar = styled.div`
  display: flex;
  height: 10px;
  border-radius: 2px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.04);
`;

const LotSeg = styled.span`
  width: ${({ $w }) => $w}%;
  background: ${({ $color }) => $color};
  & + & {
    border-left: 1px solid #0a0a0a;
  }
`;

const LotTake = styled.div`
  margin-top: 0.35rem;
  font-size: 0.62rem;
  font-family: ${C.mono};
  color: ${C.textFaint};
`;

const LotAfter = styled.div`
  text-align: right;
  font-size: 0.74rem;
  font-weight: 700;
  font-family: ${C.mono};
  color: ${({ $used }) => ($used ? C.textFaint : C.text)};
`;

const LotStatus = styled.div`
  margin-top: 0.15rem;
  font-size: 0.55rem;
  font-weight: 400;
  letter-spacing: 1.5px;
  color: ${({ $used }) => ($used ? "rgba(255,255,255,0.3)" : "rgba(0,242,96,0.6)")};
`;

const FifoFoot = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.4rem 1rem;
  padding: 0.75rem 1.2rem;
  font-size: 0.64rem;
  font-family: ${C.mono};
  color: ${C.textDim};
`;

const FifoAside = styled.div`
  margin-top: 0.8rem;
  font-size: 0.7rem;
  line-height: 1.7;
  color: ${C.textFaint};
`;

/* 로트 막대 + 그 결제의 사용 상세. 막대 폭은 로트마다 자기 적립액 기준 비율 */
const FifoExample = ({ data }) => {
  const { courses, lots } = data;
  const used = courses.map((_, ci) => lots.reduce((s, lot) => s + lot.take[ci], 0));
  const total = used.reduce((a, b) => a + b, 0);
  const before = lots.reduce((s, lot) => s + lot.amount, 0);
  /* 과정 순서대로, 과정 안에서는 로트 순서대로 — 차감 루프가 도는 순서와 같다 */
  const detail = courses.flatMap((course, ci) =>
    lots
      .filter((lot) => lot.take[ci] > 0)
      .map((lot) => [`로트 ${lot.id}`, course, pts(lot.take[ci])]),
  );

  return (
    <TwoColGrid
      cols="1.65fr 1fr"
      gap="1rem"
      style={{ marginBottom: "1.8rem", alignItems: "start" }}
    >
      <FifoBox>
        <FifoHead>
          <FifoTitle>
            결제에 {pts(total)} 사용 ={" "}
            {courses.map((c, ci) => `${c} ${pts(used[ci])}`).join(" + ")}
          </FifoTitle>
          <FifoLegend>
            {courses.map((c, ci) => (
              <span key={c}>
                <Swatch $color={FIFO_COLORS[ci]} />
                {c}
              </span>
            ))}
            <span>
              <Swatch $color={FIFO_REMAIN} />
              남은 금액
            </span>
          </FifoLegend>
        </FifoHead>

        {lots.map((lot) => {
          const take = lot.take.reduce((a, b) => a + b, 0);
          const remain = lot.amount - take;
          return (
            <FifoRow key={lot.id}>
              <div>
                <LotName>
                  로트 {lot.id} · {lot.date}
                </LotName>
                <LotEvent>
                  {lot.event} {pts(lot.amount)}
                </LotEvent>
              </div>
              <div>
                <LotBar>
                  {lot.take.map(
                    (t, ci) =>
                      t > 0 && (
                        <LotSeg
                          key={ci}
                          $w={(t / lot.amount) * 100}
                          $color={FIFO_COLORS[ci]}
                        />
                      ),
                  )}
                  {remain > 0 && (
                    <LotSeg $w={(remain / lot.amount) * 100} $color={FIFO_REMAIN} />
                  )}
                </LotBar>
                <LotTake>
                  {take
                    ? lot.take
                        .map((t, ci) => (t ? `${courses[ci]} −${t}` : null))
                        .filter(Boolean)
                        .join(" · ")
                    : "차감 없음"}
                </LotTake>
              </div>
              <LotAfter $used={!remain}>
                {pts(remain)}
                <LotStatus $used={!remain}>{remain ? "ACTIVE" : "USED"}</LotStatus>
              </LotAfter>
            </FifoRow>
          );
        })}

        <FifoFoot>
          <span>
            잔액 {pts(before)} → {pts(before - total)}
          </span>
          <span>{data.note}</span>
        </FifoFoot>
      </FifoBox>

      <div>
        <InfoTable
          name="tblPointUseDetail"
          role="이 결제의 사용 상세"
          rows={detail}
          cols="1fr 1fr 0.8fr"
        />
        <FifoAside>{data.aside}</FifoAside>
      </div>
    </TwoColGrid>
  );
};

const PointPaymentSection = ({ data, onImgClick }) => (
  <Section id="pointPay">
    <SubLabel $withLine mb="1.5rem">
      Point Payment — 자격증 결제에 포인트 쓰기
    </SubLabel>

    <IssueSolution issue={data.issue} solution={data.solution} />

    <StatRow items={data.stats} />

    <ShotGallery group={data.screens?.checkout} onImgClick={onImgClick} />

    <SubLabel>보류 후 확정 — 결제창을 사이에 둔 3단계</SubLabel>
    <BadgeCards items={data.phases} />

    <ShotGallery group={data.screens?.setting} onImgClick={onImgClick} />

    <SubLabel>결제 상태 전이 — pu_status 8종</SubLabel>
    <ProseText m="0 0 1rem" size="0.82rem">
      {data.states.intro}
    </ProseText>
    <PayStateMap lanes={data.states.lanes} legend={data.states.legend} />

    <SubLabel>FIFO 차감 — 과정별로 나눈 뒤 먼저 받은 로트부터</SubLabel>
    <ProseText m="0 0 1rem" size="0.82rem">
      {data.fifo.intro}
    </ProseText>
    <FifoExample data={data.fifo} />

    <ShotGallery group={data.screens?.admin} onImgClick={onImgClick} />

    {data.codes.map((c) => (
      <CodeBlock key={c.label} {...c} />
    ))}

    <SecurityInlineBlock
      items={data.security}
      title="Security — 결제 금액 · 차감 · 환불"
    />
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 열정 포인트 (4개 교육원 이식 · 오픈)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const OrgNote = styled.div`
  margin-top: 0.4rem;
  font-size: 0.64rem;
  color: ${C.textFaint};
  font-family: ${C.mono};
  letter-spacing: 0.5px;
`;

const PointRolloutSection = ({ data, onImgClick }) => (
  <Section id="rollout">
    <SubLabel $withLine mb="1.5rem">
      Point Rollout — 4개 교육원 동시 오픈
    </SubLabel>

    <IssueSolution issue={data.issue} solution={data.solution} />

    <StatRow items={data.stats} />

    <SubLabel>진행 순서</SubLabel>
    <FlowStrip steps={data.flowSteps} />

    <SubLabel>이식 순서 — 한 곳에서 만들고 세 곳으로 옮겼다</SubLabel>
    <OrgThemeGrid>
      {data.sites.map((site) => (
        <OrgThemeCard key={site.domain} $color={site.color}>
          <OrgKey $color={site.color}>{site.domain}</OrgKey>
          <OrgName>{site.name}</OrgName>
          <OrgNote>{site.note}</OrgNote>
        </OrgThemeCard>
      ))}
    </OrgThemeGrid>

    <SubLabel>오픈 방식</SubLabel>
    <FeatureCards items={data.strategy} mb="1rem" />

    <ShotGallery group={data.screens?.openBatch} onImgClick={onImgClick} />

    {data.codes.map((c) => (
      <CodeBlock key={c.label} {...c} />
    ))}

    <SubLabel style={{ marginTop: "2rem" }}>
      4개 교육원 공통 점검표 — 16항목
    </SubLabel>
    <ProseText m="0 0 1rem" size="0.82rem">
      {data.checkNote}
    </ProseText>
    <OrgThemeGrid>
      {data.checklist.flatMap((group) =>
        group.items.map(([no, item, where]) => (
          <OrgThemeCard key={no} $color={group.color}>
            <OrgKey $color={group.color}>{no}</OrgKey>
            <OrgName>{item}</OrgName>
            <OrgNote>
              {group.stage} · {where}
            </OrgNote>
          </OrgThemeCard>
        )),
      )}
    </OrgThemeGrid>

    <SubLabel>레거시 환경에서 실제로 막혔던 것</SubLabel>
    <FeatureCards items={data.troubles} mb="0" />
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   메인 컴포넌트
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const SectionContent = ({ sectionId, project, openLightbox, onSelect }) => {
  switch (sectionId) {
    case "metrics":
      return (
        <OverviewSection
          project={project}
          onImgClick={openLightbox}
          onSelect={onSelect}
        />
      );
    case "point":
      return (
        <PointSystemSection
          data={project.pointSystem}
          onImgClick={openLightbox}
        />
      );
    case "pointPay":
      return (
        <PointPaymentSection
          data={project.pointPayment}
          onImgClick={openLightbox}
        />
      );
    case "rollout":
      return (
        <PointRolloutSection
          data={project.pointRollout}
          onImgClick={openLightbox}
        />
      );
    case "recruit":
      return <RecruitCenterSection data={project.recruitCenter} />;
    case "systemArch":
      return <SystemArchSection data={project.systemArch} />;
    case "collect":
      return (
        <CollectionSection data={project.collect} onImgClick={openLightbox} />
      );
    case "ai":
      return <AiPipelineSection data={project.ai} onImgClick={openLightbox} />;
    case "realtime":
      return (
        <RealtimeSection data={project.realtime} onImgClick={openLightbox} />
      );
    case "security":
      return <SecurityOpsSection data={project.security} />;
    case "architecture":
      return (
        <ArchitectureSection
          arch={project.architecture}
          onImgClick={openLightbox}
        />
      );
    case "board":
      return (
        <BoardWithQuerySection
          board={project.boardSystem}
          qe={project.queryEngineering}
          onImgClick={openLightbox}
        />
      );
    case "popup":
      return (
        <PopupManagementSection
          data={project.popupSystem}
          onImgClick={openLightbox}
        />
      );
    case "template":
      return (
        <TemplateSystemSection
          tpl={project.templateSystem}
          onImgClick={openLightbox}
        />
      );
    case "kpcp":
      return (
        <KpcpRenewalSection
          renewal={project.kpcpRenewal}
          onImgClick={openLightbox}
        />
      );
    case "stack":
      return <TechStackSection stackGroups={project.stackGroups} />;
    case "timeline":
      return <TimelineSection timeline={project.timeline} />;
    default:
      return null;
  }
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   하단 — 다음 프로젝트
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const NextProject = styled.button`
  display: block;
  width: calc(100% - 8rem);
  max-width: calc(1400px - 8rem);
  margin: 0 auto 5rem;
  padding: 2.4rem 2.4rem 2.2rem;
  text-align: left;
  font: inherit;
  color: inherit;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 4px;
  cursor: pointer;
  transition:
    background 0.25s,
    border-color 0.25s;
  &:hover {
    background: rgba(0, 242, 96, 0.03);
    border-color: ${C.greenBorder};
  }
  &:focus-visible {
    outline: 1px solid ${C.green};
    outline-offset: 2px;
  }
  @media (max-width: 1024px) {
    width: calc(100% - 3rem);
    margin-bottom: 3.5rem;
    padding: 1.8rem 1.5rem;
  }
`;

const NextLabel = styled.div`
  font-family: ${C.mono};
  font-size: 0.7rem;
  color: ${C.greenDim};
  letter-spacing: 3px;
  margin-bottom: 0.9rem;
`;

const NextTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: clamp(1.8rem, 4vw, 3rem);
  font-weight: 900;
  color: #fff;
  letter-spacing: -1px;
  line-height: 1.1;
  &::after {
    content: "→";
    font-weight: 400;
    color: ${C.green};
    transition: transform 0.25s;
  }
  ${NextProject}:hover &::after {
    transform: translateX(6px);
  }
`;

const NextDesc = styled.div`
  margin-top: 0.8rem;
  max-width: 48rem;
  font-size: 0.88rem;
  color: ${C.textDim};
  line-height: 1.7;
`;

/* 프로젝트가 바뀌면 탭 · 라이트박스 상태를 처음부터 다시 잡도록 id를 key로 준다 */
const ProjectDetail = () => {
  const { id } = useParams();
  return <ProjectDetailView key={id} id={id} />;
};

const ProjectDetailView = ({ id }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const projectIndex = projects.findIndex((p) => p.id === Number(id));
  const project = projects[projectIndex];
  const nextProject =
    projects.length > 1
      ? projects[(projectIndex + 1) % projects.length]
      : null;

  // 링크로 바로 들어온 경우(사이트 내 이전 기록 없음)엔 뒤로가기 대신 목록으로
  const goBack = () =>
    location.key === "default" ? navigate("/") : navigate(-1);

  const [lightbox, setLightbox] = useState(null);

  const heroCodeLines =
    HERO_CODE_SETS[project?.heroCodeLang ?? "sql"] ?? HERO_CODE_LINES;

  const availableNavItems = NAV_ITEMS.filter((item) => project?.[item.key]);

  const [activeSection, setActiveSection] = useState(
    () => availableNavItems[0]?.id ?? "metrics",
  );

  const panelRef = useRef(null);

  const handleSelect = useCallback((sectionId) => {
    setActiveSection(sectionId);
    // 본문 아래쪽에서 탭을 바꾸면 새 탭의 처음부터 보이도록 패널 상단으로 이동
    const top = panelRef.current?.getBoundingClientRect().top;
    if (top < 0) {
      window.scrollTo({ top: window.scrollY + top, behavior: "smooth" });
    }
  }, []);

  const openLightbox = useCallback(
    (src, caption) => setLightbox({ src, caption }),
    [],
  );
  const closeLightbox = useCallback(() => setLightbox(null), []);

  if (!project) {
    return (
      <Wrapper
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontSize: "4rem",
              fontWeight: 900,
              color: "#fff",
              marginBottom: "1rem",
            }}
          >
            404
          </div>
          <div style={{ color: C.textDim, marginBottom: "2rem" }}>
            프로젝트를 찾을 수 없습니다.
          </div>
          <button
            onClick={() => navigate("/")}
            style={{
              background: "none",
              border: `1px solid rgba(255,255,255,0.2)`,
              color: "#fff",
              padding: "0.8rem 2rem",
              cursor: "pointer",
            }}
          >
            돌아가기
          </button>
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      {lightbox && (
        <Lightbox
          src={lightbox.src}
          caption={lightbox.caption}
          onClose={closeLightbox}
        />
      )}

      <BackBtn onClick={goBack}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M19 12H5M5 12l7-7M5 12l7 7" />
        </svg>
        Back
      </BackBtn>

      <Hero>
        <HeroBg />
        <HeroLine />
        <CodeBgWrap>
          <CodeBgTrack>
            {[...heroCodeLines, ...heroCodeLines].map((line, i) => (
              <div key={i}>{line || " "}</div>
            ))}
          </CodeBgTrack>
        </CodeBgWrap>
        <HeroMeta>
          <HeroTag>{project.tag}</HeroTag>
          <span>{project.period}</span>
          <HeroSep>·</HeroSep>
          <span>{project.heroNote ?? "재직 중 작업"}</span>
          {project.live && (
            <>
              <HeroSep>·</HeroSep>
              <HeroLiveLink
                href={project.live}
                target="_blank"
                rel="noreferrer noopener"
              >
                {project.live.replace(/^https?:\/\//, "")}
              </HeroLiveLink>
            </>
          )}
        </HeroMeta>
        <HeroTitle>
          {project.title.split("").map((char, i) =>
            project.titleHighlight && char === project.titleHighlight
              ? <span key={i}>{char}</span>
              : char,
          )}
        </HeroTitle>
        {/* 구분점이 줄 머리에 오지 않도록 앞 단어에 붙임(nbsp) */}
        <HeroSubtitle>{project.tagline.replace(/ · /g, " · ")}</HeroSubtitle>
        {project.highlight && (
          <HeroTagline>{project.highlight.replace(/ · /g, " · ")}</HeroTagline>
        )}
      </Hero>

      <PanelLayout ref={panelRef}>
        <PageSideNav
          activeSection={activeSection}
          onSelect={handleSelect}
          items={availableNavItems}
        />
        <ContentPanel>
          <AnimatedContent key={activeSection}>
            <SectionContent
              sectionId={activeSection}
              project={project}
              openLightbox={openLightbox}
              onSelect={handleSelect}
            />
          </AnimatedContent>
        </ContentPanel>
      </PanelLayout>

      {nextProject && (
        <NextProject
          type="button"
          onClick={() => {
            navigate(`/projects/${nextProject.id}`);
            window.scrollTo(0, 0);
          }}
        >
          <NextLabel>NEXT PROJECT</NextLabel>
          <NextTitle>{nextProject.title}</NextTitle>
          <NextDesc>{nextProject.tagline}</NextDesc>
        </NextProject>
      )}
    </Wrapper>
  );
};

export default ProjectDetail;
