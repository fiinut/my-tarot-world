const MAJORS = [
  ['The Fool', 'เดอะ ฟูล'],
  ['The Magician', 'เดอะ เมจิกเชียน'],
  ['The High Priestess', 'เดอะ ไฮ พรีสเตส'],
  ['The Empress', 'เดอะ เอ็มเพรส'],
  ['The Emperor', 'เดอะ เอ็มเพอเรอร์'],
  ['The Hierophant', 'เดอะ ไฮโรแฟนต์'],
  ['The Lovers', 'เดอะ เลิฟเวอร์ส'],
  ['The Chariot', 'เดอะ แชเรียต'],
  ['Strength', 'สเตร็งธ์'],
  ['The Hermit', 'เดอะ เฮอร์มิท'],
  ['Wheel of Fortune', 'กงล้อแห่งโชคชะตา'],
  ['Justice', 'ความยุติธรรม'],
  ['The Hanged Man', 'เดอะ แฮงด์ แมน'],
  ['Death', 'ความตาย'],
  ['Temperance', 'ความพอดี'],
  ['The Devil', 'เดอะ เดวิล'],
  ['The Tower', 'หอคอย'],
  ['The Star', 'ดวงดาว'],
  ['The Moon', 'พระจันทร์'],
  ['The Sun', 'พระอาทิตย์'],
  ['Judgement', 'การพิพากษา'],
  ['The World', 'โลก'],
];

const SUITS = [
  ['Wands', 'ไม้เท้า'],
  ['Cups', 'ถ้วย'],
  ['Swords', 'ดาบ'],
  ['Pentacles', 'เหรียญ'],
];

const RANKS = [
  ['Ace', 'ไพ่ 1 / เอซ'],
  ['Two', '2'],
  ['Three', '3'],
  ['Four', '4'],
  ['Five', '5'],
  ['Six', '6'],
  ['Seven', '7'],
  ['Eight', '8'],
  ['Nine', '9'],
  ['Ten', '10'],
  ['Page', 'เด็กถือ'],
  ['Knight', 'อัศวิน'],
  ['Queen', 'ราชินี'],
  ['King', 'ราชา'],
];

export const TAROT_CARDS = [
  ...MAJORS.map(([name, th], i) => ({
    id: `major-${i}`,
    name,
    th,
    arcana: 'Major',
  })),
  ...SUITS.flatMap(([suit, suitTh]) =>
    RANKS.map(([rank, rankTh]) => ({
      id: `${suit}-${rank}`.toLowerCase(),
      name: `${rank} of ${suit}`,
      th: `${rankTh}${suitTh}`,
      arcana: suit,
    }))
  ),
];
