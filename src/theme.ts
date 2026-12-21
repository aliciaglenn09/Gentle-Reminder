export type ColorTheme = 'coastal' | 'serene' | 'neutral' | 'lavender' | 'bright' | 'highcontrast' | 'custom' | 'dusk' | 'pastel' | 'light';

export interface ColorTokens {
  // Surface tokens
  surfaceBase: string;              // Lightest base
  surfaceCard: string;              // Card primary fill
  surfaceCardWarm: string;          // Warm card variant
  surfaceSelectedFill: string;      // Selected state fill
  surfaceSelectedText: string;      // Selected state label/checkmark
  surfaceOutlineBg: string;         // Unselected / pill background
  surfaceOutlineBorder: string;     // Unselected border / pill border
  surfaceControlBg: string;         // Control element background
  surfaceControlBorder: string;     // Control element border
  surfaceControlDisabled: string;   // Disabled control / arrow
  surfaceHighlightFill: string;     // Badge/tag pill fill
  surfaceHighlightText: string;     // Badge/tag pill text
  surfaceDarkBg: string;            // Nightmare tab ONLY
  surfaceDarkAccent: string;        // Nightmare tab accent
  surfaceDarkText: string;          // Nightmare tab text
  surfaceDarkBody: string;          // Nightmare tab body copy

  // Typography tokens
  textHeading: string;              // Heading text / Vibe darkest tone
  textBody: string;                 // Body copy on light surfaces
  textBodyOnDark: string;           // Body copy on Nightmare tab

  // Icon / Accent tokens
  heartFill: string;                // Favorited state everywhere
  accentAction: string;             // Primary action fill (buttons only)
  accentActionHover: string;        // Primary action hover
  accentActionText: string;         // Primary action text
  accentDestructive: string;        // Destructive action fill (delete only)
  accentDestructiveText: string;    // Destructive action text
}

export interface ThemeColors {
  bgApp: string;
  bgDevice: string;
  bgCard: string;
  textMain: string;
  textMuted: string;
  border: string;
  accentPrimary: string;
  accentPrimaryLight: string;
  accentPrimaryDark: string;
  accentSecondary: string;
  accentSecondaryLight: string;
  accentSecondaryDark: string;
  accentTertiary: string;
  accentTertiaryLight: string;
  accentTertiaryDark: string;
  bgChip: string;
  tokens: ColorTokens;
}

// 1. Coastal Mist 9-tone Palette (Source-of-truth tones)
// Dark Azure #152e45 (darkest — headings + Nightmare tab)
// Gray Azure #5b7a93 (mid-dark — buttons only)
// Gray Cyan #96b3b4 (outline/border only)
// Seafoam #8DBFB7 (selected state)
// Light Gray #bab0b1 (disabled state)
// Pastel Gray Orange #d8c6b1 (light — card variant)
// Light Orange #f4d7cd (badge/tag/highlight)
// Coral #EBB2A3 (Nightmare tab accent + favorited heart only)
// Rust Clay #B5524A (destructive/delete only)
// Amber #C97A3D (body text)
// Light Gray #ededec (lightest — base)
export const COASTAL_MIST_TOKENS: ColorTokens = {
  surfaceBase: '#ededec',            // Light Gray #ededec (lightest — base)
  surfaceCard: '#ededec',            // Light Gray #ededec (primary)
  surfaceCardWarm: '#d8c6b1',        // Pastel Gray Orange #d8c6b1 (light — card variant)
  surfaceSelectedFill: '#8DBFB7',    // Seafoam #8DBFB7 (selected state)
  surfaceSelectedText: '#152e45',    // Dark Azure #152e45 (Vibe's darkest tone)
  surfaceOutlineBg: '#ededec',       // Light Gray #ededec bg
  surfaceOutlineBorder: '#96b3b4',   // Gray Cyan #96b3b4 (outline/border only)
  surfaceControlBg: '#ededec',       // Light Gray #ededec
  surfaceControlBorder: '#96b3b4',   // Gray Cyan #96b3b4
  surfaceControlDisabled: '#bab0b1', // Light Gray #bab0b1 (disabled state)
  surfaceHighlightFill: '#f4d7cd',   // Light Orange #f4d7cd (badge/tag/highlight)
  surfaceHighlightText: '#152e45',   // Dark Azure #152e45
  surfaceDarkBg: '#152e45',          // Dark Azure #152e45 (Nightmare tab ONLY)
  surfaceDarkAccent: '#EBB2A3',      // Coral #EBB2A3 (Nightmare tab accent + favorited heart only)
  surfaceDarkText: '#ededec',        // Light Gray #ededec
  surfaceDarkBody: '#f4d7cd',        // Light Orange #f4d7cd
  textHeading: '#152e45',            // Dark Azure #152e45 (darkest — headings)
  textBody: '#C97A3D',               // Amber #C97A3D (body text)
  textBodyOnDark: '#f4d7cd',         // Light Orange #f4d7cd
  heartFill: '#EBB2A3',              // Coral #EBB2A3 (favorited heart everywhere)
  accentAction: '#5b7a93',           // Gray Azure #5b7a93 (mid-dark — buttons only)
  accentActionHover: '#152e45',      // Dark Azure #152e45
  accentActionText: '#ededec',       // Light Gray #ededec
  accentDestructive: '#B5524A',      // Rust Clay #B5524A (destructive/delete only)
  accentDestructiveText: '#ededec',  // Light Gray #ededec
};

