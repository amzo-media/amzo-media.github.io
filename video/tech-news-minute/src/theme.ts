export const C = {
  bg: '#030406',
  text: '#F5F6F8',
  muted: '#9AA0AE',
  dim: '#5B6170',
  glass: 'rgba(18,20,26,0.72)',
  line: 'rgba(255,255,255,0.10)',
  // platform brand accents
  claude: '#D97757',
  claudeLight: '#F0A584',
  meta: '#0866FF',
  metaLight: '#4AA3FF',
  sunoA: '#FF7A1A',
  sunoB: '#FF2E7E',
  neutral: '#8AA4FF',
};
export const SUNO_GRAD = `linear-gradient(100deg, ${C.sunoA}, ${C.sunoB})`;

// accent colour of each scene (used for cinematic lighting)
export const SCENE_ACCENT: Record<string, string> = {
  intro: '#7C8CFF',
  quick: C.claude,
  translate: C.claude,
  muse: C.meta,
  suno: C.sunoB,
  outro: '#9C8CFF',
};
