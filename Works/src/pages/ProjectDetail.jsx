import {
  Fragment,
  useState,
  useEffect,
  useCallback,
  useRef,
  useLayoutEffect,
  useContext,
  createContext,
  startTransition,
} from "react";
import { flushSync } from "react-dom";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import styled, { keyframes, css, StyleSheetManager } from "styled-components";
import { projects } from "../data/projects";
import markNumbers from "../components/common/MarkNumbers";
import { typeset } from "../data/typeset";
import { lockScroll, unlockScroll } from "../components/common/scrollLock";
import SepText from "../components/common/SepText";
import { useHideLineEndSeps } from "../components/common/lineEndSep";
import {
  prefersReducedMotion,
  setStyles,
  restPose,
  currentPose,
  thumbPose,
  preloadImage,
  openTiming,
} from "../components/common/flip";

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   내비게이션
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* label = 탭 이름 · 큰 제목, desc = 제목 아래 한 줄 설명 */
const NAV_ITEMS = [
  { id: "metrics",    label: "Overview",           key: "overview", },
  { id: "point",      label: "Point System",       key: "pointSystem",   desc: "무료로 듣고 모은 포인트로, 첫 자격증 결제 5,000원 할인" },
  { id: "pointPay",   label: "Point Payment",      key: "pointPayment",  desc: "창을 닫아도, 동시에\u00a0결제해도 포인트는 *정확하게*" },
  { id: "rollout",    label: "Point Rollout",      key: "pointRollout",  desc: "테스트 서버 없이 4개 교육원에서 11월 30일 00시에 동시 오픈" },
  { id: "systemArch", label: "System Design",      key: "systemArch",    desc: "1GB 무료 서버 한 대로 월 운영비 $0" },
  { id: "collect",    label: "Data Collection",    key: "collect",       desc: "보도자료 원문은 2차 매체보다 *먼저*" },
  { id: "ai",         label: "AI Pipeline",        key: "ai",            desc: "무료 모델 2개로 하루 최대 *1,000회* 등급 분석" },
  { id: "realtime",   label: "Realtime SSE",       key: "realtime",      desc: "AI 분석을 기다리지 않고 새 뉴스부터 표시" },
  { id: "security",   label: "Security & Ops",     key: "security",      desc: "누구나 호출하는 공개 API, 남용은 앱에 닿기 전에 *차단*" },
  { id: "board",      label: "Query · Board",      key: "boardSystem",   desc: "목록 7~8초 → 1~2초, 리치\u00a0에디터까지 직접\u00a0만든 1:1 문의 게시판" },
  { id: "automation", label: "Automation · Admin", key: "recruitCenter", desc: "손으로 하던 채용\u00a0공고\u00a0갱신은 *자동으로*, 자주 쓰는 답변은 클릭\u00a0한\u00a0번에\u00a0복사" },
  { id: "stack",      label: "Stack · Timeline",   key: "coreTech",      desc: "구현 역량 · 핵심 기술 · 진행 기록" },
];

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   애니메이션
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const fadeUp = keyframes`from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}`;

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
  textDim: "rgba(255,255,255,0.6)",
  textFaint: "rgba(255,255,255,0.5)",
  bg: "#080808",
  bgCard: "#0f0f0f",
  bgDeep: "#060606",
  /* 두 글꼴이 없으면 monospace로 넘어가는데, 한국어 윈도우 브라우저는 그 기본값이 굴림체라
     코드 · 숫자가 오래된 굴림체로 보였다 → 영문은 각 운영체제의 고정폭 글꼴(맥 Menlo · 윈도우 Consolas),
     코드 속 한글은 본문과 같은 고딕으로 */
  mono: `"JetBrains Mono","Fira Code",Menlo,Consolas,"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",monospace`,
};

/* 색 배경 위 글자색 — 흰 글자 · 검은 글자 중 대비가 큰 쪽. 등급 배지처럼 배경색이 데이터로 오는 곳에 쓴다
   (초록 · 주황 배지 위 흰 글자는 대비가 2~2.5:1이라 잘 안 읽혔다) */
const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const readableOn = (bg) => {
  if (!/^#[0-9a-f]{6}$/i.test(bg ?? "")) return "#fff";
  const l = luminance(bg);
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.053 ? "#fff" : "#0a0a0a";
};
/* 층 이름 글자 — 테두리용 반투명 강조색을 글자에 그대로 쓰면 흐려서 불투명에 가깝게 */
const textAccent = (c) => (typeof c === "string" ? c.replace(/,\s*(0?\.\d+)\s*\)$/, ", 0.95)") : c);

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

/* 상단 고정 탭 막대 — 참고: 프로젝트 필터 탭처럼 글자 + 밑줄
   뒤 배경 흐림(backdrop-filter)은 스크롤할 때마다 막대 뒤를 다시 흐리게 그려서 휴대폰에서 버벅였다.
   흐림 없이 반투명이면 밝은 캡처 위를 지날 때 글자가 비쳐서, 페이지 배경색 그대로 불투명하게 둔다 */
const TabNav = styled.nav`
  position: sticky;
  top: 0;
  z-index: 30;
  background: ${C.bg};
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
  margin-bottom: 2.5rem;
`;

const TwoColGrid = styled.div`
  display: grid;
  grid-template-columns: ${({ cols }) => cols || "1fr 1fr"};
  gap: ${({ gap }) => gap || "1rem"};
  @media (max-width: ${({ bp }) => bp || "900px"}) {
    grid-template-columns: 1fr;
  }
`;

/* 소제목 — 굵은 한글 제목. $withLine이면 오른쪽에 가는 선 */
const SubLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: ${({ mb }) => mb || "1rem"};
  text-wrap: balance;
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
`;

const ProseText = styled.p`
  font-size: ${({ size }) => size || "0.94rem"};
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.9;
  margin: ${({ m }) => m || "0"};
  white-space: pre-line;
  word-break: keep-all;
  overflow-wrap: break-word;
`;

/* 문제 · 해결 두 칸 — 트러블슈팅처럼 작은 꼬리표 + 문장 */
const IssueRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.8rem;
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const IssueCol = styled.div`
  padding: 1.2rem 1.4rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
`;

const IssueTag = styled.div`
  margin-bottom: 0.5rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: ${({ $fix }) => ($fix ? C.green : "rgba(255,255,255,0.55)")};
`;

const IssueTitle = styled.div`
  margin-bottom: 0.35rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: #fff;
  word-break: keep-all;
`;

const IssueText = styled.p`
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.7);
  white-space: pre-line;
  word-break: keep-all;
  overflow-wrap: break-word;
`;

/* 보안 항목 — 소제목 + 기능 카드와 같은 모양. spanOdd도 기능 카드와 같다 */
const SecurityInlineBlock = ({ items, title, spanOdd }) => (
  <div style={{ marginTop: "2rem" }}>
    <SubLabel>{title}</SubLabel>
    <FeatureCards items={items} mb="0" spanOdd={spanOdd} />
  </div>
);

/* 기본 카드 — 색 막대 없이 얇은 테두리만 */
const BorderCard = styled.div`
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
  padding: ${({ p }) => p || "1rem 1.2rem"};
  margin-bottom: ${({ mb }) => mb || "0"};
`;

/* 누르면 확대되는 캡처 — 키보드(Enter · Space)로도 열린다 */
const ImgClickWrap = styled.div.attrs(({ onClick }) => ({
  role: "button",
  tabIndex: 0,
  onKeyDown: (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.(e);
    }
  },
}))`
  position: relative;
  cursor: zoom-in;
  &::after {
    content: "⤢";
    position: absolute;
    bottom: 0.6rem;
    right: 0.6rem;
    width: 28px;
    height: 28px;
    line-height: 28px;
    text-align: center;
    font-size: 0.85rem;
    background: rgba(0, 0, 0, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 8px;
    color: rgba(255, 255, 255, 0.7);
    opacity: 0;
    transition: opacity 0.2s;
    pointer-events: none;
  }
  &:hover::after,
  &:focus-visible::after {
    opacity: 1;
  }
  &:focus-visible {
    outline: 2px solid ${C.green};
    outline-offset: -2px;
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

/* 긴 캡처 상자 — 위쪽만 보여 주고 아래는 흐리게 덮어 이어진다는 걸 알린다. 누르면 크게 열어 끝까지 본다.
   전에는 상자 안에서 따로 스크롤돼서, 페이지를 내리다 마우스 · 손가락이 캡처 위에 오면
   페이지는 멈추고 캡처만 내려갔다. 상자 높이는 그대로라 나란한 캡처끼리 아래 선이 맞는다 */
const ShotFrame = styled.div`
  position: relative;
  height: ${({ h }) => h};
  overflow: hidden;
  /* 휴대폰 — 가로로 긴 캡처는 실제 높이만큼만 차지(빈 공간 제거) */
  @media (max-width: 768px) {
    height: auto;
    max-height: ${({ h }) => h};
  }
  /* 이미지가 상자 밖으로 잘리면 이미지 쪽 확대 표시 · 초점 테두리가 잘린 부분에 걸려 안 보인다.
     그래서 상자 쪽에 다시 그린다 — 이미지 위에 겹친 막(::after)에 흐림 · 초점 테두리, ::before에 확대 표시 */
  &[data-cropped="true"]::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
  }
  /* 흐림은 많이 잘렸을 때만 — 몇 px 넘친 정도에 덮으면 다 보이는 캡처를 괜히 가린다 */
  &[data-fade="true"]::after {
    background: linear-gradient(to bottom, rgba(15, 15, 15, 0), rgba(15, 15, 15, 0.92)) bottom / 100% 72px
      no-repeat;
  }
  &[data-cropped="true"] > [role="button"]:focus-visible {
    outline: none;
  }
  &[data-cropped="true"]:has(> [role="button"]:focus-visible)::after {
    box-shadow: inset 0 0 0 2px ${C.green};
  }
  &[data-cropped="true"]::before {
    content: "⤢";
    content: "⤢" / "";
    position: absolute;
    right: 0.6rem;
    bottom: 0.6rem;
    z-index: 2;
    width: 28px;
    height: 28px;
    line-height: 28px;
    text-align: center;
    font-size: 0.85rem;
    background: rgba(0, 0, 0, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 8px;
    color: rgba(255, 255, 255, 0.7);
    opacity: 0;
    transition: opacity 0.2s;
    pointer-events: none;
  }
  /* :has를 모르는 브라우저에서 호버 규칙까지 같이 버려지지 않게 따로 둔다 */
  &[data-cropped="true"]:hover::before {
    opacity: 1;
  }
  &[data-cropped="true"]:has(> [role="button"]:focus-visible)::before {
    opacity: 1;
  }
`;

const ScrollBox = ({ h = "320px", children }) => {
  const ref = useRef(null);
  // 그려진 이미지 높이를 상자 높이와 비교한다 (이미지가 늦게 받아지거나 폭이 바뀌면 다시 잰다)
  // 조금이라도 잘리면 확대 표시 · 초점 테두리를 상자 쪽으로, 24px 넘게 잘릴 때만 흐림
  useEffect(() => {
    const box = ref.current;
    const img = box?.querySelector("img");
    if (!img || typeof ResizeObserver === "undefined") return;
    const limit = parseFloat(h);
    const observer = new ResizeObserver(() => {
      const over = img.getBoundingClientRect().height - limit;
      box.dataset.cropped = String(over > 1);
      box.dataset.fade = String(over > 24);
    });
    observer.observe(img);
    return () => observer.disconnect();
  }, [h]);
  return (
    <ShotFrame ref={ref} h={h}>
      {children}
    </ShotFrame>
  );
};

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
  font-size: 0.82rem;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.62);
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  /* 태블릿 폭에서 PC 캡처와 한 줄에 선 세로 캡처는 칸이 글자 6자 남짓이라 "알림 / 수"처럼 낱말이 쪼개졌다
     → 그런 좁은 칸(ShotCell)에서만 여백 · 글자를 줄인다 */
  @container (max-width: 130px) {
    padding: 0.6rem 0.5rem;
    font-size: 0.74rem;
  }
`;
/* 사진 설명 — "A · B · C" 목록이 줄바꿈되면 줄 끝 '·'는 감춤 (데이터는 이미 다듬어져 가운뎃점이 "NBSP· " 꼴) */
const captionText = (caption) => (caption ? <SepText parts={caption.split("\u00a0· ")} /> : null);

const DBTableBox = styled.div`
  border: 1px solid ${({ $highlight }) => ($highlight ? "rgba(0,242,96,0.2)" : C.border)};
  border-radius: 12px;
  overflow: hidden;
  background: #0a0a0a;
`;

const DBTableHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.02);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
`;

const DBTableName = styled.div`
  font-size: 0.78rem;
  font-weight: 600;
  font-family: ${({ $sans }) => ($sans ? "inherit" : C.mono)};
  color: ${({ $highlight }) => ($highlight ? "rgba(0,242,96,0.9)" : C.text)};
`;

const DBTableRole = styled.div`
  font-size: 0.74rem;
  color: rgba(255, 255, 255, 0.6);
  text-align: right;
`;

const DBTableRow = styled.div`
  display: grid;
  grid-template-columns: ${({ $cols }) => $cols || "1.6fr 0.85fr 1fr"};
  /* 열 비율을 직접 준 표는 설명이 길어 열 사이 여백을 둔다 */
  ${({ $cols }) => $cols && "column-gap: 0.75rem;"}
  padding: 0.5rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  &:last-child {
    border-bottom: none;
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

/* 이름 열은 코드 글꼴, 설명 열($dim)과 한글 이름($sans)은 본문 글꼴 */
const DBColText = styled.div`
  font-size: ${({ $dim }) => ($dim ? "0.8rem" : "0.72rem")};
  font-family: ${({ $dim, $sans }) => ($dim || $sans ? "inherit" : C.mono)};
  line-height: 1.6;
  color: ${({ $dim }) => ($dim ? "rgba(255,255,255,0.55)" : C.text)};
  overflow-wrap: anywhere;
  /* 좁은 칸에서 두 줄이 되면 줄 길이를 고르게 — "마지막 방문 / 시각"처럼 끝줄에 한 낱말만 남지 않게 */
  text-wrap: balance;
`;

const DBTypeText = styled.div`
  font-size: 0.68rem;
  font-family: ${({ $sans }) => ($sans ? "inherit" : C.mono)};
  line-height: 1.6;
  color: rgba(130, 170, 255, 0.7);
  overflow-wrap: anywhere;
  text-wrap: balance;
`;

/* 단계 줄 — 단계 이름 위 작은 꼬리표, 단계 사이 화살표 */
const FlowArrow = styled.div`
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.4);
  flex-shrink: 0;
`;

const FlowStep = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const FlowStepLabel = styled.div`
  font-size: 0.74rem;
  color: ${C.greenDim};
`;

const FlowStepText = styled.div`
  font-size: 0.86rem;
  font-weight: 600;
  color: ${C.text};
  white-space: nowrap;
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   라이트박스
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 배경이 93% 검정이라 뒤 흐림은 눈에 안 보이고 열릴 때 화면 전체를 다시 그리는 비용만 컸다 → 뺐다
   아주 긴 캡처는 화면 높이에 맞추면 글자를 못 읽을 만큼 작아져서, 읽을 수 있는 폭으로 띄우고 위아래로 스크롤한다
   (가운데 정렬은 margin: auto — 내용이 화면보다 길어도 위쪽이 잘리지 않는다) */
const LightboxOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  padding: 2rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  /* 열고 닫는 동안에는 스크롤을 잠깐 막는다(overflow: hidden). 스크롤바 자리는 늘 비워 두어
     막았다 풀 때 이미지가 옆으로 밀리지 않는다 */
  scrollbar-gutter: stable both-edges;
  cursor: zoom-out;
`;

/* 어두운 배경 — 이미지와 따로 짙어지고 옅어져야 해서 별도 층으로 뺐다 */
const LightboxBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: -1;
  background: rgba(0, 0, 0, 0.93);
  pointer-events: none;
`;

const LightboxInner = styled.div`
  position: relative;
  margin: auto;
  /* 틀 폭을 원본 크기로 정해 두었기 때문에, 이게 없으면 좁은 화면에서 화면 폭보다 넓게 버틴다 */
  min-width: 0;
  max-width: min(90vw, 1200px);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: default;
  &[data-tall="true"] {
    max-height: none;
    padding: 2.5rem 0 3rem;
  }
`;

/* 이미지를 감싼 틀 — 열고 닫을 때 이 틀이 캡처 자리까지 오간다.
   폭은 원본 크기로 미리 정해 두어, 이미지를 다 받기 전에도 도착할 자리가 정해져 있다 */
const LightboxFigure = styled.div`
  position: relative;
  max-width: 100%;
`;

const LightboxImg = styled.img`
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.6);
`;

/* 긴 캡처는 상자 아래쪽이 흐리게 덮여 있다. 그 띠를 날아가는 이미지에도 똑같이 덮었다가
   출발하면서 걷고, 돌아올 때 다시 덮는다 — 캡처와 바꿔치기되는 순간이 티 나지 않게 */
const LightboxVeil = styled.span`
  position: absolute;
  left: 0;
  top: 0;
  opacity: 0;
  pointer-events: none;
`;

const LightboxCaption = styled.div`
  margin-top: 1rem;
  max-width: 52rem;
  font-size: 0.85rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
  text-wrap: balance;
`;

const LightboxClose = styled.button`
  position: fixed;
  top: 1.5rem;
  right: 2rem;
  z-index: 10000;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.7);
  font-size: 1rem;
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;
  &:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
  }
  &:focus-visible {
    outline: 2px solid ${C.green};
    outline-offset: 2px;
  }
  @media (max-width: 600px) {
    top: 1rem;
    right: 1rem;
  }
`;

const LightboxHint = styled.div`
  position: fixed;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
  pointer-events: none;
  white-space: nowrap;
`;

/* 화면 높이에 맞추면 폭이 300px보다 좁아지는 긴 캡처인지 — 그럴 때만 스크롤 보기로 띄운다
   (휴대폰 화면 캡처처럼 조금 긴 것은 지금처럼 한 화면에 다 보인다) */
const isTallShot = ([nw, nh]) => {
  if (!nw || !nh) return false;
  const availW = Math.min(window.innerWidth - 64, window.innerWidth * 0.9, 1200);
  const availH = window.innerHeight * 0.9 - 64;
  const fitW = Math.min(availW, nw, (nw * availH) / nh);
  return nh > availH && fitW < 300;
};

/* 틀 폭 — 이미지 테두리 1px씩을 더해 이미지 자체는 원본 크기 · 화면 높이를 넘지 않게 */
const figureStyle = (dims, tall) => {
  if (!dims) return undefined;
  const [nw, nh] = dims;
  if (tall) return { width: `${nw + 2}px` };
  return { width: `min(${nw + 2}px, calc((90vh - 66px) * ${(nw / nh).toFixed(4)} + 2px))` };
};

/* 열 때는 살짝 지나쳤다 앉는 스프링(openTiming), 닫을 때는 바로 출발해 캡처 자리에 사뿐히 내려앉는다 */
const FLY_OPEN = openTiming;
const FLY_CLOSE = { duration: 320, easing: "cubic-bezier(0.4, 0, 0.2, 1)" };

/* 누른 캡처(thumb) 자리에서 커지고, 닫으면 그 자리로 돌아가 내려앉은 뒤에 사라진다.
   날아가는 동안 캡처 자리는 비워 두어 같은 이미지가 두 장으로 보이지 않게 한다.
   열리면 닫기 버튼에 초점, 닫히면 누른 캡처로 초점을 돌려준다 */
const Lightbox = ({ src, caption, thumb, size, crop, onClose }) => {
  const overlayRef = useRef(null);
  const backdropRef = useRef(null);
  const closeRef = useRef(null);
  const figRef = useRef(null);
  const imgRef = useRef(null);
  const veilRef = useRef(null);
  const captionRef = useRef(null);
  const hintRef = useRef(null);
  const motion = useRef(null);
  // 원본 크기 — 캡처를 이미 받아 두었으면 처음부터 알고, 아니면 이미지를 받은 뒤에 정한다
  const [dims, setDims] = useState(size ?? null);
  const [closing, setClosing] = useState(false);
  const requestClose = useCallback(() => setClosing(true), []);
  const tall = dims ? isTallShot(dims) : false;

  // 열기 — 배경이 짙어지는 동안 이미지가 준비되면 캡처 자리에서 날아온다
  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    const fig = figRef.current;
    const img = imgRef.current;
    const chrome = [closeRef.current, captionRef.current, hintRef.current].filter(Boolean);
    const still = prefersReducedMotion();
    const m = { anims: new Set(), flight: null, shown: false, thumbHidden: false, closing: false, size };
    motion.current = m;
    let alive = true;

    const opener = document.activeElement;
    const onKey = (e) => {
      if (e.key === "Escape") requestClose();
    };
    document.addEventListener("keydown", onKey);
    lockScroll();
    closeRef.current?.focus({ preventScroll: true });

    // 이미지가 준비될 때까지는 숨겨 둔다 — 빈 틀이 날아가거나 작게 떴다 커지지 않게
    setStyles(fig, { visibility: "hidden" });
    if (!still) {
      m.anims.add(backdropRef.current.animate({ opacity: [0, 1] }, { duration: 320, easing: "ease-out" }));
      chrome.forEach((el) => setStyles(el, { opacity: "0" }));
      setStyles(overlay, { overflow: "hidden" });
    }

    const reveal = () => {
      if (!alive || m.closing) return;
      if (!m.size && img.naturalWidth) {
        m.size = [img.naturalWidth, img.naturalHeight];
        flushSync(() => setDims(m.size));
      }
      setStyles(fig, { visibility: "" });
      m.shown = true;
      if (still) return;
      chrome.forEach((el) => {
        setStyles(el, { opacity: "" });
        m.anims.add(el.animate({ opacity: [0, 1] }, { duration: 220, delay: 180, easing: "ease", fill: "backwards" }));
      });
      const to = restPose(fig, img);
      const from = thumbPose(thumb, fig, img, { size: m.size, crop });
      if (from) {
        const { veil, ...pose } = from;
        setStyles(thumb, { visibility: "hidden" });
        m.thumbHidden = true;
        m.flight = fig.animate([{ ...pose, transformOrigin: "0 0" }, { ...to, transformOrigin: "0 0" }], {
          ...FLY_OPEN,
          fill: "backwards",
        });
        if (veil) {
          setStyles(veilRef.current, veil);
          m.anims.add(veilRef.current.animate({ opacity: [1, 0] }, { duration: 200, easing: "ease-out" }));
        }
      } else {
        // 누른 캡처를 잴 수 없을 때(화면 밖 · 아직 못 받음) — 제자리에서 살짝 커지며 나타난다
        m.flight = fig.animate(
          { opacity: [0, 1], transform: ["scale(0.96)", "scale(1)"] },
          { duration: 260, easing: "ease-out", fill: "backwards" },
        );
      }
      m.anims.add(m.flight);
      m.flight.finished.then(
        () => {
          if (!m.closing) setStyles(overlay, { overflow: "" });
        },
        () => {},
      );
    };
    // 캡처와 같은 파일이면 이미 받아 두어 곧바로, 아니면 받는 대로 시작한다
    (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(reveal);

    return () => {
      alive = false;
      m.anims.forEach((a) => a.cancel());
      document.removeEventListener("keydown", onKey);
      if (m.thumbHidden) setStyles(thumb, { visibility: "" });
      unlockScroll();
      opener?.focus?.({ preventScroll: true });
    };
  }, [thumb, size, crop, requestClose]);

  // 닫기 — 지금 모습에서 출발해 캡처 자리로 돌아가 내려앉은 뒤에 창을 없앤다
  useLayoutEffect(() => {
    const m = motion.current;
    if (!closing || !m) return;
    m.closing = true;
    if (prefersReducedMotion()) {
      onClose();
      return;
    }
    const fig = figRef.current;
    const img = imgRef.current;
    const veil = veilRef.current;
    const track = (a) => {
      m.anims.add(a);
      return a;
    };
    const fadeOut = (el, timing) => {
      const from = getComputedStyle(el).opacity;
      el.getAnimations().forEach((a) => a.cancel());
      return track(el.animate({ opacity: [from, 0] }, { ...timing, fill: "forwards" }));
    };
    const finish = () => flushSync(onClose);

    setStyles(overlayRef.current, { overflow: "hidden" });
    [closeRef.current, captionRef.current, hintRef.current].forEach(
      (el) => el && fadeOut(el, { duration: 140, easing: "ease-in" }),
    );
    const dim = fadeOut(backdropRef.current, { duration: 300, easing: "ease-in-out" });
    if (!m.shown) {
      dim.finished.then(finish, () => {});
      return;
    }

    // 날아오는 도중이면 지금 모습을 읽어 둔 뒤 멈춘다 — 멈춰야 제자리 크기를 잴 수 있다
    const live = m.flight?.playState === "running" ? currentPose(fig) : null;
    m.flight?.cancel();
    veil.getAnimations().forEach((a) => a.cancel());
    const rest = restPose(fig, img);
    const from = live ? { ...live, clipPath: live.clipPath === "none" ? rest.clipPath : live.clipPath } : rest;
    const to = thumbPose(thumb, fig, img, { size: m.size, crop });
    let fly;
    if (to) {
      const { veil: band, ...pose } = to;
      setStyles(thumb, { visibility: "hidden" });
      m.thumbHidden = true;
      fly = track(
        fig.animate([{ ...from, transformOrigin: "0 0" }, { ...pose, transformOrigin: "0 0" }], {
          ...FLY_CLOSE,
          fill: "forwards",
        }),
      );
      if (band) {
        setStyles(veil, band);
        track(
          veil.animate(
            { opacity: [0, 1] },
            { duration: 180, delay: FLY_CLOSE.duration - 180, easing: "ease-in", fill: "forwards" },
          ),
        );
      }
    } else {
      fly = track(
        fig.animate(
          { opacity: [from.opacity, 0], transform: ["scale(1)", "scale(0.96)"] },
          { duration: 200, easing: "ease-in", fill: "forwards" },
        ),
      );
    }
    Promise.all([fly.finished, dim.finished]).then(finish, () => {});
  }, [closing, thumb, crop, onClose]);

  return (
    <LightboxOverlay
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={caption || "확대 이미지"}
      onClick={requestClose}
    >
      <LightboxBackdrop ref={backdropRef} />
      <LightboxClose ref={closeRef} type="button" aria-label="닫기" onClick={requestClose}>
        ✕
      </LightboxClose>
      <LightboxInner data-tall={tall} onClick={(e) => e.stopPropagation()}>
        <LightboxFigure ref={figRef} style={figureStyle(dims, tall)}>
          <LightboxImg ref={imgRef} src={src} alt={caption} width={dims?.[0]} height={dims?.[1]} />
          <LightboxVeil ref={veilRef} aria-hidden="true" />
        </LightboxFigure>
        {caption && <LightboxCaption ref={captionRef}>{caption}</LightboxCaption>}
      </LightboxInner>
      <LightboxHint ref={hintRef}>ESC 또는 바깥 영역 클릭으로 닫기</LightboxHint>
    </LightboxOverlay>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   코드 펼치기/접기
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 접기 — 상자 대신 위아래 가는 선만 (연달아 오면 선 하나를 같이 쓴다) */
const ToggleWrap = styled.div`
  border-top: 1px solid ${C.border};
  border-bottom: 1px solid ${C.border};
  & + & {
    border-top: none;
  }
`;

const ToggleBtn = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  /* 아래 선 1px은 늘 두고 색만 바꾼다 — 접히는 동안 선이 먼저 툭 사라지거나 1px 들썩이지 않게.
     그 1px만큼 아래 여백을 줄여 접힌 높이는 전과 같다 */
  padding: 1.1rem 0.25rem calc(1.1rem - 1px);
  font: inherit;
  text-align: left;
  color: inherit;
  background: transparent;
  border: none;
  border-bottom: 1px solid transparent;
  cursor: pointer;
  transition:
    background 0.2s,
    border-color 0.22s;
  /* 열림 상태는 aria-expanded로 고른다. 동적 props를 쓰면 처음 열 때 새 CSS 규칙을 만들어
     넣느라 페이지 전체 스타일을 다시 계산해 첫 클릭이 멈칫했다 */
  &[aria-expanded="true"] {
    border-bottom-color: ${C.border};
  }
  &:hover span {
    color: #fff;
  }
  &:focus-visible {
    outline: 1px solid ${C.green};
    outline-offset: -1px;
  }
`;

/* 문구가 길면 머리표(자세히 보기 · SQL) 옆에서 줄바꿈 — 머리표만 윗줄에 남지 않게 */
const ToggleLeft = styled.div`
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  min-width: 0;
`;

const ToggleLang = styled.span`
  font-size: 0.8rem;
  font-weight: 700;
  color: ${C.green};
  white-space: nowrap;
`;

const ToggleLabel = styled.span`
  min-width: 0;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.5;
  word-break: keep-all;
  overflow-wrap: anywhere;
  /* 두 줄이 되면 줄 길이를 고르게 — 끝줄에 "보안"만 남지 않게 */
  text-wrap: balance;
`;

const ToggleChevron = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  font-size: 0.6rem;
  color: rgba(255, 255, 255, 0.45);
  transition: transform 0.25s ease;
  [aria-expanded="true"] > & {
    transform: rotate(180deg);
  }
`;

/* 펼치고 접을 때 높이가 이어서 바뀐다. 안쪽 여백이 상자 밖으로 새지 않게(flow-root) 해야
   잰 높이와 움직이는 동안의 높이가 같아 끝날 때 들썩이지 않는다 */
const ToggleBody = styled.div`
  display: none;
  &[data-shown="true"] {
    display: flow-root;
  }
  /* 화면 밖 미리 그리기(Prewarm)에서만 하나씩 켜는 표시 — 보이는 화면의 접기에는 붙지 않는다 */
  &[data-warm] {
    display: block;
  }
`;

const CodeBlockBody = styled.pre`
  padding: 1.8rem 2rem;
  font-family: ${C.mono};
  font-size: 0.75rem;
  line-height: 1.9;
  color: rgba(255, 255, 255, 0.72);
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
    color: rgba(255, 255, 255, 0.5);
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

/* 화면 밖 미리 그리기 안에서만 true — 접힌 내용도 DOM에 만들어 두고(숨김), Prewarm이 하나씩 켠다 */
const PrewarmContext = createContext(false);

/* 펼치기 · 접기 높이 움직임 — 아래 내용이 한 번에 툭 밀리거나 당겨지지 않게.
   움직이는 동안만 상자 밖을 잘라(clip-path) 늘어나는 높이 아래로 내용이 비치지 않게 한다 */
const TOGGLE_OPEN = { duration: 300, easing: "ease" };
const TOGGLE_CLOSE = { duration: 240, easing: "cubic-bezier(0.4, 0, 0.2, 1)" };

const CodeToggle = ({ lang, label, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  // 내용을 그리고 있는지 — 접히는 움직임이 끝날 때까지는 내용을 남겨 둔다
  const [shown, setShown] = useState(defaultOpen);
  const prewarm = useContext(PrewarmContext);
  const bodyRef = useRef(null);
  const motion = useRef({ anim: null, from: null });

  const toggle = () => {
    const body = bodyRef.current;
    const m = motion.current;
    const still = prefersReducedMotion() || !body;
    // 움직이는 도중에 다시 누르면 지금 높이 · 투명도에서 바로 되돌아간다
    const now =
      m.anim?.playState === "running"
        ? { h: body.getBoundingClientRect().height, o: Number(getComputedStyle(body).opacity) }
        : null;
    m.anim?.cancel();
    m.anim = null;
    if (open) {
      setOpen(false);
      if (still) {
        setShown(false);
        return;
      }
      const h = now?.h ?? body.getBoundingClientRect().height;
      const anim = body.animate(
        [
          { height: `${h}px`, opacity: now?.o ?? 1, clipPath: "inset(0)" },
          { height: "0px", opacity: 0, clipPath: "inset(0)" },
        ],
        { ...TOGGLE_CLOSE, fill: "forwards" },
      );
      m.anim = anim;
      anim.finished.then(() => setShown(false), () => {});
    } else {
      m.from = still ? null : (now ?? { h: 0, o: 0 });
      setOpen(true);
      setShown(true);
    }
  };

  // 펼칠 때 — 내용을 그린 뒤 실제 높이를 재서 0(접히던 도중이면 그 높이)부터 늘린다
  useLayoutEffect(() => {
    const m = motion.current;
    const body = bodyRef.current;
    if (!open || !m.from || !body) return;
    const { h, o } = m.from;
    m.from = null;
    const to = body.getBoundingClientRect().height;
    m.anim = body.animate(
      [
        { height: `${h}px`, opacity: o, clipPath: "inset(0)" },
        { height: `${to}px`, opacity: 1, clipPath: "inset(0)" },
      ],
      TOGGLE_OPEN,
    );
  }, [open]);

  // 다 접혀 내용을 지울 때, 높이 0으로 붙잡아 둔 움직임도 같이 푼다
  useLayoutEffect(() => {
    if (shown) return;
    motion.current.anim?.cancel();
    motion.current.anim = null;
  }, [shown]);

  return (
    <ToggleWrap>
      <ToggleBtn type="button" aria-expanded={open} onClick={toggle}>
        <ToggleLeft>
          <ToggleLang>{lang}</ToggleLang>
          {label && <ToggleLabel>{typeset(label)}</ToggleLabel>}
        </ToggleLeft>
        <ToggleChevron aria-hidden="true">▼</ToggleChevron>
      </ToggleBtn>
      {/* 보이는 화면에서는 열 때만 내용을 만든다 */}
      <ToggleBody ref={bodyRef} data-shown={shown} data-toggle-body="">
        {(shown || prewarm) && children}
      </ToggleBody>
    </ToggleWrap>
  );
};

/* 표 · 스키마 · 추가 화면처럼 처음 읽을 때 필요 없는 내용을 접어 두는 토글 */
const MoreBody = styled.div`
  padding: 0.6rem 0 1rem;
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
  font-weight: ${({ $active }) => ($active ? 600 : 400)};
  white-space: nowrap;
  color: ${({ $active }) => ($active ? "#fff" : "rgba(255,255,255,0.6)")};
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
  /* 선택된 탭만 굵어지면 글자 폭이 늘어 옆 탭들이 5~7px씩 밀렸다.
     보이지 않는 굵은 글자를 0 높이로 겹쳐 두어 처음부터 굵은 폭을 차지하게 한다 */
  & > span {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
  }
  & > span::after {
    content: attr(data-label);
    content: attr(data-label) / "";
    height: 0;
    overflow: hidden;
    visibility: hidden;
    font-weight: 600;
    pointer-events: none;
    user-select: none;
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

const PageSideNav = ({ activeSection, onSelect, items, navRef }) => {
  const trackRef = useRef(null);
  const firstScroll = useRef(true);

  // 탭이 한 줄에 다 안 들어가는 폭에서만 선택된 탭을 가운데로 (클릭 처리 뒤 다음 프레임에 읽는다)
  // ?tab= 으로 바로 들어온 첫 화면은 미끄러지지 않고 제자리에서 시작한다
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const instant = firstScroll.current;
      firstScroll.current = false;
      const track = trackRef.current;
      if (!track || track.scrollWidth <= track.clientWidth) return;
      const btn = track.querySelector('[aria-current="true"]');
      if (!btn) return;
      track.scrollTo({
        left: btn.offsetLeft - (track.clientWidth - btn.offsetWidth) / 2,
        behavior: instant ? "auto" : "smooth",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeSection]);

  return (
    <TabNav ref={navRef} aria-label="프로젝트 상세 탭">
      <TabTrack ref={trackRef}>
        {items.map((item) => (
          <SideNavBtn
            key={item.id}
            type="button"
            $active={activeSection === item.id}
            aria-current={activeSection === item.id}
            onClick={() => onSelect(item.id)}
          >
            <span data-label={item.label}>{item.label}</span>
          </SideNavBtn>
        ))}
      </TabTrack>
    </TabNav>
  );
};

/* 탭 맨 위 큰 제목 — 가운데 정렬, 아래 한 줄 설명 */
const HeadWrap = styled.header`
  text-wrap: balance;
  text-align: center;
  margin-bottom: 2.6rem;
`;

const HeadTitle = styled.h2`
  text-wrap: balance;
  margin: 0;
  font-size: clamp(1.7rem, 3.2vw, 2.2rem);
  font-weight: 600;
  letter-spacing: -0.5px;
  line-height: 1.25;
  color: #fff;
  /* NEXT · TOP 3 카드로 탭을 바꾸면 키보드 초점을 새 제목으로 옮긴다 (누를 수 있는 요소가 아니라 테두리는 숨김) */
  &:focus {
    outline: none;
  }
`;

/* 탭 제목 아래 한 줄 — 탭 전체를 한 문장으로 미는 자리라 크게, 숫자 · *별표로 감싼 말*은 초록 */
const HeadDesc = styled.p`
  margin: 0.8rem 0 0;
  font-size: 1.3rem;
  color: rgba(255, 255, 255, 0.92);
  font-weight: 600;
  line-height: 1.55;
  text-wrap: balance;
  word-break: keep-all;
  @media (max-width: 600px) {
    font-size: 1.1rem;
  }
`;

const SectionHead = ({ title, desc, ref }) => (
  <HeadWrap>
    <HeadTitle ref={ref} tabIndex={-1}>
      {title}
    </HeadTitle>
    {desc && <HeadDesc>{markResult(desc)}</HeadDesc>}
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
  /* 휴대폰에서 누르는 범위가 높이 22px뿐이라 손가락으로 누르기 어려웠다 → 보이는 자리는 그대로 두고 범위만 44px로 넓힌다 */
  padding: 0.7rem 0.6rem;
  margin: -0.7rem -0.6rem;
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

/* 상단 프로젝트 카드 — 참고: 왼쪽 소개(가운데 정렬) + 오른쪽 브라우저 틀 안 대표 화면 */
const Hero = styled.section`
  max-width: 1120px;
  margin: 0 auto;
  padding: 5rem 2.5rem 2.5rem;
  @media (max-width: 768px) {
    padding: 4.5rem 1.25rem 2rem;
  }
`;

const HeroCard = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  align-items: center;
  gap: 3rem;
  padding: 3rem;
  background: ${C.bgCard};
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  animation: ${fadeUp} 0.5s ease both;
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 2rem;
    padding: 2rem 1.25rem;
  }
`;

const HeroIntro = styled.div`
  text-wrap: balance;
  text-align: center;
`;

const HeroMeta = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.4rem 0.9rem;
  margin-bottom: 1.2rem;
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.5);
`;

const HeroTitle = styled.h1`
  text-wrap: balance;
  margin: 0;
  font-size: clamp(2rem, 3.6vw, 2.7rem);
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.5px;
  color: #fff;
  word-break: keep-all;
`;

const HeroSubtitle = styled.p`
  margin: 1rem auto 0;
  max-width: 30rem;
  font-size: 0.95rem;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.6);
  text-wrap: balance;
`;

const HeroChips = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 1.5rem;
`;

const HeroChip = styled.span`
  padding: 0.3rem 0.7rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.75);
`;

const HeroLiveLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 1.5rem;
  padding: 0.55rem 1.2rem;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #fff;
  text-decoration: none;
  transition: border-color 0.2s, color 0.2s;
  &::after {
    content: "↗";
    font-size: 0.85em;
  }
  &:hover {
    border-color: ${C.green};
    color: ${C.green};
  }
`;

const BrowserFrame = styled.div`
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
  background: #151515;
`;

const BrowserBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.6rem 0.9rem;
  background: #1b1b1b;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  i {
    display: flex;
    gap: 5px;
  }
  i b {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.18);
  }
  span {
    flex: 1;
    max-width: 16rem;
    padding: 0.2rem 0.8rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.06);
    font-size: 0.72rem;
    color: rgba(255, 255, 255, 0.5);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const BrowserShot = styled.img.attrs({ decoding: "async" })`
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  object-position: top;
`;

