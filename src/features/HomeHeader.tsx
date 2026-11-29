import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { initials, type ResolvedProfile } from '@/domain/profile';
import { BottomSheet, Button, radius, spacing, useTheme } from '@/ui';

import { dayGreeting } from './homeContent';
import { FRIEND_GIFT, friendInviteCode, friendInviteMessage } from './homeInvite';

const AVATAR = 44;
const ACTION = 44;

type Props = {
  profile: ResolvedProfile;
};

export function HomeHeader({ profile }: Props) {
  const { colors, typography } = useTheme();
  const [inviteOpen, setInviteOpen] = useState(false);
  const code = friendInviteCode(profile.firstName);

  function openProfile() {
    void Haptics.selectionAsync();
    router.navigate('/settings');
  }

  function openInvite() {
    void Haptics.selectionAsync();
    setInviteOpen(true);
  }

  async function shareInvite() {
    try {
      await Share.share({ message: friendInviteMessage(profile.firstName) });
    } catch {
      /* пользователь закрыл системный шаринг */
    }
  }

  return (
    <>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Профиль, ${profile.firstName}`}
          onPress={openProfile}
          style={({ pressed }) => [styles.identity, pressed && styles.pressed]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            {profile.avatarUri ? (
              <Image
                source={{ uri: profile.avatarUri }}
                style={styles.photo}
                contentFit="cover"
              />
            ) : (
              <Text style={[styles.initials, { color: colors.onPrimary }]}>{initials(profile)}</Text>
            )}
          </View>
          <View style={styles.copy}>
            <Text style={[styles.hello, { color: colors.textMuted }]}>{dayGreeting()}</Text>
            <Text style={typography.title} numberOfLines={1}>
              {profile.firstName}
            </Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={FRIEND_GIFT.title}
          onPress={openInvite}
          style={({ pressed }) => [
            styles.gift,
            { backgroundColor: colors.primary },
            pressed && styles.pressed,
          ]}
        >
          <SymbolView
            name="gift.fill"
            size={22}
            tintColor={colors.onPrimary}
            weight="semibold"
            fallback={<Text style={[styles.giftFallback, { color: colors.onPrimary }]}>🎁</Text>}
          />
        </Pressable>
      </View>

      <BottomSheet visible={inviteOpen} title={FRIEND_GIFT.title} onClose={() => setInviteOpen(false)}>
        <Text style={[styles.lead, { color: colors.textMuted }]}>{FRIEND_GIFT.lead}</Text>
        <View style={[styles.codeChip, { backgroundColor: colors.chip }]}>
          <Text style={[styles.codeLabel, { color: colors.textMuted }]}>Ваш код</Text>
          <Text style={[styles.code, { color: colors.text }]}>{code}</Text>
        </View>
        <Button title="Пригласить" onPress={() => void shareInvite()} />
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  identity: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: {
    width: AVATAR,
    height: AVATAR,
  },
  initials: {
    fontSize: 15,
    fontWeight: '700',
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  hello: {
    fontSize: 12,
    fontWeight: '400',
  },
  gift: {
    width: ACTION,
    height: ACTION,
    borderRadius: ACTION / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  giftFallback: {
    fontSize: 20,
  },
  pressed: {
    opacity: 0.85,
  },
  lead: {
    fontSize: 15,
    lineHeight: 21,
  },
  codeChip: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  codeLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  code: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
