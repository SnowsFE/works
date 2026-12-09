import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { FaExternalLinkAlt, FaTimes } from "react-icons/fa";
import { lockScroll, unlockScroll } from "./scrollLock";
import { prefersReducedMotion } from "./flip";

/* ===============================================================
   연락처 모달

   - 세 개의 체인 밴드가 화면을 가로질러 슬라이드 인
   - 카드가 낙하하며 바닥 충격을 시뮬레이션
   - 충격 순간(1.3s)에 프로필 이미지 & 네온 파티클 동기화
================================================================ */

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   오버레이 — 디밍 페이드인
   배경이 92% 검정이라 뒤 흐림(blur 0 → 12px)은 눈에 안 보이는데,
   흐림 정도를 매 프레임 바꾸며 화면 전체를 다시 그려 열릴 때 버벅였다 → 투명도만 움직인다
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const dimOverlay = keyframes`
  0%   { opacity: 0; }
  100% { opacity: 1; }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   체인 슬라이드 인 — 3개 밴드의 진입 방향

   chain1 · chain3 : 왼쪽에서 진입, 미세 기울기 적용
   chain2          : 오른쪽에서 진입, 중앙 강조 밴드
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const chain1 = keyframes`
  0%   { transform: translateX(-160vw) rotate(-4deg); opacity: 0; }
  100% { transform: translateX(0)      rotate(-5deg); opacity: 1; }
`;

const chain2 = keyframes`
  0%   { transform: translateX(160vw); opacity: 0; }
  100% { transform: translateX(0);     opacity: 1; }
`;

const chain3 = keyframes`
  0%   { transform: translateX(160vw)  rotate(4deg); opacity: 0; }
  100% { transform: translateX(0)      rotate(5deg); opacity: 1; }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   마퀴 스크롤 — 텍스트 무한 루프 방향

   scrollLeft  : 첫 번째·세 번째 밴드 (→ 왼쪽으로 이동)
   scrollRight : 두 번째 밴드 (← 오른쪽으로 이동, 역방향)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const scrollLeft = keyframes`
  0%   { transform: translateX(0);    }
  100% { transform: translateX(-50%); }
`;

const scrollRight = keyframes`
  0%   { transform: translateX(-50%); }
  100% { transform: translateX(0);    }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   충격 애니메이션 — 충격 시퀀스 (물리 동기화)

   타임라인:
     0.8s  → 카드 낙하 시작  (impactCardPop)
     1.3s  → 충격 지점       (50% keyframe)
     1.3s  → 파티클 폭발     (dustExplosion)
     1.3s  → 프로필 솟구침   (profilePop)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * 카드 낙하 & 바운스
 * 50% 지점에서 살짝 눌리며 충격을 표현,
 * 이후 오버슈트 → 최종 안착
 * 그림자(box-shadow)를 키프레임에서 바꾸면 매 프레임 큰 번짐 그림자를 새로 그려야 해서,
 * 충격 빛은 아래 impactGlow 레이어의 투명도로 옮겼다
 */
const impactCardPop = keyframes`
  0% {
    opacity: 0;
    transform: scale(1.4) translateY(-50px);
    filter: brightness(2) blur(10px);
  }
  50% {
    /* 충격 지점 — 카드가 바닥을 찍는 순간 */
    opacity: 1;
    transform: scale(0.95) translateY(10px);
    filter: brightness(1.5) blur(0px);
  }
  75% {
    /* 반동 오버슈트 */
    transform: scale(1.02) translateY(-5px);
  }
  100% {
    /* 최종 안착 */
    opacity: 1;
    transform: scale(1) translateY(0);
    filter: brightness(1);
  }
`;

/** 충격 순간 카드 둘레의 네온 빛 — 미리 그려 둔 그림자 레이어를 켰다 끈다 */
const impactGlow = keyframes`
  0%   { opacity: 0; }
  50%  { opacity: 1; }
  75%  { opacity: 0.6; }
  100% { opacity: 0; }
