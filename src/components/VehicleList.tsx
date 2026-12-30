import { StyleSheet, Text, View } from 'react-native';
import { formatMinutes } from '../lib/time';
import { colors, font, radius, spacing } from '../theme';
import type { Arrival } from '../types/olhovivo';

type Props = {
  arrivals: Arrival[];
  loading: boolean;
};

const MAX_VISIBLE = 6;

export function VehicleList({ arrivals, loading }: Props) {
  if (loading && arrivals.length === 0) {
    return <Text style={styles.hint}>Consultando a previsão dos veículos...</Text>;
  }

  if (arrivals.length === 0) {
    return (
      <Text style={styles.hint}>
        Nenhum veículo a caminho deste ponto agora. Puxe a tela para atualizar ou tente de novo em
        instantes.
      </Text>
    );
  }

  const visible = arrivals.slice(0, MAX_VISIBLE);
  const hidden = arrivals.length - visible.length;
  const firstAccessible = arrivals.findIndex((arrival) => arrival.accessible);
  const accessibleLater = firstAccessible >= MAX_VISIBLE ? arrivals[firstAccessible] : null;

  return (
    <View style={styles.list}>
      {visible.map((arrival, index) => (
        <View key={arrival.vehicleId} style={[styles.row, index === 0 ? styles.firstRow : null]}>
          <View style={styles.etaBox}>
            <Text style={[styles.eta, arrival.minutes <= 5 ? styles.etaSoon : null]}>
              {formatMinutes(arrival.minutes)}
            </Text>
            <Text style={styles.etaLabel}>chega às {arrival.predictedTime}</Text>
          </View>
          <View style={styles.details}>
            <Text style={styles.vehicle}>Veículo {arrival.vehicleId}</Text>
            {arrival.accessible ? (
              <View style={styles.tag}>
                <Text style={styles.tagText}>Acessível</Text>
              </View>
            ) : null}
          </View>
          {index === 0 ? <Text style={styles.nextLabel}>PRÓXIMO</Text> : null}
        </View>
      ))}
      {accessibleLater ? (
        <Text style={styles.hint}>
          Próximo veículo acessível: {accessibleLater.vehicleId} às {accessibleLater.predictedTime}
        </Text>
      ) : null}
      {hidden > 0 ? <Text style={styles.hint}>+{hidden} veículo(s) depois desses.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  firstRow: {
    backgroundColor: colors.primarySoft,
  },
  etaBox: {
    minWidth: 96,
  },
  eta: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  etaSoon: {
    color: colors.success,
  },
  etaLabel: {
    fontSize: font.tiny,
    color: colors.textMuted,
  },
  details: {
    flex: 1,
    gap: 4,
    alignItems: 'flex-start',
  },
  vehicle: {
    fontSize: font.small,
    color: colors.text,
    fontWeight: '600',
  },
  tag: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  tagText: {
    fontSize: font.tiny,
    fontWeight: '700',
    color: colors.success,
  },
  nextLabel: {
    fontSize: font.tiny,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: colors.primary,
  },
  hint: {
    fontSize: font.small,
    color: colors.textMuted,
    lineHeight: 21,
  },
});
