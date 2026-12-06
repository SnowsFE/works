import { useState, useCallback, useLayoutEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigationType } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import GlobalStyle from "./styles/GlobalStyle";
import { theme } from "./styles/theme";

import Navbar from "./components/common/Navbar";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import ContactModal from "./components/common/ContactModal";
import Warmup from "./components/common/Warmup";

/* 페이지를 옮길 때 스크롤 위치
   - 새로 들어가면(카드 · NEXT PROJECT) 맨 위에서 시작. 전에는 홈을 내린 만큼 상세도 내려간 채로 열렸다
   - 뒤로 · 앞으로 가면 그 페이지에서 보던 위치로 돌아간다
   새 페이지를 그린 직후 · 화면에 보이기 전에 옮겨서 이전 페이지가 움직이는 게 비치지 않는다 */
const scrollPositions = new Map();
if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

function ScrollManager() {
  const { key } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    // 저장된 값이 없으면 그 페이지에서 한 번도 스크롤하지 않은 것 → 맨 위
    // (그냥 두면 방금 보던 페이지의 위치가 그대로 남아 엉뚱한 곳에서 열린다)
    window.scrollTo(0, navigationType === "POP" ? (scrollPositions.get(key) ?? 0) : 0);
    const save = () => scrollPositions.set(key, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [key, navigationType]);

  return null;
}

function App() {
  const [isContactOpen, setIsContactOpen] = useState(false);
  // 모달의 ESC · 초점 처리가 닫기 함수에 묶여 있어 같은 함수를 계속 넘긴다
  const closeContact = useCallback(() => setIsContactOpen(false), []);

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Navbar onContactClick={() => setIsContactOpen(true)} />
                <Projects />
                <Warmup />
              </>
            }
          />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          {/* 없는 주소로 들어오면 빈 화면 대신 목록으로 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {isContactOpen && <ContactModal onClose={closeContact} />}
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
