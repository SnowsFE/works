import { createGlobalStyle } from "styled-components";

const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    /* 글꼴을 정하지 않으면 브라우저 기본 글꼴을 따라간다. 기본값이 명조체인 환경(맥 사파리 · 영어 설정 크롬 등)에서는
       제목 · 탭 이름 · 숫자 같은 영문이 명조로 보였다 → 지금 보이는 Noto Sans KR을 맨 앞에, 없으면 각 운영체제의 한글 고딕 */
    font-family: "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
    background-color: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.textMain};
    line-height: 1.6;
    overflow-x: hidden;
    /* 한글은 단어 단위로 줄바꿈 ("등/급" 같은 음절 쪼개짐 방지),
       공백 없는 긴 단어는 넘칠 때만 끊어서 박스 밖으로 새지 않게 */
    word-break: keep-all;
    overflow-wrap: break-word;
    /* 마지막 줄에 단어 하나만 덩그러니 남지 않게 줄을 나눈다. 지원하지 않는 브라우저는 지금처럼 보인다 */
    text-wrap: pretty;
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
  }

  /* 제목 · 가운데 정렬 글은 줄 길이를 고르게(balance) — 본문 문단은 위의 pretty 그대로.
     balance를 넓은 문단에 주면 오른쪽이 크게 비고 문장 중간에서 끊겨, 제목 · 가운데 덩어리 · 짧은 카드 글에만 쓴다 */
  h1, h2, h3, h4, h5, h6 {
    text-wrap: balance;
  }

  a {
    text-decoration: none;
    color: inherit;
  }
  
  ul {
    list-style: none;
  }

  /* 줄 끝에 걸린 '·' · 줄표 — components/common/lineEndSep이 고른 글자만 투명하게. 자리는 그대로라 줄바꿈이 안 바뀐다 */
  ::highlight(line-end-sep) {
    color: transparent;
  }

  /* 운영체제에서 애니메이션 줄이기를 켠 사람에게는 깜빡이는 글리치 · 흐르는 띠 · 튀어 오르는 등장 효과를
     움직이지 않고 바로 끝난 모습으로 보여 준다. 켜지 않은 사람에게는 아무것도 바뀌지 않는다 */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      animation-delay: 0s !important;
      transition-duration: 0.01ms !important;
      transition-delay: 0s !important;
      scroll-behavior: auto !important;
    }
  }
`;

export default GlobalStyle;
