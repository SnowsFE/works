import { startTransition, useEffect, useState } from "react";
import styled from "styled-components";
import { projects } from "../../data/projects";
import { ProjectWarmup } from "../../pages/ProjectDetail";
import { ContactWarmup } from "./ContactModal";

/* 처음 누를 때만 멈칫하던 두 곳 — 프로젝트 상세 첫 화면, Contact 창
   글자를 처음 그릴 때 글꼴 파일을 읽고 글자 모양을 계산하는 시간이 대부분이었다.
   두 번째부터는 그 시간이 4분의 1 아래로 줄어든다.
   홈이 한가할 때 화면 밖에 하나씩 그렸다가 지워 두면, 실제로 누를 때는 두 번째처럼 바로 뜬다.
   - 화면에 고정된 상자라 페이지 길이 · 스크롤바에 영향이 없다
   - 보이지 않음 · inert라 클릭 · 초점 · 화면 읽기에 잡히지 않는다
   - 움직임은 멈춰 두고, 이미지는 lazy라 화면 밖에서는 받지 않는다
   - 끝낸 단계는 다른 페이지에 다녀와도 다시 하지 않는다
   - 마우스 · 스크롤 · 키보드를 쓰는 중에는 미룬다. 한 단계가 느린 기기에서 0.1~0.3초 걸려,
     그 사이에 움직이면 반응이 밀리기 때문에 0.8초 동안 조용할 때만 한 단계씩 그린다 */
const WarmBox = styled.div`
  position: fixed;
  top: 0;
  left: -10000px;
  width: 100%;
  height: 0;
  overflow: hidden;
  visibility: hidden;
  pointer-events: none;
  contain: strict;

  & *,
  & *::before,
  & *::after {
    animation: none !important;
    transition: none !important;
  }
`;

const STEPS = [
  ...projects.map((p) => () => <ProjectWarmup id={p.id} />),
  () => <ContactWarmup />,
];
let nextStep = 0;

const QUIET_MS = 800;
const INPUT_EVENTS = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"];
let lastInput = 0;
const markInput = () => {
  lastInput = performance.now();
};

const Warmup = () => {
  // 지금 화면 밖에 그려 둔 단계 — null이면 비어 있음
  const [step, setStep] = useState(null);

  useEffect(() => {
    const opts = { passive: true, capture: true };
    INPUT_EVENTS.forEach((t) => window.addEventListener(t, markInput, opts));
    return () => INPUT_EVENTS.forEach((t) => window.removeEventListener(t, markInput, opts));
  }, []);

  useEffect(() => {
    if (step === null && nextStep >= STEPS.length) return;
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    let handle, timer, frame;
    // 한가한 틈에 다음 단계로 바꾸고, 다 끝나면 상자를 비운다 (방금 움직였으면 조용해질 때까지 미룸)
    const advance = () => {
      const wait = lastInput + QUIET_MS - performance.now();
      if (wait > 0) {
        timer = setTimeout(start, wait);
        return;
      }
      if (step !== null) nextStep = step + 1;
      startTransition(() => setStep(nextStep < STEPS.length ? nextStep : null));
    };
    const start = () => {
      handle = idle(advance, { timeout: 3000 });
    };
    // 첫 단계는 홈 첫 화면이 자리 잡도록 1초 뒤, 그다음부터는 방금 그린 단계가 한 번 그려진 뒤에
    if (step === null) timer = setTimeout(start, 1000);
    else frame = requestAnimationFrame(start);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      if (handle !== undefined) cancel(handle);
    };
  }, [step]);

  if (step === null) return null;
  return (
    <WarmBox aria-hidden="true" inert>
      {STEPS[step]()}
    </WarmBox>
  );
};

export default Warmup;
