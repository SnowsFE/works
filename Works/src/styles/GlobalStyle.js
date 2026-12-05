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
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
  }

  a {
    text-decoration: none;
    color: inherit;
  }
  
  ul {
    list-style: none;
  }
`;

export default GlobalStyle;
