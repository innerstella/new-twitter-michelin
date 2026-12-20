import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Keyword, Recipe } from '../types';

export const KEYWORDS: { label: string; value: Keyword }[] = [
  { label: '🌶 매콤', value: '매콤' },
  { label: '🧂 짭잘', value: '짭잘' },
  { label: '🍋 새콤', value: '새콤' },
  { label: '🍯 달콤', value: '달콤' },
  { label: '🥜 고소', value: '고소' },
];

/** DB 행(Supabase hotpot_source) → Recipe. 재료는 배열(`ingredients`)이 기본이고, 쉼표 문자열도 받는다 */
export const toRecipe = (id: string, data: Record<string, unknown>): Recipe => {
  const raw = data.ingredients;
  const ingredient: string[] = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
  return {
    id,
    name: String(data.name ?? ''),
    keyword: data.keyword as Keyword,
    view: Number(data.view ?? 0),
    ingredient,
  };
};

export interface Ingredient {
  name: string;
  /** 화면에 보여 줄 양 (예: "2", "1숟가락", "많이"). 없으면 빈 문자열 */
  amount: string;
  /** 양이 숫자만 있을 때의 값. 비율 막대에 쓴다 */
  ratio: number | null;
}

/**
 * "칠리소스 2" → { name: "칠리소스", amount: "2", ratio: 2 }
 * "참기름 1/3" → { name: "참기름", amount: "1/3", ratio: 0.333… }
 * "오향우육 1숟가락" → { name: "오향우육", amount: "1숟가락", ratio: null }
 * "굴소스 많이" → { name: "굴소스", amount: "많이", ratio: null }
 * "고수" → { name: "고수", amount: "", ratio: null }
 */
export const parseIngredient = (text: string): Ingredient => {
  const trimmed = text.trim();
  const numberOnly = trimmed.match(/^(.+?)\s+(\d+(?:\.\d+)?)(?:\/(\d+))?$/);
  if (numberOnly) {
    const [, name, value, denominator] = numberOnly;
    return {
      name,
      amount: denominator ? `${value}/${denominator}` : value,
      ratio: Number(value) / (denominator ? Number(denominator) : 1),
    };
  }
  const withUnit = trimmed.match(/^(.+?)\s+(\d.*|많이|조금|약간)$/);
  if (withUnit) return { name: withUnit[1], amount: withUnit[2], ratio: null };
  return { name: trimmed, amount: '', ratio: null };
};

const normalize = (s: string) => s.replace(/\s/g, '').toLowerCase();

/** 소스 이름 또는 재료에 검색어가 들어간 소스 */
export const searchRecipes = (recipes: Recipe[], query: string) => {
  const q = normalize(query);
  if (!q) return [];
  return recipes.filter(
    (r) =>
      normalize(r.name).includes(q) ||
      r.ingredient.some((i) => normalize(i).includes(q))
  );
};

// 목록·검색·상세의 추천이 같은 데이터를 쓰므로 한 번만 불러와 공유한다
let cache: Promise<Recipe[]> | null = null;

/** 앱이 쓰는 칸만 읽는다 (#93) */
export const HOTPOT_COLUMNS = 'id, name, keyword, ingredients, view';

const fetchRecipes = () => {
  if (!cache) {
    cache = Promise.resolve(
      supabase.from('hotpot_source').select(HOTPOT_COLUMNS)
    )
      .then(({ data, error }) => {
        if (error) throw error;
        return (data ?? []).map((row) => toRecipe(row.id, row));
      })
      .catch((error) => {
        cache = null; // 실패하면 다음에 다시 시도
        throw error;
      });
  }
  return cache;
};

export const useRecipes = () => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    fetchRecipes()
      .then((list) => alive && setRecipes(list))
      .catch(() => alive && setRecipes([]))
      .finally(() => alive && setIsLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return { recipes, isLoading };
};
