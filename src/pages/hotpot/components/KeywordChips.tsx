import { Button, Flex } from '@radix-ui/themes';
import { KEYWORDS } from '../lib/recipes';
import { Keyword } from '../types';

interface Props {
  selected: Keyword | null;
  onSelect: (keyword: Keyword | null) => void;
}

const CHIPS: { label: string; value: Keyword | null }[] = [
  { label: '전체', value: null },
  ...KEYWORDS,
];

/** 맛 키워드 필터 (전체·매콤·짭잘·새콤·달콤·고소) */
const KeywordChips = ({ selected, onSelect }: Props) => {
  return (
    <Flex gap="2" style={{ overflowX: 'auto', paddingBottom: '2px' }}>
      {CHIPS.map((chip) => {
        const isSelected = selected === chip.value;
        return (
          <Button
            key={chip.label}
            type="button"
            size="2"
            radius="full"
            color="red"
            variant={isSelected ? 'solid' : 'soft'}
            aria-pressed={isSelected}
            onClick={() => onSelect(chip.value)}
            style={{ flexShrink: 0, cursor: 'pointer' }}
          >
            {chip.label}
          </Button>
        );
      })}
    </Flex>
  );
};

export default KeywordChips;
