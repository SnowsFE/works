import { Fragment, useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import styled, { keyframes, css } from "styled-components";
import { projects } from "../data/projects";

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   내비게이션
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* label = 탭 이름 · 큰 제목, desc = 제목 아래 한 줄 설명 */
const NAV_ITEMS = [
  { id: "metrics",    label: "Overview",           key: "metrics",       desc: "역할 · 배경 · 핵심 작업 · 성과" },
  { id: "point",      label: "Point System",       key: "pointSystem",   desc: "받을 때마다 한 건씩 쌓는 포인트 구조" },
  { id: "pointPay",   label: "Point Payment",      key: "pointPayment",  desc: "자격증 결제에 포인트 쓰기" },
  { id: "rollout",    label: "Point Rollout",      key: "pointRollout",  desc: "4개 교육원 동시 오픈" },
  { id: "systemArch", label: "System Design",      key: "systemArch",    desc: "무료 티어 위에 올린 실서비스" },
  { id: "collect",    label: "Data Collection",    key: "collect",       desc: "1차 보도자료까지 끌어올린 수집" },
  { id: "ai",         label: "AI Pipeline",        key: "ai",            desc: "무료 한도 안에서 매일 돌리는 등급 분석" },
  { id: "realtime",   label: "Realtime SSE",       key: "realtime",      desc: "등급을 기다리지 않는 2단계 노출" },
  { id: "security",   label: "Security & Ops",     key: "security",      desc: "인증 없는 공개 서비스를 지키는 방법" },
  { id: "board",      label: "Query · Board",      key: "boardSystem",   desc: "게시판 목록 7~8초 → 1~2초" },
  { id: "automation", label: "Automation · Admin", key: "recruitCenter", desc: "채용 공고 자동 수집 · 운영 관리 화면" },
  { id: "stack",      label: "Stack · Timeline",   key: "stackGroups",   desc: "할 줄 아는 것 · 진행 기록" },
];

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   애니메이션
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const fadeUp = keyframes`from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}`;
const fadeIn = keyframes`from{opacity:0}to{opacity:1}`;
const scaleIn = keyframes`from{opacity:0;transform:scale(0.93)}to{opacity:1;transform:scale(1)}`;
const slideDown = keyframes`from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}`;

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


/* 본문 — 가운데 한 줄 레이아웃. 탭은 위쪽 가로 막대로 뺐다 */
const PanelLayout = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  padding: 3.5rem 2.5rem 5rem;
  @media (max-width: 768px) {
    padding: 2.5rem 1.25rem 3.5rem;
  }
`;

/* 상단 고정 탭 막대 — 참고: 프로젝트 필터 탭처럼 글자 + 밑줄 */
const TabNav = styled.nav`
  position: sticky;
  top: 0;
  z-index: 30;
  background: rgba(8, 8, 8, 0.88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid ${C.border};
`;

const TabTrack = styled.div`
  display: flex;
  justify-content: center;
  gap: 0.25rem;
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 1.5rem;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
  @media (max-width: 1100px) {
    justify-content: flex-start;
    mask-image: linear-gradient(
      to right,
      transparent 0,
      #000 1.25rem,
      #000 calc(100% - 1.25rem),
      transparent 100%
    );
  }
`;

const ContentPanel = styled.div`
  min-width: 0;
`;

/* 탭 전환 — 길게 움직이면 클릭 반응이 늦게 느껴져서 짧고 작게 */
const tabIn = keyframes`from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}`;
const AnimatedContent = styled.div`
  animation: ${tabIn} 0.18s ease-out both;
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

/* 소제목 — 왼쪽 초록 막대 + 굵은 한글 제목 */
const SubLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.92);
  margin-bottom: ${({ mb }) => mb || "1rem"};
  text-wrap: balance;
  &::before {
    content: "";
    flex-shrink: 0;
    width: 3px;
    height: 1em;
    border-radius: 2px;
    background: ${({ variant }) =>
      variant === "orange"
        ? "rgba(255,160,60,0.8)"
        : variant === "red"
          ? "rgba(255,120,120,0.8)"
          : C.green};
  }
  ${({ $withLine }) =>
    $withLine &&
    css`
      &::after {
        content: "";
        flex: 1;
        height: 1px;
        background: ${C.border};
      }
    `}
  @media (max-width: 600px) {
    font-size: 0.95rem;
  }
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
  border-radius: 0 8px 8px 0;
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
  border-radius: 0 8px 8px 0;
  padding: 1.2rem 1.6rem;
`;

const BorderCard = styled.div`
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-left: 2px solid ${({ accent }) => accent || C.greenFaint};
  padding: ${({ p }) => p || "1rem 1.2rem"};
  border-radius: 0 8px 8px 0;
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
  border-radius: 12px;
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

const ScreenshotImg = styled.img.attrs({ loading: "lazy", decoding: "async" })`
  width: 100%;
  display: block;
  opacity: 0.88;
  transition: opacity 0.3s;
  &:hover {
    opacity: 1;
  }
`;

const ScreenshotCaption = styled.div`
  padding: ${({ p }) => p || "0.7rem 0.9rem"};
  font-size: 0.78rem;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.5);
  border-top: 1px solid rgba(255, 255, 255, 0.05);
`;

const DBTableBox = styled.div`
  border: 1px solid
    ${({ $highlight }) => ($highlight ? "rgba(0,242,96,0.2)" : C.border)};
  border-radius: 12px;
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
  border-radius: 12px;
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
        {caption && <LightboxCaption>{caption}</LightboxCaption>}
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
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 0.75rem;
  background: ${C.bgCard};
`;

