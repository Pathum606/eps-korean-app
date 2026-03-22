
const nativeNumbers: { [key: number]: string } = {
  1: '하나', 2: '둘', 3: '셋', 4: '넷', 5: '다섯', 6: '여섯', 7: '일곱', 8: '여덟', 9: '아홉', 10: '열',
  20: '스물', 30: '서른', 40: '마흔', 50: '쉰', 60: '예순', 70: '일흔', 80: '여든', 90: '아흔'
};

const nativeRoman: { [key: number]: string } = {
  1: 'hana', 2: 'dul', 3: 'set', 4: 'net', 5: 'daseot', 6: 'yeoseot', 7: 'ilgop', 8: 'yeodeol', 9: 'ahop', 10: 'yeol',
  20: 'seumul', 30: 'seoreun', 40: 'maheun', 50: 'swin', 60: 'yesun', 70: 'ilheun', 80: 'yeodeun', 90: 'aheun'
};

const sinoNumbers: { [key: number]: string } = {
  1: '일', 2: '이', 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔', 9: '구', 10: '십',
  100: '백', 1000: '천'
};

const sinoRoman: { [key: number]: string } = {
  1: 'il', 2: 'i', 3: 'sam', 4: 'sa', 5: 'o', 6: 'yuk', 7: 'chil', 8: 'pal', 9: 'gu', 10: 'sip',
  100: 'baek', 1000: 'cheon'
};

export function getNativeKorean(n: number): { hangul: string; roman: string } | null {
  if (n < 1 || n > 99) return null;
  
  if (nativeNumbers[n]) {
    return { hangul: nativeNumbers[n], roman: nativeRoman[n] };
  }
  
  const tens = Math.floor(n / 10) * 10;
  const ones = n % 10;
  
  return {
    hangul: nativeNumbers[tens] + nativeNumbers[ones],
    roman: `${nativeRoman[tens]}-${nativeRoman[ones]}`
  };
}

export function getSinoKorean(n: number): { hangul: string; roman: string } {
  if (n === 1000) return { hangul: '천', roman: 'cheon' };
  
  let hangul = '';
  let romanParts: string[] = [];
  
  let remaining = n;
  
  // Hundreds
  if (remaining >= 100) {
    const hundreds = Math.floor(remaining / 100);
    if (hundreds > 1) {
      hangul += sinoNumbers[hundreds];
      romanParts.push(sinoRoman[hundreds]);
    }
    hangul += '백';
    romanParts.push('baek');
    remaining %= 100;
  }
  
  // Tens
  if (remaining >= 10) {
    const tens = Math.floor(remaining / 10);
    if (tens > 1) {
      hangul += sinoNumbers[tens];
      romanParts.push(sinoRoman[tens]);
    }
    hangul += '십';
    romanParts.push('sip');
    remaining %= 10;
  }
  
  // Ones
  if (remaining > 0) {
    hangul += sinoNumbers[remaining];
    romanParts.push(sinoRoman[remaining]);
  }
  
  return {
    hangul,
    roman: romanParts.join('-')
  };
}

export interface KoreanNumber {
  value: number;
  native?: { hangul: string; roman: string };
  sino: { hangul: string; roman: string };
}

export function generateKoreanNumbers(start: number, end: number): KoreanNumber[] {
  const result: KoreanNumber[] = [];
  for (let i = start; i <= end; i++) {
    result.push({
      value: i,
      native: getNativeKorean(i) || undefined,
      sino: getSinoKorean(i)
    });
  }
  return result;
}
