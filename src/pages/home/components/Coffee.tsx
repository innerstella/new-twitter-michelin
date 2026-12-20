import { styled } from 'styled-components';
import trackEvent from '../../../util/track-event';

/** 커피 후원 버튼. 홈 헤더 오른쪽에 둔다 */
const Coffee = ({ width = 150 }: { width?: number }) => {
  return (
    <Container $width={width}>
      <a
        href="https://www.buymeacoffee.com/innerstella"
        onClick={() => trackEvent('click_coffee')}
      >
        <img
          alt="buymeacoffee"
          src="https://img.buymeacoffee.com/button-api/?text=Buy me a coffee&emoji=☕&slug=innerstella&button_colour=FFDD00&font_colour=000000&font_family=Arial&outline_colour=000000&coffee_colour=ffffff"
        />
      </a>
    </Container>
  );
};

export default Coffee;

const Container = styled.div<{ $width: number }>`
  display: flex;
  flex-shrink: 0;
  justify-content: center;
  align-items: center;

  a {
    display: flex;
  }
  img {
    width: ${({ $width }) => $width}px;
  }
`;
