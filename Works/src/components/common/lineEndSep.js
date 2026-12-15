import { useLayoutEffect } from "react";

/* 글 속 가운뎃점 · 줄표 — 줄 끝에 걸린 것만 감춘다
   데이터는 불러올 때 다듬어져(typesetDeep) "A · B"가 "A(NBSP)· B" 꼴이다. '·'는 앞말에 붙어 줄 첫머리에는 안 오지만,
   뒤 띄어쓰기에서 줄이 바뀌면 줄 끝에 남는다. 제목 - 설명 사이 줄표도 같다.
   글을 고치거나 요소로 감싸지 않고, 줄 끝에 온 글자 자리만 모아 CSS Custom Highlight로 투명하게 칠한다
   (GlobalStyle의 ::highlight(line-end-sep)). 폭은 그대로라 줄바꿈이 다시 바뀌지 않는다.
   지원하지 않는 브라우저에서는 지금처럼 '·'가 그대로 보인다.
   목록 칸처럼 따로 감싸 두는 곳은 SepText가 맡는다 */

const NAME = "line-end-sep";
const SKIP = "pre, code, [data-sep]"; // 코드는 그대로, SepText가 맡은 '·'는 건너뜀
const GAP = /[\s\u200b\u2060]/; // 띄어쓰기 · 보이지 않는 글자(typeset이 넣는 끊기 표시)

// 감출 수 있는 글자 — 가운뎃점은 어디서든, 줄표는 앞뒤가 띄어진 구분 기호일 때만("8-K"는 제외)
const isMark = (t, i) =>
  t[i] === "·" || ((t[i] === "-" || t[i] === "—") && /\s/.test(t[i - 1] ?? " ") && /\s/.test(t[i + 1] ?? " "));

// 글자가 들어 있는 줄 덩어리 — 인라인 요소는 건너뛰고 블록 · 플렉스 칸까지 올라간다
const blockOf = (el, cache) => {
  if (!cache.has(el)) {
    let b = el;
    while (b.parentElement && /^(inline|contents)$/.test(getComputedStyle(b).display)) b = b.parentElement;
    cache.set(el, b);
  }
  return cache.get(el);
};

const charRect = (range, node, i) => {
  range.setStart(node, i);
  range.setEnd(node, i + 1);
  return range.getBoundingClientRect();
};

// 기호 다음에 오는 첫 글자의 자리 — 띄어쓰기는 건너뛰고, 같은 덩어리 안에서만 찾는다
const nextCharRect = (node, from, block, range) => {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  walker.currentNode = node;
  for (let n = node, start = from; n; n = walker.nextNode(), start = 0) {
    for (let i = start; i < n.data.length; i++) {
      if (GAP.test(n.data[i])) continue;
      const r = charRect(range, n, i);
      if (r.height) return r;
      break; // 화면에 안 그려진 글(display: none)은 통째로 건너뜀
    }
  }
  return null;
};

const findLineEnds = (root) => {
  const range = document.createRange();
  const blocks = new Map();
  const found = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.data;
    if (!/[·\-—]/.test(t) || n.parentElement?.closest(SKIP)) continue;
    for (let i = 0; i < t.length; i++) {
      if (!isMark(t, i)) continue;
      const mark = charRect(range, n, i);
      if (!mark.height) continue;
      const next = nextCharRect(n, i + 1, blockOf(n.parentElement, blocks), range);
      // 다음 글자가 기호보다 아래 줄에서 시작하면 기호가 줄 끝 — 글자 크기가 다른 숫자 · 코드도 같은 줄로 본다
      if (next && next.top > mark.top + mark.height / 2)
        found.push(new StaticRange({ startContainer: n, startOffset: i, endContainer: n, endOffset: i + 1 }));
    }
  }
  return found;
};

/* root 안을 다시 잰다 — 칸 크기가 바뀌거나(ResizeObserver) 탭 · 펼침으로 글이 바뀌면(MutationObserver)
   한 프레임에 한 번만. 감추는 건 색만 바꿔 글자 배치는 그대로라, 다시 재도 결과가 흔들리지 않는다 */
export const useHideLineEndSeps = (ref, enabled = true) => {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!enabled || !root || typeof Highlight === "undefined" || !CSS.highlights) return undefined;
    if (!CSS.highlights.has(NAME)) CSS.highlights.set(NAME, new Highlight());
    const highlight = CSS.highlights.get(NAME);
    let mine = [];
    let frame = 0;
    let alive = true;
    const mark = () => {
      frame = 0;
      mine.forEach((r) => highlight.delete(r));
      mine = findLineEnds(root);
      mine.forEach((r) => highlight.add(r));
    };
    const schedule = () => {
      if (alive && !frame) frame = requestAnimationFrame(mark);
    };
    mark();
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    const mutation = new MutationObserver(schedule);
    mutation.observe(root, { childList: true, subtree: true, characterData: true });
    document.fonts?.ready.then(schedule);
    return () => {
      alive = false;
      resize.disconnect();
      mutation.disconnect();
      cancelAnimationFrame(frame);
      mine.forEach((r) => highlight.delete(r));
    };
  }, [ref, enabled]);
};