`;

/**
 * 네온 파티클 폭발
 * box-shadow 다중 레이어로 8방향 파티클을 시뮬레이션,
 * 퍼져나가며 투명도 0으로 사라짐
 */
const dustExplosion = keyframes`
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.1);
    box-shadow:
      0 0 0 0px #00f296, 0 0 0 0px #00f296,
      0 0 0 0px #00f296, 0 0 0 0px #00f296,
      0 0 0 0px #00f296, 0 0 0 0px #00f296,
      0 0 0 0px #00f296, 0 0 0 0px #00f296;
  }
  30% {
    /* 파티클이 최대로 퍼진 순간 */
    opacity: 1;
    box-shadow:
      -70px  -70px 4px 2px #00f296,   70px  -50px 6px 1px #00f296,
      -60px   80px 5px 3px #00f296,   80px   70px 4px 2px #00f296,
        0px -100px 6px 2px #00f296,  -90px    0px 4px 1px #00f296,
      100px   20px 7px 2px #00f296,   30px   90px 5px 3px #00f296;
  }
  100% {
    /* 파티클 소멸 */
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.6);
    box-shadow:
      -140px -140px 20px -2px rgba(0,242,150,0),  140px -100px 20px -2px rgba(0,242,150,0),
       -120px 160px 20px -2px rgba(0,242,150,0),  160px  140px 20px -2px rgba(0,242,150,0),
          0px -200px 20px -2px rgba(0,242,150,0), -180px   0px 20px -2px rgba(0,242,150,0),
        200px   30px 20px -2px rgba(0,242,150,0),   50px  180px 20px -2px rgba(0,242,150,0);
  }
