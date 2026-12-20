import { Link } from 'react-router-dom';
import { styled } from 'styled-components';

type MenuItem = {
  to: string;
  /** Material Symbols 아이콘 이름 */
  icon: string;
  /** 한 행에 4개가 들어가도록 짧게 (320px 화면에서 칸 너비 약 61px) */
  label: string;
  /** 버튼마다 다른 색 (Nav 스타일의 data-tone) */
  tone: 'blue' | 'amber' | 'green' | 'red';
};

/** 홈 메뉴 (#95) */
const MENU: MenuItem[] = [
  { to: '/group-list', icon: 'groups', label: '그룹별', tone: 'blue' },
  { to: '/recommend', icon: 'auto_awesome', label: '추천 태그', tone: 'amber' },
  { to: '/smallshop', icon: 'storefront', label: '소상공인', tone: 'green' },
  { to: '/hotpot', icon: 'ramen_dining', label: '훠궈 소스', tone: 'red' },
];

const HomeMenu = () => (
  <Nav aria-label="메뉴">
    <ul>
      {MENU.map(({ to, icon, label, tone }) => (
        <li key={to}>
          <Link to={to} data-tone={tone}>
            <span className="icon material-symbols-outlined" aria-hidden="true">
              {icon}
            </span>
            <span className="label">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  </Nav>
);

export default HomeMenu;

const Nav = styled.nav`
  width: 100%;
  font-family: 'SUIT', sans-serif;
  ul {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* 버튼 바탕(--bg)과 아이콘 색(--fg). 다크 모드는 어두운 바탕에 밝은 아이콘 */
  a[data-tone='blue'] {
    --bg: #eaf2ff;
    --fg: #2f6fe4;
  }
  a[data-tone='amber'] {
    --bg: #fff5dc;
    --fg: #d98a00;
  }
  a[data-tone='green'] {
    --bg: #e6f6ec;
    --fg: #1f9d55;
  }
  a[data-tone='red'] {
    --bg: #ffecec;
    --fg: #e03131;
  }
  html.dark & a[data-tone='blue'] {
    --bg: #1b2a44;
    --fg: #7fb0ff;
  }
  html.dark & a[data-tone='amber'] {
    --bg: #3a2f14;
    --fg: #ffc94d;
  }
  html.dark & a[data-tone='green'] {
    --bg: #15321f;
    --fg: #6bd394;
  }
  html.dark & a[data-tone='red'] {
    --bg: #3a1c1c;
    --fg: #ff8787;
  }
  a {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    height: 100%;
    padding: 14px 4px 12px;
    border-radius: 12px;
    background-color: var(--bg);
    color: var(--tm-text);
    text-decoration: none;
    &:active {
      filter: brightness(0.96);
    }
  }
  .icon {
    color: var(--fg);
    font-size: 30px;
    font-variation-settings: 'FILL' 1;
  }
  .label {
    font-size: 12px;
    font-weight: 700;
    text-align: center;
    word-break: keep-all;
  }
`;