const HeroHighlight = styled.p`
  margin: 0.8rem auto 0;
  max-width: 30rem;
  font-size: 0.95rem;
  line-height: 1.6;
  color: ${C.green};
  text-wrap: balance;
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   프로젝트 메타 정보 줄
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* Overview 맨 위 — 역할 · 운영 · 배경 3칸, 칸 사이 가는 선. 태블릿은 역할 · 운영 한 줄, 배경은 아래 한 줄 전체
   배경은 문장이라 칸을 넓게 */
const MetaStrip = styled.div`
  text-wrap: balance;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr)) minmax(0, 1.6fr);
  margin-bottom: 2.4rem;
  text-align: center;
  & > div + div {
    border-left: 1px solid ${C.border};
  }
  @media (max-width: 1024px) and (min-width: 769px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 1.2rem;
    & > div:nth-child(odd) {
      border-left: none;
    }
    & > div:last-child:nth-child(odd) {
      grid-column: 1 / -1;
    }
  }
  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.2rem;
    & > div + div {
      border-left: none;
      border-top: 1px solid ${C.border};
      padding-top: 1.2rem;
    }
  }
`;

const MetaStripItem = styled.div`
  padding: 0 1.2rem;
  /* 배경 칸이 두 줄이라 키가 커도 나머지 칸 글씨가 위에 붙지 않고 세로 가운데에 오게.
     칸 자체는 줄 높이만큼 늘어나 있어 사이 구분선은 끝까지 이어진다 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  /* 배경 칸 — "왜 만들었나"라 옅은 초록 상자 · 초록 라벨로 따로 눈에 띄게 */
  ${MetaStrip} > && {
    ${({ $accent }) =>
      $accent &&
      `
      margin-left: 1rem;
      padding: 0.85rem 1.3rem;
      border: 1px solid rgba(0, 242, 96, 0.22);
      border-radius: 12px;
      background: rgba(0, 242, 96, 0.045);
      & > div:first-child {
        color: ${C.green};
        font-weight: 600;
      }
      @media (max-width: 1024px) {
        margin-left: 0;
      }
      @media (max-width: 768px) {
        padding: 1rem 1.2rem;
      }
    `}
  }
`;

const MetaStripLabel = styled.div`
  margin-bottom: 0.45rem;
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
`;

const MetaStripValue = styled.div`
  font-size: 0.95rem;
  line-height: 1.6;
  color: ${C.text};
  word-break: keep-all;
  /* 4칸이라 두 줄이 되기 쉬워 줄 길이를 고르게 */
  text-wrap: balance;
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
   섹션 — Query · Board
   핵심 블록 → 게시판 화면 → 접힌 쿼리 · 게시판 상세
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 접힌 칸 안의 코드 — 한 번 더 접지 않고 얇은 테두리 상자에 바로 보여 준다 */
const CodeBox = styled.div`
  margin-bottom: 1.2rem;
  border: 1px solid ${C.border};
  border-radius: 12px;
  overflow: hidden;
`;

const BoardWithQuerySection = ({ board, qe, onImgClick }) => (
  <Section id="board">
    <CoreBlock core={board.core} />

    <MainShot>
      <BlockTitle>대표 화면</BlockTitle>
      <SubLabel>{"직접 만든 에디터\u00a0- 서식\u00a0·\u00a0사진\u00a0첨부\u00a0·\u00a0글자\u00a0수\u00a0표시"}</SubLabel>
      <TwoColGrid>
        {board.screenshots.map((s) => (
          <AdminShot key={s.src} shot={s} h="320px" onImgClick={onImgClick} />
        ))}
      </TwoColGrid>
    </MainShot>

    <MoreToggle label="쿼리를 어떻게 바꿨나 · 적용한 기법 · 핵심 SQL">
      <IssueSolution issue={qe.issue} solution={qe.solution} />
      <FeatureCards items={qe.techniques} mb="1.6rem" spanOdd />
      <SubLabel>핵심 SQL - 합치기 · 페이징 · 건수를 한 번에</SubLabel>
      <CodeBox>
        <CodeBlockBody
          dangerouslySetInnerHTML={{ __html: cachedHighlight(qe.codeBlock, "sql") }}
        />
      </CodeBox>
    </MoreToggle>

    <MoreToggle label="게시판 리뉴얼 · 에디터 · 보안">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {board.background}
      </ProseText>
      <SubLabel>에디터 · 사진 첨부</SubLabel>
      <FeatureCards items={board.editor} mb="1.6rem" />
      {board.security?.length > 0 && (
        <SecurityInlineBlock items={board.security} title="보안 - 게시판" spanOdd />
      )}
      <div style={{ height: "1.2rem" }} />
    </MoreToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   공용 카드 — 배지 카드 · 단계 줄 · 기능 카드 · 관리 화면 캡처
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const PopupArchGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1.8rem;
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;
const PopupArchCard = styled.div`
  padding: 1.3rem 1.4rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
`;
const PopupArchBadge = styled.div`
  margin-bottom: 0.5rem;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: ${C.greenDim};
`;
const PopupArchTitle = styled.div`
  margin-bottom: 0.45rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: #fff;
  word-break: keep-all;
`;
const PopupArchDesc = styled.div`
  font-size: 0.88rem;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.68);
  white-space: pre-line;
  word-break: keep-all;
  overflow-wrap: break-word;
`;
const FlowRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 1.1rem 1.4rem;
  background: ${C.bgCard};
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
      overflow-wrap: anywhere;
    }
  }
