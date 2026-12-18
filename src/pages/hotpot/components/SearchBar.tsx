import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { searchRecipes } from '../lib/recipes';
import { Recipe } from '../types';

interface Props {
  recipes: Recipe[];
}

/** 소스 이름이나 재료로 검색 (예: "마늘") */
const SearchBar = ({ recipes }: Props) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  const results = searchRecipes(recipes, query);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // 이름이 아니라 재료로 찾은 경우, 어떤 재료가 맞았는지 보여 준다
  const matchedIngredient = (recipe: Recipe) => {
    const q = query.replace(/\s/g, '').toLowerCase();
    if (recipe.name.replace(/\s/g, '').toLowerCase().includes(q)) return null;
    return recipe.ingredient.find((i) =>
      i.replace(/\s/g, '').toLowerCase().includes(q)
    );
  };

  return (
    <Wrapper ref={ref}>
      <Input
        type="search"
        aria-label="소스 이름이나 재료로 검색"
        placeholder="🔍  소스 이름이나 재료로 검색 (예: 마늘)"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
      />
      {open && query.trim() && (
        <Dropdown>
          {results.length === 0 ? (
            <Empty>'{query.trim()}'에 맞는 소스가 없어요</Empty>
          ) : (
            results.map((r) => {
              const ingredient = matchedIngredient(r);
              return (
                <DropdownItem
                  key={r.id}
                  onClick={() => {
                    setOpen(false);
                    setQuery('');
                    navigate(`/hotpot/detail/${r.id}`);
                  }}
                >
                  {r.name}
                  <KeywordTag> #{r.keyword}</KeywordTag>
                  {ingredient && <Matched>{ingredient}</Matched>}
                </DropdownItem>
              );
            })
          )}
        </Dropdown>
      )}
    </Wrapper>
  );
};

export default SearchBar;

const Wrapper = styled.div`
  position: relative;
  width: 100%;
`;

const Input = styled.input`
  width: 100%;
  height: 48px;
  padding: 0 16px;
  box-sizing: border-box;
  border: 1px solid var(--tm-input-border);
  border-radius: 12px;
  font-family: 'SUIT', sans-serif;
  font-size: 14px;
  outline: none;
  background: var(--tm-surface);

  &:focus {
    border-color: #bc1d1b;
  }
`;

const Dropdown = styled.ul`
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: var(--tm-surface);
  border: 1px solid var(--tm-input-border);
  border-radius: 12px;
  box-shadow: 0 4px 12px var(--tm-shadow);
  list-style: none;
  margin: 0;
  padding: 6px 0;
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
`;

const DropdownItem = styled.li`
  padding: 10px 16px;
  font-family: 'SUIT', sans-serif;
  font-size: 14px;
  cursor: pointer;

  &:hover {
    background: var(--tm-surface-accent);
  }
`;

const KeywordTag = styled.span`
  color: #ae2f1e;
  font-size: 12px;
`;

const Matched = styled.span`
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: var(--tm-text-muted);
`;

const Empty = styled.li`
  padding: 12px 16px;
  font-family: 'SUIT', sans-serif;
  font-size: 14px;
  color: var(--tm-text-muted);
`;
