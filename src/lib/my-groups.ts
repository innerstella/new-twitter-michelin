/**
 * @description 내 그룹(즐겨찾기)·최근 본 그룹 (#70)
 * - 브라우저 localStorage에만 저장한다. 로그인·서버 저장 없음.
 * - 같은 탭의 다른 컴포넌트, 다른 탭과도 맞춰지도록 이벤트로 알린다.
 * - react-snap 프리렌더 HTML에는 항상 빈 목록으로 들어가고, 화면에 붙은 뒤 채운다.
 */
import { useCallback, useEffect, useState } from 'react';
import groupData from '../data/group.json';

const FAVORITES_KEY = 'myGroups';
const RECENTS_KEY = 'recentGroups';
const MAX_RECENTS = 6;
const CHANGE_EVENT = 'my-groups-change';

const GROUP_NAMES = new Set(groupData.map((group) => group.name));

/** 저장된 목록을 읽는다. 지금 없는 그룹(이름이 바뀌었거나 지워진 그룹)은 뺀다 */
const read = (key: string): string[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((name) => GROUP_NAMES.has(name))
      : [];
  } catch {
    return [];
  }
};

const write = (key: string, value: string[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // 시크릿 모드 등으로 저장이 막히면 조용히 넘어간다
  }
};

/** 그룹 페이지를 열 때 최근 본 그룹 맨 앞에 넣는다 */
export const addRecentGroup = (name: string) => {
  if (!GROUP_NAMES.has(name)) return;
  const next = [name, ...read(RECENTS_KEY).filter((n) => n !== name)];
  write(RECENTS_KEY, next.slice(0, MAX_RECENTS));
};

export const useMyGroups = () => {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => {
      setFavorites(read(FAVORITES_KEY));
      setRecents(read(RECENTS_KEY));
    };
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleFavorite = useCallback((name: string) => {
    const current = read(FAVORITES_KEY);
    const next = current.includes(name)
      ? current.filter((n) => n !== name)
      : [...current, name];
    write(FAVORITES_KEY, next);
    return !current.includes(name);
  }, []);

  return { favorites, recents, toggleFavorite };
};
