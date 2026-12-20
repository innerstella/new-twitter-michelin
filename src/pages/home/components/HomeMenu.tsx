import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import hotpotData from '../../../data/hotpot.json';

type MenuItem = {
  to: string;
  /** Material Symbols 아이콘 이름 */
  icon: string;
  title: string;
  desc: string;
};

/** 홈 메뉴 (#95). 설명은 사실만 적는다. 훠궈 소스 개수는 빌드 때 받은 목록에서 센다 */
const MENU: MenuItem[] = [
  {
    to: '/group-list',
    icon: 'groups',
    title: '그룹별로 보기',
    desc: '그룹 맛집 해시태그',
  },
  {
    to: '/recommend',
    icon: 'auto_awesome',
    title: '추천 해시태그 보기',
    desc: '검색에 쓰기 좋은 태그 모음',
  },
  {
    to: '/smallshop',
    icon: 'storefront',
    title: '소상공인 찾기',
    desc: '지도와 목록으로',
  },
  {
    to: '/hotpot',
    icon: 'ramen_dining',
    title: '훠궈 소스 백과사전',
    desc: `소스 레시피 ${hotpotData.length}개`,
  },
];

const HomeMenu = () => (
  <Nav aria-label="메뉴">
    <ul>
      {MENU.map(({ to, icon, title, desc }) => (
        <li key={to}>
          <Link to={to}>
            <span className="icon material-symbols-outlined" aria-hidden="true">
              {icon}
            </span>
            <span className="text">
              <span className="title">{title}</span>
              <span className="desc">{desc}</span>
            </span>
            <span
              className="chevron material-symbols-outlined"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </Nav>
);

export default HomeMenu;

const Nav = styled.nav`
  font-family: 'SUIT', sans-serif;
  ul {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  a {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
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
    flex-shrink: 0;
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
  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .title {
    font-size: 15px;
    font-weight: 700;
  }
  .desc {
    font-size: 13px;
    color: var(--tm-text-subtle);
  }
  .chevron {
    flex-shrink: 0;
    font-size: 20px;
    color: var(--tm-text-faint);
  }
`;
