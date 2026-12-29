import React, { useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import odpLogo from '../../assets/odp-logo.png';
import { useApp } from '../../context/AppContext';
import { JobBucket, JobStepStatus } from '../../data/mockData';
import { colors, layout, radius, shadows, spacing, typography } from '../../theme';
import { pickImageFromDevice } from '../../utils/photoPicker';

const BUCKETS: { key: JobBucket; label: string }[] = [
  { key: 'new', label: 'New' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const FLOW_STEPS: JobStepStatus[] = [
  'Accepted',
  'On the way',
  'Arrived',
  'In progress',
  'Completed',
];

const CANCEL_REASONS = [
  'Customer not available at address',
  'Spare parts unavailable',
  'Unsafe working conditions',
  'Customer requested reschedule',
];

export function JobsScreen() {
  const {
    jobs,
    selectedJobId,
    setSelectedJobId,
    acceptJob,
    advanceJobStatus,
    startJobWithOtp,
    completeJobWithPhotos,
    cancelJobWithReason,
  } = useApp();

  const [activeBucket, setActiveBucket] = useState<JobBucket>('new');
  const [otpInput, setOtpInput] = useState('');
  const [beforePhotoUri, setBeforePhotoUri] = useState<string | null>(null);
  const [afterPhotoUri, setAfterPhotoUri] = useState<string | null>(null);
  const [cancelMode, setCancelMode] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const selectedJob = useMemo(
    () => jobs.find(j => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId],
  );

  const filteredJobs = useMemo(
    () => jobs.filter(j => j.bucket === activeBucket),
    [jobs, activeBucket],
  );

  const openJob = (jobId: string) => {
    const job = jobs.find(j => j.id === jobId);
    setSelectedJobId(jobId);
    setOtpInput('');
    setBeforePhotoUri(
      job?.beforePhotoUri ?? (job?.beforePhotoAttached ? 'sample-before' : null),
    );
    setAfterPhotoUri(
      job?.afterPhotoUri ?? (job?.afterPhotoAttached ? 'sample-after' : null),
    );
    setCancelMode(false);
    setCancelReason('');
    setActionFeedback(null);
    setActionError(null);
  };

  const closeJob = () => {
    setSelectedJobId(null);
    setCancelMode(false);
    setActionFeedback(null);
    setActionError(null);
  };

  const handleStartWithOtp = () => {
    if (!selectedJob) {
      return;
    }
    const err = startJobWithOtp(selectedJob.id, otpInput);
    if (err) {
      setActionError(err);
      return;
    }
    setActionError(null);
    setOtpInput('');
    setActionFeedback('Customer OTP verified. Job is now In progress.');
  };

  const handleAttachBefore = async () => {
    const uri = await pickImageFromDevice('sample-before');
    if (uri) {
      setBeforePhotoUri(uri);
      setActionError(null);
    }
  };

  const handleAttachAfter = async () => {
    const uri = await pickImageFromDevice('sample-after');
    if (uri) {
      setAfterPhotoUri(uri);
      setActionError(null);
    }
  };

  const handleOpenMaps = async (address: string, area: string) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    try {
      await Linking.openURL(url);
      setActionFeedback(`Opened Google Maps navigation to ${area}.`);
    } catch {
      setActionFeedback(`Navigation link ready for ${area}: ${address}`);
    }
  };

  const handleMaskedCall = async (maskedPhone: string) => {
    try {
      await Linking.openURL('tel:+918040001920');
      setActionFeedback(`Dialing masked relay line (${maskedPhone})...`);
    } catch {
      setActionFeedback(`Masked customer line: ${maskedPhone}`);
    }
  };

  const handleComplete = () => {
    if (!selectedJob) {
      return;
    }
    const err = completeJobWithPhotos(
      selectedJob.id,
      beforePhotoUri,
      afterPhotoUri,
    );
    if (err) {
      setActionError(err);
      return;
    }
    setActionError(null);
    setActionFeedback(
      selectedJob.paymentMethod === 'Cash'
        ? `Job completed! Before & after photos saved and ₹${selectedJob.commission + selectedJob.tax} commission + tax deducted from wallet.`
        : 'Job completed! Before & after photos saved and net earnings added to wallet.',
    );
  };

  const handleCancel = () => {
    if (!selectedJob) {
      return;
    }
    const err = cancelJobWithReason(selectedJob.id, cancelReason);
    if (err) {
      setActionError(err);
      return;
    }
    setActionError(null);
    setCancelMode(false);
    setActionFeedback('Job cancelled with recorded reason.');
  };

  const currentStepIndex = selectedJob
    ? FLOW_STEPS.indexOf(selectedJob.status)
    : -1;

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.topSafe} />
      <SafeAreaView edges={['left', 'right']} style={styles.safeArea}>
      <View style={styles.topHeader}>
        <View style={styles.headerInner}>
          <Text style={styles.pageTitle}>Jobs</Text>
          <Text style={styles.pageSubtitle}>
            Accept requests, navigate, verify OTP & complete work
          </Text>
        </View>
      </View>

      {/* Segmented Bucket Tabs */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}>
          {BUCKETS.map(tab => {
            const count = jobs.filter(j => j.bucket === tab.key).length;
            const active = activeBucket === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveBucket(tab.key)}
                style={[styles.tabPill, active && styles.tabPillActive]}
                testID={`jobs-tab-${tab.key}`}>
                <Text
                  style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label} ({count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          {filteredJobs.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No {activeBucket} jobs</Text>
              <Text style={styles.emptySub}>
                Jobs in this status will appear here automatically.
              </Text>
            </View>
          ) : (
            filteredJobs.map(job => (
              <Pressable
                key={job.id}
                onPress={() => openJob(job.id)}
                style={styles.jobCard}
                testID={`job-card-${job.id}`}>
                <View style={styles.jobCardTop}>
                  <View style={styles.statusChip}>
                    <Text style={styles.statusChipText}>{job.status}</Text>
                  </View>
                  <Text style={styles.jobId}>{job.id}</Text>
                </View>

                <Text style={styles.jobTitle}>{job.service}</Text>
                <Text style={styles.jobMeta}>
                  {job.customerName} · {job.scheduledAt}
                </Text>
                <Text style={styles.jobAddress} numberOfLines={2}>
                  📍 {job.address}
                </Text>

                {job.cancellationReason ? (
                  <Text style={styles.cancelNote}>
                    Reason: {job.cancellationReason}
                  </Text>
                ) : null}

                <View style={styles.jobFooter}>
                  <Text style={styles.jobPrice}>₹{job.price}</Text>
                  <View style={styles.paymentBadge}>
                    <Text style={styles.paymentText}>{job.paymentMethod}</Text>
                  </View>
                </View>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      {/* Job Details Modal */}
      <Modal
        visible={Boolean(selectedJob)}
        animationType="slide"
        transparent
        onRequestClose={closeJob}>
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalSheet}>
            {selectedJob ? (
              <>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalJobId}>{selectedJob.id}</Text>
                    <Text style={styles.modalTitle}>{selectedJob.service}</Text>
                  </View>
                  <Pressable onPress={closeJob} hitSlop={8}>
                    <Text style={styles.closeText}>Close</Text>
                  </Pressable>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={styles.modalScroll}>
                  {/* Status Flow Stepper */}
                  {selectedJob.status !== 'Cancelled' ? (
                    <View style={styles.stepperBox}>
                      <Text style={styles.sectionLabel}>Status Flow</Text>
                      <View style={styles.stepperRow}>
                        {FLOW_STEPS.map((stepName, idx) => {
                          const reached = currentStepIndex >= idx;
                          return (
                            <View key={stepName} style={styles.stepChip}>
                              <View
                                style={[
                                  styles.stepDot,
                                  reached && styles.stepDotActive,
                                ]}
                              />
                              <Text
                                style={[
                                  styles.stepLabel,
                                  reached && styles.stepLabelActive,
                                ]}>
                                {stepName}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  ) : null}

                  {/* Details */}
                  <View style={styles.detailCard}>
                    <Text style={styles.detailRow}>
                      <Text style={styles.detailKey}>Customer: </Text>
                      {selectedJob.customerName}
                    </Text>
                    <Text style={styles.detailRow}>
                      <Text style={styles.detailKey}>Schedule: </Text>
                      {selectedJob.scheduledAt}
                    </Text>
                    <Text style={styles.detailRow}>
                      <Text style={styles.detailKey}>Address: </Text>
                      {selectedJob.address}
                    </Text>
                    <Text style={styles.detailRow}>
                      <Text style={styles.detailKey}>Notes: </Text>
                      {selectedJob.notes}
                    </Text>
                    <Text style={styles.detailRow}>
                      <Text style={styles.detailKey}>Price & Payment: </Text>₹
                      {selectedJob.price} ({selectedJob.paymentMethod})
                    </Text>
                    {selectedJob.cancellationReason ? (
                      <Text style={styles.cancelNote}>
                        Cancellation reason: {selectedJob.cancellationReason}
                      </Text>
                    ) : null}
                  </View>

                  {/* Navigation & Masked Call */}
                  {selectedJob.status !== 'Completed' &&
                  selectedJob.status !== 'Cancelled' ? (
                    <View style={styles.quickActionsRow}>
                      <Pressable
                        onPress={() =>
                          handleOpenMaps(selectedJob.address, selectedJob.area)
                        }
                        style={styles.outlineAction}>
                        <Text style={styles.outlineActionText}>
                          🧭 Navigate
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          handleMaskedCall(selectedJob.maskedPhone)
                        }
                        style={styles.outlineAction}>
                        <Text style={styles.outlineActionText}>
                          📞 Masked Call
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}

                  {actionFeedback ? (
                    <View style={styles.feedbackBanner}>
                      <Text style={styles.feedbackText}>{actionFeedback}</Text>
                    </View>
                  ) : null}
                  {actionError ? (
                    <Text style={styles.errorText}>{actionError}</Text>
                  ) : null}

                  {/* Interactive State Transitions */}
                  {selectedJob.status === 'Pending' ? (
                    <Pressable
                      onPress={() => {
                        acceptJob(selectedJob.id);
                        setActionFeedback(
                          'Job accepted and moved to Upcoming.',
                        );
                      }}
                      style={styles.primaryAction}>
                      <Text style={styles.primaryActionText}>Accept Job</Text>
                    </Pressable>
                  ) : null}

                  {selectedJob.status === 'Accepted' ? (
                    <Pressable
                      onPress={() => {
                        advanceJobStatus(selectedJob.id, 'On the way');
                        setActionFeedback('Status updated to On the way.');
                      }}
                      style={styles.primaryAction}>
                      <Text style={styles.primaryActionText}>
                        Start Travel (On the way)
                      </Text>
                    </Pressable>
                  ) : null}

                  {selectedJob.status === 'On the way' ? (
                    <Pressable
                      onPress={() => {
                        advanceJobStatus(selectedJob.id, 'Arrived');
                        setActionFeedback(
                          'Marked as Arrived. Ask customer for OTP to start.',
                        );
                      }}
                      style={styles.primaryAction}>
                      <Text style={styles.primaryActionText}>
                        Mark as Arrived
                      </Text>
                    </Pressable>
                  ) : null}

                  {selectedJob.status === 'Arrived' ? (
                    <View style={styles.flowCard}>
                      <Text style={styles.flowTitle}>
                        Start Job with Customer OTP
                      </Text>
                      <Text style={styles.flowHint}>
                        Demo customer OTP: {selectedJob.customerOtp}
                      </Text>
                      <TextInput
                        value={otpInput}
                        onChangeText={v =>
                          setOtpInput(v.replace(/[^0-9]/g, ''))
                        }
                        placeholder="Enter 4-digit customer OTP"
                        placeholderTextColor={colors.textMuted}
                        keyboardType="number-pad"
                        maxLength={4}
                        style={styles.input}
                      />
                      <Pressable
                        onPress={handleStartWithOtp}
                        style={styles.primaryAction}>
                        <Text style={styles.primaryActionText}>
                          Verify OTP & Start Job
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}

                  {selectedJob.status === 'In progress' ? (
                    <View style={styles.flowCard}>
                      <Text style={styles.flowTitle}>
                        Attach Before & After Photos to Complete
                      </Text>
                      <View style={styles.photoRow}>
                        <Pressable
                          onPress={handleAttachBefore}
                          style={[
                            styles.photoButton,
                            Boolean(beforePhotoUri) && styles.photoButtonDone,
                          ]}>
                          {beforePhotoUri ? (
                            <Image
                              source={
                                beforePhotoUri.startsWith('data:') ||
                                beforePhotoUri.startsWith('http')
                                  ? { uri: beforePhotoUri }
                                  : odpLogo
                              }
                              style={styles.photoThumb}
                              resizeMode="cover"
                            />
                          ) : null}
                          <Text
                            style={[
                              styles.photoButtonText,
                              Boolean(beforePhotoUri) &&
                                styles.photoButtonTextDone,
                            ]}>
                            {beforePhotoUri
                              ? '✓ Change Before Photo'
                              : '+ Attach Before Photo'}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={handleAttachAfter}
                          style={[
                            styles.photoButton,
                            Boolean(afterPhotoUri) && styles.photoButtonDone,
                          ]}>
                          {afterPhotoUri ? (
                            <Image
                              source={
                                afterPhotoUri.startsWith('data:') ||
                                afterPhotoUri.startsWith('http')
                                  ? { uri: afterPhotoUri }
                                  : odpLogo
                              }
                              style={styles.photoThumb}
                              resizeMode="cover"
                            />
                          ) : null}
                          <Text
                            style={[
                              styles.photoButtonText,
                              Boolean(afterPhotoUri) &&
                                styles.photoButtonTextDone,
                            ]}>
                            {afterPhotoUri
                              ? '✓ Change After Photo'
                              : '+ Attach After Photo'}
                          </Text>
                        </Pressable>
                      </View>
                      <Pressable
                        onPress={handleComplete}
                        style={styles.primaryAction}>
                        <Text style={styles.primaryActionText}>
                          Complete Job
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}

                  {/* Cancel Flow (Requires Reason) */}
                  {selectedJob.status !== 'Completed' &&
                  selectedJob.status !== 'Cancelled' ? (
                    <View style={styles.cancelSection}>
                      {!cancelMode ? (
                        <Pressable
                          onPress={() => {
                            setCancelMode(true);
                            setActionError(null);
                          }}
                          style={styles.dangerOutline}>
                          <Text style={styles.dangerOutlineText}>
                            Cancel Job
                          </Text>
                        </Pressable>
                      ) : (
                        <View style={styles.flowCard}>
                          <Text style={styles.flowTitle}>
                            Cancellation Reason (Required)
                          </Text>
                          <View style={styles.reasonList}>
                            {CANCEL_REASONS.map(reason => (
                              <Pressable
                                key={reason}
                                onPress={() => setCancelReason(reason)}
                                style={[
                                  styles.reasonChip,
                                  cancelReason === reason &&
                                    styles.reasonChipActive,
                                ]}>
                                <Text
                                  style={[
                                    styles.reasonChipText,
                                    cancelReason === reason &&
                                      styles.reasonChipTextActive,
                                  ]}>
                                  {reason}
                                </Text>
                              </Pressable>
                            ))}
                          </View>
                          <TextInput
                            value={cancelReason}
                            onChangeText={setCancelReason}
                            placeholder="Or type another reason..."
                            placeholderTextColor={colors.textMuted}
                            style={styles.input}
                          />
                          <View style={styles.cancelButtons}>
                            <Pressable
                              onPress={() => setCancelMode(false)}
                              style={styles.outlineAction}>
                              <Text style={styles.outlineActionText}>Keep</Text>
                            </Pressable>
                            <Pressable
                              onPress={handleCancel}
                              style={styles.dangerButton}>
                              <Text style={styles.dangerButtonText}>
                                Confirm Cancel
                              </Text>
                            </Pressable>
                          </View>
                        </View>
                      )}
                    </View>
                  ) : null}
                </ScrollView>
              </>
            ) : null}
          </View>
        </KeyboardAvoidingView>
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
  tabsWrapper: {
    paddingVertical: spacing.sm + 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tabsRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  tabPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 4,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.accent,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  inner: {
    width: '100%',
    maxWidth: layout.maxContentWidth + 140,
    alignSelf: 'center',
  },
  emptyBox: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  emptyTitle: {
    ...typography.subtitle,
    color: colors.primary,
    textTransform: 'capitalize',
    marginBottom: spacing.xs,
  },
  emptySub: {
    ...typography.caption,
    color: colors.textMuted,
  },
  jobCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...shadows.subtle,
  },
  jobCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs + 2,
  },
  statusChip: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  jobId: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
  },
  jobTitle: {
    ...typography.subtitle,
    fontSize: 16,
    color: colors.text,
    marginBottom: 2,
  },
  jobMeta: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: 6,
  },
  jobAddress: {
    ...typography.caption,
    color: colors.text,
    marginBottom: spacing.sm + 2,
  },
  cancelNote: {
    ...typography.caption,
    color: colors.error,
    marginBottom: spacing.sm,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  jobPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  paymentBadge: {
    backgroundColor: colors.successBg,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  paymentText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.success,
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
    maxHeight: '88%',
    width: '100%',
    maxWidth: layout.maxContentWidth + 140,
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  modalJobId: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.secondary,
  },
  modalTitle: {
    ...typography.subtitle,
    color: colors.primary,
  },
  closeText: {
    ...typography.label,
    color: colors.textMuted,
  },
  modalScroll: {
    maxHeight: 520,
  },
  stepperBox: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  stepperRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  stepChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  stepDotActive: {
    backgroundColor: colors.success,
  },
  stepLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  stepLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  detailCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    gap: 6,
  },
  detailRow: {
    ...typography.caption,
    color: colors.text,
  },
  detailKey: {
    fontWeight: '700',
    color: colors.primary,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  outlineAction: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    backgroundColor: colors.card,
  },
  outlineActionText: {
    ...typography.label,
    color: colors.primary,
  },
  feedbackBanner: {
    backgroundColor: colors.successBg,
    borderRadius: radius.sm,
    padding: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  feedbackText: {
    ...typography.caption,
    color: colors.success,
    fontWeight: '600',
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginBottom: spacing.sm,
  },
  primaryAction: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md - 2,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  primaryActionText: {
    ...typography.button,
    color: colors.card,
  },
  flowCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  flowTitle: {
    ...typography.label,
    color: colors.primary,
    marginBottom: 4,
  },
  flowHint: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md - 4,
    paddingVertical: spacing.sm + 2,
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.sm + 2,
    backgroundColor: colors.background,
  },
  photoRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginVertical: spacing.sm,
  },
  photoButton: {
    flex: 1,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.secondary,
    borderRadius: radius.sm,
    paddingVertical: spacing.md - 4,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  photoButtonDone: {
    backgroundColor: colors.successBg,
    borderColor: colors.success,
    borderStyle: 'solid',
  },
  photoThumb: {
    width: '100%',
    height: 68,
    borderRadius: radius.sm - 2,
    marginBottom: spacing.xs + 2,
  },
  photoButtonText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
    textAlign: 'center',
  },
  photoButtonTextDone: {
    color: colors.success,
  },
  cancelSection: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  dangerOutline: {
    borderWidth: 1.5,
    borderColor: colors.error,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
  },
  dangerOutlineText: {
    ...typography.label,
    color: colors.error,
  },
  reasonList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginVertical: spacing.sm,
  },
  reasonChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    backgroundColor: colors.background,
  },
  reasonChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  reasonChipText: {
    fontSize: 12,
    color: colors.text,
  },
  reasonChipTextActive: {
    color: colors.accent,
    fontWeight: '600',
  },
  cancelButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dangerButton: {
    flex: 1,
    backgroundColor: colors.error,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
  },
  dangerButtonText: {
    ...typography.label,
    color: colors.card,
  },
});
