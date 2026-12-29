import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../../context/AppContext';
import { computeNetEarnings } from '../../data/mockData';
import { colors, layout, radius, shadows, spacing, typography } from '../../theme';
import {
  buildStatementCsv,
  downloadStatementCsv,
} from '../../utils/statementExport';

type PeriodKey = 'day' | 'week' | 'month' | 'custom';

const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'custom', label: 'Custom' },
];

export function RevenueScreen() {
  const { jobs, payouts, walletBalance, pendingPayoutAmount } = useApp();

  const [period, setPeriod] = useState<PeriodKey>('month');
  const [fromDate, setFromDate] = useState('01 Dec 2026');
  const [toDate, setToDate] = useState('28 Dec 2026');
  const [statementMessage, setStatementMessage] = useState<string | null>(null);

  const completedJobs = useMemo(
    () =>
      jobs.filter(job => {
        if (job.bucket !== 'completed') {
          return false;
        }
        if (period === 'day') {
          return job.dateKey === 'day';
        }
        if (period === 'week') {
          return job.dateKey === 'day' || job.dateKey === 'week';
        }
        return true;
      }),
    [jobs, period],
  );

  const totalNet = useMemo(
    () => completedJobs.reduce((sum, j) => sum + computeNetEarnings(j), 0),
    [completedJobs],
  );

  const cashJobs = useMemo(
    () => completedJobs.filter(j => j.paymentMethod === 'Cash'),
    [completedJobs],
  );

  const cashCollected = useMemo(
    () => cashJobs.reduce((sum, j) => sum + j.price, 0),
    [cashJobs],
  );

  const commissionOwed = useMemo(
    () => cashJobs.reduce((sum, j) => sum + j.commission + j.tax, 0),
    [cashJobs],
  );

  const handleDownloadStatement = async () => {
    const label =
      period === 'custom'
        ? `${fromDate} – ${toDate}`
        : `${period.toUpperCase()} summary`;
    const csv = buildStatementCsv(completedJobs);
    const filename = `odp-statement-${period}.csv`;
    const outcome = await downloadStatementCsv(csv, filename);
    if (outcome === 'downloaded') {
      setStatementMessage(
        `Downloaded ${filename} (${completedJobs.length} completed jobs, Net ₹${totalNet}).`,
      );
    } else if (outcome === 'shared') {
      setStatementMessage(
        `Opened share sheet for ${filename} (${completedJobs.length} completed jobs, Net ₹${totalNet}).`,
      );
    } else {
      setStatementMessage(
        `Statement ready (${label}): ${completedJobs.length} completed jobs, Net ₹${totalNet}.`,
      );
    }
  };

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.topSafe} />
      <SafeAreaView edges={['left', 'right']} style={styles.safeArea}>
      <View style={styles.topHeader}>
        <View style={styles.headerInner}>
          <Text style={styles.pageTitle}>Revenue</Text>
          <Text style={styles.pageSubtitle}>
            Track earnings, commissions, cash jobs & payouts
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          {/* Period Filter Pills */}
          <View style={styles.periodRow}>
            {PERIODS.map(item => {
              const active = period === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => {
                    setPeriod(item.key);
                    setStatementMessage(null);
                  }}
                  style={[styles.periodPill, active && styles.periodPillActive]}
                  testID={`revenue-period-${item.key}`}>
                  <Text
                    style={[
                      styles.periodText,
                      active && styles.periodTextActive,
                    ]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {period === 'custom' ? (
            <View style={styles.customRangeRow}>
              <TextInput
                value={fromDate}
                onChangeText={setFromDate}
                placeholder="From date"
                placeholderTextColor={colors.textMuted}
                style={styles.dateInput}
              />
              <TextInput
                value={toDate}
                onChangeText={setToDate}
                placeholder="To date"
                placeholderTextColor={colors.textMuted}
                style={styles.dateInput}
              />
            </View>
          ) : null}

          {/* Wallet & Earnings Summary Card */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Net Earnings ({period})</Text>
            <Text style={styles.summaryAmount}>₹{totalNet}</Text>

            <View style={styles.walletRow}>
              <View style={styles.walletMetric}>
                <Text style={styles.metricLabel}>Wallet Balance</Text>
                <Text style={styles.metricValue}>₹{walletBalance}</Text>
              </View>
              <View style={styles.walletDivider} />
              <View style={styles.walletMetric}>
                <Text style={styles.metricLabel}>Pending Payouts</Text>
                <Text style={styles.metricValue}>₹{pendingPayoutAmount}</Text>
              </View>
            </View>

            <Pressable
              onPress={handleDownloadStatement}
              style={styles.downloadButton}
              testID="revenue-download-statement">
              <Text style={styles.downloadButtonText}>
                ⬇ Download Statement
              </Text>
            </Pressable>

            {statementMessage ? (
              <View style={styles.statementBanner}>
                <Text style={styles.statementText}>{statementMessage}</Text>
              </View>
            ) : null}
          </View>

          {/* Cash Jobs Section */}
          <Text style={styles.sectionTitle}>Cash Jobs & Commission Owed</Text>
          <View style={styles.cashCard}>
            <View style={styles.cashRow}>
              <View>
                <Text style={styles.cashLabel}>Cash Collected</Text>
                <Text style={styles.cashValue}>₹{cashCollected}</Text>
              </View>
              <View style={styles.cashRight}>
                <Text style={styles.cashLabel}>Owed to ODP</Text>
                <Text style={styles.cashOwed}>₹{commissionOwed}</Text>
              </View>
            </View>
            <Text style={styles.cashNote}>
              {cashJobs.length} cash job(s) in this period. Platform commission
              is adjusted against your next scheduled payout.
            </Text>
          </View>

          {/* Per-Job Breakdown */}
          <Text style={styles.sectionTitle}>Per-Job Breakdown</Text>
          {completedJobs.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No completed jobs in this period yet.
              </Text>
            </View>
          ) : (
            completedJobs.map(job => {
              const net = computeNetEarnings(job);
              return (
                <View key={job.id} style={styles.breakdownCard}>
                  <View style={styles.breakdownHeader}>
                    <Text style={styles.breakdownTitle}>{job.service}</Text>
                    <Text style={styles.breakdownNet}>+₹{net}</Text>
                  </View>
                  <Text style={styles.breakdownMeta}>
                    {job.id} · {job.scheduledAt} · {job.paymentMethod}
                  </Text>
                  <View style={styles.breakdownGrid}>
                    <Text style={styles.gridItem}>Price: ₹{job.price}</Text>
                    <Text style={styles.gridItem}>
                      Commission: -₹{job.commission}
                    </Text>
                    <Text style={styles.gridItem}>Tax: -₹{job.tax}</Text>
                    <Text style={styles.gridItem}>Tips: +₹{job.tips}</Text>
                  </View>
                </View>
              );
            })
          )}

          {/* Payout History */}
          <Text style={styles.sectionTitle}>Payout History</Text>
          {payouts.map(payout => (
            <View key={payout.id} style={styles.payoutCard}>
              <View>
                <Text style={styles.payoutAmount}>₹{payout.amount}</Text>
                <Text style={styles.payoutMeta}>
                  {payout.date} · {payout.reference}
                </Text>
              </View>
              <View
                style={[
                  styles.payoutPill,
                  payout.status === 'Paid'
                    ? styles.pillPaid
                    : styles.pillPending,
                ]}>
                <Text
                  style={[
                    styles.payoutPillText,
                    payout.status === 'Paid'
                      ? styles.pillTextPaid
                      : styles.pillTextPending,
                  ]}>
                  {payout.status}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topSafe: {
    flex: 0,
    backgroundColor: colors.primary,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topHeader: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  headerInner: {
    width: '100%',
    maxWidth: layout.maxContentWidth + 140,
    alignSelf: 'center',
  },
  pageTitle: {
    ...typography.title,
    fontSize: 24,
    lineHeight: 30,
    color: colors.card,
  },
  pageSubtitle: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 2,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  inner: {
    width: '100%',
    maxWidth: layout.maxContentWidth + 140,
    alignSelf: 'center',
  },
  periodRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  periodPill: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  periodPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  periodText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textMuted,
  },
  periodTextActive: {
    color: colors.accent,
  },
  customRangeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dateInput: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md - 4,
    paddingVertical: spacing.sm,
    ...typography.caption,
    color: colors.text,
  },
  summaryCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.subtle,
  },
  summaryLabel: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'capitalize',
  },
  summaryAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.accent,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.md,
    padding: spacing.md - 2,
    marginBottom: spacing.md,
  },
  walletMetric: {
    flex: 1,
  },
  walletDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: spacing.md,
  },
  metricLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.card,
    marginTop: 2,
  },
  downloadButton: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
  },
  downloadButtonText: {
    ...typography.label,
    color: colors.primary,
    fontWeight: '700',
  },
  statementBanner: {
    marginTop: spacing.sm + 2,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: radius.sm,
    padding: spacing.sm + 2,
  },
  statementText: {
    ...typography.caption,
    color: colors.card,
  },
  sectionTitle: {
    ...typography.label,
    fontSize: 15,
    color: colors.primary,
    marginBottom: spacing.sm + 2,
  },
  cashCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  cashRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs + 2,
  },
  cashRight: {
    alignItems: 'flex-end',
  },
  cashLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  cashValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  cashOwed: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.error,
  },
  cashNote: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  breakdownCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm + 2,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  breakdownTitle: {
    ...typography.label,
    color: colors.text,
    flex: 1,
  },
  breakdownNet: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.success,
  },
  breakdownMeta: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
    marginVertical: 4,
  },
  breakdownGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + 4,
    marginTop: 4,
  },
  gridItem: {
    ...typography.caption,
    fontSize: 12,
    color: colors.text,
  },
  payoutCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm + 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  payoutAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  payoutMeta: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  payoutPill: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  pillPaid: {
    backgroundColor: colors.successBg,
  },
  pillPending: {
    backgroundColor: '#FFF7E0',
  },
  payoutPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pillTextPaid: {
    color: colors.success,
  },
  pillTextPending: {
    color: '#9A6700',
  },
});