`;

/* 좌→우 단계 줄 — 단계 사이에 화살표를 끼워 넣는다.
   프래그먼트에 key 가 필요해서 <> 대신 Fragment 를 쓴다. */
const FlowStrip = ({ steps }) => (
  <FlowRow>
    {steps.map((step, i) => (
      <Fragment key={i}>
        <FlowStep>
          <FlowStepLabel>{step.label}</FlowStepLabel>
          <FlowStepText>{step.text}</FlowStepText>
        </FlowStep>
        {i < steps.length - 1 && <FlowArrow aria-hidden="true">→</FlowArrow>}
      </Fragment>
    ))}
  </FlowRow>
);

const FeatureCardTitle = styled.div`
  text-wrap: balance;
  margin-bottom: 0.4rem;
  font-size: 0.92rem;
  font-weight: 600;
  line-height: 1.5;
  color: #fff;
  word-break: keep-all;
`;
const FeatureCardDesc = styled.div`
  text-wrap: balance;
  font-size: 0.88rem;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.68);
  white-space: pre-line;
  word-break: keep-all;
  overflow-wrap: break-word;
`;

/* 관리 화면 캡처 — 고정 높이만큼 위쪽을 보여 주고, 누르면 확대 */
const AdminShot = ({ shot, h, onImgClick }) => (
  <ScreenshotBox>
    <ScrollBox h={h}>
      <ImgClickWrap onClick={(e) => onImgClick(shot.src, shot.caption, e.currentTarget)}>
        <ScreenshotImg src={shot.src} alt={shot.caption} />
      </ImgClickWrap>
    </ScrollBox>
    <ScreenshotCaption>{captionText(shot.caption)}</ScreenshotCaption>
  </ScreenshotBox>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — Automation · Admin
   채용 공고 자동 수집 + 운영 관리 화면(답변 템플릿)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 교육원 4곳 — 테마 색은 작은 점 + 색 코드로만 (실제 도메인은 공개하지 않는다) */
const OrgThemeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1.8rem;
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const OrgThemeCard = styled.div`
  padding: 1.1rem 1.2rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
  @media (max-width: 400px) {
    padding: 1rem 0.85rem;
  }
`;

const OrgKey = styled.div`
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin-bottom: 0.4rem;
  font-size: 0.74rem;
  font-family: ${C.mono};
  color: rgba(255, 255, 255, 0.5);
  overflow-wrap: anywhere;
  &::before {
    content: "";
    flex-shrink: 0;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${({ $color }) => $color};
  }
`;

const OrgName = styled.div`
  text-wrap: balance;
  font-size: 0.9rem;
  font-weight: 600;
  color: ${C.text};
  word-break: keep-all;
  /* 좁은 휴대폰(2열 카드)에서 "한국능률교육평가원"이 "…평가 / 원"으로 잘리지 않게 폭에 맞춰 조금 줄인다 */
  @media (max-width: 400px) {
    font-size: clamp(0.74rem, 3.7vw, 0.9rem);
  }
`;

const ApiQuotaGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(${({ $cols }) => $cols}, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1.8rem;
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    /* 칸이 홀수면 마지막 칸이 혼자 반쪽에 남지 않게 한 줄 전체로 */
    & > :last-child:nth-child(odd) {
      grid-column: 1 / -1;
    }
  }
`;

const ApiQuotaItem = styled.div`
  text-wrap: balance;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 1.3rem 1rem;
  text-align: center;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
`;

const ApiQuotaValue = styled.div`
  margin-bottom: 0.5rem;
  font-size: ${({ $large }) => ($large ? "1.5rem" : "2rem")};
  font-weight: 700;
  line-height: 1;
  color: ${({ $highlight }) => ($highlight ? C.green : "#fff")};
`;

const ApiQuotaLabel = styled.div`
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.5);
  word-break: keep-all;
  text-wrap: balance;
`;

/* 한 탭에 주제가 둘일 때 — 가운데 번호 + 제목, 양옆 가는 선 */
const PartHead = styled.h3`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 0 0 2.4rem;
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.5;
  color: #fff;
  text-align: center;
  &::before,
  &::after {
    content: "";
    flex: 1;
    min-width: 1.5rem;
    height: 1px;
    background: ${C.border};
  }
  span {
    text-wrap: balance;
    word-break: keep-all;
  }
  b {
    margin-right: 0.55rem;
    font-weight: 600;
    color: ${C.green};
  }
`;

/* 취업정보 DB 표 3개의 열 비율 — 열 이름이 짧은 첫째 · 셋째 표는 설명 칸을 넓혀
   "PK — / 카테고리 / ID"처럼 설명이 세 줄로 갈리지 않게. 가운데 표는 "FK → tblAPICertGroup"이 한 줄에 들어가게 설명 칸을 넓힘 */
const RECRUIT_TABLE_COLS = ["1fr 0.9fr 1.5fr", "1fr 1fr 1.6fr", "1.25fr 0.85fr 1.3fr"];

/* 취업정보 DB 표 3개 — 넓은 PC는 한 줄에 셋. 태블릿 폭에서 셋을 나란히 두면 칸이 좁아 "nvarch / ar"처럼 낱말이 잘려서
   공용 공고 표를 위에 한 줄로 두고 나머지 둘을 나란히, 휴대폰은 한 줄에 하나 */
const RecruitTableGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.6fr 1.2fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
  @media (max-width: 1100px) {
    grid-template-columns: 1fr 1fr;
    & > :nth-child(2) {
      grid-column: 1 / -1;
      order: -1;
    }
  }
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const AutomationAdminSection = ({ recruit, tpl, onImgClick }) => (
  <Section id="automation">
    <PartHead>
      <span>
        <b>01</b>채용 공고 자동 수집
      </span>
    </PartHead>
    <CoreBlock core={recruit.core} />

    {recruit.screens?.center && (
      <MainShot>
        <BlockTitle>대표 화면</BlockTitle>
        <ShotGallery group={recruit.screens.center} onImgClick={onImgClick} />
      </MainShot>
    )}

    <MoreToggle label="적용 교육원 · 배치 개선 · 주요 기능 · DB 구조 · 보안">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {recruit.solution}
      </ProseText>
      <SubLabel>4개 교육원 - 접속 도메인으로 테마 분기</SubLabel>
      <OrgThemeGrid>
        {recruit.orgThemes.map((org) => (
          <OrgThemeCard key={org.key}>
            <OrgKey $color={org.color}>{org.color}</OrgKey>
            <OrgName>{org.name}</OrgName>
          </OrgThemeCard>
        ))}
      </OrgThemeGrid>
      <SubLabel>배치 개선 - 2026.12</SubLabel>
      <div style={{ marginBottom: "1.8rem" }}>
        <InfoTable
          name="개선 내용"
          role="이전 판 · 개선 판 · 달라진 점"
          rows={recruit.batchUpgrade}
          cols="1fr 1.15fr 1.25fr"
        />
      </div>
      <SubLabel>주요 기능</SubLabel>
      <FeatureCards items={recruit.features} />
      <SubLabel>DB 구조 - 공용 DB 한 벌</SubLabel>
      <RecruitTableGrid>
        {[recruit.tables.group, recruit.tables.result, recruit.tables.visit].map((table, ti) => (
          <InfoTable key={table.name} {...table} highlight={ti === 1} cols={RECRUIT_TABLE_COLS[ti]} />
        ))}
      </RecruitTableGrid>
      {recruit.security?.length > 0 && (
        <SecurityInlineBlock items={recruit.security} title="보안 - 취업정보센터" spanOdd />
      )}
      <div style={{ height: "1.2rem" }} />
    </MoreToggle>

    <PartHead style={{ marginTop: "4.5rem" }}>
      <span>
        <b>02</b>운영 관리 화면 - {"답변\u00a0템플릿"}
      </span>
    </PartHead>
    <CoreBlock core={tpl.core} />

    <MainShot>
      <BlockTitle>대표 화면</BlockTitle>
      <TwoColGrid cols="repeat(3, 1fr)" gap="1rem" bp="768px">
        {tpl.screenshots.map((shot) => (
          <AdminShot key={shot.src} shot={shot} h="320px" onImgClick={onImgClick} />
        ))}
      </TwoColGrid>
    </MainShot>

    <MoreToggle label="문제 · 해결 · 주요 기능">
      <IssueSolution issue={tpl.issue} solution={tpl.solution} />
      <FeatureCards items={tpl.highlights} mb="1.2rem" />
    </MoreToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — Stack · Timeline
   구현 역량 카드 → 핵심 기술 · 쓴 이유 → 진행 기록
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 구현 역량 카드 — 아이콘 · 한 줄 제목 · 한 줄 기술. 홀수면 마지막 카드를 한 줄 전체로 */
const CapGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  & > :last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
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
  text-align: left;
  /* 휴대폰 — 아이콘을 글 위로 올려 글이 카드 폭을 다 쓰게 */
  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 1.2rem;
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
  @media (max-width: 600px) {
    width: 42px;
    height: 42px;
  }
`;

/* 제목 · 기술 목록 공통 — 다음 줄로 내려간 항목 앞의 "-" · "·"는 칸 밖(왼쪽)으로 밀려 잘려 보이지 않는다.
   줄 끝에 "-" · "·"가 남지 않고, 항목은 통째로 다음 줄로 내려간다 */
const sepList = (sep, gap) => css`
  display: flex;
  flex-wrap: wrap;
  margin-left: -${gap};
  & > * {
    position: relative;
    padding-left: ${gap};
  }
  & > * + *::before {
    content: "${sep}";
    position: absolute;
    left: 0;
    width: ${gap};
    text-align: center;
  }
`;

const CapTitle = styled.div`
  font-size: 0.98rem;
  font-weight: 600;
  line-height: 1.5;
  color: #fff;
  text-wrap: balance;
  word-break: keep-all;
  overflow: hidden;
`;

/* 제목 "이름 - 설명" — 휴대폰에서는 늘 이름 · 설명 두 줄로 나눠 "채용 / 공고"처럼 말 중간에서 끊기지 않게 */
const CapTitleRow = styled.div`
  ${sepList("-", "1.1em")}
  @media (max-width: 600px) {
    display: block;
    margin-left: 0;
    & > * {
      display: block;
      padding-left: 0;
    }
    & > * + *::before {
      content: none;
    }
  }
`;

/* 기술 목록 — PC는 "A · B", 휴대폰은 칩 */
const CapTech = styled.div`
  margin-top: 0.35rem;
  font-size: 0.82rem;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.5);
  overflow: hidden;
  @media (max-width: 600px) {
    margin-top: 0.6rem;
  }
`;
const CapTechRow = styled.div`
  ${sepList("·", "1em")}
  @media (max-width: 600px) {
    gap: 0.3rem;
    margin-left: 0;
    & > * {
      padding: 0.15rem 0.55rem;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 999px;
      font-size: 0.72rem;
      white-space: nowrap;
    }
    & > * + *::before {
      content: none;
    }
  }
`;

/* 핵심 기술 — 왼쪽 기술 이름 · 오른쪽 쓴 이유 한 줄씩. 휴대폰에서는 이름 아래에 이유 */
const CoreTechBox = styled.div`
  border: 1px solid ${C.border};
  border-radius: 16px;
  background: ${C.bgCard};
  overflow: hidden;
  text-align: left;
`;
const CoreTechRow = styled.div`
  display: grid;
  grid-template-columns: 15.5rem minmax(0, 1fr);
  gap: 1.5rem;
  align-items: baseline;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  &:last-child {
    border-bottom: none;
  }
  @media (max-width: 600px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.3rem;
    padding: 0.95rem 1.2rem;
  }
`;
const CoreTechName = styled.div`
  font-size: 0.92rem;
  font-weight: 600;
  line-height: 1.5;
  color: #fff;
  word-break: keep-all;
`;
const CoreTechWhy = styled.div`
  font-size: 0.88rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.65);
  word-break: keep-all;
`;
/* 핵심 기술 아래 한 줄 — 이유 없이 이름만. 글자로 늘어놓으면 좁은 폭에서 줄 끝에 "·"가 남아 칩으로 */
const CoreTechExtra = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.9rem;
  font-size: 0.84rem;
  color: rgba(255, 255, 255, 0.5);
`;
const CoreTechChip = styled.span`
  padding: 0.3rem 0.75rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 999px;
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.6);
`;

/* 진행 기록 — 2열 작은 카드 */
const TimelineList = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  text-align: left;
  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;
const TimelineItem = styled.div`
  padding: 1.1rem 1.3rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
`;
const TimelineDate = styled.div`
  margin-bottom: 0.3rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: ${C.greenDim};
`;
const TimelineTitle = styled.strong`
  display: block;
  margin-bottom: 0.2rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: #fff;
`;
const TimelineContent = styled.div`
  font-size: 0.88rem;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.65);
  word-break: keep-all;
`;

const StackTimelineSection = ({ capabilities, coreTech, coreTechExtra, timeline }) => (
  <Section id="stack">
    {capabilities?.length > 0 && (
      <MainShot>
        <BlockTitle>구현 역량</BlockTitle>
        <CapGrid>
          {capabilities.map((cap) => {
            const [name, ...rest] = cap.title.split(/\s-\s/);
            const desc = rest.join(" - ");
            return (
              <CapCard key={cap.title}>
                <CapIcon>
                  <Icon name={cap.icon} />
                </CapIcon>
                <div>
                  <CapTitle>
                    {desc ? (
                      <CapTitleRow>
                        <span>{typeset(name)}</span>
                        <span>{typeset(desc)}</span>
                      </CapTitleRow>
                    ) : (
                      typeset(cap.title)
                    )}
                  </CapTitle>
                  <CapTech>
                    <CapTechRow>
                      {cap.tech.split(/\s·\s/).map((item) => (
                        <span key={item}>{typeset(item)}</span>
                      ))}
                    </CapTechRow>
                  </CapTech>
                </div>
              </CapCard>
            );
          })}
        </CapGrid>
      </MainShot>
    )}

    {coreTech?.length > 0 && (
      <MainShot>
        <BlockTitle>핵심 기술 - 쓴 이유</BlockTitle>
        <CoreTechBox>
          {coreTech.map(([name, why]) => (
            <CoreTechRow key={name}>
              <CoreTechName>{name}</CoreTechName>
              <CoreTechWhy>{typeset(why)}</CoreTechWhy>
            </CoreTechRow>
          ))}
        </CoreTechBox>
        {coreTechExtra?.length > 0 && (
          <CoreTechExtra>
            함께 쓴 기술
            {coreTechExtra.map((name) => (
              <CoreTechChip key={name}>{name}</CoreTechChip>
            ))}
          </CoreTechExtra>
        )}
      </MainShot>
    )}
    {timeline?.length > 0 && (
      <MainShot>
        <BlockTitle>진행 기록</BlockTitle>
        <TimelineList>
          {timeline.map((t) => (
            <TimelineItem key={`${t.date} ${t.content}`}>
              <TimelineDate>{t.date}</TimelineDate>
              <TimelineContent>
                <TimelineTitle>{t.content}</TimelineTitle>
                {typeset(t.detail)}
              </TimelineContent>
            </TimelineItem>
          ))}
        </TimelineList>
      </MainShot>
    )}

  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   핵심 블록 — 핵심 흐름 → 핵심 설계 → 주요 결과 · 트러블슈팅
   참고 사이트 프로젝트 상세처럼 아이콘 + 짧은 문구로 한눈에
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 선 아이콘 24px — 핵심 블록 · 구현 역량 카드 공용 */
const ICONS = {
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
  shieldCheck: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  shieldMinus: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M9 12h6" />
    </>
  ),
  play: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M10 9.5v5l4.5-2.5z" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.7 2.7L16 9.8" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  undo: (
    <>
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </>
  ),
  pencil: <path d="M17 3a2.83 2.83 0 0 1 4 4L7.5 20.5 3 21l.5-4.5z" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  server: (
    <>
      <rect x="4" y="4" width="16" height="7" rx="1.5" />
      <rect x="4" y="13" width="16" height="7" rx="1.5" />
      <path d="M8 7.5h.01M8 16.5h.01" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  ai: (
    <>
      <rect x="5" y="5" width="14" height="14" rx="3" />
      <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 16.5v-9h3a2.6 2.6 0 0 1 0 5.2h-3" />
    </>
  ),
  window: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M6.5 6.5h.01M9 6.5h.01" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  tag: (
    <>
      <path d="M3 12V4h8l10 10-8 8z" />
      <circle cx="7.5" cy="8.5" r="1.5" />
    </>
  ),
  split: (
    <>
      <path d="M6 3v12" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M18 9a9 9 0 0 1-9 9" />
    </>
  ),
  refresh: (
    <>
      <path d="M21 12a9 9 0 1 1-9-9c2.5 0 4.9 1 6.7 2.7L21 8" />
      <path d="M21 3v5h-5" />
    </>
  ),
  chart: <path d="M4 20V11M10 20V5M16 20v-7M21 20H3" />,
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
  download: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  /* 설정값 — 가로줄 3개에 조절 손잡이 */
  sliders: (
    <>
      <path d="M4 6h8M16 6h4M4 12h2M10 12h10M4 18h10M18 18h2" />
      <circle cx="14" cy="6" r="2" />
      <circle cx="8" cy="12" r="2" />
      <circle cx="16" cy="18" r="2" />
    </>
  ),
  send: (
    <>
      <path d="M21 3L10 14" />
      <path d="M21 3l-7 18-4-7-7-4z" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M10.7 5.1A10 10 0 0 1 12 5c7 0 10 7 10 7a13 13 0 0 1-1.7 2.7" />
      <path d="M14.1 14.2a3 3 0 0 1-4.3-4.3" />
      <path d="M17.5 17.5A10 10 0 0 1 12 19c-7 0-10-7-10-7a13 13 0 0 1 4.6-5.4" />
      <path d="M2 2l20 20" />
    </>
  ),
};