// 2. Serene Palette (NEW Source-of-truth tones)
// Pine Shadow #2E3D34 (darkest — headings + Nightmare tab)
// Sage #6E8B74 (mid-dark — buttons only)
// Stone Gray #A9B0A3 (outline/border only)
// Moss #8FAE7C (selected state)
// Light Gray #bab0b1 (disabled state)
// Warm Stone #D7D2C4 (light — card variant)
// Pale Sage #E6EAE0 (badge/tag/highlight)
// Clay #A9745E (Nightmare tab accent + favorited heart only)
// Deep Clay #8B4B3B (destructive/delete only)
// Chestnut #8C5A3C (body text)
// Light Gray #ededec (lightest — base)
export const SERENE_TOKENS: ColorTokens = {
  surfaceBase: '#ededec',            // Light Gray #ededec (lightest — base)
  surfaceCard: '#ededec',            // Light Gray #ededec (primary)
  surfaceCardWarm: '#D7D2C4',        // Warm Stone #D7D2C4 (light — card variant)
  surfaceSelectedFill: '#8FAE7C',    // Moss #8FAE7C (selected state)
  surfaceSelectedText: '#2E3D34',    // Pine Shadow #2E3D34 (Vibe's darkest tone)
  surfaceOutlineBg: '#ededec',       // Light Gray #ededec bg
  surfaceOutlineBorder: '#A9B0A3',   // Stone Gray #A9B0A3 (outline/border only)
  surfaceControlBg: '#ededec',       // Light Gray #ededec
  surfaceControlBorder: '#A9B0A3',   // Stone Gray #A9B0A3
  surfaceControlDisabled: '#bab0b1', // Light Gray #bab0b1 (disabled state)
  surfaceHighlightFill: '#E6EAE0',   // Pale Sage #E6EAE0 (badge/tag/highlight)
  surfaceHighlightText: '#2E3D34',   // Pine Shadow #2E3D34
  surfaceDarkBg: '#2E3D34',          // Pine Shadow #2E3D34 (Nightmare tab ONLY)
  surfaceDarkAccent: '#A9745E',      // Clay #A9745E (Nightmare tab accent + favorited heart only)
  surfaceDarkText: '#ededec',        // Light Gray #ededec
  surfaceDarkBody: '#E6EAE0',        // Pale Sage #E6EAE0
  textHeading: '#2E3D34',            // Pine Shadow #2E3D34 (darkest — headings)
  textBody: '#8C5A3C',               // Chestnut #8C5A3C (body text)
  textBodyOnDark: '#E6EAE0',         // Pale Sage #E6EAE0
  heartFill: '#A9745E',              // Clay #A9745E (favorited heart everywhere)
  accentAction: '#6E8B74',           // Sage #6E8B74 (mid-dark — buttons only)
  accentActionHover: '#2E3D34',      // Pine Shadow #2E3D34
  accentActionText: '#ededec',       // Light Gray #ededec
  accentDestructive: '#8B4B3B',      // Deep Clay #8B4B3B (destructive/delete only)
  accentDestructiveText: '#ededec',  // Light Gray #ededec
};

