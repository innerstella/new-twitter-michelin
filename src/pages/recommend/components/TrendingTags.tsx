import { Card, Flex, Text } from '@radix-ui/themes';
import { styled } from 'styled-components';
import trending from '../../../data/trending.json';

type TrendingItem = {
  group: string;
  hashtag: string;
  clicks: number;
  copies: number;
};

/** 이보다 적게 모이면 순위가 의미 없어서 숨긴다 */
const MIN_ITEMS = 3;

/** 집계 시각을 한국 날짜로 (서버 렌더링·브라우저 모두 같은 글자가 나오게 시간대를 고정) */
const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
  }).format(new Date(iso));

type Props = {
  onSelect: (item: TrendingItem, rank: number) => void;
};

/** 우리 사이트에서 최근 많이 누르고 복사한 해시태그 순위 (#2) */
const TrendingTags = ({ onSelect }: Props) => {
  const items = trending.items as TrendingItem[];
  if (!trending.updatedAt || items.length < MIN_ITEMS) return null;

  return (
    <Card mb="4">
      <Flex direction="column" gap="2">
        <Flex align="baseline" justify="between">
          <Text size="3" weight="bold">
            🔥 요즘 많이 찾는 태그
          </Text>
          <Text size="1" color="gray">
            {`최근 ${trending.days}일 · ${formatDate(trending.updatedAt)} 기준`}
          </Text>
        </Flex>
        <List>
          {items.map((item, i) => (
            <li key={`${item.group}-${item.hashtag}`}>
              <button type="button" onClick={() => onSelect(item, i + 1)}>
                <span className={i < 3 ? 'rank top' : 'rank'}>{i + 1}</span>
                <span className="tag">{item.hashtag}</span>
                <span className="group">{item.group}</span>
              </button>
            </li>
          ))}
        </List>
      </Flex>
    </Card>
  );
};

export default TrendingTags;

const List = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;

  button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 40px;
    padding: 0;
    border: none;
    background: none;
    color: var(--tm-text);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
  }
  li + li button {
    border-top: 1px solid var(--tm-border);
  }
  .rank {
    flex: none;
    width: 18px;
    font-size: 15px;
    font-weight: 800;
    color: var(--tm-text-subtle);
    text-align: center;
  }
  .rank.top {
    color: var(--tomato-10);
  }
  .tag {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 15px;
    font-weight: 600;
  }
  .group {
    flex: none;
    font-size: 12px;
    color: var(--tm-text-muted);
  }
`;
