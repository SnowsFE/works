import { Fragment, useLayoutEffect, useRef } from "react";

/* 가운뎃점 목록 — 줄 끝에 걸린 '·'만 감춘다
   '·'는 앞 항목에 NBSP로 붙어 있어 줄 첫머리에는 오지 않지만, 칸이 좁으면 줄 끝에 남는다.
   그 자리의 '·'는 폭은 그대로 둔 채 보이지만 않게 해서(visibility) 줄바꿈이 다시 바뀌지 않는다.
   가운데 정렬 칸에서도 쓸 수 있고, 칸 폭이 바뀌면 다시 잰다.
   parts — 항목 배열(글자 또는 이미 꾸민 요소). 항목 안 띄어쓰기에서는 평소처럼 줄이 바뀐다 */
const SepText = ({ parts, className }) => {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || parts.length < 2) return undefined;
    const mark = () => {
      for (const sep of el.querySelectorAll(":scope > [data-sep]")) {
        const nextTop = sep.nextElementSibling?.getClientRects()[0]?.top;
        const broken = nextTop - sep.getBoundingClientRect().top > 2;
        sep.style.visibility = broken ? "hidden" : "";
      }
    };
    mark();
    const ro = new ResizeObserver(mark);
    ro.observe(el);
    document.fonts?.ready.then(mark);
    return () => ro.disconnect();
  }, [parts]);

  return (
    <div ref={ref} className={className}>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <>
              {" "}
              <span data-sep="">·</span>{" "}
            </>
          )}
          <span>{part}</span>
        </Fragment>
      ))}
    </div>
  );
};

export default SepText;
