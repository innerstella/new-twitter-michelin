import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import topData from '../../../data/hotpot-top.json';
import trackEvent from '../../../util/track-event';

type TopRecipe = { id: string; name: string; keyword: string; view: number };
const TOP: TopRecipe[] = topData;

/**
 * 홈 인기 훠궈 소스 TOP 3 (#91)
 * - 빌드 때 scripts/hotpot.js가 만든 목록을 쓴다. 홈에서 Firestore를 읽지 않고, 프리렌더 HTML에도 들어간다.
 * - 조회수는 빌드 시점 값이다.
 */
const HotpotTop = () => {
  if (TOP.length === 0) return null;

  return (
    <Box aria-label="인기 훠궈 소스">
      <div className="head">
        <h2>인기 훠궈 소스</h2>
        <Link to="/hotpot/" className="more">
          더 보기
          <span className="material-symbols-outlined">chevron_right</span>
        </Link>
      </div>
      <ol>
        {TOP.map((recipe, index) => (
          <li key={recipe.id}>
            <Link
              to={`/hotpot/detail/${recipe.id}/`}
              onClick={() =>
                trackEvent('click_home_hotpot', {
                  recipe_name: recipe.name,
                  rank: index + 1,
                })
              }
            >
              <span className="rank">{index + 1}</span>
              <span className="name">{recipe.name}</span>
              {recipe.keyword && <span className="tag">#{recipe.keyword}</span>}
              <span className="view">👀 {recipe.view.toLocaleString()}</span>
            </Link>
          </li>
        ))}
      </ol>
    </Box>
  );
};

export default HotpotTop;

const Box = styled.section`
  margin-top: 20px;
  padding: 12px 14px 4px;
  border: 1px solid var(--tm-border);
  border-radius: 12px;
  background-color: var(--tm-surface);
  font-family: 'SUIT', sans-serif;
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 4px;
  }
  h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: var(--tm-text);
  }
  .more {
    display: flex;
    align-items: center;
    font-size: 13px;
    color: var(--tm-text-secondary);
    text-decoration: none;
    .material-symbols-outlined {
      font-size: 18px;
    }
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li + li {
    border-top: 1px solid var(--tm-border);
  }
  li a {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 0;
    color: var(--tm-text);
    text-decoration: none;
  }
  .rank {
    width: 14px;
    font-size: 15px;
    font-weight: 800;
    color: #bc1d1b;
  }
  .name {
    flex: 1;
    min-width: 0;
    font-size: 14px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tag {
    padding: 1px 6px;
    border-radius: 6px;
    font-size: 12px;
    color: var(--tm-text-secondary);
    background-color: var(--tm-surface-accent);
  }
  .view {
    font-size: 12px;
    color: var(--tm-text-muted);
  }
`;
