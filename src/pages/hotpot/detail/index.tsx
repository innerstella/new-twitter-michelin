import { Badge, Card, Flex, IconButton, Text } from '@radix-ui/themes';
import { useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import Seo from '../../../components/Seo';
import hotpotData from '../../../data/hotpot.json';
import Template from '../../../templates';
import NotFoundPage from '../../not-found';
import Bar from '../../group/components/Bar';
import { supabase } from '../../../lib/supabase';
import { Recipe } from '../types';
import {
  HOTPOT_COLUMNS,
  parseIngredient,
  toRecipe,
  useRecipes,
} from '../lib/recipes';
import { shouldCountView } from '../lib/view-count';
import trackEvent from '../../../util/track-event';

const isSnapshot = () => navigator.userAgent === 'ReactSnap';

/**
 * 빌드 때 받아 둔 소스 (#49). 프리렌더링 HTML과 브라우저의 첫 화면이 같은 내용을 그리도록 처음 값으로 쓰고,
 * 그다음 DB(Supabase)에서 새로 불러온다. 조회수는 상세 화면에 보이지 않으므로 0으로 둔다.
 */
const staticRecipe = (id?: string): Recipe | null => {
  const found = hotpotData.find((r) => r.id === id);
  return found
    ? toRecipe(found.id, { ...found, ingredients: found.ingredient })
    : null;
};

const HotpotDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [recipe, setRecipe] = useState<Recipe | null>(() => staticRecipe(id));
  // 없는 소스 id면 404 화면을 보여 준다. 불러오는 동안(recipe === null)과 구분하려고 따로 둔다.
  const [notFound, setNotFound] = useState(false);
  // DB에서 있는 소스인지 확인했는지. 빌드 뒤 지워진 소스에 광고가 실리지 않게 확인 뒤에만 광고를 켠다
  const [confirmed, setConfirmed] = useState(false);
  const { recipes } = useRecipes();
  const toast = useToast();

  useEffect(() => {
    if (!id) return;
    setRecipe(staticRecipe(id));
    setNotFound(false);
    setConfirmed(false);

    const fetchDetail = async () => {
      const { data, error } = await supabase
        .from('hotpot_source')
        .select(HOTPOT_COLUMNS)
        .eq('id', id)
        .maybeSingle();
      // 네트워크 오류 등은 404로 보지 않고 빌드 때 받아 둔 내용을 그대로 보여 준다
      if (error) return;
      if (!data) {
        setNotFound(true);
        return;
      }
      setRecipe(toRecipe(data.id, data));
      setConfirmed(true);
      // 프리렌더링(빌드) 중에는 조회수를 올리거나 이벤트를 보내지 않는다
      if (isSnapshot()) return;
      trackEvent('view_hotpot_recipe', {
        recipe_id: data.id,
        recipe_name: data.name ?? '',
      });
      // 같은 기기는 하루 한 번, 봇은 건너뜀 (#84). +1만 하는 DB 함수로 올린다 (#93)
      if (shouldCountView(data.id)) {
        await supabase.rpc('increment_hotpot_view', { source_id: data.id });
      }
    };
    fetchDetail();
  }, [id]);

  if (notFound) return <NotFoundPage />;

  const ingredients = (recipe?.ingredient ?? []).map(parseIngredient);
  const maxRatio = Math.max(0, ...ingredients.map((i) => i.ratio ?? 0));
  const hasRatio = maxRatio > 0;

  // 같은 키워드의 다른 소스 (인기순 최대 4개)
  const related = recipe
    ? recipes
        .filter((r) => r.keyword === recipe.keyword && r.id !== recipe.id)
        .sort((a, b) => b.view - a.view)
        .slice(0, 4)
    : [];

  const share = async () => {
    if (!recipe) return;
    const url = window.location.href;
    const title = `${recipe.name} | 훠궈 소스 백과사전`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast({ title: '링크를 복사했어요', status: 'success', duration: 2000 });
    } catch {
      // 공유 창을 닫은 경우 등은 조용히 넘어간다
    }
  };

  return (
    <Template>
      <Seo
        title={recipe ? `${recipe.name} 레시피` : '훠궈 소스 백과사전'}
        description={
          recipe
            ? `${recipe.name}(#${recipe.keyword}) 훠궈 소스 레시피. 재료: ${ingredients
                .map((i) => i.name)
                .join(', ')}`
            : '훠궈 소스 조합 레시피를 모아 둔 백과사전입니다.'
        }
        // DB에서 소스를 확인한 뒤에만 광고를 싣는다 (불러오는 중·오류 제외. 없는 소스는 위에서 404)
        ads={confirmed}
      />
      <Wrapper>
        <Bar
          title={recipe?.name}
          right={
            recipe && (
              <IconButton
                type="button"
                variant="ghost"
                color="gray"
                aria-label="공유하기"
                onClick={share}
                style={{ cursor: 'pointer' }}
              >
                <ShareIcon />
              </IconButton>
            )
          }
        />
        {!recipe ? (
          <DetailSkeleton />
        ) : (
          <>
            <Badge size="2">#{recipe.keyword}</Badge>
            <Section>
              <SectionTitle>🥢 RECIPE 🥢</SectionTitle>
              {hasRatio && (
                <Instruction>
                  숫자는 재료끼리의 비율이에요. 막대가 길수록 많이 넣어요.
                </Instruction>
              )}
              <IngredientList>
                {ingredients.map((item, i) => (
                  <IngredientRow key={i} $hasRatio={hasRatio}>
                    <IngredientName>{item.name}</IngredientName>
                    {/* 숫자만 있는 양만 막대로 그린다. 단위가 있는 양(1숟가락 등)은 비교할 수 없어서 칸만 비워 둔다 */}
                    {hasRatio && (
                      <div aria-hidden>
                        {item.ratio !== null && (
                          <BarTrack>
                            <BarFill
                              style={{
                                width: `${(item.ratio / maxRatio) * 100}%`,
                              }}
                            />
                          </BarTrack>
                        )}
                      </div>
                    )}
                    <Amount>{item.amount}</Amount>
                  </IngredientRow>
                ))}
              </IngredientList>
            </Section>
            {related.length > 0 && (
              <Section>
                <SectionTitle>#{recipe.keyword} 다른 소스</SectionTitle>
                <RelatedGrid>
                  {related.map((r) => (
                    <RelatedLink key={r.id} to={`/hotpot/detail/${r.id}`}>
                      <Card size="1" style={{ height: '100%' }}>
                        <Flex direction="column" gap="1">
                          <Text size="2" weight="bold">
                            {r.name}
                          </Text>
                          <Text
                            size="1"
                            style={{ color: 'var(--tm-text-muted)' }}
                          >
                            👀 {r.view.toLocaleString()}
                          </Text>
                        </Flex>
                      </Card>
                    </RelatedLink>
                  ))}
                </RelatedGrid>
              </Section>
            )}
          </>
        )}
      </Wrapper>
    </Template>
  );
};