`;

/**
 * 프로필 이미지 솟구침
 * 카드 충격의 반동으로 튀어오르는 느낌,
 * 회전 없이 수직 바운스만 적용
 */
const profilePop = keyframes`
  0% {
    opacity: 0;
    transform: scale(0.4) translateY(40px);
  }
  50% {
    /* 카드 충격 반동으로 솟구치는 정점 */
    opacity: 1;
    transform: scale(1.15) translateY(-15px);
  }
  75% {
    /* 오버슈트 후 살짝 내려앉음 */
    transform: scale(0.95) translateY(5px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   글리치 — 이름 텍스트 사이버 글리치 루프
   주기적으로 RGB 채널을 분리해 글리치 효과를 연출
   글자 그림자(text-shadow)를 키프레임에서 바꾸면 모달이 열려 있는 내내 매 프레임 다시 그려서,
   빨강 · 파랑 글자 사본을 투명도 · 위치로만 움직인다
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const glitchJitter = keyframes`
  0%, 90%, 100% { transform: translate(0); }
  91%           { transform: translate(-2px, 0); }
  93%           { transform: translate(2px, 0); }
`;

const glitchRed = keyframes`
  0%, 90%, 100% { opacity: 0; transform: translate(0); }
  91%           { opacity: 1; transform: translate(-3px, 0); }
  93%           { opacity: 1; transform: translate(3px, 0); }
`;

const glitchBlue = keyframes`
  0%, 90%, 100% { opacity: 0; transform: translate(0); }
  91%           { opacity: 1; transform: translate(3px, 0); }
  93%           { opacity: 1; transform: translate(-3px, 0); }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   스타일 컴포넌트 — 레이아웃 및 UI 구성 요소
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/** 전체 화면을 덮는 반투명 블러 오버레이 */
const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 999;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  /* 흐림을 뺀 만큼 조금 더 어둡게 — 뒤 페이지 글자가 또렷하게 비치지 않는다 */
  background: rgba(0, 0, 0, 0.96);
  animation: ${dimOverlay} 0.6s ease forwards;
`;

/** 카드와 체인을 담는 3D 퍼스펙티브 무대 */
const Stage = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  perspective: 1000px;
`;

/** 세 밴드 공통 베이스 — 화면 너비보다 넓게 배치해 기울기 여백 확보 */
const MarqueeBase = styled.div`
  position: absolute;
  width: 170vw;
  left: -35vw;
  padding: 1rem 0;
  white-space: nowrap;
  overflow: hidden;
  z-index: 1;
  pointer-events: none; /* 마우스 이벤트 차단 */
`;

/** 첫 번째 밴드 — 상단, 녹색 배경, 왼쪽에서 진입 */
const MarqueeChain1 = styled(MarqueeBase)`
  top: 22%;
  background: ${({ theme }) => theme.colors?.primary || "#00f296"};
  box-shadow: 0 10px 50px rgba(0, 242, 96, 0.45);
  animation: ${chain1} 1.25s cubic-bezier(0.16, 1, 0.3, 1) both;
`;

/** 두 번째 밴드 — 중앙, 다크 배경 + 녹색 테두리, 오른쪽에서 진입 (0.18s 딜레이) */
const MarqueeChain2 = styled(MarqueeBase)`
  top: 44%;
  background: #0a0a0a;
  border-top: 2px solid ${({ theme }) => theme.colors?.primary || "#00f296"};
  border-bottom: 2px solid ${({ theme }) => theme.colors?.primary || "#00f296"};
  box-shadow: 0 0 40px rgba(0, 242, 96, 0.25);
  animation: ${chain2} 1.25s cubic-bezier(0.16, 1, 0.3, 1) 0.18s both;
`;

/** 세 번째 밴드 — 하단, 녹색 배경, 왼쪽에서 진입 (0.36s 딜레이) */
const MarqueeChain3 = styled(MarqueeBase)`
  top: 66%;
  background: ${({ theme }) => theme.colors?.primary || "#00f296"};
  box-shadow: 0 -10px 50px rgba(0, 242, 96, 0.45);
  animation: ${chain3} 1.25s cubic-bezier(0.16, 1, 0.3, 1) 0.36s both;
`;

/** 왼쪽 방향 스크롤 트랙 — 체인 입장(~1s)이 끝난 뒤 흐르기 시작
 *  전에는 1초 타이머로 상태를 바꿔 다시 그렸는데, 그 순간 새 CSS 규칙을 넣느라 입장 애니메이션 중간에 멈칫했다.
 *  애니메이션 지연(1s)으로 같은 동작을 CSS만으로 한다 */
const TrackLeft = styled.div`
  display: inline-block;
  animation: ${scrollLeft} 26s linear 1s infinite;
`;

/** 오른쪽 방향 스크롤 트랙 */
const TrackRight = styled.div`
  display: inline-block;
  animation: ${scrollRight} 26s linear 1s infinite;
`;

/** 다크 밴드용 검은색 텍스트 아이템 */
const TextDark = styled.span`
  font-size: 4rem;
  font-weight: 900;
  margin-right: 3rem;
  letter-spacing: 2px;
  color: #000;
`;

/** 라이트 밴드용 녹색 텍스트 아이템 */
const TextGreen = styled.span`
  font-size: 4rem;
  font-weight: 900;
  margin-right: 3rem;
  letter-spacing: 2px;
  color: ${({ theme }) => theme.colors?.primary || "#00f296"};
`;

/** 메인 정보 카드 — 0.8s 딜레이 후 낙하 애니메이션 재생
 *  배경이 97% 불투명이라 뒤 흐림(backdrop-filter)은 보이지 않아 뺐다 */
const Card = styled.div`
  text-wrap: balance;
  background: rgba(10, 10, 10, 0.97);
  width: 100%;
  max-width: 420px;
  border-radius: 28px;
  border: 2px solid ${({ theme }) => theme.colors?.primary || "#00f296"};
  padding: 40px;
  position: relative;
  text-align: center;
  z-index: 10;
  box-shadow:
    0 40px 80px rgba(0, 0, 0, 0.95),
    0 0 80px rgba(0, 242, 96, 0.18);
  animation: ${impactCardPop} 1s cubic-bezier(0.2, 0, 0.2, 1) 0.8s both;

  /* 충격 순간의 강한 네온 빛 — 그림자는 한 번만 그려 두고 투명도만 바꾼다 */
  &::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: 0 0 120px rgba(0, 242, 96, 1);
    opacity: 0;
    pointer-events: none;
    z-index: -1;
    animation: ${impactGlow} 1s cubic-bezier(0.2, 0, 0.2, 1) 0.8s both;
  }
  /* 휴대폰 — 화면 양끝에 붙지 않게 여백 확보 */
  @media (max-width: 480px) {
    width: calc(100% - 2rem);
    padding: 32px 24px;
    border-radius: 22px;
  }
`;

/** 우측 상단 닫기 버튼 — hover 시 90° 회전 */
const CloseBtn = styled.button`
  position: absolute;
  top: 16px;
  right: 20px;
  background: none;
  border: none;
  color: #777;
  font-size: 1.5rem;
  cursor: pointer;
  transition:
    color 0.3s ease,
    transform 0.3s ease;

  &:hover {
    color: ${({ theme }) => theme.colors?.primary || "#00f296"};
    transform: rotate(90deg) scale(1.15);
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors?.primary || "#00f296"};
    outline-offset: 2px;
    border-radius: 50%;
  }