// 3. Light Mode Tokens (Source-of-truth values)
// surface-base: #F3EEFB
// surface-card: #FFFFFF
// surface-selected: #D8F0E4 fill, #2E9E8B checkmark/icon
// surface-unselected: #FFFFFF bg, #DCD3E8 outline border — NEVER dark
// surface-control: #FFFFFF bg, #B9A8D8 outline
// surface-control-disabled: #EAE4F2
// surface-dark-exception: same as Coastal Mist (Nightmare tab is fixed)
// text-heading: #22314A
// text-body: #C97A3D
// accent-action: #6B4FA0 (ONE fixed link/icon/button accent color for Light Mode)
// accent-destructive: #D64545
export const LIGHT_MODE_TOKENS: ColorTokens = {
  surfaceBase: '#F3EEFB',
  surfaceCard: '#FFFFFF',
  surfaceCardWarm: '#FBF8F5',
  surfaceSelectedFill: '#D8F0E4',
  surfaceSelectedText: '#2E9E8B',
  surfaceOutlineBg: '#FFFFFF',
  surfaceOutlineBorder: '#DCD3E8',
  surfaceControlBg: '#FFFFFF',
  surfaceControlBorder: '#B9A8D8',
  surfaceControlDisabled: '#EAE4F2',
  surfaceHighlightFill: '#F5D6CA',
  surfaceHighlightText: '#22314A',
  surfaceDarkBg: '#152e45',          // Fixed across all vibes (Nightmare tab)
  surfaceDarkAccent: '#EBB2A3',
  surfaceDarkText: '#ededec',
  surfaceDarkBody: '#f4d7cd',
  textHeading: '#22314A',
  textBody: '#C97A3D',
  textBodyOnDark: '#f4d7cd',
  heartFill: '#EBB2A3',              // Coral
  accentAction: '#6B4FA0',           // Unified fixed purple
  accentActionHover: '#22314A',
  accentActionText: '#FFFFFF',
  accentDestructive: '#D64545',
  accentDestructiveText: '#FFFFFF',
};

// 4. Soft Lavender Tokens
export const LAVENDER_TOKENS: ColorTokens = {
  surfaceBase: '#F8F7FB',
  surfaceCard: '#FFFFFF',
  surfaceCardWarm: '#FAF6FE',
  surfaceSelectedFill: '#D8F0E4',
  surfaceSelectedText: '#2E9E8B',
  surfaceOutlineBg: '#FFFFFF',
  surfaceOutlineBorder: '#EAE5F2',
  surfaceControlBg: '#FFFFFF',
  surfaceControlBorder: '#D5CCE5',
  surfaceControlDisabled: '#EDE8F5',
  surfaceHighlightFill: '#F5D6CA',
  surfaceHighlightText: '#2D263B',
  surfaceDarkBg: '#152e45',
  surfaceDarkAccent: '#EBB2A3',
  surfaceDarkText: '#ededec',
  surfaceDarkBody: '#f4d7cd',
  textHeading: '#2D263B',
  textBody: '#C97A3D',
  textBodyOnDark: '#f4d7cd',
  heartFill: '#EBB2A3',
  accentAction: '#8E7CB5',
  accentActionHover: '#2D263B',
  accentActionText: '#FFFFFF',
  accentDestructive: '#D64545',
  accentDestructiveText: '#FFFFFF',
};

// 5. Daylight Linen Tokens
export const BRIGHT_TOKENS: ColorTokens = {
  surfaceBase: '#FBF8F3',
  surfaceCard: '#FFFFFF',
  surfaceCardWarm: '#FDF7EE',
  surfaceSelectedFill: '#D8F0E4',
  surfaceSelectedText: '#2E9E8B',
  surfaceOutlineBg: '#FFFFFF',
  surfaceOutlineBorder: '#EDE6DA',
  surfaceControlBg: '#FFFFFF',
  surfaceControlBorder: '#DDD3C4',
  surfaceControlDisabled: '#EDE7DE',
  surfaceHighlightFill: '#F5D6CA',
  surfaceHighlightText: '#23272F',
  surfaceDarkBg: '#0D2B45',
  surfaceDarkAccent: '#EBB2A3',
  surfaceDarkText: '#F4F6F6',
  surfaceDarkBody: '#F5D6CA',
  textHeading: '#23272F',
  textBody: '#C97A3D',
  textBodyOnDark: '#F5D6CA',
  heartFill: '#EBB2A3',
  accentAction: '#E07A5F',
  accentActionHover: '#23272F',
  accentActionText: '#FFFFFF',
  accentDestructive: '#D64545',
  accentDestructiveText: '#FFFFFF',
};

