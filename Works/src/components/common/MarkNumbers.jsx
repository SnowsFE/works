import styled from "styled-components";

/* 성과 숫자 강조 — 단위가 붙은 숫자만 초록으로, 숫자와 단위는 한 덩어리로 줄바꿈
   고르는 것: "약 1만 명" · "7~8초 → 1~2초" · "15초 이상 → 1~2초" · "$0" · "517건" · "5,200P" · "5,000원" · 문장 끝 숫자("호출 0")
   그대로 두는 것: "1차 · 1인 · 2단계 · 1GB"처럼 순서 · 이름에 붙은 숫자, "11월 30일 00시" 같은 날짜
   (뒤를 보는 정규식은 오래된 사파리에서 앱 전체를 멈추게 해서 쓰지 않는다) */
const UNIT = "(?:초|분|시간|일|명|건|개|곳|배|회|종|%|P|원)";
const NUM = "\\d[\\d,.]*(?:~\\d[\\d,.]*)?(?:만|천)?";
const QTY = `(?:\\$${NUM}|${NUM}\\s?${UNIT})(?:\\s?이상)?`;
const PHRASE = `(?:약\\s)?${QTY}(?:\\s?→\\s?${QTY})*`;
const DATE = "\\d+월\\s?\\d+일(?:\\s?\\d+시)?";
const PATTERN = new RegExp(`(${DATE})|${PHRASE}|\\b(\\d+)$`, "g");

const Num = styled.span`
  color: #00f260;
  white-space: nowrap;
`;

const markNumbers = (text) => {
  if (typeof text !== "string") return text;
  const out = [];
  let last = 0;
  for (const m of text.matchAll(PATTERN)) {
    if (m[1]) continue; // 날짜는 앞뒤 글과 함께 그대로
    if (m[2] && /[.:]/.test(text[m.index - 1] ?? "")) continue; // "11.27" · "00:00" 끝자리도 날짜 · 시각이라 그대로
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <Num key={m.index} data-num="">
        {m[0]}
      </Num>,
    );
    last = m.index + m[0].length;
  }
  if (!out.length) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
};

export default markNumbers;
