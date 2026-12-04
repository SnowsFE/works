import React, { useState, useRef, useCallback } from "react";
import styled, { keyframes } from "styled-components";
import { FaGithub, FaExternalLinkAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { projects } from "../data/projects";

/* ===============================================================
   프로젝트 섹션 — 아코디언 카드 갤러리
================================================================ */

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   애니메이션
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const lineGrow = keyframes`
  from { width: 0; }
  to   { width: 48px; }
`;

const titleGlitchTop = keyframes`
  0%, 88%, 100% {
    transform: translate(0);
    clip-path: polygon(0 15%, 100% 15%, 100% 45%, 0 45%);
    opacity: 0;
  }
  89% {
    opacity: 1;
    transform: translate(-4px, -1px);
    clip-path: polygon(0 15%, 100% 15%, 100% 45%, 0 45%);
  }
  91% {
    opacity: 1;
    transform: translate(4px, 0);
    clip-path: polygon(0 10%, 100% 10%, 100% 40%, 0 40%);
  }
  93% {
    opacity: 1;
    transform: translate(-2px, 1px);
    clip-path: polygon(0 20%, 100% 20%, 100% 48%, 0 48%);
  }
  95% {
    opacity: 0;
    transform: translate(0);
  }
`;

const titleGlitchBottom = keyframes`
  0%, 85%, 100% {
    transform: translate(0);
    clip-path: polygon(0 55%, 100% 55%, 100% 85%, 0 85%);
    opacity: 0;
  }
  86% {
    opacity: 1;
    transform: translate(5px, 1px);
    clip-path: polygon(0 55%, 100% 55%, 100% 85%, 0 85%);
  }
  88% {
    opacity: 1;
    transform: translate(-3px, 0);
    clip-path: polygon(0 60%, 100% 60%, 100% 90%, 0 90%);
  }
  90% {
    opacity: 1;
    transform: translate(2px, -1px);
    clip-path: polygon(0 52%, 100% 52%, 100% 82%, 0 82%);
  }
  92% {
    opacity: 0;
    transform: translate(0);
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   레이아웃
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const Container = styled.section`
  padding: 45px 2rem 50px;
  max-width: 1400px;
  margin: 0 auto;
  @media (max-width: 600px) {
    padding: 32px 1.5rem 40px;
  }
`;

const SectionHeader = styled.div`
  margin-bottom: 3rem;
  border-left: 5px solid ${({ theme }) => theme.colors?.primary ?? "#00f296"};
  padding-left: 2rem;
  @media (max-width: 600px) {
    margin-bottom: 2rem;
    padding-left: 1.25rem;
  }
`;

const Title = styled.h2`
  position: relative;
  font-size: 3.5rem;
  font-weight: 900;
  letter-spacing: -2px;
  color: ${({ theme }) => theme.colors?.textMain ?? "#fff"};
  text-transform: uppercase;
  display: inline-block;
  user-select: none;

  text-shadow:
    0 0 30px rgba(0, 242, 96, 0.15),
    0 0 60px rgba(0, 242, 96, 0.07);

  @media (max-width: 600px) {
    font-size: clamp(2.4rem, 12vw, 3.5rem);
    letter-spacing: -1px;
  }

  &::before {
    content: "Projects";
    position: absolute;
    top: 0;
    left: 0;
    color: ${({ theme }) => theme.colors?.textMain ?? "#fff"};
    text-shadow: -3px 0 ${({ theme }) => theme.colors?.primary ?? "#00f296"};
    opacity: 0;
    animation: ${titleGlitchTop} 8s infinite;
    pointer-events: none;
  }

  &::after {
    content: "Projects";
    position: absolute;
    top: 0;
    left: 0;
    color: ${({ theme }) => theme.colors?.textMain ?? "#fff"};
    text-shadow: 3px 0 #ff0044;
    opacity: 0;
    animation: ${titleGlitchBottom} 8s infinite;
    pointer-events: none;
  }
`;

const FlexContainer = styled.div`
  display: flex;
  gap: 1rem;
  height: 600px;
  width: 100%;

  @media (max-width: 1024px) {
    flex-direction: column;
    height: auto;
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   카드
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 활성 · 밝은 이미지 상태는 data 속성으로 바꾼다.
   styled-components 동적 props를 쓰면 처음 활성화될 때 새 CSS 규칙을 만들어 넣으면서
   페이지 전체 스타일을 다시 계산해 첫 호버가 멈칫했다. 규칙은 미리 한 번만 만들어 둔다. */
const Card = styled.div`
  flex: 1;
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  background: #0d0d0d;
  container-type: inline-size;
  outline: 1px solid rgba(255, 255, 255, 0.06);

  /* 호버 시 카드 크기는 그대로 두고 테두리만 빛나게 한다.
     폭이 늘어나는 애니메이션은 매 프레임 레이아웃을 다시 계산해 렉이 심했다.
     빛나는 테두리는 미리 그려 둔 레이어의 투명도만 바꿔 GPU에서 처리된다. */
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    z-index: 4;
    box-shadow:
      inset 0 0 0 1.5px rgba(0, 242, 96, 0.85),
      inset 0 0 28px rgba(0, 242, 96, 0.25);
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  .default-title,
  .card-number {
    opacity: 1;
    transition: opacity 0.4s ease;
  }

  .hover-content {
    opacity: 0;
    transition: opacity 0.35s ease 0s;
  }

  /* 처음 호버할 때 큰 이미지를 새로 그리느라 멈칫하지 않도록 미리 별도 레이어로 */
  img {
    will-change: transform, filter;
    filter: grayscale(100%) brightness(0.45);
    transition: filter 0.5s ease;
  }
  /* 밝은 화면 캡처는 같은 비율로 어둡게 하면 글자가 묻히므로 더 낮춘다 */
  &[data-light="true"] img {
    filter: grayscale(100%) brightness(0.2);
  }

  &[data-active="true"] {
    &::after {
      opacity: 1;
    }
    .default-title,
    .card-number {
      opacity: 0;
    }
    .hover-content {
      opacity: 1;
      transition-delay: 0.1s;
    }
    img {
      filter: grayscale(0%) brightness(0.35);
    }
  }
  &[data-active="true"][data-light="true"] img {
    filter: grayscale(0%) brightness(0.16);
  }

  /* 터치 기기는 호버가 없으므로 설명 · 스택을 항상 노출 */
  @media (hover: none) {
    .default-title {
      opacity: 0;
    }
    .hover-content {
      opacity: 1;
    }
    img {
      filter: grayscale(0%) brightness(0.35);
    }
    &[data-light="true"] img {
      filter: grayscale(0%) brightness(0.16);
    }
  }

  /* 세로로 쌓이는 구간 — 카드 높이를 내용에 맞춰 늘림 */
  @media (max-width: 1024px) {
    flex: none;
    min-height: 420px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    border-radius: 16px;
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   카드 내부 요소
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const ProjectImage = styled.img.attrs({ decoding: "async" })`
  width: 100%;
  height: 100%;
  object-fit: cover;
  @media (max-width: 1024px) {
    position: absolute;
    inset: 0;
  }
`;

const DefaultTitle = styled.h3`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  text-align: center;
  color: #fff;
  font-size: 1.6rem;
  /* 다른 카드가 펼쳐져 좁아진 카드에서도 제목이 한 줄에 들어가도록 카드 폭 기준 축소 */
  font-size: clamp(1.1rem, 11cqi, 1.6rem);
  font-weight: 800;
  letter-spacing: -0.5px;
  word-break: keep-all;
  z-index: 2;
  padding: 0 1rem;
  text-shadow: 0 2px 20px rgba(0, 0, 0, 0.8);
`;

const CardNumber = styled.span`
  position: absolute;
  top: 20px;
  right: 24px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 3px;
  color: rgba(255, 255, 255, 0.35);
  z-index: 2;
`;

const HoverContent = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 3rem 3.5rem;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.95) 0%,
    rgba(0, 0, 0, 0.6) 50%,
    transparent 100%
  );
  color: #fff;
  z-index: 3;
  @media (max-width: 1024px) {
    position: relative;
    inset: auto;
    padding: 4rem 2rem 2rem;
  }
  @media (max-width: 600px) {
    padding: 3.5rem 1.4rem 1.6rem;
  }
`;

const HoverInner = styled.div``;

const AccentLine = styled.div`
  width: 0;
  height: 3px;
  background: ${({ theme }) => theme.colors?.primary ?? "#00f296"};
  margin-bottom: 1.2rem;
  border-radius: 2px;

  .hover-content:not([style*="opacity: 0"]) & {
    animation: ${lineGrow} 0.4s cubic-bezier(0.25, 1, 0.3, 1) 0.55s forwards;
  }
`;

/* 제목 + 링크 아이콘 한 줄 */
const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
  @media (max-width: 600px) {
    gap: 0.75rem;
    margin-bottom: 0.8rem;
  }
`;

const HoverTitle = styled.h4`
  font-size: 2.6rem;
  font-weight: 900;
  letter-spacing: -1.5px;
  line-height: 1.1;
  @media (max-width: 600px) {
    font-size: 2rem;
    letter-spacing: -1px;
  }
`;

const HoverDesc = styled.p`
  max-width: 640px;
  font-size: 1rem;
  line-height: 1.8;
  margin-bottom: 2rem;
  color: rgba(255, 255, 255, 0.7);
  text-wrap: pretty;
  @media (max-width: 600px) {
    font-size: 0.92rem;
    line-height: 1.75;
    margin-bottom: 1.4rem;
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   태그 및 링크
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const TagContainer = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  @media (max-width: 600px) {
    gap: 0.4rem;
  }
`;

const Tag = styled.span`
  font-size: 0.78rem;
  font-weight: 600;
  padding: 0.4rem 1rem;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  letter-spacing: 0.5px;
  backdrop-filter: blur(8px);
  color: rgba(255, 255, 255, 0.75);
  white-space: nowrap;
  @media (max-width: 600px) {
    font-size: 0.72rem;
    padding: 0.35rem 0.75rem;
  }
`;

const IconLinks = styled.div`
  display: flex;
  gap: 0.6rem;
  flex-shrink: 0;

  &:empty {
    display: none;
  }

  a {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: #fff;
    font-size: 1.1rem;
    transition: all 0.3s ease;
    backdrop-filter: blur(8px);

    &:hover {
      background: ${({ theme }) => theme.colors?.primary ?? "#00f296"};
      border-color: ${({ theme }) => theme.colors?.primary ?? "#00f296"};
      color: #000;
      transform: translateY(-3px);
      box-shadow: 0 8px 24px rgba(0, 242, 96, 0.35);
    }
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Projects — 메인 컴포넌트
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const Projects = () => {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(null);
  const leaveTimer = useRef(null);

  const handleEnter = useCallback((id) => {
    clearTimeout(leaveTimer.current);
    setActiveId(id);
  }, []);

  const handleLeave = useCallback(() => {
    leaveTimer.current = setTimeout(() => {
      setActiveId(null);
    }, 100);
  }, []);

  // 링크 클릭 시 카드 navigate 방지
  const handleLinkClick = (e) => {
    e.stopPropagation();
  };

  return (
    <Container id="projects">
      <SectionHeader>
        <Title>Projects</Title>
      </SectionHeader>

      <FlexContainer>
        {projects.map((p, idx) => {
          const isActive = activeId === p.id;

          return (
            <Card
              key={p.id}
              data-active={isActive}
              data-light={Boolean(p.imgLight)}
              onMouseEnter={() => handleEnter(p.id)}
              onMouseLeave={handleLeave}
              onClick={() => navigate(`/projects/${p.id}`)}
            >
              <ProjectImage src={p.img} alt={p.title} />

              <CardNumber className="card-number">
                {String(idx + 1).padStart(2, "0")}
              </CardNumber>

              <DefaultTitle className="default-title">{p.title}</DefaultTitle>

              <HoverContent className="hover-content">
                <AccentLine />
                <HoverInner>
                  {/* 링크 아이콘은 제목 옆에 — 하단에 혼자 한 줄을 차지하지 않도록 */}
                  <TitleRow>
                    <HoverTitle>{p.title}</HoverTitle>
                    <IconLinks>
                      {p.github && (
                        <a
                          href={p.github}
                          aria-label="GitHub"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={handleLinkClick}
                        >
                          <FaGithub />
                        </a>
                      )}
                      {p.live && (
                        <a
                          href={p.live}
                          aria-label="외부 링크"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={handleLinkClick}
                        >
                          <FaExternalLinkAlt />
                        </a>
                      )}
                    </IconLinks>
                  </TitleRow>
                  <HoverDesc>{p.desc}</HoverDesc>
                  <TagContainer>
                    {p.stack.map((s) => (
                      <Tag key={s}>{s}</Tag>
                    ))}
                  </TagContainer>
                </HoverInner>
              </HoverContent>
            </Card>
          );
        })}
      </FlexContainer>
    </Container>
  );
};

export default Projects;
