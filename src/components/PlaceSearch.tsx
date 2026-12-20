import { useToast } from '@chakra-ui/react';
import { FormEvent, useState } from 'react';
import { styled } from 'styled-components';
import makeGroupLink from '../util/make-group-link';
import makeTotalLink from '../util/make-total-link';
import trackEvent from '../util/track-event';
import SearchFallback from './SearchFallback';
import { Title } from './Title';

type Props = {
  page: 'home' | 'group';
  group?: string;
};

const PlaceSearch = ({ page, group }: Props) => {
  const [keyword, setKeyword] = useState('');
  // X 검색을 한 번이라도 열었는지. 열었으면 대체 동선을 보여 준다 (#59)
  const [searched, setSearched] = useState(false);

  const toast = useToast();

  const onClickSearch = (e: FormEvent) => {
    e.preventDefault();

    if (keyword === '') {
      toast({
        title: '장소 또는 메뉴를 입력하세요!',
        status: 'error',
        duration: 2000,
        isClosable: true,
      });
    } else {
      if (page === 'home') {
        trackEvent('search_x', { search_term: keyword, search_scope: 'all' });
        makeTotalLink(keyword);
        setSearched(true);
      }
      if (page === 'group' && group) {
        trackEvent('search_x', {
          search_term: keyword,
          search_scope: 'group',
          group,
        });
        makeGroupLink({ group: group, keyword: keyword });
        setSearched(true);
      }
    }
  };

  return (
    <SearchContainer>
      {page === 'home' && <Title>무엇을 먹을까요?</Title>}
      <form className="search-box" onSubmit={onClickSearch}>
        <input
          className="input-box"
          placeholder="장소 또는 메뉴를 입력하세요"
          onChange={(e) => setKeyword(e?.target.value)}
        />
        <div onClick={onClickSearch}>
          <img src="/assets/icon/search.svg" alt="검색" />
        </div>
      </form>

      <div className="info-container">
        <span className="material-symbols-outlined info-text">info</span>
        <span className="info-text">
          검색 버튼을 누르면 X(트위터)로 이동해요.
          <br />
          X에 로그인해야 검색 결과가 보여요.
        </span>
      </div>

      {searched && <SearchFallback page={page} group={group} />}
    </SearchContainer>
  );
};

export default PlaceSearch;

const SearchContainer = styled.div`
  .text-home {
    color: var(--tm-text);
    font-size: 32px;
    font-style: normal;
    font-weight: 800;
    line-height: normal;
    margin-bottom: 40px;
  }
  .text-group {
    color: var(--tm-text);
    font-size: 24px;
    font-style: normal;
    font-weight: 800;
    line-height: normal;
    margin-bottom: 35px;
  }
  .search-box {
    border-bottom: 3px solid var(--tm-text-secondary);
    width: 100%;
    display: flex;
    padding-bottom: 5px;
    .input-box {
      border: none;
      width: 100%;
      font-size: 18px;
      outline: none;
      background-color: transparent;
    }
  }
  .info-container {
    margin-top: 8px;
    display: flex;
    align-items: flex-start;
    gap: 4px;
    .info-text {
      color: var(--tm-text-secondary);
      font-size: 14px;
      line-height: 1.4;
    }
    .material-symbols-outlined {
      font-size: 18px;
    }
  }
`;
