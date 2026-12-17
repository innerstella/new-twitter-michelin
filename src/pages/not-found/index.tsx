import { Flex, Text } from '@radix-ui/themes';
import { Link } from 'react-router-dom';
import Seo from '../../components/Seo';
import { MainContainer } from '../../styles/main';
import Template from '../../templates';

/**
 * 없는 주소용 화면.
 * react-snap이 `/404.html`로 스냅샷하고, Firebase Hosting이 일치하는 파일이 없는 주소에 404 상태로 보낸다.
 * 제목에 "404"가 있어야 react-snap이 경고하지 않는다.
 */
const NotFoundPage = () => {
  return (
    <Template>
      <Seo
        title="404 페이지를 찾을 수 없어요"
        description="요청하신 페이지를 찾을 수 없습니다."
      />
      <MainContainer>
        <Flex
          direction="column"
          align="center"
          justify="center"
          gap="3"
          style={{ height: '100%' }}
        >
          <Text size="8" weight="bold">
            404
          </Text>
          <Text size="3">페이지를 찾을 수 없어요.</Text>
          <Link to="/">
            <Text size="2" weight="bold" color="tomato">
              홈으로 가기 →
            </Text>
          </Link>
        </Flex>
      </MainContainer>
    </Template>
  );
};

export default NotFoundPage;
