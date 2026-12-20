import { Navigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';
import PlaceSearch from '../../components/PlaceSearch';
import Seo from '../../components/Seo';
import groupData from '../../data/group.json';
import Template from '../../templates';
import NotFoundPage from '../not-found';
import Bar from './components/Bar';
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

  return (
    <Template>
      <Seo
        ads
        title={`${group} 맛집`}
        description={`${group} 관련해 트위터(X)에서 언급된 맛집을 해시태그로 찾아보세요.`}
      />
      <MainContainer>
        <Bar title={`# ${group}`} right={<MyGroupButton group={group} />} />
        <PlaceSearch page="group" group={group} />
        <div className="margin25" />
        <TagList group={group} />
      </MainContainer>
    </Template>
  );
};

export default GroupPage;

const MainContainer = styled.div`
  width: 100%;
  height: 100dvh;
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