// 6. High Contrast Tokens
export const HIGHCONTRAST_TOKENS: ColorTokens = {
  surfaceBase: '#F5F5F5',
  surfaceCard: '#FFFFFF',
  surfaceCardWarm: '#FAFAFA',
  surfaceSelectedFill: '#D8F0E4',
  surfaceSelectedText: '#047857',
  surfaceOutlineBg: '#FFFFFF',
  surfaceOutlineBorder: '#D1D5DB',
  surfaceControlBg: '#FFFFFF',
  surfaceControlBorder: '#9CA3AF',
  surfaceControlDisabled: '#E5E7EB',
  surfaceHighlightFill: '#FEE2E2',
  surfaceHighlightText: '#111827',
  surfaceDarkBg: '#0D2B45',
  surfaceDarkAccent: '#EBB2A3',
  surfaceDarkText: '#F4F6F6',
  surfaceDarkBody: '#F5D6CA',
  textHeading: '#111827',
  textBody: '#B45309',
  textBodyOnDark: '#F5D6CA',
  heartFill: '#EBB2A3',
  accentAction: '#1D4ED8',
  accentActionHover: '#1E40AF',
  accentActionText: '#FFFFFF',
  accentDestructive: '#DC2626',
  accentDestructiveText: '#FFFFFF',
};