const ToggleBtn = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.4rem;
  font: inherit;
  text-align: left;
  color: inherit;
  background: transparent;
  border: none;
  border-bottom: ${({ $open }) => ($open ? `1px solid ${C.border}` : "none")};
  cursor: pointer;
  transition: background 0.2s;
  &:hover {
    background: rgba(0, 242, 96, 0.04);
  }
  &:focus-visible {
    outline: 1px solid ${C.green};
    outline-offset: -1px;
  }
  @media (max-width: 600px) {
    padding: 0.9rem 1.1rem;
  }
`;

const ToggleLeft = styled.div`
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.2rem 0.75rem;
  min-width: 0;
`;

const ToggleLang = styled.span`
  font-size: 0.8rem;
  font-weight: 700;
  color: ${C.green};
  white-space: nowrap;
`;

const ToggleLabel = styled.span`
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.5;
`;

const ToggleChevron = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid ${C.border};
  font-size: 0.6rem;
  color: ${C.greenDim};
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
      <ToggleBtn type="button" $open={open} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <ToggleLeft>
          <ToggleLang>{lang}</ToggleLang>
          {label && <ToggleLabel>{label}</ToggleLabel>}
        </ToggleLeft>
        <ToggleChevron $open={open} aria-hidden="true">▼</ToggleChevron>
      </ToggleBtn>
      <ToggleBody $open={open}>{open && children}</ToggleBody>
    </ToggleWrap>
  );
};

/* 표 · 스키마 · 추가 화면처럼 처음 읽을 때 필요 없는 내용을 접어 두는 토글 */
const MoreBody = styled.div`
  padding: 1.6rem 1.4rem 0.4rem;
  background: ${C.bgDeep};
  @media (max-width: 600px) {
    padding: 1.2rem 1rem 0.2rem;
  }
`;

const MoreToggle = ({ label, children }) => (
  <CodeToggle lang="자세히 보기" label={label}>
    <MoreBody>{children}</MoreBody>
  </CodeToggle>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   사이드 내비게이션
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const SideNavBtn = styled.button`
  flex-shrink: 0;
  position: relative;
  padding: 1.05rem 0.9rem 0.95rem;
  font: inherit;
  font-size: 0.9rem;
  font-weight: ${({ $active }) => ($active ? 700 : 500)};
  white-space: nowrap;
  color: ${({ $active }) => ($active ? "#fff" : "rgba(255,255,255,0.45)")};
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s;
  &::after {
    content: "";
    position: absolute;
    left: 0.9rem;
    right: 0.9rem;
    bottom: -1px;
    height: 2px;
    border-radius: 2px;
    background: ${C.green};
    transform: scaleX(${({ $active }) => ($active ? 1 : 0)});
    transition: transform 0.2s;
  }
  &:hover {
    color: #fff;
  }
  &:focus-visible {
    outline: 1px solid ${C.green};
    outline-offset: -4px;
  }
  @media (max-width: 768px) {
    padding: 0.9rem 0.7rem 0.85rem;
    font-size: 0.85rem;
    &::after {
      left: 0.7rem;
      right: 0.7rem;
    }
  }
`;

const PageSideNav = ({ activeSection, onSelect, items }) => {
  const trackRef = useRef(null);

  // 탭이 한 줄에 다 안 들어가는 폭에서만 선택된 탭을 가운데로 (클릭 처리 뒤 다음 프레임에 읽는다)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const track = trackRef.current;
      if (!track || track.scrollWidth <= track.clientWidth) return;
      const btn = track.querySelector('[aria-current="true"]');
      if (!btn) return;
      track.scrollTo({
        left: btn.offsetLeft - (track.clientWidth - btn.offsetWidth) / 2,
        behavior: "smooth",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeSection]);

  return (
    <TabNav aria-label="프로젝트 상세 탭">
      <TabTrack ref={trackRef}>
        {items.map((item) => (
          <SideNavBtn
            key={item.id}
            type="button"
            $active={activeSection === item.id}
            aria-current={activeSection === item.id}
            onClick={() => onSelect(item.id)}
          >
            {item.label}
          </SideNavBtn>
        ))}
      </TabTrack>
    </TabNav>
  );
};

/* 탭 맨 위 큰 제목 — 가운데 정렬 + 짧은 초록 밑줄 */
const HeadWrap = styled.header`
  text-align: center;
  margin-bottom: 2.6rem;
`;

const HeadNum = styled.div`
  font-family: ${C.mono};
  font-size: 0.7rem;
  letter-spacing: 3px;
  color: ${C.greenDim};
  margin-bottom: 0.8rem;
`;

const HeadTitle = styled.h2`
  margin: 0;
  font-size: clamp(1.9rem, 4vw, 2.6rem);
  font-weight: 800;
  letter-spacing: -0.5px;
  line-height: 1.2;
  color: #fff;
  &::after {
    content: "";
    display: block;
    width: 48px;
    height: 3px;
    margin: 1rem auto 0;
    border-radius: 2px;
    background: ${C.green};
  }
`;

const HeadDesc = styled.p`
  margin: 1rem 0 0;
  font-size: 0.98rem;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.6;
  text-wrap: balance;
`;

const SectionHead = ({ num, total, title, desc }) => (
  <HeadWrap>
    <HeadNum>
      {String(num).padStart(2, "0")} / {String(total).padStart(2, "0")}
    </HeadNum>
    <HeadTitle>{title}</HeadTitle>
    {desc && <HeadDesc>{desc}</HeadDesc>}
  </HeadWrap>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   히어로
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const BackBtn = styled.button`
  position: absolute;
  top: 1.5rem;
  left: max(1.25rem, calc((100% - 1120px) / 2 + 2.5rem));
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font: inherit;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.55);
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s;
  &:hover {
    color: ${C.green};
  }
  svg {
    width: 16px;
    height: 16px;
  }
