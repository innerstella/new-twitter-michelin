import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import groupData from '../../data/group.json';
import Template from '../../templates';
import Bar from '../group/components/Bar';
import Seo from '../../components/Seo';
import MyGroupsRow from '../../components/MyGroupsRow';
import trackEvent from '../../util/track-event';

type Group = { name: string; tag: string[]; alias?: string[] };

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
/** 된소리는 예사소리 칸에 넣는다 (ㄲ → ㄱ) */
const PLAIN: Record<string, string> = {
  ㄲ: 'ㄱ',
  ㄸ: 'ㄷ',
  ㅃ: 'ㅂ',
  ㅆ: 'ㅅ',
  ㅉ: 'ㅈ',
};

const isHangul = (ch: string) => ch >= '가' && ch <= '힣';

/** 목록을 나눌 머리글자: 한글은 초성, 영문은 대문자, 나머지는 # */
const indexOf = (name: string) => {
  const ch = name.trim()[0] ?? '';
  if (isHangul(ch)) {
    const cho = CHO[Math.floor((ch.charCodeAt(0) - 0xac00) / 588)];
    return PLAIN[cho] ?? cho;
  }
  const upper = ch.toUpperCase();
  return upper >= 'A' && upper <= 'Z' ? upper : '#';
};

/** 가나다순, 한글 이름 다음에 영문 이름 */
const compareName = (a: string, b: string) => {
  const ha = isHangul(a[0]);
  const hb = isHangul(b[0]);
  if (ha !== hb) return ha ? -1 : 1;
  return a.localeCompare(b, 'ko', { sensitivity: 'base' });
};

/** 검색용: 대소문자·띄어쓰기 무시 */
const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, '');

const GROUPS: Group[] = [...groupData].sort((a, b) =>
  compareName(a.name, b.name)
);

