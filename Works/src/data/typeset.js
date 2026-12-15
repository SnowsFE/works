/* 줄바꿈 다듬기 — 화면에 나가는 문구에 한 번에 적용한다
   projects.js 에는 평범한 띄어쓰기로 쓰고(규칙으로 못 잡는 몇 곳만 직접 NBSP), 줄이 바뀌면 어색한 자리는 여기서
   줄바꿈 안 되는 공백(NBSP) · 보이지 않는 글자(WJ)로 묶는다. PC · 모바일 어느 폭에서든 같은 규칙이 적용된다.
   뒤를 보는 정규식(?<=)은 오래된 사파리에서 앱 전체를 멈추게 해서 쓰지 않는다 */

const NB = "\u00a0"; // 줄바꿈 안 되는 공백
const WJ = "\u2060"; // 보이지 않는 글자 — 이 자리에서는 끊지 말라는 표시
const ZW = "\u200b"; // 보이지 않는 글자 — 띄어쓰기 없이 여기서 끊어도 된다는 표시
// 임시 표시 — 덩어리 길이를 본 뒤 NB 또는 띄어쓰기로 바뀐다. 길면 약한 묶음부터 푼다
const STRONG = "\ue000"; // "4개 교육원", "오탐 0"
const WEAK = "\ue001"; // "하나를 4개", "Redis 장애"
const MAX_CHUNK = 8; // 느슨한 규칙으로 묶을 때 한 덩어리 최대 폭(한글 한 글자 = 1) — 좁은 칸에서 앞줄이 휑하게 비지 않게

// 뒷말과 붙어 다니는 짧은 말 — "약 1만", "월 운영비", "한 번", "새 뉴스", "더 안전할", "동시 오픈", "최대 10초", "무료 API", "구 게시글", "기존 데이터"
const LEAD = "약|월|총|각|새|옛|첫|한|두|세|네|매|및|못|안|이|그|더|잘|꼭|또|다|왜|꺼|곧|앱|좌|우|내|구|신|동시|최대|최소|평균|하루|무료|실측|주요|기존|모든|다른";
// 앞말에 기대는 말 — "켤 수", "장애 때는", "90일 전", "포인트 중", "섹터 등", "받은 것부터", "서버 간", "보류된 채", "초과 시", "도메인 외"
const PARTICLE = "에|에는|에도|에서|엔|은|는|이|가|을|를|의|도|만|부터|까지|까지는|마다|로|으로|라|이라";
const TAIL = `(?:수|때|전|뒤|후|중|등|것|간|채|시|외)(?:${PARTICLE})?`;
// 앞말 안쪽 · 바깥을 가리키는 말 — "30분 안에", "함수 안으로", "한도 안에서"
const INSIDE = "(?:안|밖|속|사이)(?:에|에서|에는|으로|의|로)";
// 숫자 뒤 단위 — "1만 명", "1,000 P"
const UNIT = "명|개|건|곳|회|배|초|분|시간|일|원|%|P|종|줄|년|번|단계|가지";
// 숫자 + 세는 말 — "1차 보도자료", "4곳 동시", "517건 전량", "12개 직무"
const COUNTER = "개|곳|명|건|종|가지|단|차|인|급|번째|단계|회|배|대|줄";
const END = `(?=$|[\\s.,·)!?"'”’])`;

