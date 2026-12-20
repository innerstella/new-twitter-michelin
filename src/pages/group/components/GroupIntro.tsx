import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import groupData from '../../../data/group.json';

type Group = { name: string; tag: string[]; alias?: string[] };
const GROUPS: Group[] = groupData;

/**
 * 해시태그가 이보다 적은 그룹 페이지에는 광고를 싣지 않는다 (#79).
 * 소개를 넣어도 내용이 얇아서, 애드센스의 "게시자 콘텐츠가 없는 화면" 기준에 걸릴 수 있다.
 */
export const MIN_TAGS_FOR_ADS = 5;

export const findGroup = (name: string) => GROUPS.find((g) => g.name === name);

/**
 * 그룹 페이지 위쪽 소개 (#79).
 * group.json에 있는 사실(이름, 해시태그 수)과 이 사이트의 기능만 적는다. 지어낸 소개 문구는 넣지 않는다.
 */
export const GroupIntro = ({ group }: { group: string }) => {
  const data = findGroup(group);
  if (!data) return null;

  return (
    <Intro>
      <p>
        <strong>{group}</strong> 맛집 해시태그 {data.tag.length}개를 모았어요.
      </p>
    </Intro>
  );
};

/** 그룹 페이지 아래쪽 관련 링크: 그룹 목록, 추천 해시태그 (홈 메뉴 카드와 같은 문구) */
export const GroupLinks = () => (
  <Links aria-label="관련 링크">
    <Link to="/group-list">👀 그룹별로 보기</Link>
    <Link to="/recommend">✨ 추천 해시태그 보기</Link>
  </Links>
);

const Intro = styled.div`
  margin-top: 16px;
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

const Links = styled.nav`
  display: flex;
  gap: 10px;
  padding: 20px 0 40px;
  border-top: 1px solid var(--tm-border);
  a {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 44px;
    border: 1px solid var(--tm-border-strong);
    border-radius: 10px;
    background-color: var(--tm-surface);
    color: var(--tm-text);
    font-size: 14px;
    font-weight: 700;
    text-decoration: none;
    &:active {
      background-color: var(--tm-surface-hover);
    }
  }
`;
