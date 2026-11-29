/** Бонус «подарок за друга» — как значок подарка в шапке Т-Банка. */
export const FRIEND_GIFT = {
  bonusRub: 500,
  title: 'Подарок за друга',
  lead: 'Друг откроет Scan & Go по вашей ссылке и оплатит покупку — вам и ему по 500 ₽ на кешбэк.',
} as const;

export function friendInviteCode(firstName: string): string {
  const slug = firstName.replace(/[^A-Za-zА-Яа-яЁё]/g, '').slice(0, 12).toUpperCase();
  return `VTBGO-${slug || 'GO'}`;
}

export function friendInviteMessage(firstName: string): string {
  const code = friendInviteCode(firstName);
  return `Открой Scan & Go в ВТБ Go — оплата без кассы. Код ${code}: нам обоим по ${FRIEND_GIFT.bonusRub} ₽. vtbgo://invite/${code}`;
}