const Icon = ({ name, size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {ICONS[name] ?? ICONS.check}
  </svg>
);

const CoreWrap = styled.div`
  text-wrap: balance;
  text-align: center;
`;

const CorePart = styled.div`
  padding: 2.4rem 0;
  & + & {
    border-top: 1px solid ${C.border};
  }
  &:first-child {
    padding-top: 0.5rem;
  }
`;

const CoreTitle = styled.h3`
  margin: 0 0 1.6rem;
  font-size: 1.25rem;
  font-weight: 600;
  color: #fff;
`;

/* 핵심 흐름 — 아이콘 사이를 가는 선으로 잇는다. 휴대폰은 세로로 */
const FlowLine = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(${({ $n }) => $n}, minmax(0, 1fr));
  @media (max-width: 600px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
    max-width: 18rem;
    margin: 0 auto;
    text-align: left;
  }
`;

const FlowItem = styled.li`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
  padding: 0 0.4rem;
  /* 마지막 단계는 흐름의 목표라 흰색 · 굵게만 — 초록은 아이콘과 합계 띠에만 */
  font-size: ${({ $last }) => ($last ? "1.05rem" : "1rem")};
  line-height: 1.5;
  color: ${({ $last }) => ($last ? "#fff" : "rgba(255,255,255,0.82)")};
  font-weight: ${({ $last }) => ($last ? 700 : 500)};
  word-break: keep-all;
  & > svg {
    flex-shrink: 0;
    color: ${C.green};
  }
  /* 다음 단계로 잇는 선 — 아이콘 가운데 높이 */
  &:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 12px;
    left: calc(50% + 22px);
    right: calc(-50% + 22px);
    height: 1px;
    background: ${C.greenBorder};
  }
  /* 태블릿은 다섯 칸이 좁아 글자를 한 단계 줄여 세 줄로 넘치지 않게 */
  @media (max-width: 900px) and (min-width: 601px) {
    font-size: ${({ $last }) => ($last ? "0.95rem" : "0.9rem")};
  }
  @media (max-width: 600px) {
    flex-direction: row;
    align-items: flex-start;
    gap: 0.9rem;
    padding: 0;
    /* 세로 선 — 아이콘 아래에서 다음 아이콘 위까지 */
    &:not(:last-child)::after {
      top: 30px;
      bottom: calc(6px - 1rem);
      left: 11.5px;
      right: auto;
      width: 1px;
      height: auto;
    }
  }
`;

const FlowSub = styled.small`
  display: block;
  margin-top: 0.25rem;
  font-size: 0.85rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.62);
`;

/* 핵심 흐름 아래 합계 띠 — 흐름을 다 마치면 얻는 것을 한 줄로. 휴대폰은 화살표를 아래로 돌려 두 줄로 */
const SumBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  max-width: 44rem;
  margin: 2.2rem auto 0;
  padding: 1.25rem 1.6rem;
  border: 1px solid ${C.greenBorder};
  border-radius: 14px;
  background: rgba(0, 242, 96, 0.05);
  @media (max-width: 600px) {
    padding: 1.1rem 1rem;
  }
`;

const SumMain = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 0.2rem 0.75rem;
  font-size: 1.4rem;
  font-weight: 700;
  line-height: 1.4;
  color: #fff;
  word-break: keep-all;
  @media (max-width: 600px) {
    flex-direction: column;
    font-size: 1.2rem;
  }
`;

const SumArrow = styled.span`
  color: ${C.green};
  @media (max-width: 600px) {
    transform: rotate(90deg);
  }
`;

const SumNote = styled.div`
  font-size: 0.86rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.6);
  word-break: keep-all;
  text-wrap: balance;
`;

/* 섹션 소개 줄의 *강조* — 별표로 감싼 말만 초록 (섹션마다 한 군데) */
const Em = styled.em`
  font-style: normal;
  color: ${C.green};
`;

/* 핵심 설계 제목은 흰색 · 굵게만 — 초록이 한 화면에 몰리지 않게 별표는 지우고 글만 */
const withEmph = (s) => (typeof s === "string" ? s.replaceAll("*", "") : s);

/* 주요 결과 제목 · 탭 제목 아래 한 줄 — *별표*로 감싼 부분이 있으면 그 부분만 초록, 없으면 단위 붙은 숫자를 초록으로
   ("5,000P로 … *한 곳에만*" · "모델 2개로 하루 최대 *1,000회*"처럼 숫자가 여럿이거나 결과가 아닐 때 강조 자리를 직접 고른다) */
const markResult = (s) =>
  typeof s === "string" && s.includes("*")
    ? s.split("*").map((part, i) => (i % 2 ? <Em key={i}>{part}</Em> : <Fragment key={i}>{part}</Fragment>))
    : markNumbers(s);

const DesignGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(${({ $n }) => $n}, minmax(0, 1fr));
  gap: 1.8rem 2.2rem;
  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const DesignItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  & > svg {
    margin-bottom: 0.8rem;
    color: ${C.green};
  }
`;

const DesignTitle = styled.div`
  margin-bottom: 0.55rem;
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.45;
  color: #fff;
  word-break: keep-all;
  text-wrap: balance;
`;

const DesignDesc = styled.div`
  font-size: 0.92rem;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.7);
  white-space: pre-line;
  word-break: keep-all;
  /* 가운데 정렬이라 두 줄이 되면 줄 길이를 고르게 — 끝줄에 "자동 공개" · "구성"만 남지 않게.
     문단(줄바꿈)마다 따로 맞추도록 한 줄씩 블록으로 */
  text-wrap: balance;
  & > span {
    display: block;
  }
`;

/* 주요 결과 | 트러블슈팅 — 2열, 가운데 세로 구분선. 한쪽만 있으면 1열 */
const ResultTrouble = styled.div`
  display: grid;
  grid-template-columns: ${({ $single }) => ($single ? "minmax(0, 1fr)" : "1fr 1fr")};
  & > div {
    padding: 0 1.5rem;
  }
  & > div + div {
    border-left: 1px solid ${C.border};
  }
  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
    & > div {
      padding: 0;
    }
    & > div + div {
      border-left: none;
      border-top: 1px solid ${C.border};
      margin-top: 2.2rem;
      padding-top: 2.2rem;
    }
  }
`;

const ResultList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  /* 트러블슈팅 없이 결과만 있으면 핵심 설계처럼 가로 한 줄 */
  ${({ $row, $n }) =>
    $row &&
    `
    display: grid;
    grid-template-columns: repeat(${$n}, minmax(0, 1fr));
    gap: 1.8rem 2.2rem;
    & > li {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    @media (max-width: 768px) {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.2rem;
    }
  `}
`;

const ResultHead = styled.div`
  display: inline-flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.5;
  color: #fff;
  text-align: left;
  word-break: keep-all;
  & > svg {
    flex-shrink: 0;
    margin-top: 0.15rem;
    color: ${C.green};
  }
  /* 가로 한 줄 배치에서는 제목이 두 줄이 되면 칸이 넓게 잡혀 글자가 왼쪽에 몰림 — 체크 아이콘을 첫 줄 글자 앞에 붙이고 가운데 정렬 */
  ${({ $row }) =>
    $row &&
    `
    display: block;
    text-align: center;
    text-wrap: balance;
    & > svg {
      display: inline-block;
      vertical-align: -0.2rem;
      margin: 0 0.5rem 0 0;
    }
  `}
`;

const ResultSub = styled.div`
  margin-top: 0.3rem;
  font-size: 0.88rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.62);
  word-break: keep-all;
  /* 가운데 정렬이라 두 줄이 되면 줄 길이를 고르게 — 끝줄에 "취소 가능"만 남지 않게 */
  text-wrap: balance;
`;

const TroubleName = styled.div`
  margin-bottom: 1.1rem;
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  word-break: keep-all;
`;

const TroubleCols = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.4rem;
  /* 원인 · 해결은 2~3줄이라 가운데 정렬이면 줄마다 시작점이 달라 읽기가 느려진다 → 왼쪽 정렬 */
  text-align: left;
  /* 원인은 빨간 선 · 해결은 초록 선 — 문제 → 해결 대비 */
  & > div {
    padding-left: 0.9rem;
    border-left: 2px solid rgba(255, 110, 110, 0.45);
  }
  & > div + div {
    border-left-color: ${C.greenFaint};
  }
  @media (max-width: 420px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const TroubleTag = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 0.45rem;
  font-size: 0.82rem;
  font-weight: 600;
  color: ${({ $fix }) => ($fix ? C.green : "rgba(255,140,140,0.9)")};
`;

const TroubleText = styled.div`
  font-size: 0.92rem;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.78);
  word-break: keep-all;
  text-wrap: pretty;
`;

/* flow: [아이콘, 단계, 작은 설명?] · sum: { from, to, note? } 흐름 아래 합계 띠 · design: [아이콘, 제목, 설명]
   results: [결과, 보충?] · trouble: { title, cause, fix } — 없는 칸은 건너뛴다 */
const CoreBlock = ({ core }) => {
  if (!core) return null;
  const { flow, sum, design, results, trouble } = core;
  return (
    <CoreWrap>
      {flow && (
        <CorePart>
          <CoreTitle>핵심 흐름</CoreTitle>
          <FlowLine $n={flow.length}>
            {flow.map(([icon, label, sub], i) => (
              <FlowItem key={label} $last={i === flow.length - 1}>
                <Icon name={icon} />
                <div>
                  {typeset(label)}
                  {sub && <FlowSub>{typeset(sub)}</FlowSub>}
                </div>
              </FlowItem>
            ))}
          </FlowLine>
          {sum && (
            <SumBox>
              <SumMain>
                <span>{markNumbers(typeset(sum.from))}</span>
                <SumArrow aria-hidden="true">→</SumArrow>
                <span>{markNumbers(typeset(sum.to))}</span>
              </SumMain>
              {sum.note && <SumNote>{typeset(sum.note)}</SumNote>}
            </SumBox>
          )}
        </CorePart>
      )}

      {design && (
        <CorePart>
          <CoreTitle>핵심 설계</CoreTitle>
          <DesignGrid $n={design.length}>
            {design.map(([icon, title, desc]) => (
              <DesignItem key={title}>
                <Icon name={icon} />
                <DesignTitle>{withEmph(typeset(title))}</DesignTitle>
                <DesignDesc>
                  {typeset(desc)
                    .split("\n")
                    .map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                </DesignDesc>
              </DesignItem>
            ))}
          </DesignGrid>
        </CorePart>
      )}

      {(results || trouble) && (
        <CorePart>
          <ResultTrouble $single={!results || !trouble}>
            {results && (
              <div>
                <CoreTitle>주요 결과</CoreTitle>
                <ResultList $row={!trouble && results.length > 1} $n={results.length}>
                  {results.map(([title, sub]) => (
                    <li key={title}>
                      <ResultHead $row={!trouble && results.length > 1}>
                        <Icon name="check" size={18} />
                        <span>{markResult(typeset(title))}</span>
                      </ResultHead>
                      {sub && <ResultSub>{typeset(sub)}</ResultSub>}
                    </li>
                  ))}
                </ResultList>
              </div>
            )}
            {trouble && (
              <div>
                <CoreTitle>트러블슈팅</CoreTitle>
                <TroubleName>{typeset(trouble.title)}</TroubleName>
                <TroubleCols>
                  <div>
                    <TroubleTag>ⓘ 원인</TroubleTag>
                    <TroubleText>{typeset(trouble.cause)}</TroubleText>
                  </div>
                  <div>
                    <TroubleTag $fix>✓ 해결</TroubleTag>
                    <TroubleText>{typeset(trouble.fix)}</TroubleText>
                  </div>
                </TroubleCols>
              </div>
            )}
          </ResultTrouble>
        </CorePart>
      )}
    </CoreWrap>
  );
};

/* 핵심 블록 아래 덩어리 제목 — 대표 화면 · 배경 · 구현 역량 등 */
const BlockTitle = styled(CoreTitle)`
  text-wrap: balance;
  margin-bottom: 1.4rem;
  text-align: center;
`;

/* 덩어리 하나 — 앞 덩어리(핵심 블록 · 메타 줄 · 다른 덩어리)와 가는 선으로 나눈다 */
const MainShot = styled.div`
  margin-bottom: 2.4rem;
  ${CoreWrap} + &,
  ${MetaStrip} + &,
  & + & {
    padding-top: 2.4rem;
    border-top: 1px solid ${C.border};
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   공용 조각 — 문제 · 해결 / 기능 카드 / 배지 카드 / 표 / 캡처
   접힌 상세 안에서 여러 탭이 같이 쓴다
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* `코드` 표기는 작은 코드 글꼴로 */
const InlineCode = styled.code`
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.07);
  font-family: ${C.mono};
  font-size: 0.9em;
`;

const withCode = (s) =>
  s.includes("`")
    ? s.split("`").map((part, i) => (i % 2 ? <InlineCode key={i}>{part}</InlineCode> : part))
    : s;

