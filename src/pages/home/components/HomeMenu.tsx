import { Link } from 'react-router-dom';
import { styled } from 'styled-components';

type MenuItem = {
  to: string;
  /** Material Symbols 아이콘 이름 */
  icon: string;
  /** 한 행에 4개가 들어가도록 짧게 (320px 화면에서 칸 너비 약 61px) */
  label: string;
};

/** 홈 메뉴 (#95) */
const MENU: MenuItem[] = [
  { to: '/group-list', icon: 'groups', label: '그룹별' },
  { to: '/recommend', icon: 'auto_awesome', label: '추천 태그' },
  { to: '/smallshop', icon: 'storefront', label: '소상공인' },
  { to: '/hotpot', icon: 'ramen_dining', label: '훠궈 소스' },
];

const HomeMenu = () => (
  <Nav aria-label="메뉴">
    <ul>
      {MENU.map(({ to, icon, label }) => (
        <li key={to}>
          <Link to={to}>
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
  a {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    height: 100%;
    padding: 12px 4px;
    border: 1px solid var(--tm-border);
    border-radius: 12px;
    background-color: var(--tm-surface);
    color: var(--tm-text);
    text-decoration: none;
    &:active {
      background-color: var(--tm-surface-hover);
    }
  }
  .icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background-color: var(--tm-surface-accent);
    color: var(--tm-text-secondary);
    font-size: 22px;
  }
  .label {
    font-size: 12px;
    font-weight: 700;
    text-align: center;
    word-break: keep-all;
  }
`;
