import { ReactNode, useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

interface StickyTopProps {
  children: ReactNode;
  /** 페이지 좌우 여백. 배경을 화면 끝까지 채우려고 그만큼 바깥으로 넓힌다 */
  gutter?: number;
}

/**
 * 스크롤해도 화면 위에 붙어 있는 영역 (검색창, 필터 등).
 * 위에 붙어도 화면 끝과 숨 쉴 틈을 두고, 붙었을 때만 아래에 옅은 구분선을 그린다.
 */
const StickyTop = ({ children, gutter = 25 }: StickyTopProps) => {
  // 바로 위 1px 표시가 화면 밖으로 나가면 붙은 것
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) =>
      setStuck(!entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Sentinel ref={sentinelRef} aria-hidden="true" />
      <Sticky $gutter={gutter} className={stuck ? 'stuck' : undefined}>
        {children}
      </Sticky>
    </>
  );
};

export default StickyTop;

const Sentinel = styled.div`
  height: 1px;
  margin-bottom: -1px;
`;

const Sticky = styled.div<{ $gutter: number }>`
  position: sticky;
  top: 0;
  z-index: 2;
  /* 화면 끝까지 배경을 채워 아래 글자가 비치지 않게 */
  margin: 0 -${(p) => p.$gutter}px;
  /* 위에 붙어도 화면 끝과 숨 쉴 틈을 둔다 (노치 기기는 안전 영역만큼) */
  padding: max(14px, env(safe-area-inset-top)) ${(p) => p.$gutter}px 12px;
  background-color: var(--tm-bg);
  transition: box-shadow 0.15s ease;

  &.stuck {
    box-shadow: 0 1px 0 var(--tm-border);
  }
`;
