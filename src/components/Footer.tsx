import { Flex, Text } from '@radix-ui/themes';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useTheme } from '../lib/theme';

const Footer = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <FooterWrapper>
      <Flex direction="row" gap="4" justify="center" wrap="wrap">
        <Link to="/about">
          <Text size="1" style={{ color: 'var(--tm-text-faint)' }}>
            서비스 소개
          </Text>
        </Link>
        <Link to="/privacy">
          <Text size="1" style={{ color: 'var(--tm-text-faint)' }}>
            개인정보처리방침
          </Text>
        </Link>
        <Link to="/log">
          <Text size="1" style={{ color: 'var(--tm-text-faint)' }}>
            변경 로그
          </Text>
        </Link>
        <ThemeButton type="button" onClick={toggleTheme}>
          <Text size="1" style={{ color: 'var(--tm-text-faint)' }}>
            {theme === 'dark' ? '☀️ 라이트 모드' : '🌙 다크 모드'}
          </Text>
        </ThemeButton>
      </Flex>
      <Text size="1" style={{ color: 'var(--tm-text-fainter)', marginTop: '6px', display: 'block', textAlign: 'center' }}>
        © 2022 트위터 맛집 검색기
      </Text>
    </FooterWrapper>
  );
};

export default Footer;

const FooterWrapper = styled.footer`
  width: 100%;
  padding: 16px 0 20px;
  text-align: center;
`;

const ThemeButton = styled.button`
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
`;
