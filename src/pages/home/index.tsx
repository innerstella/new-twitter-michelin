import { Spacer } from '@chakra-ui/react';
import { Flex } from '@radix-ui/themes';
import { styled } from 'styled-components';
import Footer from '../../components/Footer';
import Search from '../../components/PlaceSearch';
import Template from '../../templates';
import LOG_DATA from '../log/data';
import Banner from './components/Banner';
import Header from './components/Header';
import HomeMenu from './components/HomeMenu';
import HotpotTop from './components/HotpotTop';
import Noti from './components/Noti';
import PopupBanner from './components/PopupBanner';
import Seo from '../../components/Seo';
import MyGroupsRow from '../../components/MyGroupsRow';

const HomePage = () => {
  const { version, changes } = LOG_DATA[0];

  return (
    <Template>
      <Seo
        ads
        description="트위터(X)에서 실제로 언급된 맛집을 검색해 보세요. 그룹별 맛집, 추천 해시태그, 소상공인 가게 찾기, 훠궈 소스 백과사전을 제공합니다."
      />
      <PopupBanner />
      <MainContainer>
        <div>
          <Header />
          <Spacer height="60px" />
          <Search page="home" />
          <HotpotTop />
          <Spacer height="35px" />
          <HomeMenu />
          <Flex width="100%" mt="5">
            <MyGroupsRow page="home" />
          </Flex>
          <Spacer height="35px" />
          <center>
            <Banner />
          </center>
          <Spacer height="20px" />
          <Noti badgeText={version} text={<>{changes}</>} />
        </div>
        <Footer />
      </MainContainer>
    </Template>
  );
};

export default HomePage;

const MainContainer = styled.div`
  width: 100%;
  min-height: 100dvh;
  padding: 0 25px;
  background-color: var(--tm-bg);
  font-family: 'SUIT', sans-serif;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
`;
