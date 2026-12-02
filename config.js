// =========================================================
// Supabase 연결 설정
// ✅ 넣어도 되는 것: Project URL, anon(public) 키 (RLS 자물쇠가 켜져 있어 안전)
// ❌ 절대 넣으면 안 되는 것: service_role(secret) 키, 비밀번호, 토큰
// =========================================================
window.NOISE_CONFIG = {
  SUPABASE_URL: "https://ywpdtypdoeysnlictsyc.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3cGR0eXBkb2V5c25saWN0c3ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNzQ3MDcsImV4cCI6MjExMTc1MDcwN30.s4tCek_m64hdAoQAdEuC7ZAiCs1IvLvIUoTw7lSVLVU",

  // 아이디 로그인용 내부 주소 (실제 메일은 가지 않아요)
  ID_EMAIL_DOMAIN: "noise-dvp.pages.dev",

  SAMPLE_PHOTOS: {}
};