export default HotpotDetailPage;

const ShareIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
    <path d="M16 6l-4-4-4 4" />
    <path d="M12 2v13" />
  </svg>
);

const DetailSkeleton = () => (
  <div aria-label="불러오는 중">
    <SkeletonBlock style={{ width: '60px', height: '24px' }} />
    <Section>
      <SkeletonBlock style={{ width: '120px', height: '20px' }} />
      {Array.from({ length: 6 }).map((_, i) => (
        <SkeletonBlock key={i} style={{ height: '18px', marginTop: '14px' }} />
      ))}
    </Section>
  </div>
);

const shimmer = keyframes`
  0% { background-position: -340px 0; }
  100% { background-position: 340px 0; }
`;

const SkeletonBlock = styled.div`
  border-radius: 4px;
  background: linear-gradient(
    90deg,
    var(--tm-skeleton) 25%,
    var(--tm-skeleton-highlight) 50%,
    var(--tm-skeleton) 75%
  );
  background-size: 680px 100%;
  animation: ${shimmer} 1.2s infinite linear;
`;

const Wrapper = styled.div`
  width: 100%;
  min-height: 100dvh;
  padding: 0 25px 40px;
  background-color: var(--tm-bg);
  font-family: 'SUIT', sans-serif;
  box-sizing: border-box;
`;

const Section = styled.div`
  margin-top: 28px;
`;

const SectionTitle = styled.h3`
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 6px;
`;

const Instruction = styled.p`
  font-size: 13px;
  color: var(--tm-text-muted);
  margin-bottom: 8px;
`;

const IngredientList = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
`;

const IngredientRow = styled.li<{ $hasRatio: boolean }>`
  display: grid;
  grid-template-columns: ${({ $hasRatio }) =>
    $hasRatio ? 'minmax(0, 1fr) 34% 64px' : 'minmax(0, 1fr) auto'};
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--tm-border);
  font-size: 14px;
`;

const IngredientName = styled.span`
  word-break: keep-all;
`;

const BarTrack = styled.div`
  height: 8px;
  border-radius: 4px;
  background: var(--tm-border);
  overflow: hidden;
`;

const BarFill = styled.div`
  height: 100%;
  border-radius: 4px;
  background: #e5534b;
`;

const Amount = styled.span`
  text-align: right;
  font-size: 13px;
  font-weight: 700;
  color: var(--tm-text-secondary);
  word-break: keep-all;
`;

const RelatedGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 10px;
`;

const RelatedLink = styled(Link)`
  color: inherit;
  text-decoration: none;
`;
