// ─── Global scrollbar suppression ────────────────────────────────────────────
export const GLOBAL_STYLE = `
  * { box-sizing: border-box; }
  ::-webkit-scrollbar { display: none; }
  * { scrollbar-width: none; -ms-overflow-style: none; }
  @keyframes fadeUp   { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fillBar  { from{width:0} to{width:100%} }
  @keyframes popIn    { 0%{opacity:0;transform:scale(0.6)} 60%{transform:scale(1.1)} 100%{opacity:1;transform:scale(1)} }
  @keyframes pawFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
  @keyframes matchGlow{ 0%{box-shadow:0 0 0 0 rgba(232,69,69,0.55)} 70%{box-shadow:0 0 0 18px rgba(232,69,69,0)} 100%{box-shadow:0 0 0 0 rgba(232,69,69,0)} }
  @keyframes slideUp  { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse    { 0%,100%{opacity:1} 50%{opacity:0.5} }
  @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes slideInRight { from{opacity:0;transform:translateX(24px)} to{opacity:1;transform:translateX(0)} }
`;

// ─── Palette ─────────────────────────────────────────────────────────────────
export const INK      = "#1F3A2E";
export const PAPER    = "#ECEFE2";
export const SURFACE  = "#F5F7EE";
export const ORANGE   = "#E8540A";
export const TEAL     = "#1A8C6A";
export const MUTED    = "#5A7260";
export const INPUT_BG = "#EEF0E6";
export const AMBER    = "#F5A623";
export const ROSE     = "#E84545";
export const NAV_BG   = "#192620";

// ─── 8pt spacing helper ───────────────────────────────────────────────────────
export const sp = (n: number) => n * 8;