const GroupListPage = () => {
  const [search, setSearch] = useState('');
  const query = normalize(search);

  const filtered = useMemo(
    () =>
      query
        ? GROUPS.filter((group) =>
            [group.name, ...(group.alias ?? [])].some((text) =>
              normalize(text).includes(query)
            )
          )
        : GROUPS,
    [query]
  );

  // 같은 머리글자끼리 묶기 (정렬 순서 유지)
  const sections = useMemo(() => {
    const map = new Map<string, Group[]>();
    filtered.forEach((group) => {
      const key = indexOf(group.name);
      map.set(key, [...(map.get(key) ?? []), group]);
    });
    return Array.from(map.entries());
  }, [filtered]);

  // 검색어 GA: 입력이 0.8초 멈췄을 때 한 번만 보낸다
  useEffect(() => {
    if (!query) return;
    const timer = setTimeout(
      () =>
        trackEvent('search_group', {
          search_term: search.trim(),
          result_count: filtered.length,
        }),
      800
    );
    return () => clearTimeout(timer);
  }, [query, search, filtered.length]);

  // 검색창이 위에 붙었는지: 바로 위 1px 표시가 화면 밖으로 나가면 붙은 것
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) =>
      setStuck(!entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const jump = (key: string) =>
    document
      .getElementById(`section-${key}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <Template>
      <Seo
        title="그룹별로 보기"
        description="아이돌 그룹과 팬덤별로 트위터(X)에서 언급된 맛집을 모아 볼 수 있습니다."
      />
      <Container>
        <Bar title="👀 그룹별로 보기" />
        <div ref={sentinelRef} className="sentinel" aria-hidden="true" />
        <div className={stuck ? 'sticky stuck' : 'sticky'}>
          <SearchBox role="search">
            <input
              type="search"
              placeholder="그룹 이름 (영문·별칭도 돼요)"
              aria-label="그룹 검색"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search ? (
              <button
                type="button"
                aria-label="검색어 지우기"
                onClick={() => setSearch('')}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            ) : (
              <img src="/assets/icon/search.svg" alt="" />
            )}
          </SearchBox>
          {!query && (
            <nav className="index" aria-label="머리글자로 이동">
              {sections.map(([key]) => (
                <button type="button" key={key} onClick={() => jump(key)}>
                  {key}
                </button>
              ))}
            </nav>
          )}
        </div>

        {!query && (
          <div className="my-groups">
            <MyGroupsRow page="group-list" />
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="empty">
            <p className="empty-title">아직 없는 그룹이에요</p>
            <p className="empty-sub">다른 이름이나 영문으로도 찾아보세요</p>
          </div>
        ) : (
          sections.map(([key, groups]) => (
            <section
              key={key}
              id={`section-${key}`}
              className="section"
              aria-label={key}
            >
              <h2>{key}</h2>
              <div className="groups">
                {groups.map((group) => (
                  // 크롤러가 따라갈 수 있도록 실제 링크(<a>)로 이동한다
                  <Link
                    key={group.name}
                    to={`/group/${group.name}`}
                    className="group"
                  >
                    <span className="name">{group.name}</span>
                    <span className="count">{`태그 ${group.tag.length}개`}</span>
                  </Link>
                ))}
              </div>
            </section>
          ))
        )}
      </Container>
    </Template>
  );
};

export default GroupListPage;

const Container = styled.div`
  width: 100%;
  min-height: 100dvh;
  padding: 0 25px 40px;
  box-sizing: border-box;
  background-color: var(--tm-bg);
  font-family: 'SUIT', sans-serif;

  /* 페이지를 내려도 검색창과 머리글자 칩은 위에 붙어 있게 */
  .sentinel {
    height: 1px;
    margin-bottom: -1px;
  }
  .sticky {
    position: sticky;
    top: 0;
    z-index: 1;
    /* 화면 끝까지 배경을 채워 아래 글자가 비치지 않게 */
    margin: 0 -25px;
    /* 위에 붙어도 화면 끝과 숨 쉴 틈을 둔다 (노치 기기는 안전 영역만큼) */
    padding: max(14px, env(safe-area-inset-top)) 25px 12px;
    background-color: var(--tm-bg);
    transition: box-shadow 0.15s ease;
  }
  /* 위에 붙으면 아래에 옅은 구분선 */
  .sticky.stuck {
    box-shadow: 0 1px 0 var(--tm-border);
  }
  .index {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
    button {
      flex: none;
      min-width: 32px;
      height: 32px;
      padding: 0 8px;
      border: none;
      border-radius: 8px;
      background-color: var(--tm-surface-hover);
      color: var(--tm-text-secondary);
      font-family: inherit;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
    }
  }
  .my-groups {
    margin: 4px 0 8px;
  }
  .section {
    /* 머리글자 칩으로 이동했을 때 위에 붙은 검색창에 가리지 않게 */
    scroll-margin-top: 112px;
    margin-top: 16px;
    h2 {
      font-size: 14px;
      font-weight: 800;
      color: var(--tm-text-subtle);
      margin-bottom: 8px;
    }
  }
  .groups {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .group {
    display: inline-flex;
    align-items: baseline;
    gap: 6px;
    padding: 8px 12px;
    border-radius: 10px;
    border: 1px solid var(--tm-border-strong);
    background-color: var(--tm-surface);
    color: var(--tm-text);
    text-decoration: none;
    .name {
      font-size: 15px;
      font-weight: 700;
    }
    .count {
      font-size: 12px;
      color: var(--tm-text-muted);
    }
  }
  .empty {
    padding: 60px 0;
    text-align: center;
    .empty-title {
      font-size: 17px;
      font-weight: 700;
      color: var(--tm-text);
    }
    .empty-sub {
      margin-top: 6px;
      font-size: 14px;
      color: var(--tm-text-subtle);
    }
  }
`;

const SearchBox = styled.div`
  border-bottom: 3px solid var(--tm-text-secondary);
  width: 100%;
  display: flex;
  align-items: center;
  padding-bottom: 5px;
  margin-bottom: 12px;

  input {
    border: none;
    width: 100%;
    font-size: 18px;
    outline: none;
    background-color: transparent;
    color: var(--tm-text);
    &::-webkit-search-cancel-button {
      display: none;
    }
  }
  button {
    display: flex;
    border: none;
    background: none;
    color: var(--tm-text-secondary);
    cursor: pointer;
    padding: 0;
  }
`;
