/**
 * check-contrast.mjs
 *
 * Guards the Phase 8 brand tokens against WCAG AA regressions.
 * Run with: node scripts/check-contrast.mjs (or npm run check:contrast)
 */
const AA_TEXT = 4.5;
const AA_UI = 3.0;

const pairs = [
  // Light theme
  ["#2563EB", "#FFFFFF", AA_TEXT, "primary text on surface"],
  ["#FFFFFF", "#2563EB", AA_TEXT, "white on primary button"],
  ["#1D4ED8", "#DBEAFE", AA_TEXT, "primary on primary-soft"],
  ["#7C3AED", "#FFFFFF", AA_TEXT, "secondary text on surface"],
  ["#FFFFFF", "#7C3AED", AA_TEXT, "white on secondary button"],
  ["#6D28D9", "#EDE9FE", AA_TEXT, "secondary on secondary-soft"],
  ["#B45309", "#FEF3C7", AA_TEXT, "accent on accent-soft"],
  ["#0F172A", "#F59E0B", AA_TEXT, "ink on accent button"],
  ["#0F172A", "#F8FAFC", AA_TEXT, "ink on canvas"],
  ["#475569", "#F8FAFC", AA_TEXT, "ink-muted on canvas"],
  ["#334155", "#DBEAFE", AA_TEXT, "ink-on-soft on primary-soft"],
  ["#334155", "#EDE9FE", AA_TEXT, "ink-on-soft on secondary-soft"],
  ["#F8FAFC", "#1E1B4B", AA_TEXT, "canvas on brand-deep"],
  ["#F59E0B", "#1E1B4B", AA_TEXT, "accent on brand-deep"],
  // Dark theme
  ["#F1F5F9", "#0B1020", AA_TEXT, "ink on dark canvas"],
  ["#94A3B8", "#0B1020", AA_TEXT, "ink-muted on dark canvas"],
  ["#CBD5E1", "#1E3A8A", AA_TEXT, "ink-on-soft on dark primary-soft"],
  ["#CBD5E1", "#4C1D95", AA_TEXT, "ink-on-soft on dark secondary-soft"],
  ["#60A5FA", "#0B1020", AA_TEXT, "primary-text on dark canvas"],
  ["#A78BFA", "#0B1020", AA_TEXT, "secondary-text on dark canvas"],
  ["#FBBF24", "#0B1020", AA_TEXT, "accent on dark canvas"],
  ["#FFFFFF", "#2563EB", AA_TEXT, "white on dark primary button"],
  ["#FFFFFF", "#7C3AED", AA_TEXT, "white on dark secondary button"],
  ["#93C5FD", "#1E3A8A", AA_TEXT, "primary-on-soft in dark"],
  ["#C4B5FD", "#4C1D95", AA_TEXT, "secondary-on-soft in dark"],
  ["#FCD34D", "#78350F", AA_TEXT, "accent-strong on accent-soft in dark"],
  ["#FBBF24", "#080D1A", AA_TEXT, "accent on dark footer"],
  ["#2563EB", "#0B1020", AA_UI, "primary focus ring on dark canvas"],
];

function luminance(hex) {
  const channels = hex
    .replace("#", "")
    .match(/../g)
    .map((h) => parseInt(h, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

let failed = 0;
for (const [fg, bg, min, label] of pairs) {
  const ratio = contrast(fg, bg);
  const ok = ratio >= min;
  if (!ok) failed++;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${ratio.toFixed(2)}:1 (min ${min})  ${label}`
  );
}

if (failed > 0) {
  console.error(`\n${failed} contrast pair(s) failed.`);
  process.exit(1);
}
console.log(`\nAll ${pairs.length} contrast pairs pass.`);
