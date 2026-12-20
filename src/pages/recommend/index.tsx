import { Badge, Card, Flex, IconButton, Text } from '@radix-ui/themes';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import groupData from '../../data/group.json';
import Template from '../../templates';
import Bar from '../group/components/Bar';
import Seo from '../../components/Seo';
import HashtagSheet, { SelectedHashtag } from '../../components/HashtagSheet';
import trackEvent from '../../util/track-event';
import TrendingTags from './components/TrendingTags';

type Group = { name: string; tag: string[] };

/** 한 번에 보여 줄 그룹 수 */
const PAGE_SIZE = 10;
/** 카드에서 접힌 상태로 보여 줄 태그 수 */
const PREVIEW_TAGS = 4;

// 랜덤으로 섞기
const shuffle = (arr: Group[]) => {
  const shuffled = arr.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const RecommendPage = () => {
  const [groupList, setGroupList] = useState<Group[]>(groupData);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<SelectedHashtag | null>(null);

  const clickShuffle = () => {
    setGroupList(shuffle(groupList));
    setExpanded(new Set());
  };

  const expand = (name: string) =>
    setExpanded((prev) => new Set(prev).add(name));

  const clickTag = (group: string, tag: string) => {
    trackEvent('click_hashtag', { group, hashtag: tag, page: 'recommend' });
    setSelected({ group, tag });
  };

  return (
    <Template>
      <Seo
        ads
        title="추천 해시태그"
        description="트위터 맛집 검색에 쓰기 좋은 추천 해시태그 모음입니다. 해시태그를 눌러 복사하거나 트위터(X)의 맛집 후기를 바로 찾아보세요."
      />
      <Container>
        <Bar title="✨ 추천 해시태그 보기" />
        <TrendingTags
          onSelect={({ group, hashtag }, rank) => {
            trackEvent('click_hashtag', {
              group,
              hashtag,
              page: 'trending',
              rank,
            });
            setSelected({ group, tag: hashtag });
          }}
        />
        <Flex align="center" justify="between" mb="3">
          <Text size="2" color="gray">
            태그를 누르면 복사하거나 X에서 찾을 수 있어요
          </Text>
          <IconButton
            variant="soft"
            color="gray"
            size="2"
            radius="full"
            aria-label="다른 그룹 보기"
            title="다른 그룹 보기"
            onClick={clickShuffle}
          >
            <span className="material-symbols-outlined">refresh</span>
          </IconButton>
        </Flex>
        <Flex direction="column" gap="3">
          {groupList.slice(0, PAGE_SIZE).map((group) => {
            const isOpen = expanded.has(group.name);
            const tags = isOpen ? group.tag : group.tag.slice(0, PREVIEW_TAGS);
            const rest = group.tag.length - tags.length;
            return (
              <Card key={group.name}>
                <Flex direction="column" gap="3">
                  <Link
                    to={`/group/${group.name}`}
                    className="group-link"
                    onClick={() =>
                      trackEvent('click_recommend_hashtag', {
                        group: group.name,
                      })
                    }
                  >
                    <Text size="3" weight="bold">
                      📍 {group.name}
                    </Text>
                    <span className="material-symbols-outlined">
                      chevron_right
                    </span>
                  </Link>
                  <Flex direction="row" gap="2" wrap="wrap">
                    {tags.map((tag) => (
                      <Badge key={tag} size="2" color="gray" asChild>
                        <button
                          type="button"
                          className="tag"
                          onClick={() => clickTag(group.name, tag)}
                        >
                          {tag}
                        </button>
                      </Badge>
                    ))}
                    {rest > 0 && (
                      <Badge size="2" color="tomato" variant="soft" asChild>
                        <button
                          type="button"
                          className="tag"
                          onClick={() => expand(group.name)}
                        >
                          +{rest}개 더
                        </button>
                      </Badge>
                    )}
                  </Flex>
                </Flex>
              </Card>
            );
          })}
        </Flex>
      </Container>
      <HashtagSheet
        selected={selected}
        onClose={() => setSelected(null)}
        page="recommend"
      />
    </Template>
  );
};

export default RecommendPage;

const Container = styled.div`
  width: 100%;
  min-height: 100dvh;
  padding: 0 25px 40px;
  box-sizing: border-box;
  background-color: var(--tm-bg);
  font-family: 'SUIT', sans-serif;

  .group-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: var(--tm-text);
    text-decoration: none;
    .material-symbols-outlined {
      color: var(--tm-text-faint);
    }
  }
  .tag {
    border: none;
    cursor: pointer;
    font-family: inherit;
  }
  .material-symbols-outlined {
    font-size: 20px;
  }
`;
