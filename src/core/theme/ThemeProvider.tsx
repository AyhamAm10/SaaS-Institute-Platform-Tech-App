import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useSchemePreference } from './preference';
import { darkTokens, lightTokens, type ThemeTokens } from './tokens';
import { useInstituteBranding, type InstituteBranding } from '@/core/brand/useInstituteBranding';
import { generalPalette, isGeneralApp } from '@/core/brand/app-brand';
import { instituteTokens } from './institute-tokens';

export type Scheme = 'light' | 'dark';
export interface Theme extends ThemeTokens { scheme: Scheme; institute?: InstituteBranding; invitedCode?: string | null }

const build = (scheme: Scheme, institute?: InstituteBranding, invitedCode?: string | null): Theme => ({
  scheme, institute, invitedCode, ...instituteTokens(scheme === 'dark' ? darkTokens : lightTokens, scheme, institute, isGeneralApp ? generalPalette : undefined),
});
const ThemeContext = createContext<Theme>(build('light'));

/** Combines the institute identity with the user's light or dark preference. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const preference = useSchemePreference((s) => s.preference);
  const hydrate = useSchemePreference((s) => s.hydrate);
  useEffect(() => { void hydrate(); }, [hydrate]);
  const scheme: Scheme = (preference === 'system' ? system : preference) === 'dark' ? 'dark' : 'light';
  const { brand, invitedCode } = useInstituteBranding();
  const theme = useMemo(() => build(scheme, brand, invitedCode), [scheme, brand, invitedCode]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

/** Forces one scheme for a subtree (e.g. the always-dark login). */
export function ThemeScope({ scheme, children }: { scheme: Scheme; children: ReactNode }) {
  const { institute, invitedCode } = useContext(ThemeContext);
  const theme = useMemo(() => build(scheme, institute, invitedCode), [scheme, institute, invitedCode]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): Theme => useContext(ThemeContext);
