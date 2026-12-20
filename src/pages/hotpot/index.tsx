import { Spacer } from '@chakra-ui/react';
import { useState } from 'react';
import styled from 'styled-components';
import Template from '../../templates';
import Bar from '../group/components/Bar';
import KeywordChips from './components/KeywordChips';
import PopularCards from './components/PopularCards';
import RecipeList from './components/RecipeList';
import SearchBar from './components/SearchBar';
import Seo from '../../components/Seo';
import StickyTop from '../../components/StickyTop';
import { useRecipes } from './lib/recipes';
import { Keyword } from './types';

const HotpotPage = () => {
  const { recipes, isLoading } = useRecipes();
  const [keyword, setKeyword] = useState<Keyword | null>(null);

  const filtered = keyword
    ? recipes.filter((r) => r.keyword === keyword)
    : recipes;

  return (
    <Template>
      <Seo
        // 소스를 불러온 뒤에만 광고를 싣는다 (불러오는 중·실패 화면 제외)
        ads={!isLoading && recipes.length > 0}
        title="훠궈 소스 백과사전"
        description="훠궈 소스 조합 레시피를 모아 둔 백과사전입니다. 맛 키워드와 인기순으로 소스를 찾고, 이름이나 재료로 검색해 보세요."
      />
      <HotpotPageWrapper>
        <Bar title="🍲 훠궈 소스 백과사전" />
        {/* 스크롤해도 검색창과 맛 키워드 필터는 위에 붙어 있게 */}
        <StickyTop>
          <SearchBar recipes={recipes} />
          <Spacer height="16px" />
          <KeywordChips selected={keyword} onSelect={setKeyword} />
        </StickyTop>
        <Spacer height="8px" />
        <PopularCards recipes={filtered} />
        <Spacer height="24px" />
        <RecipeList recipes={filtered} isLoading={isLoading} />
      </HotpotPageWrapper>
    </Template>
  );
};

export default HotpotPage;

const HotpotPageWrapper = styled.div`
  width: 100%;
  min-height: 100dvh;
  padding: 0 25px 40px;
  background-color: var(--tm-bg);
  font-family: 'SUIT', sans-serif;
  box-sizing: border-box;
`;
