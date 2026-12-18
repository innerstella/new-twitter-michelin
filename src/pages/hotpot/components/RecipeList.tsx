import { Badge, Flex, Text } from '@radix-ui/themes';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Recipe } from '../types';

type Sort = 'popular' | 'name';

interface Props {
  recipes: Recipe[];
  isLoading: boolean;
}

/** 정렬 가능한 소스 목록. 페이지 전체가 스크롤된다 */
const RecipeList = ({ recipes, isLoading }: Props) => {
  const [sort, setSort] = useState<Sort>('popular');

  const sorted = [...recipes].sort((a, b) =>
    sort === 'popular' ? b.view - a.view : a.name.localeCompare(b.name, 'ko')
  );

  return (
    <section>
      <Flex justify="between" align="center" mb="1">
        <Text size="2" style={{ color: 'var(--tm-text-muted)' }}>
          {isLoading ? '불러오는 중…' : `${recipes.length}개 소스`}
        </Text>
        <Flex gap="3">
          <SortButton
            type="button"
            $active={sort === 'popular'}
            aria-pressed={sort === 'popular'}
            onClick={() => setSort('popular')}
          >
            인기순
          </SortButton>
          <SortButton
            type="button"
            $active={sort === 'name'}
            aria-pressed={sort === 'name'}
            onClick={() => setSort('name')}
          >
            이름순
          </SortButton>
        </Flex>
      </Flex>
      <List>
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <Row key={i}>
                <SkeletonLine />
              </Row>
            ))
          : sorted.map((recipe) => (
              <Row key={recipe.id}>
                <RowLink to={`/hotpot/detail/${recipe.id}`}>
                  <Flex gap="2" align="center">
                    <span>{recipe.name}</span>
                    <Badge>#{recipe.keyword}</Badge>
                  </Flex>
                  <ViewCount>👀 {recipe.view.toLocaleString()}</ViewCount>
                </RowLink>
              </Row>
            ))}
      </List>
    </section>
  );
};

export default RecipeList;

const SortButton = styled.button<{ $active: boolean }>`
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  font-family: 'SUIT', sans-serif;
  font-size: 13px;
  font-weight: ${({ $active }) => ($active ? 700 : 400)};
  color: ${({ $active }) =>
    $active ? 'var(--tm-text)' : 'var(--tm-text-muted)'};
`;

const List = styled.ul`
  margin: 0;
  padding: 0;
`;

const Row = styled.li`
  list-style: none;
  border-bottom: 1px solid var(--tm-border);
`;

const RowLink = styled(Link)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 14px 4px;
  color: inherit;
  text-decoration: none;
  font-size: 14px;
`;

const ViewCount = styled.span`
  font-size: 13px;
  color: var(--tm-text-muted);
  white-space: nowrap;
`;

const SkeletonLine = styled.div`
  height: 18px;
  margin: 14px 4px;
  border-radius: 4px;
  background: var(--tm-skeleton);
`;
