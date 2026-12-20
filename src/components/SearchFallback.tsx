import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import trackEvent from '../util/track-event';

type Props = {
  page: 'home' | 'group';
  group?: string;
};

type FallbackLink = {
  destination: string;
  label: string;
  /** 사이트 안 주소. 없으면 같은 페이지의 해시태그 목록으로 스크롤한다 */
  to?: string;
};

/** 그룹 페이지의 해시태그 목록 자리 (GroupPage에서 id로 붙인다) */
export const TAG_LIST_ID = 'tag-list';

const linksFor = (page: Props['page'], group?: string): FallbackLink[] =>
  page === 'group'
    ? [
        { destination: 'tag_list', label: `${group ?? ''} 해시태그 목록 보기` },
        {
          destination: 'group_list',
          label: '다른 그룹 보기',
          to: '/group-list',
        },
        {
          destination: 'smallshop',
          label: '소상공인 가게 찾기',
          to: '/smallshop',
        },
      ]
    : [
        {
          destination: 'group_list',
          label: '그룹별 맛집 해시태그 보기',
          to: '/group-list',
        },
        {
          destination: 'smallshop',
          label: '소상공인 가게 찾기',
          to: '/smallshop',
        },
        { destination: 'hotpot', label: '훠궈 소스 백과사전', to: '/hotpot' },
      ];

/**
 * X 검색을 연 뒤 보여 주는 대체 동선 (#59)
 * - X는 로그인하지 않으면 검색 결과를 보여 주지 않는다. 결과를 못 보고 돌아온 사람이 사이트 안 콘텐츠로 이어지게 한다.
 */
const SearchFallback = ({ page, group }: Props) => {
  const onClick = (destination: string) =>
    trackEvent('click_search_fallback', { page, destination });

  return (
    <Box>
      <p className="title">X에서 결과가 안 보였나요?</p>
      {/* 사실만 말한다: X 검색은 로그인해야 보이고, 아래 링크는 이 사이트 안의 정보다 (#59) */}
      <p className="desc">
        X 검색 결과는 X에 로그인해야만 보여요. 아래 정보는 이 사이트에서 바로 볼
        수 있어요.
        {page === 'group' &&
          ' 해시태그를 눌러 X에서 글을 찾을 때도 로그인이 필요해요.'}
      </p>
      <ul>
        {linksFor(page, group).map(({ destination, label, to }) => (
          <li key={destination}>
            {to ? (
              <Link to={to} onClick={() => onClick(destination)}>
                {label}
                <span className="material-symbols-outlined">chevron_right</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClick(destination);
                  document
                    .getElementById(TAG_LIST_ID)
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {label}
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </Box>
  );
};

export default SearchFallback;

const Box = styled.div`
  margin-top: 16px;
  padding: 14px 16px 6px;
  border: 1px solid var(--tm-border);
  border-radius: 12px;
  background-color: var(--tm-surface);
  .title {
    font-size: 15px;
    font-weight: 700;
    color: var(--tm-text);
  }
  .desc {
    margin-top: 2px;
    font-size: 13px;
    color: var(--tm-text-subtle);
    line-height: 1.5;
    word-break: keep-all;
  }
  ul {
    margin-top: 8px;
    list-style: none;
    padding: 0;
  }
  li + li {
    border-top: 1px solid var(--tm-border);
  }
  a,
  button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 10px 0;
    font-size: 14px;
    color: var(--tm-text);
    background: none;
    border: none;
    text-align: left;
    cursor: pointer;
    font-family: inherit;
  }
  .material-symbols-outlined {
    font-size: 18px;
    color: var(--tm-text-secondary);
  }
`;
