import { IconButton } from '@radix-ui/themes';
import { useToast } from '@chakra-ui/react';
import { useEffect } from 'react';
import { addRecentGroup, useMyGroups } from '../../../lib/my-groups';
import trackEvent from '../../../util/track-event';

type Props = {
  group: string;
};

/** 그룹 페이지 제목 옆 ☆ 내 그룹 버튼. 페이지를 열면 최근 본 그룹에도 남긴다 (#70) */
const MyGroupButton = ({ group }: Props) => {
  const { favorites, toggleFavorite } = useMyGroups();
  const toast = useToast();
  const isFavorite = favorites.includes(group);

  useEffect(() => {
    if (navigator.userAgent === 'ReactSnap') return;
    addRecentGroup(group);
  }, [group]);

  const toggle = () => {
    const added = toggleFavorite(group);
    trackEvent('toggle_my_group', { group, added: added ? 1 : 0 });
    toast({
      title: added ? '내 그룹에 넣었어요' : '내 그룹에서 뺐어요',
      description: added ? '그룹별로 보기와 홈 위쪽에 보여요' : undefined,
      status: 'success',
      duration: 2000,
    });
  };

  return (
    <IconButton
      variant="ghost"
      color={isFavorite ? 'tomato' : 'gray'}
      size="2"
      aria-label={isFavorite ? '내 그룹에서 빼기' : '내 그룹에 넣기'}
      aria-pressed={isFavorite}
      onClick={toggle}
    >
      <span aria-hidden style={{ fontSize: '24px', lineHeight: 1 }}>
        {isFavorite ? '★' : '☆'}
      </span>
    </IconButton>
  );
};

export default MyGroupButton;
