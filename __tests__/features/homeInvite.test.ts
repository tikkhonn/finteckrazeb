import { friendInviteCode, friendInviteMessage } from '@/features/homeInvite';

describe('homeInvite', () => {
  it('собирает персональный код и текст приглашения', () => {
    expect(friendInviteCode('Анна')).toBe('VTBGO-АННА');
    expect(friendInviteMessage('Анна')).toContain('VTBGO-АННА');
    expect(friendInviteMessage('Анна')).toContain('500 ₽');
  });
});
