import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import groupData from '../../../data/group.json';
import { compareGroupName, groupIndexOf } from '../../../util/group-index';

type Group = { name: string; tag: string[]; alias?: string[] };
const GROUPS: Group[] = groupData;

/** 같은 머리글자의 다른 그룹 링크 최대 개수 */
const MAX_NEIGHBORS = 6;

/**
 * 해시태그가 이보다 적은 그룹 페이지에는 광고를 싣지 않는다 (#79).
 * 소개를 넣어도 내용이 얇아서, 애드센스의 "게시자 콘텐츠가 없는 화면" 기준에 걸릴 수 있다.
 */
export const MIN_TAGS_FOR_ADS = 5;

export const findGroup = (name: string) => GROUPS.find((g) => g.name === name);

/**
 * 그룹 페이지 위쪽 소개 (#79).
 * group.json에 있는 사실(이름, 해시태그 수, 다른 이름)과 이 사이트의 기능만 적는다. 지어낸 소개 문구는 넣지 않는다.
 */
export const GroupIntro = ({ group }: { group: string }) => {
  const data = findGroup(group);
  if (!data) return null;
  const aliases = data.alias ?? [];

  return (
    <Intro>
      <p>
        <strong>{group}</strong> 맛집 해시태그 {data.tag.length}개를 모았어요.
        해시태그를 누르면 복사하거나 X(트위터)에서 그 해시태그가 달린 글을
        찾아볼 수 있어요.
      </p>
      {aliases.length > 0 && (
        <p>
          다른 이름: {aliases.join(', ')} (그룹별로 보기에서 이 이름으로도 찾을
          수 있어요)
        </p>
      )}
    </Intro>
  );
};

/** 그룹 페이지 아래쪽 관련 링크: 머리글자가 같은 그룹(그룹 목록과 같은 순서), 그룹 목록, 추천 해시태그 */
export const GroupLinks = ({ group }: { group: string }) => {
  const initial = groupIndexOf(group);
  const neighbors = GROUPS.filter(
    (g) => g.name !== group && groupIndexOf(g.name) === initial
  )
    .sort((a, b) => compareGroupName(a.name, b.name))
    .slice(0, MAX_NEIGHBORS);

  return (
    <Links aria-label="관련 링크">
      {neighbors.length > 0 && (
        <li>
          머리글자가 같은 그룹 ({initial}):{' '}
          {neighbors.map((g, i) => (
            <span key={g.name}>
              {i > 0 && ', '}
              <Link to={`/group/${g.name}`}>{g.name}</Link>
            </span>
          ))}
        </li>
      )}
      <li>
        <Link to="/group-list">그룹 전체 목록</Link> ·{' '}
        <Link to="/recommend">추천 해시태그</Link>
      </li>
    </Links>
  );
};

const Intro = styled.div`
  margin: 4px 0 16px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--tm-text-muted);
  word-break: keep-all;
  p + p {
    margin-top: 4px;
  }
  strong {
    color: var(--tm-text);
  }
`;

const Links = styled.ul`
  margin: 0;
  padding: 16px 0 40px;
  list-style: none;
  border-top: 1px solid var(--tm-border);
  font-size: 13px;
  line-height: 1.7;
  color: var(--tm-text-muted);
  word-break: keep-all;
  a {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
`;