`;

/**
 * 프로필 이미지 래퍼
 * ::after 가상 요소로 네온 파티클 폭발 연출
 * (1.3s — 카드 충격 순간에 정확히 동기화)
 */
const ProfileWrapper = styled.div`
  position: relative;
  width: 110px;
  height: 110px;
  margin: 0 auto 20px auto;

  &::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    animation: ${dustExplosion} 0.8s ease-out 1.3s both;
    pointer-events: none;
    z-index: 1;
  }
`;

/** 프로필 이미지 — 1.3s에 카드 반동에 맞춰 수직 솟구침
 *  처음 열 때 받아 온 사진의 해독이 애니메이션 프레임을 붙잡지 않도록 비동기로 해독 */
const ProfileImg = styled.img.attrs({ decoding: "async" })`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 3px solid ${({ theme }) => theme.colors?.primary || "#00f296"};
  box-shadow: 0 0 25px rgba(0, 242, 96, 0.5);
  position: relative;
  z-index: 2;
  animation: ${profilePop} 0.6s cubic-bezier(0.17, 0.67, 0.83, 1) 1.3s both;
`;

/** 이름 텍스트 — 4초 주기 글리치 루프 (빨강 · 파랑 사본은 장식이라 화면 읽기에서 뺀다) */
const Name = styled.h3`
  position: relative;
  z-index: 0;
  font-size: 2rem;
  color: #fff;
  margin-bottom: 12px;
  text-shadow:
    0 0 8px #00f296,
    0 0 20px #00f296;
  animation: ${glitchJitter} 4s infinite;
  font-style: italic;
  font-weight: 900;

  &::before,
  &::after {
    content: attr(data-text);
    content: attr(data-text) / "";
    position: absolute;
    inset: 0;
    z-index: -1;
    opacity: 0;
    text-shadow: none;
    pointer-events: none;
  }
  &::before {
    color: #ff0044;
    animation: ${glitchRed} 4s infinite;
  }
  &::after {
    color: #0044ff;
    animation: ${glitchBlue} 4s infinite;
  }
`;

/** 소개 문구 */
const Bio = styled.p`
  color: #aaa;
  line-height: 1.6;
  margin-bottom: 32px;
  font-size: 1rem;
