import { useCallback, useEffect, useState } from 'react';
import trackEvent from '../util/track-event';

/**
 * 다크모드 (#54)
 * - 테마는 <html>의 class(light/dark)로 정한다. 색은 src/index.css의 --tm-* 변수, Radix Themes는 .dark class를 따른다.
 * - 첫 화면은 public/index.html의 인라인 스크립트가 같은 규칙으로 정해서 깜빡임이 없다. 규칙을 바꾸면 거기도 같이 바꾼다.
 * - 저장된 선택이 있으면 그것을, 없으면 시스템 설정(prefers-color-scheme)을 따른다.
 */
export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

const getStoredTheme = (): ThemeMode | null => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
};

const getSystemTheme = (): ThemeMode =>
  window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light';

const applyTheme = (mode: ThemeMode) => {
  const classList = document.documentElement.classList;
  classList.toggle('dark', mode === 'dark');
  classList.toggle('light', mode === 'light');
};

const getCurrentTheme = (): ThemeMode =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light';

export const useTheme = () => {
  // 프리렌더링 HTML과 hydration 결과가 같도록 처음엔 light로 그리고, 마운트 후 실제 값으로 맞춘다
  const [theme, setTheme] = useState<ThemeMode>('light');

  useEffect(() => {
    setTheme(getCurrentTheme());

    // 직접 고른 적이 없으면 시스템 설정이 바뀔 때 따라간다
    const media = window.matchMedia?.(DARK_QUERY);
    if (!media) return;
    const onChange = () => {
      if (getStoredTheme()) return;
      const next = getSystemTheme();
      applyTheme(next);
      setTheme(next);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // 저장을 못 해도 이번 방문에는 적용한다
    }
    applyTheme(next);
    setTheme(next);
    trackEvent('toggle_theme', { theme: next });
  }, []);

  return { theme, toggleTheme };
};