`;

/* 히어로 — 본문과 같은 폭 안에서 왼쪽 정렬, 높이는 내용만큼 */
const Hero = styled.section`
  position: relative;
  padding: 6.5rem max(1.25rem, calc((100% - 1120px) / 2 + 2.5rem)) 3.5rem;
  overflow: hidden;
  @media (max-width: 768px) {
    padding-top: 5rem;
    padding-bottom: 2.5rem;
  }
`;

const HeroBg = styled.div`
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse 55% 60% at 85% 20%,
    rgba(0, 242, 96, 0.07) 0%,
    transparent 70%
  );
`;

const HeroMeta = styled.div`
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.5rem;
  margin-bottom: 2rem;
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 0.5px;
  animation: ${fadeUp} 0.6s ease both;
  & > * {
    white-space: nowrap;
  }
  @media (max-width: 768px) {
    gap: 0.6rem 1rem;
    margin-bottom: 1.5rem;
    font-size: 0.75rem;
  }
`;

/* 메타 구분점 — 줄이 바뀌는 모바일에서는 줄 머리에 남지 않게 숨김 */
const HeroSep = styled.span`
  @media (max-width: 768px) {
    display: none;
  }
`;

const HeroTag = styled.span`
  padding: 0.3rem 0.85rem;
  border: 1px solid ${C.greenFaint};
  background: rgba(0, 242, 96, 0.06);
  color: ${C.green};
  border-radius: 999px;
  font-family: ${C.mono};
  font-size: 0.68rem;
  letter-spacing: 2px;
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
  font-size: clamp(2.6rem, 6vw, 5rem);
  font-weight: 900;
  line-height: 1;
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
  padding: 0.65rem 1.2rem;
  border: 1px solid rgba(0, 242, 96, 0.3);
  background: rgba(0, 242, 96, 0.05);
  border-radius: 999px;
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

/* 하이라이트 결과 캐시 — 같은 코드는 한 번만 계산 */
const highlightCache = new Map();
const cachedHighlight = (code, lang) => {
  const key = `${lang}|${code}`;
  if (!highlightCache.has(key)) highlightCache.set(key, highlightCode(code, lang));
  return highlightCache.get(key);
};

