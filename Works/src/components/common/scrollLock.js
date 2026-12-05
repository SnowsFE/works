/* 창(Contact · 캡처 확대 보기)이 열려 있는 동안 뒤 페이지 스크롤 잠금

   스크롤을 막으면 오른쪽 스크롤바가 사라지면서 그 폭만큼 뒤 화면 전체가 오른쪽으로 밀렸다가
   닫으면 다시 왼쪽으로 돌아왔다 → 사라지는 스크롤바 폭만큼 오른쪽 여백을 채워 뒤 화면이 그대로 있게 한다.
   휴대폰 · 맥처럼 스크롤바가 화면 위에 떠 있는 환경은 폭이 0이라 여백도 넣지 않는다.
   두 창이 겹쳐 열려도 마지막 창이 닫힐 때 한 번만 푼다 */
let locks = 0;

export const lockScroll = () => {
  locks += 1;
  if (locks > 1) return;
  const gap = window.innerWidth - document.documentElement.clientWidth;
  document.body.style.overflow = "hidden";
  if (gap > 0) document.body.style.paddingRight = `${gap}px`;
};

export const unlockScroll = () => {
  locks = Math.max(0, locks - 1);
  if (locks > 0) return;
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
};