/* 꼭 묶는 자리 */
const HARD_RULES = [
  // 가운뎃점 · 빗금 · 줄표는 앞말에 붙여 줄 첫머리에 오지 않게: "A · B", "700P / 2급", "지급 - 교육원"
  [/ · /g, `${NB}· `],
  // 붙여 쓴 가운뎃점도 줄 첫머리에 오지 않게 — 한글끼리 붙은 짧은 짝은 통째로("시총·플로트", "승인·거절"),
  // 영문 · 숫자로 길게 이어진 줄은 점 뒤에서만 끊기게("8-K·S-1", "GlobeNewswire·PRNewswire"). 줄 끝에 남은 점은 화면에서 감춘다
  [/([^\s\u2060])·(?=([^\s\u2060]))/g, (_, a, b) => (/[가-힣]/.test(a) && /[가-힣]/.test(b) ? `${a}${WJ}·${WJ}` : `${a}${WJ}·${ZW}`)],
  [/ \/ /g, `${NB}/ `],
  [/ (—|-) /g, `${NB}$1 `],
  // 범위는 통째로: "S ~ D", "10.29 ~ 11.26"
  [/ ~ /g, `${NB}~${NB}`],
  // 화살표 · 연산자는 뒷말과 함께 — 줄 끝에 홀로 남지 않게: "→ 1~2초", "+ SUBSTRING으로"
  // 뒷말이 15자 이상이면 묶지 않는다 — 좁은 표 칸에서 "tblAPICertGrou/p"처럼 낱말 중간이 잘리지 않게
  [/ (→|×|=|\+) (?=\S{1,14}(?:\s|$))/g, ` $1${NB}`],
  // "둘 다"는 한 덩어리
  [/(^|\s)둘 다(?=\s|$)/g, `$1둘${NB}다`],
  // 짧은 말은 뒷말과 함께 — "앱 첫 로그인", "하루 최대 288회"처럼 이어져도 한 번에
  [new RegExp(`(^|[\\s("'“‘])((?:(?:${LEAD}) )+)(?=\\S)`, "g"), (_, pre, words) => pre + words.replace(/ /g, NB)],
  // 앞말에 기대는 말은 앞말과 함께
  [new RegExp(` (${TAIL})${END}`, "g"), `${NB}$1`],
  [new RegExp(` (${INSIDE})${END}`, "g"), `${NB}$1`],
  // 숫자와 단위는 한 덩어리로: "1만 명"
  [new RegExp(`(\\d[\\d,.]*(?:만|천|억)?) (?=(?:${UNIT}))`, "g"), `$1${NB}`],
  // 시각은 통째로: "오후 8:50:20"
  [/(오전|오후) (?=\d)/g, `$1${NB}`],
  // 짧은 영문 약어는 뒤 한글과 함께: "AI 분석", "API 배치", "SQL 인젝션", "UTF-8 예외"
  [/(^|[\s(·/])([A-Z][A-Z0-9]{0,3}(?:-[A-Z0-9]{1,3})?) (?=[가-힣])/g, `$1$2${NB}`],
  // 영문 이름 + 약어는 한 덩어리로: "Classic ASP", "REST API", "UNION ALL"
  [/([A-Za-z][A-Za-z0-9.]*) (?=[A-Z]{2,4}(?![A-Za-z]))/g, `$1${NB}`],
  // 괄호와 앞뒤 한글 사이에서 끊기지 않게: "시각(PT 자정)", "(3)으로", "[배송일1~3]을"
  [/([)\]])(?=[가-힣])/g, `$1${WJ}`],
  [/([가-힣])(?=[([])/g, `$1${WJ}`],
  // 하이픈이 든 짧은 단어 안에서 끊기지 않게: "8-K", "EUC-KR", "과정-차시"
  [/([A-Za-z0-9가-힣])-(?=[A-Za-z0-9가-힣])/g, `$1-${WJ}`],
];

/* 되도록 묶는 자리 — 이어 붙은 덩어리가 MAX_CHUNK보다 길어지면 약한 묶음부터 띄어쓰기로 되돌린다 */
const SOFT_RULES = [
  // 숫자 + 세는 말 · 단위는 뒤 낱말과 함께: "1차 보도자료", "4곳 동시", "6시간 정지", "1.1초 간격으로"
  [new RegExp(`(^|[\\s(])(\\d[\\d,.~]*(?:만|천)?(?:${COUNTER}|${UNIT})) (?=[가-힣])`, "g"), `$1$2${STRONG}`],
  // 세는 대상과 수는 한 덩어리로: "워커 8종", "상태 8종", "티커 541건", "주소 2,772개"
  [new RegExp(`([가-힣]) (?=\\d[\\d,.]*(?:만|천)?(?:${UNIT}|${COUNTER}))`, "g"), `$1${WEAK}`],
  // 날짜는 뒷말과 함께: "11.27 3개 교육원", "2026.11 오픈"
  [/(^|[\s(])(\d{1,4}\.\d{1,2}(?:\.\d{1,2})?) (?=[가-힣\d])/g, `$1$2${STRONG}`],
  // 맨 끝 숫자가 홀로 다음 줄로 넘어가지 않게: "오탐 0", "운영비 $0"
  [/([가-힣]) (?=\$?\d[\d,.]*(?:$|[.,·)\u00a0]))/g, `$1${STRONG}`],
  // 영문 이름은 뒤 한글 낱말과 함께: "Redis 장애", "Redis 카운터" — "EventSource 실시간"처럼 길면 그대로 띄운다
  // 끝이 마침표면 문장 끝이라 묶지 않는다: "ON. 끄지"
  [/([A-Za-z](?:[A-Za-z0-9.+#]*[A-Za-z0-9+#])?) (?=[가-힣])/g, `$1${WEAK}`],
];

// 화면에서 차지하는 폭 어림 — 한글 1, 영문 · 숫자 · 기호 0.55, 공백 0.3
const widthOf = (s) => {
  let w = 0;
  for (const c of s) w += /[가-힣]/.test(c) ? 1 : c === WJ || c === ZW ? 0 : /\s/.test(c) ? 0.3 : 0.55;
  return w;
};

// 가운뎃점 목록의 두세 낱말짜리 짧은 항목은 통째로: "중복 지급 · 유니크 인덱스 · 등급 체계"
// 항목 앞뒤가 분명한 자리(목록 기호 · 문장 부호 · 괄호 · 문장 처음과 끝)만 보고, 가운뎃점에 닿은 항목이나
// 쉼표 뒤에서 시작해 쉼표 · 마침표 · 문장 끝으로 끝나는 항목만 묶는다: "…, 11.30 자동 공개"
const WORD = "(?:[^ \\t\\n\\r·,.:;()→—]|[,.](?=\\d))+"; // 숫자 속 쉼표 · 점은 낱말의 일부: "11.30", "1,000P"
const LIST_ITEM = new RegExp(
  `(^|${NB}· |[,.:;] |[("'“‘]|${NB}[—-] |→${NB})(${WORD}(?: ${WORD}){1,2})(?=(${NB}·|[,.:;](?:\\s|$)|\\)|${NB}[—-]| →|$))`,
  "g",
);
const glueListItems = (s) =>
  s.replace(LIST_ITEM, (m, left, item, right) =>
    (left === `${NB}· ` || right === `${NB}·` || (left === ", " && /^(?:[,.]|$)/.test(right))) && widthOf(item) <= MAX_CHUNK
      ? left + item.replace(/ /g, NB)
      : m,
  );

// 덩어리를 앞에서부터 MAX_CHUNK까지만 잇고, 넘치면 그 자리에서 띄어 쓴다
const lastSeg = (s) => widthOf(s.slice(s.lastIndexOf(" ") + 1));
const firstSeg = (s) => widthOf(s.split(" ")[0]);
const joinWithin = (pieces) =>
  pieces.reduce((out, piece) => out + (lastSeg(out) + 0.3 + firstSeg(piece) <= MAX_CHUNK ? NB : " ") + piece);

// 띄어쓰기 사이 덩어리마다 — 센 묶음끼리 먼저 잇고, 그다음 약한 묶음을 잇는다
const limitChunk = (chunk) => joinWithin(chunk.split(WEAK).map((part) => joinWithin(part.split(STRONG))));
const limitChunks = (s) =>
  s
    .split(/([ \t\n\r]+)/)
    .map((chunk, i) => (i % 2 || !/[\ue000\ue001]/.test(chunk) ? chunk : limitChunk(chunk)))
    .join("");

const run = (rules, s) => rules.reduce((acc, [re, to]) => acc.replace(re, to), s);
const applyRules = (s) => limitChunks(run(SOFT_RULES, glueListItems(run(HARD_RULES, s))));

/* 문구 하나 — 인라인 코드(`…`) 안은 그대로 둔다 */
export const typeset = (s) => {
  if (typeof s !== "string" || !/\s/.test(s)) return s; // 경로 · 색상 · 아이디처럼 띄어쓰기 없는 값은 그대로
  return s
    .split("`")
    .map((part, i) => (i % 2 ? part : applyRules(part)))
    .join("`");
};

// 코드 · 경로 · 색상처럼 글자 그대로여야 하는 값
const SKIP = new Set(["codeBlock", "codeLang", "src", "href", "url", "live", "github", "accent", "color", "id", "key", "tab", "section"]);

/* 데이터 전체 — 객체 · 배열을 돌며 문구에만 적용 */
export const typesetDeep = (v, key) => {
  if (SKIP.has(key)) return v;
  if (typeof v === "string") return typeset(v);
  if (Array.isArray(v)) return v.map((x) => typesetDeep(x));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typesetDeep(x, k)]));
  return v;
};