/* 문제 · 해결 두 칸 */
const IssueSolution = ({ issue, solution }) => (
  <IssueRow>
    <IssueCol>
      <IssueTag>ⓘ 문제</IssueTag>
      <IssueTitle>{typeset(issue.label)}</IssueTitle>
      <IssueText>{typeset(issue.desc)}</IssueText>
    </IssueCol>
    <IssueCol>
      <IssueTag $fix>✓ 해결</IssueTag>
      <IssueText>{typeset(solution)}</IssueText>
    </IssueCol>
  </IssueRow>
);

/* 제목 + 설명 카드 2열 — spanOdd면 홀수 개일 때 마지막 카드를 한 줄 전체로 펼쳐 빈칸을 없앤다 */
const FeatureGrid = styled(TwoColGrid)`
  ${({ $spanOdd }) =>
    $spanOdd &&
    css`
      & > :last-child:nth-child(odd) {
        grid-column: 1 / -1;
      }
    `}
`;

const FeatureCards = ({ items, mb = "2rem", spanOdd }) => (
  <FeatureGrid $spanOdd={spanOdd} style={{ marginBottom: mb }}>
    {items.map((feat, i) => (
      <BorderCard key={i} p="1.1rem 1.3rem">
        <FeatureCardTitle>{withCode(typeset(feat.label))}</FeatureCardTitle>
        <FeatureCardDesc>{withCode(typeset(feat.desc))}</FeatureCardDesc>
      </BorderCard>
    ))}
  </FeatureGrid>
);

/* 배지 3열 카드 — 결제 단계 · 중복 제거 단계 */
const BadgeCards = ({ items }) => (
  <PopupArchGrid>
    {items.map((card) => (
      <PopupArchCard key={card.badge}>
        <PopupArchBadge>{card.badge}</PopupArchBadge>
        <PopupArchTitle>{withCode(typeset(card.title))}</PopupArchTitle>
        <PopupArchDesc>{withCode(typeset(card.desc))}</PopupArchDesc>
      </PopupArchCard>
    ))}
  </PopupArchGrid>
);

/* [항목, 값, 설명] 3열 테이블 — 워커 · 캐시 · 이벤트 · 스키마 공용
   cols를 주면 열 비율을 바꾼다 (설명이 긴 표용) */
/* 한글이 섞인 칸은 코드 글꼴 대신 본문 글꼴 (코드 글꼴의 한글은 자간이 벌어져 보인다) */
const HANGUL = /[가-힣]/;

const InfoTable = ({ name, role, rows, highlight, cols }) => (
  <DBTableBox $highlight={highlight}>
    <DBTableHeader $highlight={highlight}>
      <DBTableName $highlight={highlight} $sans={HANGUL.test(name)}>
        {name}
      </DBTableName>
      <DBTableRole>{role}</DBTableRole>
    </DBTableHeader>
    {rows.map(([col, type, desc], i) => (
      <DBTableRow key={i} $cols={cols}>
        <DBColText $sans={HANGUL.test(col)}>{col}</DBColText>
        <DBTypeText $sans={HANGUL.test(type)}>{type}</DBTypeText>
        <DBColText $dim>{desc}</DBColText>
      </DBTableRow>
    ))}
  </DBTableBox>
);