/* CodeToggle + 하이라이팅을 한 번에 묶은 헬퍼 */
const CodeBlock = ({ lang, label, code, highlightAs }) => (
  <CodeToggle lang={lang} label={label}>
    <CodeBlockBody
      dangerouslySetInnerHTML={{ __html: cachedHighlight(code, highlightAs ?? lang) }}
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
  border-radius: 12px;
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
  border-radius: 0 8px 8px 0;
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

/* Query · Board 탭 안 접힌 내용 — 4개 DB 통합 쿼리 */
const ArchitectureBlock = ({ arch, onImgClick }) => (
  <>
    {arch.issue && <IssueSolution issue={arch.issue} solution={arch.solution} />}
    <TwoColGrid gap="2rem" style={{ marginBottom: "1.5rem", alignItems: "start" }}>
      <ScreenshotBox>
        <ScrollBox h="420px">
          <ImgClickWrap onClick={() => onImgClick(arch.screenshot, arch.screenshotCaption)}>
            <ScreenshotImg src={arch.screenshot} alt="과정 상세 페이지" />
          </ImgClickWrap>
        </ScrollBox>
        <ScreenshotCaption p="0.75rem 1rem">{arch.screenshotCaption}</ScreenshotCaption>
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
  </>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — Query · Board
   요약 → 게시판 화면 → 핵심 쿼리 1개 → 접힌 상세
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const BoardWithQuerySection = ({ board, qe, arch, onImgClick }) => (
  <Section id="board">
    <SummaryCard summary={qe.summary} />

    <MainShot>
      <SubLabel>에디터 · 게시판 화면</SubLabel>
      <TwoColGrid>
        {board.screenshots.map((s, i) => (
          <ScreenshotBox key={i}>
            <ScrollBox h="320px">
              <ImgClickWrap onClick={() => onImgClick(s.src, s.caption)}>
                <ScreenshotImg src={s.src} alt={s.caption} />
              </ImgClickWrap>
            </ScrollBox>
            <ScreenshotCaption>{s.caption}</ScreenshotCaption>
          </ScreenshotBox>
        ))}
      </TwoColGrid>
    </MainShot>

    <CodeToggle lang="SQL" label="게시판 목록 쿼리 핵심 — 합치기 · 페이징 · 건수를 한 번에">
      <CodeBlockBody
        dangerouslySetInnerHTML={{ __html: cachedHighlight(qe.codeBlock, "sql") }}
      />
    </CodeToggle>

    <MoreToggle label="쿼리를 어떻게 바꿨나 · 적용한 기법">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {qe.solution}
      </ProseText>
      <FeatureCards items={qe.techniques} mb="1.2rem" />
    </MoreToggle>

    {arch && (
      <MoreToggle label="4개 DB를 쿼리 하나로 묶은 과정 상세">
        <ArchitectureBlock arch={arch} onImgClick={onImgClick} />
      </MoreToggle>
    )}

    <MoreToggle label="게시판 리뉴얼 · 에디터 · 구 게시글 호환 · 보안">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {board.background}
      </ProseText>
      <SubLabel>에디터 · 이미지 업로드</SubLabel>
      {board.editor.map((item, i) => (
        <BorderCard key={i} accent="rgba(0,242,96,0.3)" p="1rem 1.2rem" mb="0.8rem">
          <EditorCardTitle>{item.label}</EditorCardTitle>
          <EditorCardDesc>{item.desc}</EditorCardDesc>
        </BorderCard>
      ))}
      {board.legacyIntegration && (
        <>
          <LegacyHeader style={{ marginTop: "1.6rem" }}>
            <SubLabel mb="1rem">구 게시글 호환</SubLabel>
            <CompatBadge style={{ marginBottom: "1rem" }}>BACKWARD COMPAT</CompatBadge>
          </LegacyHeader>
          <LegacyBanner accent="rgba(100,160,255,0.4)" p="1.2rem 1.6rem" mb="1.5rem">
            {board.legacyIntegration}
          </LegacyBanner>
        </>
      )}
      {board.security?.length > 0 && (
        <SecurityInlineBlock items={board.security} title="보안 — 게시판" />
      )}
    </MoreToggle>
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
   섹션 — Admin Tools (팝업 · 답변 템플릿) 와 공용 카드 스타일
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const PopupArchGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  background: ${C.border};
  border: 1px solid ${C.border};
  border-radius: 12px;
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
  border-radius: 12px;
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

/* 팝업 · 답변 템플릿 — 운영자가 코드 없이 쓰는 관리 화면 두 개를 한 탭에 */
const AdminShot = ({ shot, h, onImgClick }) => (
  <ScreenshotBox>
    <ScrollBox h={h}>
      <ImgClickWrap onClick={() => onImgClick(shot.src, shot.caption)}>
        <ScreenshotImg src={shot.src} alt={shot.caption} />
      </ImgClickWrap>
    </ScrollBox>
    <ScreenshotCaption>{shot.caption}</ScreenshotCaption>
  </ScreenshotBox>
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
  border-radius: 12px;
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
  border-radius: 12px;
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

/* Automation · Admin — 채용 공고 자동 수집 + 운영 관리 화면(팝업 · 답변 템플릿)
   덩어리마다 요약 → 대표 화면 → 접힌 상세 */
const AutomationAdminSection = ({ recruit, popup, tpl, onImgClick }) => (
  <Section id="automation">
    <SubLabel $withLine mb="1.2rem">
      01 · 채용 공고 자동 수집
    </SubLabel>
    <SummaryCard summary={recruit.summary} />

    <MainShot>
      <SubLabel>4개 교육원 — 접속 도메인으로 테마 분기</SubLabel>
      <OrgThemeGrid style={{ marginBottom: 0 }}>
        {recruit.orgThemes.map((org) => (
          <OrgThemeCard key={org.key} $color={org.color}>
            <OrgKey $color={org.color}>{org.domain}</OrgKey>
            <OrgName>{org.name}</OrgName>
          </OrgThemeCard>
        ))}
      </OrgThemeGrid>
    </MainShot>

    <MoreToggle label="API 사용량 · 주요 기능 · DB 구조 · 보안">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {recruit.solution}
      </ProseText>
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
            {recruit.apiQuota.efficiency}
          </ApiQuotaValue>
          <ApiQuotaLabel>한도 사용률</ApiQuotaLabel>
        </ApiQuotaItem>
      </ApiQuotaGrid>
      <SubLabel>주요 기능</SubLabel>
      <FeatureCards items={recruit.features} />
      <SubLabel>DB 구조 — 3개 테이블</SubLabel>
      <TwoColGrid cols="1fr 1.6fr 1.2fr" gap="1rem" bp="768px" style={{ marginBottom: "1.5rem" }}>
        {[recruit.tables.group, recruit.tables.result, recruit.tables.visit].map((table, ti) => (
          <InfoTable key={ti} {...table} highlight={ti === 1} />
        ))}
      </TwoColGrid>
      {recruit.security?.length > 0 && (
        <SecurityInlineBlock items={recruit.security} title="보안 — 취업정보센터" />
      )}
    </MoreToggle>

    <SubLabel $withLine mb="1.2rem" style={{ marginTop: "3.5rem" }}>
      02 · 운영 관리 화면 — 기간 예약 팝업 · 답변 템플릿
    </SubLabel>
    <SummaryCard summary={popup.summary} />

    <MainShot>
      <TwoColGrid>
        {[popup.screenshots.register, popup.screenshots.edit].map((shot) => (
          <AdminShot key={shot.src} shot={shot} h="420px" onImgClick={onImgClick} />
        ))}
      </TwoColGrid>
    </MainShot>

    <MoreToggle label="팝업 관리 방식 · 답변 템플릿 화면">
      <IssueSolution issue={popup.issue} solution={popup.solution} />
      <FeatureCards items={popup.features} />
      <SubLabel>답변 템플릿</SubLabel>
      <IssueSolution issue={tpl.issue} solution={tpl.solution} />
      <TwoColGrid cols="repeat(3, 1fr)" gap="1rem" bp="768px" style={{ marginBottom: "1.2rem" }}>
        {tpl.screenshots.map((shot) => (
          <AdminShot key={shot.src} shot={shot} h="280px" onImgClick={onImgClick} />
        ))}
      </TwoColGrid>
      <FeatureCards items={tpl.highlights} mb="1.2rem" />
    </MoreToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   기술 스택
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 할 줄 아는 것 카드 — 아이콘 · 한 줄 제목 · 한 줄 기술 */
const CAP_ICONS = {
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  migrate: <path d="M4 7h14l-3-3M20 17H6l3 3" />,
  batch: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  speed: (
    <>
      <path d="M4 18a8 8 0 1 1 16 0" />
      <path d="M12 18l4-6" />
    </>
  ),
  stream: (
    <>
      <path d="M4.5 13a7.5 7.5 0 0 1 15 0M8 13a4 4 0 0 1 8 0" />
      <circle cx="12" cy="17" r="1.6" />
    </>
  ),
  pipeline: <path d="M4 6h16l-6 7v5l-4 2v-7z" />,
  shield: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
};

const CapGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 3rem;
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const CapCard = styled.div`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  padding: 1.4rem 1.5rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 16px;
  transition: border-color 0.2s;
  &:hover {
    border-color: ${C.greenBorder};
  }
`;

const CapIcon = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(0, 242, 96, 0.08);
  color: ${C.green};
  svg {
    width: 24px;
    height: 24px;
  }
`;

const CapTitle = styled.div`
  font-size: 1rem;
  font-weight: 700;
  color: #fff;
  line-height: 1.45;
  text-wrap: balance;
`;

const CapTech = styled.div`
  margin-top: 0.35rem;
  font-size: 0.82rem;
  color: ${C.textDim};
  line-height: 1.5;
`;

const StackGroupLabel = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 0.7rem;
`;
const StackTagList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 1.4rem;
`;
const StackTag = styled.span`
  font-size: 0.78rem;
  padding: 0.35rem 0.8rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 999px;
  color: ${C.textDim};
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   타임라인
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 진행 기록 — 참고: 활동 카드처럼 2열 작은 카드 */
const TimelineList = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;
const TimelineItem = styled.div`
  padding: 1rem 1.2rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-left: 2px solid ${C.greenFaint};
  border-radius: 0 10px 10px 0;
`;
const TimelineDate = styled.div`
  font-family: ${C.mono};
  font-size: 0.75rem;
  color: ${C.greenDim};
  margin-bottom: 0.25rem;
`;
const TimelineContent = styled.div`
  font-size: 0.84rem;
  color: ${C.textDim};
  line-height: 1.65;
`;
const TimelineTitle = styled.strong`
  display: block;
  color: #fff;
  font-size: 0.98rem;
  font-weight: 700;
  margin-bottom: 0.15rem;
`;

const StackTimelineSection = ({ capabilities, stackGroups, timeline }) => (
  <Section id="stack">
    {capabilities?.length > 0 && (
      <>
        <SubLabel $withLine mb="1.2rem">할 줄 아는 것</SubLabel>
        <CapGrid>
          {capabilities.map((cap) => (
            <CapCard key={cap.title}>
              <CapIcon>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {CAP_ICONS[cap.icon]}
                </svg>
              </CapIcon>
              <div>
                <CapTitle>{keepDot(cap.title)}</CapTitle>
                <CapTech>{keepDot(cap.tech)}</CapTech>
              </div>
            </CapCard>
          ))}
        </CapGrid>
      </>
    )}

    {timeline?.length > 0 && (
      <div style={{ marginBottom: "2.5rem" }}>
        <SubLabel $withLine mb="0.8rem">진행 기록</SubLabel>
        <TimelineList>
          {timeline.map((t, i) => (
            <TimelineItem key={i}>
              <TimelineDate>{t.date}</TimelineDate>
              <TimelineContent>
                <TimelineTitle>{t.content}</TimelineTitle>
                {keepDot(t.detail)}
              </TimelineContent>
            </TimelineItem>
          ))}
        </TimelineList>
      </div>
    )}

    <MoreToggle label="전체 기술 목록">
      {stackGroups.map((group) => (
        <div key={group.category}>
          <StackGroupLabel>{group.category}</StackGroupLabel>
          <StackTagList>
            {group.items.map((item) => (
              <StackTag key={item}>{item}</StackTag>
            ))}
          </StackTagList>
        </div>
      ))}
    </MoreToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   공용 조각 — 마이크로레이더 · 열정 포인트 섹션에서 같이 쓴다
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 탭 맨 위 3줄 요약 — 참고: 트러블슈팅 카드처럼 알약 라벨 + 한 줄 문장 */
const SUMMARY_ROWS = [
  ["problem", "문제", "rgba(255,120,120,0.95)", "rgba(255,90,90,0.1)"],
  ["solution", "해결", "rgba(0,242,96,0.95)", "rgba(0,242,96,0.1)"],
  ["result", "결과", "#fff", "rgba(255,255,255,0.1)"],
];

const SummaryBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.6rem 1.8rem;
  margin-bottom: 2rem;
  background: linear-gradient(180deg, rgba(0, 242, 96, 0.035), transparent 60%), ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 16px;
  @media (max-width: 600px) {
    padding: 1.25rem 1.1rem;
    gap: 0.9rem;
  }
`;

const SummaryLine = styled.div`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1rem;
  align-items: baseline;
  @media (max-width: 600px) {
    gap: 0.75rem;
  }
`;

const SummaryTag = styled.span`
  display: inline-block;
  padding: 0.22rem 0.75rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  white-space: nowrap;
  color: ${({ $color }) => $color};
  background: ${({ $bg }) => $bg};
`;

const SummaryText = styled.p`
  margin: 0;
  font-size: 1rem;
  line-height: 1.7;
  color: ${({ $strong }) => ($strong ? "#fff" : "rgba(255,255,255,0.78)")};
  font-weight: ${({ $strong }) => ($strong ? 700 : 400)};
  text-wrap: pretty;
  @media (max-width: 600px) {
    font-size: 0.93rem;
  }
`;

const SummaryCard = ({ summary }) =>
  summary ? (
    <SummaryBox>
      {SUMMARY_ROWS.map(([key, label, color, bg]) => (
        <SummaryLine key={key}>
          <SummaryTag $color={color} $bg={bg}>
            {label}
          </SummaryTag>
          <SummaryText $strong={key === "result"}>{keepDot(summary[key])}</SummaryText>
        </SummaryLine>
      ))}
    </SummaryBox>
  ) : null;

/* 요약 바로 아래 대표 화면 */
const MainShot = styled.div`
  margin-bottom: 2rem;
`;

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
    <ScreenshotCaption p="0.75rem 1rem">{shot.caption}</ScreenshotCaption>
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
  border-radius: 12px;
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
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const LessonItem = styled.li`
  counter-increment: lesson;
  position: relative;
  padding: 1.15rem 1.4rem 1.15rem 3.6rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
  font-size: 0.92rem;
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.8;
  text-wrap: pretty;
  &::before {
    content: counter(lesson, decimal-leading-zero);
    position: absolute;
    left: 1.4rem;
    top: 1.3rem;
    font-family: ${C.mono};
    font-size: 0.75rem;
    font-weight: 700;
    color: ${C.green};
  }
  @media (max-width: 600px) {
    padding: 2.6rem 1.1rem 1.1rem;
    &::before {
      left: 1.1rem;
      top: 1rem;
    }
  }
`;

/* 구분점(·)이 줄 머리에 오지 않도록 앞 단어에 붙인다 */
const keepDot = (s) => s.replace(/ · /g, " · ");

/* 배운 점 — 해당 기능 탭 맨 아래에 붙는다 */
const SectionLessons = ({ items }) => (
  <OverviewBlock style={{ marginTop: "3.5rem" }}>
    <SubLabel $withLine mb="1.1rem">배운 점</SubLabel>
    <LessonList>
      {items.map((l) => (
        <LessonItem key={l}>{keepDot(l)}</LessonItem>
      ))}
    </LessonList>
  </OverviewBlock>
);

const OverviewSection = ({ project, onImgClick, onSelect }) => {
  const { overview, metrics, role, environment, scale } = project;
  const tabLabel = (id) => NAV_ITEMS.find((n) => n.id === id)?.label ?? id;
  return (
    <Section id="metrics">
      <MetaStrip>
        {[
          ["역할", role],
          ["환경", environment],
          ["규모", scale],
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
            <SubLabel $withLine mb="1rem">배경</SubLabel>
            {overview.background.map(([label, text]) => (
              <BgRow key={label}>
                <BgLabel>{label}</BgLabel>
                <BgText>{keepDot(text)}</BgText>
              </BgRow>
            ))}
          </OverviewBlock>

          <OverviewBlock>
            <SubLabel $withLine mb="1.2rem">핵심 작업 TOP 3</SubLabel>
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
        <SubLabel $withLine mb="1.5rem">성과</SubLabel>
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
  border-radius: 0 8px 8px 0;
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
    <SummaryCard summary={data.summary} />

    <MainShot>
      <SubLabel>계층 구조 — 6 Tiers</SubLabel>
      <LayerStack style={{ marginBottom: 0 }}>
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
    </MainShot>

    <MoreToggle label="워커 구성 · Redis 용도">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {data.solution}
      </ProseText>
      <SubLabel>워커 구성 — 주기는 외부 API 한도에서 역산</SubLabel>
      <div style={{ marginBottom: "1.8rem" }}>
        <InfoTable name="workers" role="폴링 · 배치" rows={data.workers} highlight />
      </div>
      <SubLabel>Redis — 중복 제거 · 카운터 · 캐시 전용</SubLabel>
      <div style={{ marginBottom: "1.2rem" }}>
        <InfoTable name="redis keys" role="key · 용도 · TTL" rows={data.cache} />
      </div>
    </MoreToggle>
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
  border-radius: 12px;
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
    <SummaryCard summary={data.summary} />

    {data.screenshot && (
      <MainShot>
        <ShotBox shot={data.screenshot} onImgClick={onImgClick} />
      </MainShot>
    )}

    <CodeBlock
      lang="JavaScript"
      label="중복 제거 3단 — URL · 같은 사건 · 다국어"
      code={data.codeBlock}
      highlightAs={data.codeLang}
    />

    <MoreToggle label="수집 소스 4계열 · 파이프라인 · 중복 제거 3단">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {data.solution}
      </ProseText>
      <SubLabel>수집 소스 4계열 — 와이어마다 티커 확보 방법이 다르다</SubLabel>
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
      <SubLabel>중복 제거 3단 — 단계마다 걸러내는 중복이 다르다</SubLabel>
      <BadgeCards items={data.dedup} />
    </MoreToggle>

    <MoreToggle label="노이즈 필터 · DB 구조">
      <FeatureCards items={data.features} />
      <SubLabel>DB 구조 — 뉴스 · 공시</SubLabel>
      <TwoColGrid gap="1rem" style={{ marginBottom: "1.5rem" }}>
        <InfoTable {...data.tables.news} highlight />
        <InfoTable {...data.tables.filings} />
      </TwoColGrid>
    </MoreToggle>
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
  border-radius: 0 8px 8px 0;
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
  border-radius: 0 8px 8px 0;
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
    <SummaryCard summary={data.summary} />

    <MainShot>
      <SubLabel>원인 분해 — 429 하나에 원인이 셋 있었다</SubLabel>
      <BadgeCards items={data.rootCauses} />
    </MainShot>

    <MoreToggle label="한도 운영 · 등급 체계 · 운영 규칙">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {data.solution}
      </ProseText>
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
    </MoreToggle>

    <MoreToggle label="AI 추가 호출 없는 이슈 탭 · 실제 서비스 출력">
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
      <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem", marginBottom: "0.5rem" }}>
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
      <div style={{ height: "1.2rem" }} />
    </MoreToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 실시간 SSE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const RealtimeSection = ({ data, onImgClick }) => (
  <Section id="realtime">
    <SummaryCard summary={data.summary} />

    {data.screenshots?.length > 0 && (
      <MainShot>
        <TwoColGrid cols="1.75fr 1fr" gap="1rem" bp="900px" style={{ alignItems: "start" }}>
          {data.screenshots.map((s) => (
            <ShotBox key={s.src} shot={s} onImgClick={onImgClick} />
          ))}
        </TwoColGrid>
      </MainShot>
    )}

    <MoreToggle label="노출 순서 · 이벤트 종류 · 어려웠던 지점">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {data.solution}
      </ProseText>
      <SubLabel>노출 순서</SubLabel>
      <FlowStrip steps={data.flowSteps} />
      <SubLabel>이벤트 종류 — 통합 스트림 1개</SubLabel>
      <div style={{ marginBottom: "1.8rem" }}>
        <InfoTable name="통합 스트림" role="event · 발생 시점 · payload" rows={data.events} highlight />
      </div>
      <SubLabel>실제로 어려웠던 지점</SubLabel>
      <FeatureCards items={data.features} />
    </MoreToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 보안 및 운영
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const SecurityOpsSection = ({ data }) => (
  <Section id="security">
    <SummaryCard summary={data.summary} />

    <MainShot>
      <SubLabel>방어 레이어</SubLabel>
      <FeatureCards items={data.features} mb="0" />
    </MainShot>

    {data.items?.length > 0 && (
      <MoreToggle label="서버에서 강제하는 항목">
        <ProseText m="0 0 0.5rem" size="0.88rem">
          {data.solution}
        </ProseText>
        <SecurityInlineBlock items={data.items} title="보안 — 서버 강제" />
        <div style={{ height: "1.2rem" }} />
      </MoreToggle>
    )}
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 열정 포인트 (원장 설계)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const PointSystemSection = ({ data, onImgClick }) => {
  const [mainRow, ...examRows] = data.screens.earn.rows;
  return (
    <Section id="point">
      <SummaryCard summary={data.summary} />

      <MainShot>
        <SubLabel>{data.screens.earn.title}</SubLabel>
        <ShotRow shots={mainRow} onImgClick={onImgClick} />
      </MainShot>

      <MoreToggle label="핵심 설계 · 기획 협의로 바꾼 것">
        <ProseText m="0 0 1.5rem" size="0.86rem">
          {data.solution}
        </ProseText>
        <FeatureCards items={data.design} mb="1.5rem" />
        <SubLabel>기획 협의로 바꾼 것</SubLabel>
        <div style={{ marginBottom: "1.4rem" }}>
          <InfoTable
            name="changed"
            role="기획안 · 바꾼 방식 · 이유"
            rows={data.removed}
            cols="1.3fr 0.8fr 1.7fr"
          />
        </div>
      </MoreToggle>

      <MoreToggle label="기능 범위 · 적립 흐름 · 화면 더 보기">
        <ProseText m="0 0 1.5rem" size="0.86rem">
          {data.intro}
        </ProseText>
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
        <SubLabel>적립 흐름</SubLabel>
        <FlowStrip steps={data.earnFlow} />
        {examRows.length > 0 && (
          <ShotGallery
            group={{ title: "시험 합격 적립", rows: examRows }}
            onImgClick={onImgClick}
          />
        )}
        <ShotGallery group={data.screens?.wallet} onImgClick={onImgClick} />
        <ShotGallery group={data.screens?.recall} onImgClick={onImgClick} />
        <ShotGallery group={data.screens?.notify} onImgClick={onImgClick} />
        <ShotGallery group={data.screens?.amount} onImgClick={onImgClick} />
        <ShotGallery group={data.screens?.admin} onImgClick={onImgClick} />
      </MoreToggle>

      <MoreToggle label="DB 구조 · 지급 기록 · 보안">
        <StatRow items={data.stats} />
        <FeatureCards items={data.designMore} />
        <SubLabel>DB 구조</SubLabel>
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
        <SecurityInlineBlock
          items={data.security}
          title="보안 — 관리자 · 적립 기준 · 제외 회원"
        />
      </MoreToggle>
    </Section>
  );
};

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
  border-radius: 12px;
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
  border-radius: 12px;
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
          name="사용 상세"
          role="이 결제에서 빠진 포인트"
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
    <SummaryCard summary={data.summary} />

    <MainShot>
      <ShotGallery group={data.screens?.checkout} onImgClick={onImgClick} />
    </MainShot>

    <MoreToggle label="결제 3단계 · 먼저 받은 포인트부터 차감">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {data.solution}
      </ProseText>
      <StatRow items={data.stats} />
      <SubLabel>보류 후 확정 — 결제창을 사이에 둔 3단계</SubLabel>
      <BadgeCards items={data.phases} />
      <SubLabel>먼저 받은 포인트부터 — 과정별로 나눈 뒤 차감</SubLabel>
      <ProseText m="0 0 1rem" size="0.84rem">
        {data.fifo.intro}
      </ProseText>
      <FifoExample data={data.fifo} />
    </MoreToggle>

    <MoreToggle label="관리자 화면 · 결제 상태 8종 · 보안">
      <ShotGallery group={data.screens?.admin} onImgClick={onImgClick} />
      <SubLabel>결제 상태 8종</SubLabel>
      <ProseText m="0 0 1rem" size="0.84rem">
        {data.states.intro}
      </ProseText>
      <PayStateMap lanes={data.states.lanes} legend={data.states.legend} />
      <ShotGallery group={data.screens?.setting} onImgClick={onImgClick} />
      <SecurityInlineBlock items={data.security} title="보안 — 결제 금액 · 차감 · 환불" />
      <div style={{ height: "1.2rem" }} />
    </MoreToggle>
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
    <SummaryCard summary={data.summary} />

    <MainShot>
      <ShotGallery group={data.screens?.openBatch} onImgClick={onImgClick} />
    </MainShot>

    <MoreToggle label="진행 순서 · 이식 순서 · 오픈 방식">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {data.solution}
      </ProseText>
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
      <FeatureCards items={data.strategy} mb="1.2rem" />
    </MoreToggle>

    <MoreToggle label="레거시 환경에서 실제로 막혔던 것">
      <FeatureCards items={data.troubles} mb="1.2rem" />
    </MoreToggle>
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
    case "automation":
      return (
        <AutomationAdminSection
          recruit={project.recruitCenter}
          popup={project.popupSystem}
          tpl={project.templateSystem}
          onImgClick={openLightbox}
        />
      );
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
    case "board":
      return (
        <BoardWithQuerySection
          board={project.boardSystem}
          qe={project.queryEngineering}
          arch={project.architecture}
          onImgClick={openLightbox}
        />
      );
    case "stack":
      return (
        <StackTimelineSection
          capabilities={project.capabilities}
          stackGroups={project.stackGroups}
          timeline={project.timeline}
        />
      );
    default:
      return null;
  }
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   하단 — 다음 프로젝트
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const NextProject = styled.button`
  display: block;
  width: calc(100% - 5rem);
  max-width: calc(1120px - 5rem);
  margin: 0 auto 5rem;
  padding: 2.4rem 2.4rem 2.2rem;
  text-align: left;
  font: inherit;
  color: inherit;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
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
    width: calc(100% - 2.5rem);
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

/* 탭 맨 아래 — 다음 탭으로 넘어가는 버튼 (마지막 탭에서는 다음 프로젝트 카드로 바뀐다) */
const NextSectionBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  margin-top: 3.5rem;
  padding: 1.2rem 1.4rem;
  font: inherit;
  text-align: left;
  color: inherit;
  background: transparent;
  border: 1px solid ${C.border};
  border-radius: 12px;
  cursor: pointer;
  transition:
    background 0.2s,
    border-color 0.2s;
  &:hover {
    background: rgba(0, 242, 96, 0.03);
    border-color: ${C.greenBorder};
  }
  &:focus-visible {
    outline: 1px solid ${C.green};
    outline-offset: 2px;
  }
`;

const NextSectionMeta = styled.span`
  font-family: ${C.mono};
  font-size: 0.66rem;
  letter-spacing: 2px;
  color: ${C.textFaint};
`;

const NextSectionName = styled.span`
  display: block;
  margin-top: 0.35rem;
  font-size: 1rem;
  font-weight: 700;
  color: #fff;
`;

const NextSectionArrow = styled.span`
  font-size: 1.3rem;
  color: ${C.green};
  transition: transform 0.2s;
  ${NextSectionBtn}:hover & {
    transform: translateX(4px);
  }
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

  const availableNavItems = NAV_ITEMS.filter((item) => project?.[item.key]);

  // ?tab=point 처럼 탭을 지정해 들어오면 그 탭부터 연다 (링크 공유 · 캡처용)
  const [activeSection, setActiveSection] = useState(() => {
    const wanted = new URLSearchParams(location.search).get("tab");
    return availableNavItems.some((n) => n.id === wanted)
      ? wanted
      : (availableNavItems[0]?.id ?? "metrics");
  });

  const panelRef = useRef(null);

  const activeIndex = availableNavItems.findIndex((n) => n.id === activeSection);
  const isLastSection = activeIndex === availableNavItems.length - 1;
  const nextSection = isLastSection ? null : availableNavItems[activeIndex + 1];

  const handleSelect = useCallback((sectionId) => {
    setActiveSection(sectionId);
    // 본문 아래쪽에서 탭을 바꾸면 새 탭의 처음부터 보이도록 패널 상단으로 바로 이동
    // (부드러운 스크롤은 0.5초 가까이 걸려 클릭 반응이 늦게 느껴짐)
    const top = panelRef.current?.getBoundingClientRect().top;
    if (top < 0) {
      window.scrollTo({ top: window.scrollY + top });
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

      <PageSideNav
        activeSection={activeSection}
        onSelect={handleSelect}
        items={availableNavItems}
      />
      <PanelLayout ref={panelRef}>
        <ContentPanel>
          <AnimatedContent key={activeSection}>
            <SectionHead
              num={activeIndex + 1}
              total={availableNavItems.length}
              title={availableNavItems[activeIndex]?.label}
              desc={availableNavItems[activeIndex]?.desc}
            />
            <SectionContent
              sectionId={activeSection}
              project={project}
              openLightbox={openLightbox}
              onSelect={handleSelect}
            />
            {project.lessons?.[activeSection] && (
              <SectionLessons items={project.lessons[activeSection]} />
            )}
            {nextSection && (
              <NextSectionBtn
                type="button"
                onClick={() => handleSelect(nextSection.id)}
              >
                <span>
                  <NextSectionMeta>
                    NEXT · {String(activeIndex + 2).padStart(2, "0")} /{" "}
                    {String(availableNavItems.length).padStart(2, "0")}
                  </NextSectionMeta>
                  <NextSectionName>{nextSection.label}</NextSectionName>
                </span>
                <NextSectionArrow aria-hidden="true">→</NextSectionArrow>
              </NextSectionBtn>
            )}
          </AnimatedContent>
        </ContentPanel>
      </PanelLayout>

      {nextProject && isLastSection && (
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
