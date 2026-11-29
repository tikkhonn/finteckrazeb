import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { getMockApi } from '@/api/apiProvider';
import { isVtbGoError } from '@/domain/errors';
import { formatRub } from '@/domain/money';
import type { AssistantSessionEntry, StaffCheckStatus } from '@/domain/types';
import { Button, Card, Chip, spacing, useTheme } from '@/ui';

function levelColor(level: string, colors: ReturnType<typeof useTheme>['colors']) {
  if (level === 'red') {
    return colors.danger;
  }
  if (level === 'yellow') {
    return '#B86E00';
  }
  return colors.success;
}

export function KsoAssistantBoard() {
  const { colors } = useTheme();
  const mock = getMockApi();
  const [active, setActive] = useState<AssistantSessionEntry[]>([]);
  const [completed, setCompleted] = useState<AssistantSessionEntry[]>([]);

  useEffect(() => {
    if (!mock) {
      return;
    }
    const pull = () => {
      const board = mock.listAssistantBoard();
      setActive(board.active);
      setCompleted(board.completed);
    };
    pull();
    const timer = setInterval(pull, 1000);
    return () => clearInterval(timer);
  }, [mock]);

  async function run(action: () => Promise<unknown>, title: string) {
    try {
      await action();
    } catch (err) {
      Alert.alert(title, isVtbGoError(err) ? err.message : 'Не удалось выполнить');
    }
  }

  function renderSession(item: AssistantSessionEntry) {
    return (
      <SessionRow
        key={item.sessionId}
        item={item}
        onRequest={() => void run(() => mock!.requestStaffCheck(item.sessionId), 'Проверка')}
        onOk={() => void run(() => mock!.confirmRiskCheck(item.sessionId), 'Сверка')}
        onMismatch={() => void run(() => mock!.reportRiskMismatch(item.sessionId), 'Сверка')}
        onNoShow={() => void run(() => mock!.reportNoShow(item.sessionId), 'Сверка')}
      />
    );
  }

  return (
    <View style={styles.root}>
      <Card>
        <Text style={[styles.section, { color: colors.text }]}>Активные покупки</Text>
        {active.length === 0 ? (
          <Text style={{ color: colors.textMuted }}>Открытых корзин нет</Text>
        ) : (
          active.map(renderSession)
        )}
      </Card>
      <Card>
        <Text style={[styles.section, { color: colors.text }]}>Завершённые</Text>
        {completed.length === 0 ? (
          <Text style={{ color: colors.textMuted }}>Оплаченных сессий нет</Text>
        ) : (
          completed.map(renderSession)
        )}
      </Card>
    </View>
  );
}

function SessionRow({
  item,
  onRequest,
  onOk,
  onMismatch,
  onNoShow,
}: {
  item: AssistantSessionEntry;
  onRequest: () => void;
  onOk: () => void;
  onMismatch: () => void;
  onNoShow: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.alertBox, { borderColor: levelColor(item.level, colors) }]}>
      <Chip label={item.paidAt ? 'ОПЛАЧЕНО' : 'В ЗАЛЕ'} variant="onDark" />
      <Text style={[styles.sessionId, { color: colors.textMuted }]}>Сессия {item.sessionId}</Text>
      <Text style={[styles.store, { color: colors.text }]}>{item.storeName}</Text>
      <Text style={[styles.meta, { color: levelColor(item.level, colors) }]}>
        {item.itemCount} поз. · {formatRub(item.total)}
      </Text>
      {item.reasons.map((reason) => (
        <Text key={reason} style={[styles.reason, { color: colors.textMuted }]}>
          • {reason}
        </Text>
      ))}
      {item.spotItems.length > 0 ? (
        <Text style={[styles.subhead, { color: colors.text }]}>До 2 позиций для сверки</Text>
      ) : null}
      {item.spotItems.map((spot) => (
        <Text key={`${item.sessionId}-${spot.name}`} style={{ color: colors.text, fontSize: 13 }}>
          {spot.name} ×{spot.qty} — {formatRub(spot.amount)}
        </Text>
      ))}
      <StaffActions status={item.staffStatus} onRequest={onRequest} onOk={onOk} onMismatch={onMismatch} onNoShow={onNoShow} />
    </View>
  );
}

function StaffActions({
  status,
  onRequest,
  onOk,
  onMismatch,
  onNoShow,
}: {
  status: StaffCheckStatus;
  onRequest: () => void;
  onOk: () => void;
  onMismatch: () => void;
  onNoShow: () => void;
}) {
  if (status === 'none' || status === 'ok') {
    return (
      <View style={styles.actions}>
        <Button title="На проверку" onPress={onRequest} />
      </View>
    );
  }
  if (status === 'pending') {
    return (
      <View style={styles.actions}>
        <Button title="Сверка ОК" onPress={onOk} />
        <Button title="Расхождение" variant="danger" onPress={onMismatch} />
        <Button title="Не подошёл" variant="secondary" onPress={onNoShow} />
      </View>
    );
  }
  if (status === 'no_show') {
    return (
      <View style={styles.actions}>
        <Button title="Сверка ОК" onPress={onOk} />
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: spacing.md,
  },
  section: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  alertBox: {
    gap: spacing.xs,
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  store: {
    fontSize: 15,
    fontWeight: '700',
  },
  sessionId: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  meta: {
    fontSize: 13,
    fontWeight: '600',
  },
  reason: {
    fontSize: 13,
    lineHeight: 18,
  },
  subhead: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
