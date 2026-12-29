import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import odpLogo from '../../assets/odp-logo.png';
import { useApp } from '../../context/AppContext';
import { colors, layout, radius, shadows, spacing, typography } from '../../theme';

interface HomeScreenProps {
  onOpenJobsTab?: (jobId?: string) => void;
}

export function HomeScreen({ onOpenJobsTab }: HomeScreenProps) {
  const {
    user,
    isLocationOn,
    toggleLocation,
    jobs,
    notifications,
    markAllNotificationsRead,
    walletBalance,
    setSelectedJobId,
  } = useApp();

  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const activeJob = jobs.find(j => j.bucket === 'ongoing') ?? null;
  const newJobsCount = jobs.filter(j => j.bucket === 'new').length;
  const completedTodayCount = jobs.filter(
    j => j.bucket === 'completed' && j.dateKey === 'day',
  ).length;
  const unreadCount = notifications.filter(n => n.unread).length;

  const handleOpenActiveJob = () => {
    if (!activeJob) {
      return;
    }
    setSelectedJobId(activeJob.id);
    onOpenJobsTab?.(activeJob.id);
  };

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.topSafe} />
      <SafeAreaView edges={['left', 'right']} style={styles.safeArea}>
      {/* Main Header: Company Logo + Company Name underneath + Notification button */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <View style={styles.brandColumn}>
            <Image
              source={odpLogo}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="ODP logo"
            />
            <Text style={styles.companyName}>ODP Professionals</Text>
          </View>

          <Pressable
            onPress={() => setNotificationsOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Open notifications"
            style={styles.bellButton}
            testID="home-notifications-button">
            <Text style={styles.bellIcon}>🔔</Text>
            {unreadCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Greeting */}
          <View style={styles.greetingRow}>
            <View>
              <Text style={styles.greetingLabel}>Welcome, {user.name}</Text>
              <Text style={styles.greetingSub}>
                ID: {user.professionalId} · ★ {user.rating.toFixed(1)}
              </Text>
            </View>
          </View>

          {/* Location On/Off Toggle Card */}
          <View
            style={[
              styles.card,
              isLocationOn ? styles.locationCardOn : styles.locationCardOff,
            ]}>
            <View style={styles.locationRow}>
              <View style={styles.locationInfo}>
                <View style={styles.statusDotRow}>
                  <View
                    style={[
                      styles.statusDot,
                      isLocationOn ? styles.dotOn : styles.dotOff,
                    ]}
                  />
                  <Text style={styles.locationTitle}>
                    {isLocationOn
                      ? 'Location Sharing ON'
                      : 'Location Sharing OFF'}
                  </Text>
                </View>
                <Text style={styles.locationSubtitle}>
                  {isLocationOn
                    ? `Live in ${user.serviceAreas.slice(0, 2).join(', ')} · Available for new jobs`
                    : 'Turn on location to share GPS and receive nearby job requests.'}
                </Text>
              </View>

              <Switch
                value={isLocationOn}
                onValueChange={toggleLocation}
                ios_backgroundColor={colors.border}
                trackColor={{
                  false: colors.border,
                  true: colors.secondary,
                }}
                thumbColor={isLocationOn ? colors.primary : '#F4F4F4'}
                accessibilityLabel="Toggle location sharing and job availability"
                testID="home-location-toggle"
              />
            </View>
          </View>

          {/* Quick Stats Strip */}
          <View style={styles.statsRow}>
            <Pressable
              style={styles.statCard}
              onPress={() => onOpenJobsTab?.()}>
              <Text style={styles.statValue}>{newJobsCount}</Text>
              <Text style={styles.statLabel}>New Requests</Text>
            </Pressable>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{completedTodayCount}</Text>
              <Text style={styles.statLabel}>Done Today</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>₹{walletBalance}</Text>
              <Text style={styles.statLabel}>Wallet</Text>
            </View>
          </View>

          {/* Current Job Card */}
          <Text style={styles.sectionTitle}>Current Job</Text>
          {activeJob ? (
            <Pressable
              onPress={handleOpenActiveJob}
              style={styles.activeJobCard}
              accessibilityRole="button"
              testID="home-current-job-card">
              <View style={styles.activeJobHeader}>
                <View style={styles.statusPill}>
                  <Text style={styles.statusPillText}>{activeJob.status}</Text>
                </View>
                <Text style={styles.jobIdText}>{activeJob.id}</Text>
              </View>

              <Text style={styles.jobService}>{activeJob.service}</Text>
              <Text style={styles.jobCustomer}>
                {activeJob.customerName} · {activeJob.scheduledAt}
              </Text>
              <Text style={styles.jobAddress} numberOfLines={2}>
                📍 {activeJob.address}
              </Text>

              <View style={styles.activeJobFooter}>
                <Text style={styles.jobPrice}>
                  ₹{activeJob.price} · {activeJob.paymentMethod}
                </Text>
                <Text style={styles.openDetailsLink}>Open Details →</Text>
              </View>
            </Pressable>
          ) : (
            <View style={styles.emptyCard} testID="home-empty-job-card">
              <Text style={styles.emptyTitle}>No Active Job Right Now</Text>
              <Text style={styles.emptySubtitle}>
                {isLocationOn
                  ? 'You are online and visible to nearby customers. Check New Requests to accept your next job.'
                  : 'Turn on Location Sharing above to start receiving new job requests.'}
              </Text>
              <Pressable
                onPress={() => onOpenJobsTab?.()}
                style={styles.emptyCta}>
                <Text style={styles.emptyCtaText}>Browse New Jobs</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Notifications List Modal */}
      <Modal
        visible={notificationsOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setNotificationsOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notifications</Text>
              <View style={styles.modalActions}>
                {unreadCount > 0 ? (
                  <Pressable onPress={markAllNotificationsRead}>
                    <Text style={styles.markReadText}>Mark all read</Text>
                  </Pressable>
                ) : null}
                <Pressable onPress={() => setNotificationsOpen(false)}>
                  <Text style={styles.closeText}>Close</Text>
                </Pressable>
              </View>
            </View>

            <ScrollView style={styles.notifList}>
              {notifications.map(item => (
                <View
                  key={item.id}
                  style={[
                    styles.notifCard,
                    item.unread && styles.notifCardUnread,
                  ]}>
                  <View style={styles.notifTitleRow}>
                    <Text style={styles.notifTitle}>{item.title}</Text>
                    <Text style={styles.notifTime}>{item.timeAgo}</Text>
                  </View>
                  <Text style={styles.notifBody}>{item.body}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md + 2,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  headerInner: {
    width: '100%',
    maxWidth: layout.maxContentWidth + 140,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandColumn: {
    alignItems: 'flex-start',
  },
  logo: {
    width: 68,
    height: 44,
  },
  companyName: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: colors.accent,
    marginTop: 2,
  },
  bellButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellIcon: {
    fontSize: 19,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth + 140,
    alignSelf: 'center',
  },
  greetingRow: {
    marginBottom: spacing.md,
  },
  greetingLabel: {
    ...typography.subtitle,
    color: colors.primary,
  },
  greetingSub: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1.5,
    marginBottom: spacing.md,
    ...shadows.subtle,
  },
  locationCardOn: {
    borderColor: colors.primary,
  },
  locationCardOff: {
    borderColor: colors.border,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  locationInfo: {
    flex: 1,
  },
  statusDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 4,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  dotOn: {
    backgroundColor: colors.success,
  },
  dotOff: {
    backgroundColor: colors.textMuted,
  },
  locationTitle: {
    ...typography.label,
    color: colors.primary,
  },
  locationSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingVertical: spacing.md - 2,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  statLabel: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionTitle: {
    ...typography.label,
    fontSize: 15,
    color: colors.primary,
    marginBottom: spacing.sm + 2,
  },
  activeJobCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    borderWidth: 1.5,
    borderColor: colors.primary,
    ...shadows.subtle,
  },
  activeJobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  statusPill: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
  },
  jobIdText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textMuted,
  },
  jobService: {
    ...typography.subtitle,
    fontSize: 17,
    color: colors.text,
    marginBottom: 4,
  },
  jobCustomer: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xs + 2,
  },
  jobAddress: {
    ...typography.body,
    fontSize: 14,
    color: colors.text,
    marginBottom: spacing.md,
  },
  activeJobFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm + 2,
  },
  jobPrice: {
    ...typography.label,
    color: colors.primary,
  },
  openDetailsLink: {
    ...typography.label,
    color: colors.primary,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  emptyTitle: {
    ...typography.subtitle,
    fontSize: 17,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  emptyCta: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
  },
  emptyCtaText: {
    ...typography.label,
    color: colors.card,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(1, 48, 36, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.lg + 6,
    borderTopRightRadius: radius.lg + 6,
    padding: spacing.lg,
    maxHeight: '78%',
    width: '100%',
    maxWidth: layout.maxContentWidth + 140,
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  modalTitle: {
    ...typography.subtitle,
    color: colors.primary,
  },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  markReadText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  closeText: {
    ...typography.label,
    color: colors.textMuted,
  },
  notifList: {
    maxHeight: 420,
  },
  notifCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm + 2,
  },
  notifCardUnread: {
    borderColor: colors.primary,
    backgroundColor: colors.successBg,
  },
  notifTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notifTitle: {
    ...typography.label,
    color: colors.primary,
    flex: 1,
  },
  notifTime: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
  },
  notifBody: {
    ...typography.caption,
    color: colors.text,
  },
});
