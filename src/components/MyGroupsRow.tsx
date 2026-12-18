import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import { useMyGroups } from '../lib/my-groups';

type Props = {
  /** GA 등에서 어느 페이지의 줄인지 구분할 때 쓴다 */
  page: 'home' | 'group-list';
};

/** 내 그룹(★)과 최근 본 그룹을 한 줄로 보여 준다. 둘 다 없으면 아무것도 그리지 않는다 (#70) */
const MyGroupsRow = ({ page }: Props) => {
  const { favorites, recents } = useMyGroups();
  const recentOnly = recents.filter((name) => !favorites.includes(name));

  if (favorites.length === 0 && recentOnly.length === 0) return null;

  return (
    <Row aria-label="내 그룹 · 최근 본 그룹" data-page={page}>
      <p className="title">내 그룹 · 최근 본</p>
      <div className="chips">
        {favorites.map((name) => (
          <Link key={name} to={`/group/${name}`} className="chip favorite">
            <span aria-label="내 그룹">★</span> {name}
          </Link>
        ))}
        {recentOnly.map((name) => (
          <Link key={name} to={`/group/${name}`} className="chip">
            {name}
          </Link>
        ))}
      </div>
    </Row>
  );
};

export default MyGroupsRow;

const Row = styled.section`
  width: 100%;
  font-family: 'SUIT', sans-serif;

  .title {
    font-size: 13px;
    font-weight: 700;
    color: var(--tm-text-subtle);
    margin-bottom: 8px;
  }
  .chips {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 4px;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
  }
  .chip {
    flex: none;
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid var(--tm-border-strong);
    background-color: var(--tm-surface);
    color: var(--tm-text);
    font-size: 14px;
    text-decoration: none;
    white-space: nowrap;
  }
  .favorite {
    border-color: var(--tomato-6);
    span {
      color: var(--tomato-9);
    }
  }
`;