export const THEME_PALETTES: Record<ColorTheme, ThemeColors> = {
  // 1. Coastal Mist (Source of Truth 9-tone Palette)
  coastal: {
    bgApp: COASTAL_MIST_TOKENS.surfaceBase,
    bgDevice: COASTAL_MIST_TOKENS.surfaceCard,
    bgCard: COASTAL_MIST_TOKENS.surfaceCard,
    textMain: COASTAL_MIST_TOKENS.textHeading,
    textMuted: COASTAL_MIST_TOKENS.textBody,
    border: COASTAL_MIST_TOKENS.surfaceOutlineBorder,
    accentPrimary: COASTAL_MIST_TOKENS.accentAction,
    accentPrimaryLight: COASTAL_MIST_TOKENS.surfaceSelectedFill,
    accentPrimaryDark: COASTAL_MIST_TOKENS.accentAction,
    accentSecondary: COASTAL_MIST_TOKENS.surfaceHighlightFill,
    accentSecondaryLight: COASTAL_MIST_TOKENS.surfaceHighlightFill,
    accentSecondaryDark: COASTAL_MIST_TOKENS.textHeading,
    accentTertiary: COASTAL_MIST_TOKENS.heartFill,
    accentTertiaryLight: COASTAL_MIST_TOKENS.surfaceCardWarm,
    accentTertiaryDark: COASTAL_MIST_TOKENS.textHeading,
    bgChip: COASTAL_MIST_TOKENS.surfaceOutlineBg,
    tokens: COASTAL_MIST_TOKENS,
  },
  pastel: {
    bgApp: COASTAL_MIST_TOKENS.surfaceBase,
    bgDevice: COASTAL_MIST_TOKENS.surfaceCard,
    bgCard: COASTAL_MIST_TOKENS.surfaceCard,
    textMain: COASTAL_MIST_TOKENS.textHeading,
    textMuted: COASTAL_MIST_TOKENS.textBody,
    border: COASTAL_MIST_TOKENS.surfaceOutlineBorder,
    accentPrimary: COASTAL_MIST_TOKENS.accentAction,
    accentPrimaryLight: COASTAL_MIST_TOKENS.surfaceSelectedFill,
    accentPrimaryDark: COASTAL_MIST_TOKENS.accentAction,
    accentSecondary: COASTAL_MIST_TOKENS.surfaceHighlightFill,
    accentSecondaryLight: COASTAL_MIST_TOKENS.surfaceHighlightFill,
    accentSecondaryDark: COASTAL_MIST_TOKENS.textHeading,
    accentTertiary: COASTAL_MIST_TOKENS.heartFill,
    accentTertiaryLight: COASTAL_MIST_TOKENS.surfaceCardWarm,
    accentTertiaryDark: COASTAL_MIST_TOKENS.textHeading,
    bgChip: COASTAL_MIST_TOKENS.surfaceOutlineBg,
    tokens: COASTAL_MIST_TOKENS,
  },

  // 2. Serene (NEW Source of Truth Palette)
  serene: {
    bgApp: SERENE_TOKENS.surfaceBase,
    bgDevice: SERENE_TOKENS.surfaceCard,
    bgCard: SERENE_TOKENS.surfaceCard,
    textMain: SERENE_TOKENS.textHeading,
    textMuted: SERENE_TOKENS.textBody,
    border: SERENE_TOKENS.surfaceOutlineBorder,
    accentPrimary: SERENE_TOKENS.accentAction,
    accentPrimaryLight: SERENE_TOKENS.surfaceSelectedFill,
    accentPrimaryDark: SERENE_TOKENS.accentAction,
    accentSecondary: SERENE_TOKENS.surfaceHighlightFill,
    accentSecondaryLight: SERENE_TOKENS.surfaceHighlightFill,
    accentSecondaryDark: SERENE_TOKENS.textHeading,
    accentTertiary: SERENE_TOKENS.heartFill,
    accentTertiaryLight: SERENE_TOKENS.surfaceCardWarm,
    accentTertiaryDark: SERENE_TOKENS.textHeading,
    bgChip: SERENE_TOKENS.surfaceOutlineBg,
    tokens: SERENE_TOKENS,
  },

  // 3. Light Mode (Lavender-tinted base with unified purple accent)
  neutral: {
    bgApp: LIGHT_MODE_TOKENS.surfaceBase,
    bgDevice: LIGHT_MODE_TOKENS.surfaceCard,
    bgCard: LIGHT_MODE_TOKENS.surfaceCard,
    textMain: LIGHT_MODE_TOKENS.textHeading,
    textMuted: LIGHT_MODE_TOKENS.textBody,
    border: LIGHT_MODE_TOKENS.surfaceOutlineBorder,
    accentPrimary: LIGHT_MODE_TOKENS.accentAction,
    accentPrimaryLight: LIGHT_MODE_TOKENS.surfaceSelectedFill,
    accentPrimaryDark: LIGHT_MODE_TOKENS.accentAction,
    accentSecondary: LIGHT_MODE_TOKENS.surfaceHighlightFill,
    accentSecondaryLight: LIGHT_MODE_TOKENS.surfaceHighlightFill,
    accentSecondaryDark: LIGHT_MODE_TOKENS.textHeading,
    accentTertiary: LIGHT_MODE_TOKENS.heartFill,
    accentTertiaryLight: LIGHT_MODE_TOKENS.surfaceCardWarm,
    accentTertiaryDark: LIGHT_MODE_TOKENS.textHeading,
    bgChip: LIGHT_MODE_TOKENS.surfaceOutlineBg,
    tokens: LIGHT_MODE_TOKENS,
  },
  light: {
    bgApp: LIGHT_MODE_TOKENS.surfaceBase,
    bgDevice: LIGHT_MODE_TOKENS.surfaceCard,
    bgCard: LIGHT_MODE_TOKENS.surfaceCard,
    textMain: LIGHT_MODE_TOKENS.textHeading,
    textMuted: LIGHT_MODE_TOKENS.textBody,
    border: LIGHT_MODE_TOKENS.surfaceOutlineBorder,
    accentPrimary: LIGHT_MODE_TOKENS.accentAction,
    accentPrimaryLight: LIGHT_MODE_TOKENS.surfaceSelectedFill,
    accentPrimaryDark: LIGHT_MODE_TOKENS.accentAction,
    accentSecondary: LIGHT_MODE_TOKENS.surfaceHighlightFill,
    accentSecondaryLight: LIGHT_MODE_TOKENS.surfaceHighlightFill,
    accentSecondaryDark: LIGHT_MODE_TOKENS.textHeading,
    accentTertiary: LIGHT_MODE_TOKENS.heartFill,
    accentTertiaryLight: LIGHT_MODE_TOKENS.surfaceCardWarm,
    accentTertiaryDark: LIGHT_MODE_TOKENS.textHeading,
    bgChip: LIGHT_MODE_TOKENS.surfaceOutlineBg,
    tokens: LIGHT_MODE_TOKENS,
  },

  // 3. Soft Lavender
  lavender: {
    bgApp: LAVENDER_TOKENS.surfaceBase,
    bgDevice: LAVENDER_TOKENS.surfaceCard,
    bgCard: LAVENDER_TOKENS.surfaceCard,
    textMain: LAVENDER_TOKENS.textHeading,
    textMuted: LAVENDER_TOKENS.textBody,
    border: LAVENDER_TOKENS.surfaceOutlineBorder,
    accentPrimary: LAVENDER_TOKENS.accentAction,
    accentPrimaryLight: LAVENDER_TOKENS.surfaceSelectedFill,
    accentPrimaryDark: LAVENDER_TOKENS.accentAction,
    accentSecondary: LAVENDER_TOKENS.surfaceHighlightFill,
    accentSecondaryLight: LAVENDER_TOKENS.surfaceHighlightFill,
    accentSecondaryDark: LAVENDER_TOKENS.textHeading,
    accentTertiary: LAVENDER_TOKENS.heartFill,
    accentTertiaryLight: LAVENDER_TOKENS.surfaceCardWarm,
    accentTertiaryDark: LAVENDER_TOKENS.textHeading,
    bgChip: LAVENDER_TOKENS.surfaceOutlineBg,
    tokens: LAVENDER_TOKENS,
  },
  dusk: {
    bgApp: LAVENDER_TOKENS.surfaceBase,
    bgDevice: LAVENDER_TOKENS.surfaceCard,
    bgCard: LAVENDER_TOKENS.surfaceCard,
    textMain: LAVENDER_TOKENS.textHeading,
    textMuted: LAVENDER_TOKENS.textBody,
    border: LAVENDER_TOKENS.surfaceOutlineBorder,
    accentPrimary: LAVENDER_TOKENS.accentAction,
    accentPrimaryLight: LAVENDER_TOKENS.surfaceSelectedFill,
    accentPrimaryDark: LAVENDER_TOKENS.accentAction,
    accentSecondary: LAVENDER_TOKENS.surfaceHighlightFill,
    accentSecondaryLight: LAVENDER_TOKENS.surfaceHighlightFill,
    accentSecondaryDark: LAVENDER_TOKENS.textHeading,
    accentTertiary: LAVENDER_TOKENS.heartFill,
    accentTertiaryLight: LAVENDER_TOKENS.surfaceCardWarm,
    accentTertiaryDark: LAVENDER_TOKENS.textHeading,
    bgChip: LAVENDER_TOKENS.surfaceOutlineBg,
    tokens: LAVENDER_TOKENS,
  },

  // 4. Daylight Linen
  bright: {
    bgApp: BRIGHT_TOKENS.surfaceBase,
    bgDevice: BRIGHT_TOKENS.surfaceCard,
    bgCard: BRIGHT_TOKENS.surfaceCard,
    textMain: BRIGHT_TOKENS.textHeading,
    textMuted: BRIGHT_TOKENS.textBody,
    border: BRIGHT_TOKENS.surfaceOutlineBorder,
    accentPrimary: BRIGHT_TOKENS.accentAction,
    accentPrimaryLight: BRIGHT_TOKENS.surfaceSelectedFill,
    accentPrimaryDark: BRIGHT_TOKENS.accentAction,
    accentSecondary: BRIGHT_TOKENS.surfaceHighlightFill,
    accentSecondaryLight: BRIGHT_TOKENS.surfaceHighlightFill,
    accentSecondaryDark: BRIGHT_TOKENS.textHeading,
    accentTertiary: BRIGHT_TOKENS.heartFill,
    accentTertiaryLight: BRIGHT_TOKENS.surfaceCardWarm,
    accentTertiaryDark: BRIGHT_TOKENS.textHeading,
    bgChip: BRIGHT_TOKENS.surfaceOutlineBg,
    tokens: BRIGHT_TOKENS,
  },

  // 5. High Contrast
  highcontrast: {
    bgApp: HIGHCONTRAST_TOKENS.surfaceBase,
    bgDevice: HIGHCONTRAST_TOKENS.surfaceCard,
    bgCard: HIGHCONTRAST_TOKENS.surfaceCard,
    textMain: HIGHCONTRAST_TOKENS.textHeading,
    textMuted: HIGHCONTRAST_TOKENS.textBody,
    border: HIGHCONTRAST_TOKENS.surfaceOutlineBorder,
    accentPrimary: HIGHCONTRAST_TOKENS.accentAction,
    accentPrimaryLight: HIGHCONTRAST_TOKENS.surfaceSelectedFill,
    accentPrimaryDark: HIGHCONTRAST_TOKENS.accentAction,
    accentSecondary: HIGHCONTRAST_TOKENS.surfaceHighlightFill,
    accentSecondaryLight: HIGHCONTRAST_TOKENS.surfaceHighlightFill,
    accentSecondaryDark: HIGHCONTRAST_TOKENS.textHeading,
    accentTertiary: HIGHCONTRAST_TOKENS.heartFill,
    accentTertiaryLight: HIGHCONTRAST_TOKENS.surfaceCardWarm,
    accentTertiaryDark: HIGHCONTRAST_TOKENS.textHeading,
    bgChip: HIGHCONTRAST_TOKENS.surfaceOutlineBg,
    tokens: HIGHCONTRAST_TOKENS,
  },

  // 6. Custom Palette
  custom: {
    bgApp: '#F4F6F6',
    bgDevice: '#FFFFFF',
    bgCard: '#FFFFFF',
    textMain: '#0D2B45',
    textMuted: '#C97A3D',
    border: '#94B6C3',
    accentPrimary: '#5A7D9A',
    accentPrimaryLight: '#8DBFB7',
    accentPrimaryDark: '#0D2B45',
    accentSecondary: '#F5D6CA',
    accentSecondaryLight: '#F5D6CA',
    accentSecondaryDark: '#0D2B45',
    accentTertiary: '#EBB2A3',
    accentTertiaryLight: '#DCC7AA',
    accentTertiaryDark: '#0D2B45',
    bgChip: '#F4F6F6',
    tokens: {
      ...COASTAL_MIST_TOKENS,
    },
  },
};