`;

/** GitHub 방문 CTA 버튼 — hover 시 부유 효과 */
const VisitButton = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: ${({ theme }) => theme.colors?.primary || "#00f296"};
  color: #000;
  padding: 16px 36px;
  border-radius: 50px;
  font-weight: 900;
  font-size: 1.1rem;
  text-decoration: none;
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-4px) scale(1.05);
    box-shadow: 0 15px 35px rgba(0, 242, 96, 0.5);
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ContactModal — 메인 컴포넌트

   Props:
     onClose  : 모달 닫기 핸들러 (바깥 클릭 · 닫기 버튼 · ESC)

   열려 있는 동안 뒤 페이지는 스크롤되지 않고, 닫으면 Contact 버튼으로 초점이 돌아간다
   닫을 때는 장면 전체가 살짝 작아지며 흐려진 뒤에 사라진다 — 열 때와 달리 한 번에 툭 꺼지지 않게
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const ContactModal = ({ onClose }) => {
  const closeRef = useRef(null);
  const overlayRef = useRef(null);
  const [closing, setClosing] = useState(false);
  const requestClose = useCallback(() => setClosing(true), []);

  useEffect(() => {
    const opener = document.activeElement;
    const onKey = (e) => {
      if (e.key === "Escape") requestClose();
    };
    document.addEventListener("keydown", onKey);
    lockScroll();
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      unlockScroll();
      opener?.focus?.({ preventScroll: true });
    };
  }, [requestClose]);

  // 카드 · 밴드가 먼저 작아지며 사라지고, 어두운 배경은 조금 늦게 걷힌다 —
  // 함께 흐려지면 반투명해진 카드 너머로 뒤 페이지 글자가 비쳐 지저분했다.
  // 열리는 도중에 닫아도 지금 밝기에서 이어서 흐려진다
  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    if (!closing || !overlay) return;
    if (prefersReducedMotion()) {
      onClose();
      return;
    }
    // 첫 자식이 밴드 셋과 카드를 담은 무대(Stage)
    const leave = overlay.firstElementChild?.animate(
      { opacity: [1, 0], transform: ["scale(1)", "scale(0.96)"] },
      { duration: 220, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
    );
    const from = getComputedStyle(overlay).opacity;
    const fade = overlay.animate(
      { opacity: [from, 0] },
      { duration: 240, delay: 80, easing: "ease-in-out", fill: "forwards" },
    );
    fade.finished.then(onClose, () => {});
    return () => {
      fade.cancel();
      leave?.cancel();
    };
  }, [closing, onClose]);

  return (
    /* 카드 바깥(밴드 포함)을 누르면 닫힌다 — 전에는 무대가 클릭을 막아 바깥을 눌러도 안 닫혔다 */
    <Overlay
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="연락처"
      onClick={requestClose}
    >
      <ContactScene closeRef={closeRef} onClose={requestClose} />
    </Overlay>
  );
};

/* 밴드 셋과 카드 — 창(ContactModal)과 홈의 미리 그리기(ContactWarmup)가 같이 쓴다 */
const ContactScene = ({ closeRef, onClose, warm = false }) => (
  <Stage>
    {/* ── 상단 밴드: 검은 텍스트, 왼쪽 스크롤 ── */}
    <MarqueeChain1 aria-hidden="true">
      <TrackLeft>
        {DARK_ITEMS.map((t, i) => (
          <TextDark key={i}>{t}</TextDark>
        ))}
      </TrackLeft>
    </MarqueeChain1>

    {/* ── 중앙 밴드: 녹색 텍스트, 오른쪽 스크롤 ── */}
    <MarqueeChain2 aria-hidden="true">
      <TrackRight>
        {GREEN_ITEMS.map((t, i) => (
          <TextGreen key={i}>{t}</TextGreen>
        ))}
      </TrackRight>
    </MarqueeChain2>

    {/* ── 하단 밴드: 검은 텍스트, 왼쪽 스크롤 ── */}
    <MarqueeChain3 aria-hidden="true">
      <TrackLeft>
        {DARK_ITEMS.map((t, i) => (
          <TextDark key={i}>{t}</TextDark>
        ))}
      </TrackLeft>
    </MarqueeChain3>

    {/* ── 메인 카드 (클릭 이벤트 버블링 차단) ── */}
    <Card onClick={(e) => e.stopPropagation()}>
      {/* 닫기 버튼 */}
      <CloseBtn ref={closeRef} type="button" aria-label="닫기" onClick={onClose}>
        <FaTimes />
      </CloseBtn>

      {/* 프로필 영역 — 충격 파티클 + 이미지 솟구침 */}
      <ProfileWrapper>
        {!warm && <ProfileImg src="https://github.com/SnowsFE.png" alt="Snoer" />}
      </ProfileWrapper>

      {/* 이름 (글리치 효과) */}
      <Name data-text="Snoer">Snoer</Name>

      {/* 소개 문구 */}
      <Bio>스노어가 어떤 개발자인지 궁금하다면?</Bio>

      {/* GitHub 방문 버튼 */}
      <VisitButton
        href="https://github.com/SnowsFE"
        target="_blank"
        rel="noopener noreferrer"
      >
        GitHub 방문하기 <FaExternalLinkAlt size={16} />
      </VisitButton>
    </Card>
  </Stage>
);

/* 처음 열 때 멈칫하던 원인은 기울인 굵은 이름 글씨와 닫기 버튼 글꼴을 처음 읽어 오는 시간이었다.
   홈이 한가할 때 이 장면을 화면 밖에 한 번 그려 두면, 실제로 열 때는 두 번째처럼 바로 뜬다.
   프로필 사진은 GitHub에서 받아 오므로 미리 그릴 때는 빼서 요청을 보내지 않는다 */
const noop = () => {};
export const ContactWarmup = () => <ContactScene onClose={noop} warm />;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   마퀴 데이터 — 무한 루프용 텍스트 배열
   x20 반복으로 빈틈 없는 연속 스크롤 보장
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const DARK_ITEMS = Array(20).fill("Snoer GitHub"); /* 다크 밴드용 */
const GREEN_ITEMS = Array(20).fill("Contact Me"); /* 라이트 밴드용 */

export default ContactModal;
