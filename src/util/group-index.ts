// 그룹 이름의 머리글자·정렬 규칙. 그룹 목록과 그룹 페이지 소개(#79)가 같이 쓴다.

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
/** 된소리는 예사소리 칸에 넣는다 (ㄲ → ㄱ) */
const PLAIN: Record<string, string> = {
  ㄲ: 'ㄱ',
  ㄸ: 'ㄷ',
  ㅃ: 'ㅂ',
  ㅆ: 'ㅅ',
  ㅉ: 'ㅈ',
};

const isHangul = (ch: string) => ch >= '가' && ch <= '힣';

/** 목록을 나눌 머리글자: 한글은 초성, 영문은 대문자, 나머지는 # */
export const groupIndexOf = (name: string) => {
  const ch = name.trim()[0] ?? '';
  if (isHangul(ch)) {
    const cho = CHO[Math.floor((ch.charCodeAt(0) - 0xac00) / 588)];
    return PLAIN[cho] ?? cho;
  }
  const upper = ch.toUpperCase();
  return upper >= 'A' && upper <= 'Z' ? upper : '#';
};

/** 가나다순, 한글 이름 다음에 영문 이름 */
export const compareGroupName = (a: string, b: string) => {
  const ha = isHangul(a[0]);
  const hb = isHangul(b[0]);
  if (ha !== hb) return ha ? -1 : 1;
  return a.localeCompare(b, 'ko', { sensitivity: 'base' });
};
