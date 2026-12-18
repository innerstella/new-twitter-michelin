import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerOverlay,
  useToast,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { styled } from 'styled-components';
import { makeXSearchUrl } from '../util/make-group-link';
import trackEvent from '../util/track-event';

export type SelectedHashtag = { group: string; tag: string };

type Props = {
  /** 고른 해시태그. null이면 닫힘 */
  selected: SelectedHashtag | null;
  onClose: () => void;
  /** 시트를 연 페이지. 그룹 페이지에서는 '그룹 페이지' 버튼을 숨긴다 */
  page: 'recommend' | 'group';
};

/** 해시태그를 눌렀을 때 아래에서 올라오는 시트: 복사 / X 검색 / 그룹 페이지 (#68) */
const HashtagSheet = ({ selected, onClose, page }: Props) => {
  const toast = useToast();
  const navigate = useNavigate();

  const copy = async () => {
    if (!selected) return;
    trackEvent('copy_hashtag', {
      group: selected.group,
      hashtag: selected.tag,
    });
    try {
      await navigator.clipboard.writeText(selected.tag);
      toast({ title: '태그를 복사했어요', status: 'success', duration: 2000 });
      onClose();
    } catch {
      toast({ title: '복사하지 못했어요', status: 'error', duration: 2000 });
    }
  };

  const searchX = () => {
    if (!selected) return;
    trackEvent('search_x', {
      search_term: selected.tag,
      search_scope: 'hashtag',
      group: selected.group,
    });
    window.open(makeXSearchUrl(selected.tag));
    onClose();
  };

  const goGroup = () => {
    if (!selected) return;
    trackEvent('click_recommend_hashtag', { group: selected.group });
    navigate(`/group/${selected.group}`);
  };

  return (
    <Drawer isOpen={!!selected} placement="bottom" onClose={onClose}>
      <DrawerOverlay bg="var(--tm-overlay)" />
      <DrawerContent
        bg="var(--tm-surface)"
        color="var(--tm-text)"
        borderTopRadius="16px"
        maxW="400px"
        mx="auto"
      >
        <DrawerBody
          px="20px"
          pt="10px"
          pb="calc(20px + env(safe-area-inset-bottom))"
        >
          <Sheet>
            <div className="handle" />
            <p className="group">{selected?.group}</p>
            <p className="tag">{selected?.tag}</p>
            <button type="button" onClick={copy}>
              <span className="material-symbols-outlined">content_copy</span>
              태그 복사
            </button>
            <button type="button" onClick={searchX}>
              <span className="material-symbols-outlined">search</span>
              X에서 이 태그 검색
            </button>
            {page === 'recommend' && (
              <button type="button" onClick={goGroup}>
                <span className="material-symbols-outlined">group</span>
                {selected?.group} 페이지로 가기
              </button>
            )}
            <p className="notice">
              <span className="material-symbols-outlined">info</span>
              X는 로그인해야 검색 결과가 보여요
            </p>
          </Sheet>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};

export default HashtagSheet;

const Sheet = styled.div`
  font-family: 'SUIT', sans-serif;
  display: flex;
  flex-direction: column;

  .handle {
    width: 40px;
    height: 4px;
    border-radius: 2px;
    background-color: var(--tm-handle);
    margin: 0 auto 16px;
  }
  .group {
    font-size: 13px;
    color: var(--tm-text-subtle);
  }
  .tag {
    font-size: 18px;
    font-weight: 700;
    margin: 4px 0 16px;
    word-break: break-all;
  }
  button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 14px 4px;
    font-size: 16px;
    color: var(--tm-text);
    background: none;
    border: none;
    border-top: 1px solid var(--tm-border);
    text-align: left;
    cursor: pointer;
    &:active {
      background-color: var(--tm-surface-hover);
    }
  }
  .material-symbols-outlined {
    font-size: 20px;
    color: var(--tm-text-secondary);
  }
  .notice {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    padding-top: 12px;
    border-top: 1px solid var(--tm-border);
    font-size: 13px;
    color: var(--tm-text-subtle);
    .material-symbols-outlined {
      font-size: 16px;
      color: var(--tm-text-subtle);
    }
  }
`;