/* 스크린샷 박스 — 클릭 시 라이트박스 */
const ShotBox = ({ shot, onImgClick }) => (
  <ScreenshotBox>
    <ScrollBox h={shot.h || "480px"}>
      <ImgClickWrap onClick={(e) => onImgClick(shot.src, shot.caption, e.currentTarget)}>
        <ScreenshotImg src={shot.src} alt={shot.caption} />
      </ImgClickWrap>
    </ScrollBox>
    <ScreenshotCaption p="0.75rem 1rem">{captionText(shot.caption)}</ScreenshotCaption>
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

/* 휴대폰 — 짝 없이 남는 세로 캡처 한 장은 왼쪽에 붙이지 않고 가운데에 둔다 */
const ShotCell = styled(ScreenshotBox)`
  container-type: inline-size; /* 사진 설명이 칸 폭을 보고 글자 크기를 정한다 */
  @media (max-width: 700px) {
    grid-column: ${({ $wide, $lone }) => ($wide || $lone ? "1 / -1" : "auto")};
    ${({ $lone }) =>
      $lone &&
      css`
        justify-self: center;
        width: calc(50% - 0.4rem);
      `}
  }
`;

const ShotRow = ({ shots, onImgClick }) => {
  const portraits = shots.filter((s) => s.size[0] <= s.size[1]);
  const lone = portraits.length % 2 === 1 ? portraits[portraits.length - 1] : null;
  return (
    <ShotRowGrid
      $cols={shots
        .map(({ size: [w, h] }) => `minmax(0, ${(w / h).toFixed(3)}fr)`)
        .join(" ")}
    >
      {shots.map((s) => (
        <ShotCell key={s.src} $wide={s.size[0] > s.size[1]} $lone={s === lone}>
          <ImgClickWrap onClick={(e) => onImgClick(s.src, s.caption, e.currentTarget)}>
            <ScreenshotImg
              src={s.src}
              alt={s.caption}
              style={{ aspectRatio: `${s.size[0]} / ${s.size[1]}` }}
            />
          </ImgClickWrap>
          <ScreenshotCaption>{captionText(s.caption)}</ScreenshotCaption>
        </ShotCell>
      ))}
    </ShotRowGrid>
  );
};

/* 제목 + 스크린샷 여러 줄 — 폭 제한(max)이 있거나 한 장뿐이면
   원본보다 크게 늘리지 않고 가운데에 둔다 */
const ShotGallery = ({ group, onImgClick }) => {
  if (!group) return null;
  const [firstRow] = group.rows;
  const solo = group.rows.length === 1 && firstRow.length === 1 ? `${firstRow[0].size[0]}px` : undefined;
  const max = group.max ?? solo;
  return (
    <div style={{ marginBottom: "1.8rem", maxWidth: max, marginInline: max ? "auto" : undefined }}>
      <SubLabel>{group.title}</SubLabel>
      {group.rows.map((row) => (
        <ShotRow key={row[0].src} shots={row} onImgClick={onImgClick} />
      ))}
    </div>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — Overview
   역할 · 기술 · 운영 · 배경 → 핵심 작업 TOP 3(한 일 + 결과 숫자) → 대표 화면
   TOP 3 카드는 누르면 해당 탭으로 이동한다.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 카드 안 줄(번호 · 숫자 · 숫자 설명 · 제목+설명 · 링크)을 subgrid로 옆 카드와 맞춘다
   — 숫자 설명이 한 카드만 두 줄이 돼도 제목 시작 · 링크 높이가 어긋나지 않게.
   제목과 설명은 한 칸으로 묶어, 한 카드 제목만 두 줄일 때 옆 카드 설명 위에 빈칸이 생기지 않게 */
const TopWorkGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  @media (max-width: 1000px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const TopWorkCard = styled.button`
  display: grid;
  grid-row: span 5;
  grid-template-rows: subgrid;
  row-gap: 0;
  padding: 1.5rem 1.5rem 1.3rem;
  text-align: left;
  font: inherit;
  color: inherit;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 16px;
  cursor: pointer;
  transition: border-color 0.2s;
  &:hover {
    border-color: ${C.greenBorder};
  }
  &:focus-visible {
    outline: 1px solid ${C.green};
    outline-offset: 2px;
  }
`;

const TopWorkNum = styled.div`
  margin-bottom: 0.9rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: ${C.greenDim};
`;

const TopWorkValue = styled.div`
  margin-bottom: 0.6rem;
  font-size: 2.6rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.5px;
  /* 카드가 가장 좁을 때도 "약 1만 명" 같은 큰 숫자가 두 줄로 갈라지지 않게 */
  white-space: nowrap;
  color: ${C.green};
`;

const TopWorkValueLabel = styled.div`
  padding-bottom: 1.1rem;
  margin-bottom: 1.1rem;
  border-bottom: 1px solid ${C.border};
  font-size: 0.82rem;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.55);
  word-break: keep-all;
`;

const TopWorkTitle = styled.div`
  margin-bottom: 0.6rem;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.5;
  color: #fff;
  word-break: keep-all;
`;

const TopWorkDesc = styled.div`
  margin-bottom: 0.9rem;
  font-size: 0.92rem;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.7);
  text-wrap: pretty;
  word-break: keep-all;
  white-space: pre-line;
`;

const TopWorkLink = styled.div`
  align-self: end;
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.6);
  transition: color 0.2s;
  ${TopWorkCard}:hover & {
    color: ${C.green};
  }
`;

/* 배운 점 — 번호 목록, 읽기 편한 폭으로 가운데 */
/* 바로 위 접힌 칸의 아래 선이 구분선 역할을 해서, 따로 선을 긋지 않는다 */
const LessonsWrap = styled.div``;

const LessonList = styled.ol`
  list-style: none;
  max-width: 52rem;
  margin: 0 auto;
  padding: 0;
  counter-reset: lesson;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const LessonItem = styled.li`
  counter-increment: lesson;
  position: relative;
  padding: 0 0 0 2.4rem;
  font-size: 0.96rem;
  line-height: 1.85;
  color: rgba(255, 255, 255, 0.78);
  text-wrap: pretty;
  word-break: keep-all;
  overflow-wrap: break-word;
  &::before {
    content: counter(lesson, decimal-leading-zero);
    position: absolute;
    left: 0;
    top: 0.15rem;
    font-size: 0.8rem;
    font-weight: 600;
    color: ${C.green};
  }
  @media (max-width: 600px) {
    padding-left: 2rem;
  }
`;


/* 만약에 — 배운 점 바로 밑 작은 점선 버튼. 누를 때만 "그때 이렇게 했다면" 비교 칸이 펼쳐진다 */
const WhatIfBtn = styled.button`
  display: flex;
  width: fit-content;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.8rem;
  padding: 0.32rem 0.85rem;
  font: inherit;
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.72);
  background: none;
  border: 1px dashed rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
  &:hover,
  &[aria-expanded="true"] {
    color: #fff;
    border-color: rgba(0, 242, 96, 0.55);
  }
  & > i {
    font-style: normal;
    color: ${C.green};
    transition: transform 0.2s;
  }
  &[aria-expanded="true"] > i {
    transform: rotate(90deg);
  }
`;

const WhatIfPanel = styled.div`
  margin-top: 0.8rem;
  padding: 1rem 1.1rem;
  border: 1px dashed rgba(255, 255, 255, 0.18);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.02);
  font-size: 0.86rem;
  line-height: 1.7;
`;

const WhatIfRows = styled.dl`
  display: grid;
  grid-template-columns: auto auto auto 1fr;
  gap: 0.45rem 0.9rem;
  margin: 0 0 0.8rem;
  align-items: baseline;
  & > div {
    display: contents;
  }
  & dt {
    color: rgba(255, 255, 255, 0.5);
    white-space: nowrap;
  }
  & dd {
    margin: 0;
    color: rgba(255, 255, 255, 0.6);
  }
  & dd[data-arrow] {
    color: ${C.green};
  }
  & dd[data-after] {
    color: #fff;
  }
  /* 좁은 화면 - 전 · 후를 두 줄로, 화살표는 후 앞에 붙인다 */
  @media (max-width: 600px) {
    grid-template-columns: auto 1fr;
    & dd[data-arrow] {
      display: none;
    }
    & dd[data-after] {
      grid-column: 2;
      margin-top: -0.35rem;
    }
    & dd[data-after]::before {
      content: "→ ";
      color: ${C.green};
    }
  }
`;

const WhatIfNote = styled.p`
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
  white-space: pre-line;
`;

const WhatIf = ({ data }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <WhatIfBtn type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {data.label} <i aria-hidden="true">▸</i>
      </WhatIfBtn>
      {open && (
        <WhatIfPanel>
          <WhatIfRows>
            {data.rows.map(([key, before, after]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{typeset(before)}</dd>
                <dd data-arrow="" aria-hidden="true">→</dd>
                <dd data-after="">{typeset(after)}</dd>
              </div>
            ))}
          </WhatIfRows>
          {data.note && <WhatIfNote>{typeset(data.note)}</WhatIfNote>}
        </WhatIfPanel>
      )}
    </>
  );
};

/* 배운 점 — 해당 기능 탭 맨 아래에 붙는다. 항목은 문장 하나, 또는 { text, whatIf } */
const SectionLessons = ({ items }) => (
  <LessonsWrap>
    <BlockTitle>배운 점</BlockTitle>
    <LessonList>
      {items.map((l) => {
        const text = typeof l === "string" ? l : l.text;
        return (
          <LessonItem key={text}>
            {typeset(text)}
            {l.whatIf && <WhatIf data={l.whatIf} />}
          </LessonItem>
        );
      })}
    </LessonList>
  </LessonsWrap>
);

/* Overview — 역할 · 운영 · 배경 → 핵심 작업 TOP 3(한 일 + 결과 숫자) → 대표 화면
   기술은 바로 위 기술 칩과 겹쳐 여기에는 두지 않는다. TOP 3 카드는 누르면 해당 탭으로 이동한다 */
const OverviewSection = ({ project, onImgClick, onSelect }) => {
  const { overview, role, scale, background } = project;
  const tabLabel = (id) => NAV_ITEMS.find((n) => n.id === id)?.label ?? id;
  return (
    <Section id="metrics">
      <MetaStrip>
        {[
          ["역할", role],
          ["운영", scale],
          ["배경", background],
        ]
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <MetaStripItem key={label} $accent={label === "배경"}>
              <MetaStripLabel>{label}</MetaStripLabel>
              <MetaStripValue>
                {/* 역할 · 운영 · 배경은 가운뎃점 목록 — 칸이 좁아 줄이 바뀌면 그 자리 '·'는 감춤 */}
                <SepText parts={typeset(value).split("\u00a0· ")} />
              </MetaStripValue>
            </MetaStripItem>
          ))}
      </MetaStrip>

      {overview && (
        <>
          <MainShot>
            <BlockTitle>핵심 작업 TOP 3</BlockTitle>
            <TopWorkGrid>
              {overview.topWorks.map((w, i) => (
                <TopWorkCard key={w.tab} type="button" onClick={() => onSelect(w.tab)}>
                  <TopWorkNum>{String(i + 1).padStart(2, "0")}</TopWorkNum>
                  <TopWorkValue>{w.value}</TopWorkValue>
                  <TopWorkValueLabel>{typeset(w.valueLabel)}</TopWorkValueLabel>
                  <div>
                    <TopWorkTitle>{typeset(w.title)}</TopWorkTitle>
                    <TopWorkDesc>{typeset(w.desc)}</TopWorkDesc>
                  </div>
                  <TopWorkLink>{tabLabel(w.tab)} 탭에서 자세히 보기 →</TopWorkLink>
                </TopWorkCard>
              ))}
            </TopWorkGrid>
          </MainShot>
        </>
      )}

      {overview?.cover && !overview.cover.hideInOverview && (
        <MainShot>
          <BlockTitle>대표 화면</BlockTitle>
          <ShotGallery group={overview.cover} onImgClick={onImgClick} />
        </MainShot>
      )}
    </Section>
  );
};

/* 숫자 지표 4칸 */
const StatRow = ({ items }) => (
  <ApiQuotaGrid $cols={Math.min(items.length, 4)}>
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
  text-align: left;
`;

const LayerCard = styled.div`
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 1.2rem;
  align-items: center;
  padding: 1rem 1.4rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 0.4rem;
  }
`;

const LayerTier = styled.div`
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 1.5px;
  color: ${({ $accent }) => textAccent($accent)};
`;

const LayerName = styled.div`
  margin-bottom: 0.3rem;
  font-size: 0.92rem;
  font-weight: 600;
  color: #fff;
`;

const LayerDesc = styled.div`
  font-size: 0.88rem;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.66);
  word-break: keep-all;
`;

const LayerLink = styled.div`
  text-wrap: balance;
  padding: 0.3rem 0;
  text-align: center;
  font-size: 0.8rem;
  line-height: 1;
  color: rgba(255, 255, 255, 0.25);
`;

const SystemArchSection = ({ data }) => (
  <Section id="systemArch">
    <CoreBlock core={data.core} />

    <MainShot>
      <BlockTitle>계층 구조</BlockTitle>
      <LayerStack>
        {data.layers.map((layer, i) => (
          <Fragment key={layer.tier}>
            <LayerCard>
              <LayerTier $accent={layer.accent}>{layer.tier}</LayerTier>
              <div>
                <LayerName>{layer.name}</LayerName>
                <LayerDesc>{typeset(layer.desc)}</LayerDesc>
              </div>
            </LayerCard>
            {i < data.layers.length - 1 && <LayerLink aria-hidden="true">↓</LayerLink>}
          </Fragment>
        ))}
      </LayerStack>
    </MainShot>

    <MoreToggle label="문제 · 해결 · 주요 워커 · Redis 용도">
      <IssueSolution issue={data.issue} solution={data.solution} />
      <SubLabel>주요 워커 - 주기는 외부 API 한도에서 역산</SubLabel>
      <div style={{ marginBottom: "1.8rem" }}>
        <InfoTable name="workers" role="폴링 · 배치" rows={data.workers} highlight />
      </div>
      <SubLabel>Redis - 중복 제거 · 카운터 · 캐시 전용</SubLabel>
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
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1.8rem;
  /* 카드 수가 홀수면 마지막 카드를 한 줄 전체로 — 빈칸이 남지 않게 */
  & > :last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const SourceCard = styled.div`
  padding: 1.3rem 1.4rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
`;

const SourceHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  margin-bottom: 0.5rem;
`;

/* 소스 이름 — 소스 색은 앞 작은 점으로만 */
const SourceKey = styled.div`
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 1px;
  color: rgba(255, 255, 255, 0.6);
  &::before {
    content: "";
    flex-shrink: 0;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${({ $color }) => $color};
  }
`;

const CycleChip = styled.span`
  padding: 0.15rem 0.6rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.6);
  white-space: nowrap;
`;

const SourceName = styled.div`
  margin-bottom: 0.45rem;
  font-size: 0.92rem;
  font-weight: 600;
  color: #fff;
`;

const SourceDesc = styled.div`
  font-size: 0.88rem;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.66);
  word-break: keep-all;
`;

const CollectionSection = ({ data, onImgClick }) => (
  <Section id="collect">
    <CoreBlock core={data.core} />

    {data.screenshot && (
      <MainShot>
        <BlockTitle>대표 화면</BlockTitle>
        <ShotBox shot={data.screenshot} onImgClick={onImgClick} />
      </MainShot>
    )}

    <CodeBlock
      lang="JavaScript"
      label="중복 제거 3단 - URL · 같은 사건 · 다국어"
      code={data.codeBlock}
      highlightAs={data.codeLang}
    />

    <MoreToggle label="문제 · 해결 · 수집 소스 3계열 · 중복 제거 3단">
      <IssueSolution issue={data.issue} solution={data.solution} />
      <SubLabel>수집 소스 3계열 - 곳마다 티커 확보 방법이 다르다</SubLabel>
      <SourceGrid>
        {data.sources.map((s) => (
          <SourceCard key={s.key}>
            <SourceHead>
              <SourceKey $color={s.color}>{s.key}</SourceKey>
              <CycleChip>{s.cycle}</CycleChip>
            </SourceHead>
            <SourceName>{s.name}</SourceName>
            <SourceDesc>{typeset(s.desc)}</SourceDesc>
          </SourceCard>
        ))}
      </SourceGrid>
      <SubLabel>중복 제거 3단 - 단계마다 걸러내는 중복이 다르다</SubLabel>
      <BadgeCards items={data.dedup} />
    </MoreToggle>

    <MoreToggle label="걸러 내는 기준 · DB 구조">
      <FeatureCards items={data.features} spanOdd />
      <SubLabel>DB 구조 - 뉴스 · 공시</SubLabel>
      <TwoColGrid gap="1rem" style={{ marginBottom: "1.5rem", alignItems: "start" }}>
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
  gap: 0.5rem;
  margin-bottom: 1.8rem;
`;

const GradeRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.7rem 1rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
`;

const GradeBadge = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 700;
  color: ${({ $color }) => readableOn($color)};
  background: ${({ $color }) => $color};
`;

const GradeDesc = styled.div`
  font-size: 0.9rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.7);
  word-break: keep-all;
`;

/* 실제 분석 결과 3건 — 3열 카드 */
const SampleList = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  text-align: left;
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const SampleCard = styled.div`
  display: flex;
  flex-direction: column;
  padding: 1.2rem 1.3rem;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 12px;
`;

const SampleHead = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const SampleTicker = styled.span`
  font-size: 0.9rem;
  font-weight: 700;
  color: #fff;
  font-family: ${C.mono};
`;

const SampleGrade = styled.span`
  padding: 0.1rem 0.5rem;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  color: ${({ $color }) => readableOn($color)};
  background: ${({ $color }) => $color};
`;

const SampleCategory = styled.span`
  margin-left: auto;
  padding: 0.14rem 0.6rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.55);
  white-space: nowrap;
`;

const SampleNameKo = styled.div`
  margin: 0.25rem 0 0.8rem;
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.6);
`;

const SampleSummary = styled.div`
  flex: 1;
  margin-bottom: 0.8rem;
  font-size: 0.86rem;
  line-height: 1.7;
  color: ${C.text};
  word-break: keep-all;
`;

const SampleReason = styled.div`
  padding-top: 0.75rem;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 0.8rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.5);
  word-break: keep-all;
  &::before {
    content: "근거 · ";
    color: ${C.greenDim};
  }
`;

const DisclaimerNote = styled.div`
  text-wrap: balance;
  margin-top: 1rem;
  font-size: 0.8rem;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
  word-break: keep-all;
`;

const AiPipelineSection = ({ data, onImgClick }) => (
  <Section id="ai">
    <CoreBlock core={data.core} />

    {data.samples?.length > 0 && (
      <MainShot>
        <BlockTitle>실제 분석 결과</BlockTitle>
        <SampleList>
          {data.samples.map((s) => (
            <SampleCard key={s.ticker}>
              <SampleHead>
                <SampleTicker>{s.ticker}</SampleTicker>
                <SampleGrade $color={s.color}>{s.grade}</SampleGrade>
                <SampleCategory>{s.category}</SampleCategory>
              </SampleHead>
              <SampleNameKo>{s.nameKo}</SampleNameKo>
              <SampleSummary>{s.summary}</SampleSummary>
              <SampleReason>{s.reason}</SampleReason>
            </SampleCard>
          ))}
        </SampleList>
        {data.sampleNote && <DisclaimerNote>※ {data.sampleNote}</DisclaimerNote>}
      </MainShot>
    )}

    <MoreToggle label="한도 운영 · 등급 체계">
      <ProseText m="0 0 1.5rem" size="0.88rem">
        {data.solution}
      </ProseText>
      <SubLabel>한도 운영 현황</SubLabel>
      <StatRow items={data.quota} />
      <SubLabel>등급 체계 - S ~ D</SubLabel>
      <GradeList>
        {data.grades.map((g) => (
          <GradeRow key={g.grade}>
            <GradeBadge $color={g.color}>{g.grade}</GradeBadge>
            <GradeDesc>{g.desc}</GradeDesc>
          </GradeRow>
        ))}
      </GradeList>
    </MoreToggle>

    {data.reuse && (
      <MoreToggle label={data.reuse.label}>
        <ProseText size="0.88rem" m="0 0 1.2rem">
          {data.reuse.desc}
        </ProseText>
        <div style={{ marginBottom: "1.2rem" }}>
          <ShotBox shot={data.reuse.screenshot} onImgClick={onImgClick} />
        </div>
      </MoreToggle>
    )}
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 실시간 SSE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const RealtimeSection = ({ data, onImgClick }) => (
  <Section id="realtime">
    <CoreBlock core={data.core} />

    {data.screenshots?.length > 0 && (
      <MainShot>
        <BlockTitle>대표 화면</BlockTitle>
        <TwoColGrid cols="1.75fr 1fr" gap="1rem" bp="900px" style={{ alignItems: "start" }}>
          {data.screenshots.map((s) => (
            <ShotBox key={s.src} shot={s} onImgClick={onImgClick} />
          ))}
        </TwoColGrid>
      </MainShot>
    )}

    <MoreToggle label="문제 · 해결 · 이벤트 종류">
      <IssueSolution issue={data.issue} solution={data.solution} />
      <SubLabel>이벤트 종류 - 통합 스트림 1개</SubLabel>
      <div style={{ marginBottom: "1.2rem" }}>
        <InfoTable name="통합 스트림" role="event · 발생 시점 · payload" rows={data.events} highlight />
      </div>
    </MoreToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 보안 및 운영
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const SecurityOpsSection = ({ data }) => (
  <Section id="security">
    <CoreBlock core={data.core} />

    <MoreToggle label="문제 · 해결 · 방어 레이어 · 서버에서 강제하는 항목">
      <IssueSolution issue={data.issue} solution={data.solution} />
      <SubLabel>방어 레이어</SubLabel>
      <FeatureCards items={data.features} mb="0" spanOdd />
      {data.items?.length > 0 && (
        <SecurityInlineBlock items={data.items} title="서버에서 강제하는 항목" spanOdd />
      )}
      <div style={{ height: "1.2rem" }} />
    </MoreToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 열정 포인트 (원장 설계)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const PointSystemSection = ({ data, onImgClick }) => {
  const [mainRow, ...examRows] = data.screens.earn.rows;
  return (
    <Section id="point">
      <CoreBlock core={data.core} />

      <MainShot>
        <BlockTitle>대표 화면</BlockTitle>
        <SubLabel>{data.screens.earn.title}</SubLabel>
        <ShotRow shots={mainRow} onImgClick={onImgClick} />
        <ShotGallery group={data.screens.rules} onImgClick={onImgClick} />
      </MainShot>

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
        <ShotGallery group={data.screens?.openGrant} onImgClick={onImgClick} />
        <ShotGallery group={data.screens?.wallet} onImgClick={onImgClick} />
        <ShotGallery group={data.screens?.recall} onImgClick={onImgClick} />
        <ShotGallery group={data.screens?.notify} onImgClick={onImgClick} />
        <ShotGallery group={data.screens?.amount} onImgClick={onImgClick} />
        <ShotGallery group={data.screens?.admin} onImgClick={onImgClick} />
      </MoreToggle>
    </Section>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 열정 포인트 (결제 사용)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 상태 칩 색 — [글자, 테두리, 배경] */
const TONES = {
  neutral: ["rgba(255,255,255,0.75)", "rgba(255,255,255,0.14)", "rgba(255,255,255,0.03)"],
  orange: ["rgba(255,170,80,0.9)", "rgba(255,160,60,0.35)", "rgba(255,160,60,0.06)"],
  green: ["rgba(0,242,96,0.85)", "rgba(0,242,96,0.3)", "rgba(0,242,96,0.05)"],
  blue: ["rgba(130,170,255,0.9)", "rgba(100,160,255,0.35)", "rgba(100,160,255,0.06)"],
  purple: ["rgba(200,150,255,0.85)", "rgba(190,120,255,0.35)", "rgba(190,120,255,0.06)"],
  red: ["rgba(255,110,110,0.85)", "rgba(255,80,80,0.35)", "rgba(255,80,80,0.06)"],
  dim: ["rgba(255,255,255,0.55)", "rgba(255,255,255,0.1)", "transparent"],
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
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 1px;
  padding: 0.28rem 0.6rem;
  border-radius: 6px;
  white-space: nowrap;
  color: ${({ $tone }) => TONES[$tone][0]};
  border: 1px solid ${({ $tone }) => TONES[$tone][1]};
  background: ${({ $tone }) => TONES[$tone][2]};
`;

/* 전이 조건 — 데스크톱은 글자 아래 →, 휴대폰은 ↓ 옆에 글자 */
const StateEdge = styled.span`
  text-wrap: balance;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  max-width: 9rem;
  /* 화살표 위 전이 조건 — 9.3px라 한글이 뭉개져 보여 한 단계 키움 */
  font-size: 0.66rem;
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
    font-size: 0.62rem;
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
  font-size: 0.66rem;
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
  font-size: 0.66rem;
  font-weight: 600;
  color: rgba(0, 242, 96, 0.6);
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
  font-size: 0.66rem;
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
  font-size: 0.62rem;
  font-weight: 400;
  letter-spacing: 1.5px;
  color: ${({ $used }) => ($used ? "rgba(255,255,255,0.5)" : "rgba(0,242,96,0.6)")};
`;

const FifoFoot = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.4rem 1rem;
  padding: 0.75rem 1.2rem;
  font-size: 0.68rem;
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
      .map((lot) => [`적립 ${lot.id}`, course, pts(lot.take[ci])]),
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
                  적립 {lot.id} · {lot.date}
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
    <CoreBlock core={data.core} />

    <MainShot>
      <BlockTitle>대표 화면</BlockTitle>
      <ShotGallery group={data.screens?.checkout} onImgClick={onImgClick} />
    </MainShot>

    <MoreToggle label="결제 3단계 · 먼저 받은 포인트부터 차감">
      <SubLabel>{"잡아 두고, 확정하거나 돌려줌 - 결제\u00a0한\u00a0번의\u00a03단계"}</SubLabel>
      <BadgeCards items={data.phases} />
      <SubLabel>먼저 받은 포인트부터 - 과정별로 나눈 뒤 차감</SubLabel>
      <ProseText m="0 0 1rem" size="0.84rem">
        {data.fifo.intro}
      </ProseText>
      <FifoExample data={data.fifo} />
    </MoreToggle>

    <MoreToggle label="관리자 화면 · 결제 상태 8종">
      <ShotGallery group={data.screens?.admin} onImgClick={onImgClick} />
      <SubLabel>결제 상태 8종</SubLabel>
      <ProseText m="0 0 1rem" size="0.84rem">
        {data.states.intro}
      </ProseText>
      <PayStateMap lanes={data.states.lanes} legend={data.states.legend} />
      <ShotGallery group={data.screens?.setting} onImgClick={onImgClick} />
      <div style={{ height: "1.2rem" }} />
    </MoreToggle>
  </Section>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   섹션 — 열정 포인트 (4개 교육원 이식 · 오픈)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const OrgNote = styled.div`
  margin-top: 0.4rem;
  font-size: 0.76rem;
  color: rgba(255, 255, 255, 0.6);
`;

const PointRolloutSection = ({ data, onImgClick }) => (
  <Section id="rollout">
    <CoreBlock core={data.core} />

    <MainShot>
      <BlockTitle>대표 화면</BlockTitle>
      <ShotGallery group={data.screens?.openBatch} onImgClick={onImgClick} />
    </MainShot>

    <MoreToggle label="문제 · 해결 · 이식 순서 · 설계 자세히">
      <IssueSolution issue={data.issue} solution={data.solution} />
      <SubLabel>이식 순서 - 한 곳에서 만들어 세 곳으로</SubLabel>
      <OrgThemeGrid>
        {data.sites.map((site, i) => (
          <OrgThemeCard key={site.name}>
            <OrgKey $color={site.color}>{String(i + 1).padStart(2, "0")}</OrgKey>
            <OrgName>{site.name}</OrgName>
            <OrgNote>{site.note}</OrgNote>
          </OrgThemeCard>
        ))}
      </OrgThemeGrid>
      <SubLabel>핵심 설계 자세히</SubLabel>
      <FeatureCards items={data.strategy} mb="1.2rem" spanOdd />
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
          onImgClick={openLightbox}
        />
      );
    case "stack":
      return (
        <StackTimelineSection
          capabilities={project.capabilities}
          coreTech={project.coreTech}
          coreTechExtra={project.coreTechExtra}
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
  padding: 2.2rem 2.4rem;
  text-align: left;
  font: inherit;
  color: inherit;
  background: ${C.bgCard};
  border: 1px solid ${C.border};
  border-radius: 20px;
  cursor: pointer;
  transition: border-color 0.25s;
  &:hover {
    border-color: ${C.greenBorder};
  }
  &:focus-visible {
    outline: 1px solid ${C.green};
    outline-offset: 2px;
  }
  @media (max-width: 768px) {
    width: calc(100% - 2.5rem);
    margin-bottom: 3.5rem;
    padding: 1.8rem 1.5rem;
  }
`;

const NextLabel = styled.div`
  margin-bottom: 0.8rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 2px;
  color: ${C.greenDim};
`;

const NextTitle = styled.div`
  text-wrap: balance;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.5px;
  color: #fff;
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
  font-size: 0.9rem;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.55);
  word-break: keep-all;
`;

const NextSectionMeta = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 1.5px;
  color: rgba(255, 255, 255, 0.6);
`;

const NextSectionName = styled.span`
  display: block;
  margin-top: 0.35rem;
  font-size: 1.05rem;
  font-weight: 600;
  color: #fff;
  transition: color 0.2s;
`;

/* 탭 맨 아래 — 다음 탭으로 넘어가는 버튼 (마지막 탭에서는 다음 프로젝트 카드로 바뀐다) */
const NextSectionBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  margin-top: 2.4rem;
  padding: 1.5rem 0.25rem;
  font: inherit;
  text-align: left;
  color: inherit;
  background: transparent;
  border: none;
  border-top: 1px solid ${C.border};
  cursor: pointer;
  &:hover ${NextSectionName} {
    color: ${C.green};
  }
  &:focus-visible {
    outline: 1px solid ${C.green};
    outline-offset: 2px;
  }
`;

const NextSectionArrow = styled.span`
  font-size: 1.3rem;
  color: ${C.green};
  transition: transform 0.2s;
  ${NextSectionBtn}:hover & {
    transform: translateX(4px);
  }
`;

/* 탭을 처음 열 때 · 자세히 보기를 처음 펼칠 때 멈칫하던 원인은 새 글자들의 모양을 처음 계산하는
   레이아웃 비용이었다 (두 번째부터는 레이아웃이 10분의 1 아래로 줄어든다).
   화면이 한가할 때 탭 내용을 화면 밖에 미리 그려 두면, 실제로 누를 때는 두 번째처럼 바로 바뀐다.
   - 순서: 지금 탭의 접힌 내용부터(다음에 누를 가능성이 가장 큼) → 나머지 탭
   - 한 번에 다 그리면 그 순간이 길어지니, 탭 하나 · 접기 하나씩 한가한 틈마다 나눠 그린다
   - 화면 밖 · 보이지 않음 · inert라 클릭 · 초점 · 화면 읽기에 잡히지 않는다
   - 이미지는 lazy라 화면 밖에서는 내려받지 않는다. 다 끝나면 상자를 지운다 */
const PrewarmBox = styled.div`
  position: absolute;
  top: 0;
  left: -10000px;
  width: min(1040px, 100vw);
  visibility: hidden;
  pointer-events: none;
  contain: layout paint style;
`;

const noop = () => {};

const Prewarm = ({ project, items, activeSection }) => {
  // 처음 화면의 탭을 맨 앞에 두고 순서를 고정한다 (도중에 탭을 바꿔도 순서는 그대로)
  const [order] = useState(() => [
    ...items.filter((n) => n.id === activeSection),
    ...items.filter((n) => n.id !== activeSection),
  ]);
  const [index, setIndex] = useState(-1);
  const boxRef = useRef(null);

  useEffect(() => {
    if (index >= order.length) return;
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    // 방금 그린 탭의 접힌 내용을 한가한 틈마다 하나씩 켠 뒤 다음 탭으로
    const bodies = [...(boxRef.current?.querySelectorAll("[data-toggle-body]") ?? [])];
    let handle;
    const next = () => {
      const body = bodies.shift();
      if (body) {
        body.setAttribute("data-warm", "");
        handle = idle(next, { timeout: 2000 });
      } else {
        // 급하지 않은 일 — 그리는 도중 사용자가 누르면 그 처리가 먼저다
        startTransition(() => setIndex((i) => i + 1));
      }
    };
    handle = idle(next, { timeout: 2000 });
    return () => cancel(handle);
  }, [index, order.length]);

  const item = order[index];
  if (!item) return null;
  return (
    <PrewarmContext.Provider value={true}>
      <PrewarmBox ref={boxRef} aria-hidden="true" inert>
        <SectionHead title={item.label} desc={item.desc} />
        <SectionContent sectionId={item.id} project={project} openLightbox={noop} onSelect={noop} />
        {project.lessons?.[item.id] && <SectionLessons items={project.lessons[item.id]} />}
      </PrewarmBox>
    </PrewarmContext.Provider>
  );
};

/* styled-components v6는 처음 보는 prop도 DOM 태그에 그대로 넘긴다.
   여백 · 크기처럼 스타일에만 쓰는 prop은 DOM 태그로 넘기지 않는다 (콘솔 경고 방지) */
const STYLE_ONLY_PROPS = new Set(["mb", "m", "p", "h", "size", "cols", "gap", "bp", "accent", "variant"]);
const forwardProp = (prop, target) =>
  typeof target !== "string" || !STYLE_ONLY_PROPS.has(prop);

/* 프로젝트가 바뀌면 탭 · 라이트박스 상태를 처음부터 다시 잡도록 id를 key로 준다 */
const ProjectDetail = () => {
  const { id } = useParams();
  return (
    <StyleSheetManager shouldForwardProp={forwardProp}>
      <ProjectDetailView key={id} id={id} />
    </StyleSheetManager>
  );
};

const ProjectDetailView = ({ id, warm = false }) => {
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
  const navRef = useRef(null);
  const headRef = useRef(null);
  const focusHeadNext = useRef(false);

  // 탭 본문의 '·' · 줄표가 줄 끝에 걸리면 감춤 — 맨 위 소개 문구는 이 밖이라 그대로
  useHideLineEndSeps(panelRef, !warm);

  const activeIndex = availableNavItems.findIndex((n) => n.id === activeSection);
  const isLastSection = activeIndex === availableNavItems.length - 1;
  const nextSection = isLastSection ? null : availableNavItems[activeIndex + 1];

  // 맨 위 브라우저 창 이미지 — 누르면 Overview 대표 화면 원본을 크게 연다
  const heroShot = project?.overview?.cover?.rows?.[0]?.[0];

  // 그 원본은 맨 위 캡처와 다른 파일이라, 누른 뒤에 받기 시작하면 배경만 먼저 까맣게 덮였다가
  // 이미지가 뒤늦게 튀어나왔다(마우스를 올려 미리 받을 수 없는 휴대폰에서 특히).
  // 페이지가 자리 잡은 뒤 한가할 때 한 장만 미리 받아 둔다 — 데이터 절약 모드면 받지 않는다
  useEffect(() => {
    if (warm || !heroShot?.src || navigator.connection?.saveData) return;
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 1500));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    const handle = idle(() => preloadImage(heroShot.src), { timeout: 4000 });
    return () => cancel(handle);
  }, [warm, heroShot?.src]);

  const handleSelect = useCallback((sectionId) => {
    setActiveSection(sectionId);
    // 지금 보는 탭을 주소에도 남긴다 — 새로고침 · 링크 공유 때 같은 탭이 열린다 (기록은 쌓지 않음)
    const url = new URL(window.location.href);
    if (sectionId === "metrics") url.searchParams.delete("tab");
    else url.searchParams.set("tab", sectionId);
    window.history.replaceState(window.history.state, "", url);
    // 본문 아래쪽에서 탭을 바꾸면 새 탭의 처음부터 보이도록 패널 상단으로 바로 이동
    // (부드러운 스크롤은 0.5초 가까이 걸려 클릭 반응이 늦게 느껴짐)
    // 위에 붙어 있는 탭 막대 높이만큼 덜 올려야 새 제목이 막대에 가려지지 않는다
    const panel = panelRef.current;
    if (!panel) return;
    const top = panel.getBoundingClientRect().top - (navRef.current?.offsetHeight ?? 0);
    if (top < 0) {
      window.scrollTo({ top: window.scrollY + top });
    }
  }, []);

  // 본문 안의 버튼(NEXT · TOP 3 카드)은 탭이 바뀌면 사라지므로, 키보드 초점을 새 탭 제목으로 넘긴다
  const selectFromContent = useCallback(
    (sectionId) => {
      focusHeadNext.current = true;
      handleSelect(sectionId);
    },
    [handleSelect],
  );
  useEffect(() => {
    if (!focusHeadNext.current) return;
    focusHeadNext.current = false;
    headRef.current?.focus({ preventScroll: true });
  }, [activeSection]);

  // 누른 캡처(origin)도 같이 받는다 — 확대 창이 그 자리에서 커지고, 닫으면 그 자리로 돌아간다
  // extra: 대표 화면처럼 캡처가 원본의 일부일 때 원본 크기(size)와 잘라 낸 위치(crop)
  const openLightbox = useCallback((src, caption, origin, extra) => {
    const thumb = origin?.querySelector?.("img") ?? null;
    const size =
      extra?.size ?? (thumb?.naturalWidth ? [thumb.naturalWidth, thumb.naturalHeight] : null);
    setLightbox((prev) => ({
      key: (prev?.key ?? 0) + 1,
      src,
      caption,
      thumb,
      size,
      crop: extra?.crop ?? null,
    }));
  }, []);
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
              fontWeight: 700,
              color: "#fff",
              marginBottom: "1rem",
            }}
          >
            404
          </div>
          <div style={{ color: C.textDim, marginBottom: "2rem" }}>
            없는 프로젝트 주소
          </div>
          <button
            type="button"
            onClick={() => navigate("/")}
            style={{
              font: "inherit",
              fontSize: "0.9rem",
              background: "none",
              border: `1px solid rgba(255,255,255,0.2)`,
              borderRadius: "999px",
              color: "#fff",
              padding: "0.7rem 1.8rem",
              cursor: "pointer",
            }}
          >
            목록으로
          </button>
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      {lightbox && (
        <Lightbox
          key={lightbox.key}
          src={lightbox.src}
          caption={lightbox.caption}
          thumb={lightbox.thumb}
          size={lightbox.size}
          crop={lightbox.crop}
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
        <HeroCard>
          <HeroIntro>
            <HeroMeta>
              <span>{project.heroNote ?? "재직 중 작업"}</span>
              <span>{project.period}</span>
            </HeroMeta>
            <HeroTitle>{project.title}</HeroTitle>
            <HeroSubtitle>{typeset(project.tagline)}</HeroSubtitle>
            {project.highlight && <HeroHighlight>{typeset(project.highlight)}</HeroHighlight>}
            <HeroChips>
              {project.stack.map((s) => (
                <HeroChip key={s}>{s}</HeroChip>
              ))}
            </HeroChips>
            {project.live && (
              <HeroLiveLink href={project.live} target="_blank" rel="noreferrer noopener">
                {project.live.replace(/^https?:\/\//, "")}
              </HeroLiveLink>
            )}
          </HeroIntro>
          <BrowserFrame>
            <BrowserBar>
              <i>
                <b />
                <b />
                <b />
              </i>
              <span>{project.live ? project.live.replace(/^https?:\/\//, "") : project.title}</span>
            </BrowserBar>
            {heroShot ? (
              <ImgClickWrap
                onClick={(e) =>
                  openLightbox(heroShot.src, heroShot.caption, e.currentTarget, {
                    size: heroShot.size,
                    crop: project.imgCrop,
                  })
                }
                onPointerEnter={() => preloadImage(heroShot.src)}
                onPointerDown={() => preloadImage(heroShot.src)}
                onFocus={() => preloadImage(heroShot.src)}
                aria-label="대표 화면 크게 보기"
              >
                <BrowserShot src={project.img} alt={`${project.title} 대표 화면`} />
              </ImgClickWrap>
            ) : (
              <BrowserShot src={project.img} alt={`${project.title} 대표 화면`} />
            )}
          </BrowserFrame>
        </HeroCard>
      </Hero>


      <PageSideNav
        activeSection={activeSection}
        onSelect={handleSelect}
        items={availableNavItems}
        navRef={navRef}
      />
      <PanelLayout ref={panelRef}>
        <ContentPanel>
          <AnimatedContent key={activeSection}>
            <SectionHead
              ref={headRef}
              title={availableNavItems[activeIndex]?.label}
              desc={availableNavItems[activeIndex]?.desc}
            />
            <SectionContent
              sectionId={activeSection}
              project={project}
              openLightbox={openLightbox}
              onSelect={selectFromContent}
            />
            {project.lessons?.[activeSection] && (
              <SectionLessons items={project.lessons[activeSection]} />
            )}
            {nextSection && (
              <NextSectionBtn
                type="button"
                onClick={() => selectFromContent(nextSection.id)}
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

      {/* 맨 위로 올리는 건 App의 ScrollManager가 새 페이지를 그린 직후에 한다.
          여기서 먼저 올리면 지금 프로젝트의 맨 위가 한 번 비쳤다가 바뀌었다 */}
      {nextProject && isLastSection && (
        <NextProject
          type="button"
          onClick={() => navigate(`/projects/${nextProject.id}`)}
        >
          <NextLabel>NEXT PROJECT</NextLabel>
          <NextTitle>{nextProject.title}</NextTitle>
          <NextDesc>{nextProject.tagline}</NextDesc>
        </NextProject>
      )}

      {!warm && (
        <Prewarm project={project} items={availableNavItems} activeSection={activeSection} />
      )}
    </Wrapper>
  );
};

/* 홈이 한가할 때 화면 밖에 한 번 그려 둘 상세 첫 화면 — components/common/Warmup이 쓴다
   그 안의 미리 그리기(Prewarm)는 끈다. 다른 탭까지 홈에서 그리면 홈이 무거워진다 */
export const ProjectWarmup = ({ id }) => (
  <StyleSheetManager shouldForwardProp={forwardProp}>
    <ProjectDetailView id={id} warm />
  </StyleSheetManager>
);

export default ProjectDetail;
