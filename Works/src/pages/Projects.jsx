import { useState } from "react";
import styled, { keyframes } from "styled-components";
import { FaGithub, FaExternalLinkAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { projects } from "../data/projects";

/* ===============================================================
   프로젝트 섹션 — 2열 카드 그리드
================================================================ */

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   애니메이션
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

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

/* 카드 2열 그리드 — 캡처 · 제목 · 2줄 요약 · 버튼 · 스택이 항상 보인다 */
const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2rem;
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   카드
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* 활성 상태는 data 속성으로 바꾼다.
   styled-components 동적 props를 쓰면 처음 활성화될 때 새 CSS 규칙을 만들어 넣으면서
   페이지 전체 스타일을 다시 계산해 첫 호버가 멈칫했다. 규칙은 미리 한 번만 만들어 둔다. */
const Card = styled.article`
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  background: #0d0d0d;
  outline: 1px solid rgba(255, 255, 255, 0.07);

  /* 호버 시 카드 크기는 그대로 두고 테두리만 빛나게 한다.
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
      inset 0 0 28px rgba(0, 242, 96, 0.18);
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  &[data-active="true"]::after {
    opacity: 1;
  }
  &:focus-visible {
    outline: 2px solid #00f296;
    outline-offset: 3px;
  }
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   카드 내부 요소
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const Thumb = styled.div`
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #111;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
`;

const ProjectImage = styled.img.attrs({ loading: "lazy", decoding: "async" })`
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  display: block;
`;

const CardNumber = styled.span`
  position: absolute;
  top: 14px;
  left: 16px;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.65);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 2px;
  color: rgba(255, 255, 255, 0.75);
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 1.6rem 1.8rem 1.5rem;
  @media (max-width: 600px) {
    padding: 1.3rem 1.25rem 1.25rem;
  }
`;

const CardTitle = styled.h3`
  margin: 0 0 0.9rem;
  font-size: 1.55rem;
  font-weight: 800;
  letter-spacing: -0.5px;
  color: #fff;
  @media (max-width: 600px) {
    font-size: 1.35rem;
  }
`;

const PointRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.2rem;
  flex: 1;
  @media (max-width: 600px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const Points = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  li {
    position: relative;
    padding-left: 0.9rem;
    font-size: 0.9rem;
    line-height: 1.75;
    color: rgba(255, 255, 255, 0.7);
    text-wrap: pretty;
  }
  li::before {
    content: "-";
    position: absolute;
    left: 0;
    color: rgba(0, 242, 96, 0.7);
  }
`;

const Buttons = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
`;

const DetailBtn = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 1.2rem;
  border-radius: 999px;
  background: #00f296;
  color: #000;
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
  @media (max-width: 600px) {
    flex: 1;
  }
`;

const LinkBtn = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  height: 40px;
  padding: 0 1rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: rgba(255, 255, 255, 0.85);
  font-size: 0.82rem;
  font-weight: 600;
  white-space: nowrap;
  text-decoration: none;
  transition:
    border-color 0.2s,
    color 0.2s;
  &:hover {
    border-color: #00f296;
    color: #00f296;
  }
  svg {
    font-size: 0.8rem;
  }
  @media (max-width: 600px) {
    flex: 1;
  }
`;

const StackLine = styled.div`
  margin-top: 1.2rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 0.8rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.55);
`;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Projects — 메인 컴포넌트
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const Projects = () => {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(null);

  const open = (id) => navigate(`/projects/${id}`);
  // 링크 클릭 시 카드 이동 방지
  const stop = (e) => e.stopPropagation();

  return (
    <Container id="projects">
      <SectionHeader>
        <Title>Projects</Title>
      </SectionHeader>

      <CardGrid>
        {projects.map((p, idx) => (
          <Card
            key={p.id}
            data-active={activeId === p.id}
            tabIndex={0}
            onMouseEnter={() => setActiveId(p.id)}
            onMouseLeave={() => setActiveId(null)}
            onClick={() => open(p.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter") open(p.id);
            }}
          >
            <Thumb>
              <ProjectImage src={p.img} alt={`${p.title} 대표 화면`} />
              <CardNumber>{String(idx + 1).padStart(2, "0")}</CardNumber>
            </Thumb>
            <Body>
              <CardTitle>{p.title}</CardTitle>
              <PointRow>
                <Points>
                  {(p.cardPoints ?? [p.desc]).map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </Points>
                <Buttons>
                  <DetailBtn>상세보기</DetailBtn>
                  {p.github && (
                    <LinkBtn href={p.github} target="_blank" rel="noopener noreferrer" onClick={stop}>
                      <FaGithub /> GitHub
                    </LinkBtn>
                  )}
                  {p.live && (
                    <LinkBtn href={p.live} target="_blank" rel="noopener noreferrer" onClick={stop}>
                      <FaExternalLinkAlt /> Live
                    </LinkBtn>
                  )}
                </Buttons>
              </PointRow>
              <StackLine>{p.stack.join(" · ")}</StackLine>
            </Body>
          </Card>
        ))}
      </CardGrid>
    </Container>
  );
};

export default Projects;
