import { Badge, Flex } from '@radix-ui/themes';
import { useState } from 'react';
import { styled } from 'styled-components';
import GroupList from '../../../data/group.json';
import HashtagSheet, {
  SelectedHashtag,
} from '../../../components/HashtagSheet';
import trackEvent from '../../../util/track-event';

type Props = {
  group: string;
};
const TagList = ({ group }: Props) => {
  const selectedGroup = GroupList.find((elem) => elem.name === group);
  const [selected, setSelected] = useState<SelectedHashtag | null>(null);

  const clickTag = (tag: string) => {
    trackEvent('click_hashtag', { group, hashtag: tag, page: 'group' });
    setSelected({ group, tag });
  };

  return (
    <TagContainer>
      <Flex direction="row" gap="3" wrap="wrap">
        {selectedGroup?.tag.map((tag) => (
          <Badge key={tag} variant="soft" color="gray" size="3" asChild>
            <button type="button" className="tag" onClick={() => clickTag(tag)}>
              {tag}
            </button>
          </Badge>
        ))}
      </Flex>
      <HashtagSheet
        selected={selected}
        onClose={() => setSelected(null)}
        page="group"
      />
    </TagContainer>
  );
};
export default TagList;

const TagContainer = styled.div`
  font-family: 'SUIT', sans-serif;
  padding-bottom: 40px;
  .tag {
    border: none;
    cursor: pointer;
    font-family: inherit;
  }
`;
