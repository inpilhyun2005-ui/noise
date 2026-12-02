// =========================================================
// Supabase 연결 설정
// Supabase → Project Settings → API 에서 복사해 붙여 넣으세요.
//
// ✅ 여기에 넣어도 되는 것: Project URL, anon(public) 키
//    (schema.sql로 모든 테이블에 자물쇠(RLS)를 켰기 때문에 안전합니다)
// ❌ 절대 넣으면 안 되는 것: service_role(secret) 키, 비밀번호, 토큰
// =========================================================
window.NOISE_CONFIG = {
  SUPABASE_URL: "여기에 Project URL",        // 예: https://abcdefgh.supabase.co
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3cGR0eXBkb2V5c25saWN0c3ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNzQ3MDcsImV4cCI6MjExMTc1MDcwN30.s4tCek_m64hdAoQAdEuC7ZAiCs1IvLvIUoTw7lSVLVU", // eyJ... 로 시작하는 긴 문자열

  // 아이디로 로그인하기 위해 내부적으로 "아이디@이 주소" 형태를 씁니다. 실제 메일은 가지 않습니다.
  // 가입할 때 '주소 형식이 거절됐어요'가 뜨면 내 pages.dev 주소로 바꾸세요. 예: "noise-abc.pages.dev"
  ID_EMAIL_DOMAIN: "noise.local",

  // (선택) 샘플 매물에 사진 붙이기: images 폴더에 사진을 넣고 "매물 번호": "파일 경로"로 적어요.
  // 매물 번호는 상품 페이지 주소 끝의 숫자예요. 예: ...#item-1058 → 1058
  // 여러 장이면 배열로: 1058: ["images/samples/1058-1.jpg", "images/samples/1058-2.jpg"]
  SAMPLE_PHOTOS: {
    // 1058: "images/samples/1058.jpg",
  }
};
