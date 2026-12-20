import { Navigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';
import PlaceSearch from '../../components/PlaceSearch';
import { TAG_LIST_ID } from '../../components/SearchFallback';
import Seo from '../../components/Seo';
import groupData from '../../data/group.json';
import Template from '../../templates';
import NotFoundPage from '../not-found';
import Bar from './components/Bar';
import {
  findGroup,
  GroupIntro,
  GroupLinks,
  MIN_TAGS_FOR_ADS,
} from './components/GroupIntro';
import MyGroupButton from './components/MyGroupButton';
import TagList from './components/TagList';

const GroupPage = () => {
  // 그룹 목록을 거치지 않고 주소로 바로 들어와도(크롤러 포함) 동작하도록 주소에서 이름을 읽는다
  const { name } = useParams<{ name: string }>();
  const group = groupData.find((elem) => elem.name === name)?.name;

  // 예전 주소(이름 앞뒤 공백, 예: /group/%20몬스타엑스)는 고친 주소로 보낸다 (#65)
  const trimmed = name?.trim();
  if (!group && trimmed && groupData.some((elem) => elem.name === trimmed))
    return <Navigate to={`/group/${trimmed}`} replace />;

  if (!group) return <NotFoundPage />;

  const tagCount = findGroup(group)?.tag.length ?? 0;

  return (
    <Template>
      <Seo
        // 해시태그가 적은 얇은 페이지는 광고를 싣지 않는다 (#79)
        ads={tagCount >= MIN_TAGS_FOR_ADS}
        title={`${group} 맛집`}
        description={`${group} 맛집 해시태그 ${tagCount}개. 해시태그로 트위터(X)에서 언급된 맛집을 찾아보세요.`}
      />
      <MainContainer>
        <Bar title={`# ${group}`} right={<MyGroupButton group={group} />} />
        <GroupIntro group={group} />
        <PlaceSearch page="group" group={group} />
        <div className="margin25" />
        <div id={TAG_LIST_ID}>
          <TagList group={group} />
        </div>
        <GroupLinks group={group} />
      </MainContainer>
    </Template>
  );
};

export default GroupPage;

const MainContainer = styled.div`
  width: 100%;
  /* 소개·관련 링크가 붙어 내용이 화면보다 길 수 있어 최소 높이로 둔다 (#79) */
  min-height: 100dvh;
  padding: 0 25px;
  background-color: var(--tm-bg);
  font-family: 'SUIT', sans-serif;
  .margin25 {
    height: 25px;
  }
  .margin40 {
    height: 40px;
  }
  .margin50 {
    height: 50px;
  }
  .margin60 {
    height: 60px;
  }
  .margin250 {
    height: 250px;
  }
`;