export function getThemeTokens(theme: ColorTheme): ColorTokens {
  const safeTheme: ColorTheme = THEME_PALETTES[theme] ? theme : 'coastal';
  return THEME_PALETTES[safeTheme].tokens;
}

export function getThemeVariables(
  theme: ColorTheme,
  _isNight?: boolean,
  customPrimary?: string,
  customAccent?: string
): Record<string, string> {
  const safeTheme: ColorTheme = THEME_PALETTES[theme] ? theme : 'coastal';
  const palette = { ...THEME_PALETTES[safeTheme] };
  let tokens: ColorTokens = { ...palette.tokens };

  if (theme === 'custom' && customPrimary && customAccent) {
    tokens = {
      ...tokens,
      accentAction: customPrimary,
      surfaceOutlineBorder: customAccent,
      surfaceControlBorder: customAccent,
    };
    palette.accentPrimary = customPrimary;
    palette.accentSecondary = customAccent;
  }

  return {
    // 1. Primary named token variables (--color-*)
    '--color-surface-base': tokens.surfaceBase,
    '--color-surface-card': tokens.surfaceCard,
    '--color-surface-card-warm': tokens.surfaceCardWarm,
    '--color-surface-selected': tokens.surfaceSelectedFill,
    '--color-surface-selected-fill': tokens.surfaceSelectedFill,
    '--color-surface-selected-text': tokens.surfaceSelectedText,
    '--color-surface-outline-bg': tokens.surfaceOutlineBg,
    '--color-surface-outline-border': tokens.surfaceOutlineBorder,
    '--color-surface-unselected': tokens.surfaceOutlineBorder,
    '--color-surface-unselected-bg': tokens.surfaceOutlineBg,
    '--color-surface-unselected-border': tokens.surfaceOutlineBorder,
    '--color-surface-control-bg': tokens.surfaceControlBg,
    '--color-surface-control-border': tokens.surfaceControlBorder,
    '--color-surface-control-disabled': tokens.surfaceControlDisabled,
    '--color-surface-highlight': tokens.surfaceHighlightFill,
    '--color-surface-highlight-text': tokens.surfaceHighlightText,
    '--color-surface-dark-bg': tokens.surfaceDarkBg,
    '--color-surface-dark-accent': tokens.surfaceDarkAccent,
    '--color-surface-dark-text': tokens.surfaceDarkText,
    '--color-surface-dark-body': tokens.surfaceDarkBody,
    '--color-text-heading': tokens.textHeading,
    '--color-text-body': tokens.textBody,
    '--color-text-body-on-dark': tokens.textBodyOnDark,
    '--color-heart-fill': tokens.heartFill,
    '--color-accent-action': tokens.accentAction,
    '--color-accent-action-hover': tokens.accentActionHover,
    '--color-accent-action-text': tokens.accentActionText,
    '--color-accent-destructive': tokens.accentDestructive,
    '--color-accent-destructive-text': tokens.accentDestructiveText,

    // 2. Direct named token variables (e.g. --surface-base, --accent-action)
    '--surface-base': tokens.surfaceBase,
    '--surface-card': tokens.surfaceCard,
    '--surface-card-warm': tokens.surfaceCardWarm,
    '--surface-selected': tokens.surfaceSelectedFill,
    '--surface-selected-text': tokens.surfaceSelectedText,
    '--surface-outline': tokens.surfaceOutlineBorder,
    '--surface-outline-bg': tokens.surfaceOutlineBg,
    '--surface-outline-border': tokens.surfaceOutlineBorder,
    '--surface-unselected': tokens.surfaceOutlineBorder,
    '--surface-unselected-bg': tokens.surfaceOutlineBg,
    '--surface-unselected-border': tokens.surfaceOutlineBorder,
    '--surface-control': tokens.surfaceControlBorder,
    '--surface-control-bg': tokens.surfaceControlBg,
    '--surface-control-border': tokens.surfaceControlBorder,
    '--surface-control-disabled': tokens.surfaceControlDisabled,
    '--surface-highlight': tokens.surfaceHighlightFill,
    '--surface-highlight-text': tokens.surfaceHighlightText,
    '--surface-dark-exception': tokens.surfaceDarkBg,
    '--surface-dark-bg': tokens.surfaceDarkBg,
    '--surface-dark-accent': tokens.surfaceDarkAccent,
    '--surface-dark-text': tokens.surfaceDarkText,
    '--surface-dark-body': tokens.surfaceDarkBody,
    '--text-heading': tokens.textHeading,
    '--text-body': tokens.textBody,
    '--text-body-on-dark': tokens.textBodyOnDark,
    '--heart-fill': tokens.heartFill,
    '--accent-action': tokens.accentAction,
    '--accent-action-hover': tokens.accentActionHover,
    '--accent-action-text': tokens.accentActionText,
    '--accent-destructive': tokens.accentDestructive,
    '--accent-destructive-text': tokens.accentDestructiveText,

    // 3. Backward-compatibility theme variables (--theme-*)
    '--theme-bg-app': tokens.surfaceBase,
    '--theme-bg-device': tokens.surfaceCard,
    '--theme-bg-card': tokens.surfaceCard,
    '--theme-text-main': tokens.textHeading,
    '--theme-text-muted': tokens.textBody,
    '--theme-border': tokens.surfaceOutlineBorder,
    '--theme-accent-primary': tokens.accentAction,
    '--theme-accent-primary-light': tokens.surfaceSelectedFill,
    '--theme-accent-primary-dark': tokens.accentAction,
    '--theme-accent-secondary': tokens.surfaceHighlightFill,
    '--theme-accent-secondary-light': tokens.surfaceHighlightFill,
    '--theme-accent-secondary-dark': tokens.textHeading,
    '--theme-accent-tertiary': tokens.heartFill,
    '--theme-accent-tertiary-light': tokens.surfaceCardWarm,
    '--theme-accent-tertiary-dark': tokens.textHeading,
    '--theme-bg-chip': tokens.surfaceOutlineBg,
  };
}
