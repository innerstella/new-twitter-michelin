import { Badge, Card, Flex, Text } from '@radix-ui/themes';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Recipe } from '../types';

interface Props {
  recipes: Recipe[];
}

/** 조회수 상위 3개 소스 가로 카드 */
const PopularCards = ({ recipes }: Props) => {
  const top = [...recipes].sort((a, b) => b.view - a.view).slice(0, 3);
  if (top.length === 0) return null;

  return (
    <section>
      <Text as="p" size="3" weight="bold" mb="2">
        🔥 인기 TOP {top.length}
      </Text>
      <Row>
        {top.map((recipe, index) => (
          <CardLink key={recipe.id} to={`/hotpot/detail/${recipe.id}`}>
            <Card size="2" style={{ height: '100%' }}>
              <Flex direction="column" gap="2">
                <Rank>{index + 1}</Rank>
                <Text size="2" weight="bold">
                  {recipe.name}
                </Text>
                <Flex justify="between" align="center" gap="1">
                  <Badge>#{recipe.keyword}</Badge>
                  <Text size="1" style={{ color: 'var(--tm-text-muted)' }}>
                    👀 {recipe.view.toLocaleString()}
                  </Text>
                </Flex>
              </Flex>
            </Card>
          </CardLink>
        ))}
      </Row>
    </section>
  );
};

export default PopularCards;

const Row = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 46%;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 4px;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const CardLink = styled(Link)`
  color: inherit;
  text-decoration: none;
`;

const Rank = styled.span`
  font-size: 18px;
  font-weight: 800;
  color: #bc1d1b;
`;
