/**
 * @description 그룹 검색 링크 생성 후 이동
 * - 검색어와 그룹 해시태그를 "검색어 (#태그1 OR #태그2 ...)"로 묶어 X 검색을 연다.
 * @param group
 * @param keyword
 */
import GroupList from '../data/group.json';

type Props = {
  group: string;
  keyword: string;
};

/** X 검색 주소. 검색어는 통째로 인코딩한다 (#, 띄어쓰기, 한글 포함) */
export const makeXSearchUrl = (query: string) =>
  `https://twitter.com/search?q=${encodeURIComponent(
    query
  )}&src=typed_query&f=top`;

export default function makeGroupLink({ group, keyword }: Props) {
  const selected = GroupList.find((elem) => elem.name === group);
  if (!selected) return;

  const tags = selected.tag.join(' OR ');
  window.open(makeXSearchUrl(`${keyword.trim()} (${tags})`));
}
