import { Spacer } from '@chakra-ui/react';
import { ScrollArea, Theme } from '@radix-ui/themes';
import { motion, useDragControls } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Shop } from '../../../model/shop';
import { useShopFilterStore } from '../../../store/shopFilterStore';
import { ShopCard } from './shop-card';
import { ShopCardSkeleton } from './shop-card-skeleton';

interface Props {
  shops: Shop[];
  isLoading: boolean;
}

const SHEET_HEIGHT = 550;
const PEEK_RATIO = 0.35; // 접혔을 때 뷰포트의 30% 만큼 보임

const getCollapsedY = () =>
  Math.max(0, SHEET_HEIGHT - Math.round(window.innerHeight * PEEK_RATIO));

const ShopListSheet = ({ shops, isLoading }: Props) => {
  const { isOffline, selectedShop, selectedShopSource } = useShopFilterStore();
  const dragControls = useDragControls();
  const constraintsRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [collapsedY, setCollapsedY] = useState(getCollapsedY);
  const [sheetY, setSheetY] = useState(() => getCollapsedY());
  // 시트는 body 포털이 아니라 페이지 안에 그린다 (#78).
  // - 포털은 React가 프리렌더링 HTML을 이어받지(hydrate) 못해서 시트가 두 개 겹쳤다 (#64).
  //   페이지 안에 두면 프리렌더링된 시트를 그대로 이어받으므로 한 개만 보인다.
  // - 그래서 가게 목록이 프리렌더링 HTML에 글로 들어간다 (애드센스 심사·검색용).
  // - position: fixed로 화면 아래에 붙인다. 조상에 transform이 없어야 화면 기준으로 붙는다 (Template 참고).

  useEffect(() => {
    const handleResize = () => {
      const next = getCollapsedY();
      setCollapsedY(next);
      setSheetY((prev) => (prev !== 0 ? next : 0));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!selectedShop) return;

    if (selectedShopSource === 'map') {
      // 시트 열고 해당 카드로 스크롤
      setSheetY(0);
      setTimeout(() => {
        cardRefs.current[selectedShop.id]?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 350); // 시트 열리는 애니메이션 후 스크롤
    } else {
      // 카드 클릭 시 시트 접기
      setSheetY(collapsedY);
    }
  }, [selectedShop, selectedShopSource, collapsedY]);

  return (
    <Theme accentColor="green">
      <Overlay ref={constraintsRef}>
        <Sheet
          drag="y"
          dragControls={dragControls}
          dragConstraints={{ top: 0, bottom: collapsedY }}
          dragElastic={0.1}
          initial={{ y: collapsedY }}
          animate={{ y: sheetY }}
          onDragEnd={(_, info) => setSheetY(info.offset.y > 0 ? collapsedY : 0)}
        >
          <Handle onPointerDown={(e) => dragControls.start(e)} />
          <ScrollArea
            style={{ height: `${SHEET_HEIGHT - 28}px`, padding: '0 20px' }}
          >
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i}>
                    <Spacer height="10px" />
                    <ShopCardSkeleton />
                  </div>
                ))
              : shops.map((shop) => (
                  <div
                    key={shop.id}
                    ref={(el) => {
                      cardRefs.current[shop.id] = el;
                    }}
                  >
                    <Spacer height="10px" />
                    <ShopCard shop={shop} isOffline={isOffline} />
                  </div>
                ))}
          </ScrollArea>
        </Sheet>
      </Overlay>
    </Theme>
  );
};

export default ShopListSheet;

const Overlay = styled.div`
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 400px;
  height: ${SHEET_HEIGHT}px;
  z-index: 100;
  pointer-events: none;
`;

const Sheet = styled(motion.div)`
  position: absolute;
  bottom: 0;
  width: 100%;
  height: ${SHEET_HEIGHT}px;
  background: var(--tm-surface);
  border-radius: 16px 16px 0 0;
  box-shadow: 0 -2px 12px var(--tm-shadow);
  pointer-events: all;
  cursor: grab;
  &:active {
    cursor: grabbing;
  }
`;

const Handle = styled.div`
  width: 40px;
  height: 4px;
  background: var(--tm-handle);
  border-radius: 2px;
  margin: 12px auto;
  cursor: grab;
`;
