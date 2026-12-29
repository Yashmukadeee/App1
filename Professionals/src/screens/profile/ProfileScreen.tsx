import React, { useEffect, useState } from 'react';
import {
  BackHandler,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import defaultAvatar from '../../assets/default-avatar.png';
import { useApp } from '../../context/AppContext';
import { ALL_SERVICE_AREAS } from '../../data/mockData';
import { updateDemoPassword } from '../../services/authService';
import { colors, layout, radius, shadows, spacing, typography } from '../../theme';
import { pickImageFromDevice } from '../../utils/photoPicker';
import {
  validateConfirmPassword,
  validatePassword,
  validateResetCode,
} from '../../utils/validation';

type ProfileSection =
  | 'menu'
  | 'personal'
  | 'transactions'
  | 'areas'
  | 'settings'
  | 'help';

const FAQS = [
  {
    q: 'Why can I not edit my User ID?',
    a: 'Your Professional ID is assigned once during onboarding and stays fixed across all jobs and payouts.',
  },
  {
    q: 'When are weekly payouts released?',
    a: 'Completed job earnings are credited to your wallet immediately and transferred to your bank on the scheduled payout cycle.',
  },
  {
    q: 'How do cash jobs affect my payouts?',
    a: 'You keep the cash collected from the customer. The platform commission is deducted from your next scheduled payout.',
  },
];

const LANGUAGES: Array<'English' | 'Hindi' | 'Kannada'> = [
  'English',
  'Hindi',
  'Kannada',
];

export function ProfileScreen() {
  const {
    user,
    transactions,
    updatePersonalDetails,
    updateAvatarUri,
    updateServiceAreas,
    updateSettings,
    logoutSession,
  } = useApp();

  const [section, setSection] = useState<ProfileSection>('menu');
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android' || section === 'menu') {
      return;
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setSection('menu');
      return true;
    });
    return () => sub.remove();
  }, [section]);

  // Personal details form state
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [detailsSavedMsg, setDetailsSavedMsg] = useState<string | null>(null);

  // Set password state
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState<string | null>(null);
  const [passSavedMsg, setPassSavedMsg] = useState<string | null>(null);

  // FAQ state
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [supportSent, setSupportSent] = useState(false);

  const handleChangePhoto = async () => {
    const uri = await pickImageFromDevice('');
    if (uri) {
      updateAvatarUri(uri);
    }
  };

  const openPersonalDetails = () => {
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone);
    setOtpRequested(false);
    setOtpCode('');
    setDetailsError(null);
    setDetailsSavedMsg(null);
    setNewPass('');
    setConfirmPass('');
    setPassError(null);
    setPassSavedMsg(null);
    setSection('personal');
  };

  const hasPersonalChanges =
    name.trim() !== user.name ||
    email.trim() !== user.email ||
    phone.trim() !== user.phone;

  const handleRequestEditOtp = () => {
    setDetailsSavedMsg(null);
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setDetailsError('Name, email, and phone number are required.');
      return;
    }
    if (!hasPersonalChanges) {
      setDetailsError('Make a change to name, email, or phone first.');
      return;
    }
    setDetailsError(null);
    setOtpRequested(true);
  };

  const handleVerifyAndSaveDetails = () => {
    const codeErr = validateResetCode(otpCode);
    if (codeErr) {
      setDetailsError(codeErr);
      return;
    }
    if (otpCode.trim() !== '123456') {
      setDetailsError('Invalid OTP. For this demo, enter 123456.');
      return;
    }
    updatePersonalDetails({ name, email, phone });
    setDetailsError(null);
    setOtpRequested(false);
    setOtpCode('');
    setDetailsSavedMsg('Personal details verified with OTP and saved.');
  };

  const handleSavePassword = () => {
    setPassSavedMsg(null);
    const pErr = validatePassword(newPass);
    if (pErr) {
      setPassError(pErr);
      return;
    }
    const cErr = validateConfirmPassword(newPass, confirmPass);
    if (cErr) {
      setPassError(cErr);
      return;
    }
    updateDemoPassword(user.professionalId, newPass);
    setPassError(null);
    setNewPass('');
    setConfirmPass('');
    setPassSavedMsg(
      'Password updated! Use your new password next time you sign in.',
    );
  };

  const toggleArea = (area: string) => {
    if (user.serviceAreas.includes(area)) {
      if (user.serviceAreas.length === 1) {
        return;
      }
      updateServiceAreas(user.serviceAreas.filter(a => a !== area));
    } else {
      updateServiceAreas([...user.serviceAreas, area]);
    }
  };

  const renderBackHeader = (title: string) => (
    <View style={styles.subHeader}>
      <View style={styles.headerInner}>
        <Pressable
          onPress={() => setSection('menu')}
          accessibilityRole="button"
          hitSlop={8}>
          <Text style={styles.backText}>← Profile</Text>
        </Pressable>
        <Text style={styles.subHeaderTitle}>{title}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.topSafe} />
      <SafeAreaView edges={['left', 'right']} style={styles.safeArea}>
      {section === 'menu' ? (
        <>
          {/* Top Header: Circular Profile Photo + Read-only User ID */}
          <View style={styles.heroHeader}>
            <View style={styles.heroInner}>
              <Pressable
                onPress={handleChangePhoto}
                accessibilityRole="button"
                accessibilityLabel="Change profile photo"
                style={styles.avatarCircle}
                testID="profile-avatar-button">
                <Image
                  source={
                    user.avatarUri ? { uri: user.avatarUri } : defaultAvatar
                  }
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              </Pressable>
              <Pressable onPress={handleChangePhoto} hitSlop={8}>
                <Text style={styles.changePhotoText}>Change photo</Text>
              </Pressable>
              <Text style={styles.userName}>{user.name}</Text>
              <View style={styles.idPill}>
                <Text style={styles.idPillText}>
                  ID: {user.professionalId}
                </Text>
              </View>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            <View style={styles.inner}>
              <View style={styles.menuCard}>
                <MenuRow
                  title="Personal details"
                  subtitle="Name, email, phone (OTP verified) & password"
                  onPress={openPersonalDetails}
                  testID="profile-menu-personal"
                />
                <MenuRow
                  title="Transactions"
                  subtitle="Date, amount & settlement status"
                  onPress={() => setSection('transactions')}
                  testID="profile-menu-transactions"
                />
                <MenuRow
                  title="Service area"
                  subtitle={`${user.serviceAreas.length} active zone(s)`}
                  onPress={() => setSection('areas')}
                  testID="profile-menu-areas"
                />
                <MenuRow
                  title="Settings"
                  subtitle={`Notifications & language (${user.settings.language})`}
                  onPress={() => setSection('settings')}
                  testID="profile-menu-settings"
                />
                <MenuRow
                  title="Help and support"
                  subtitle="FAQs & contact ODP support"
                  onPress={() => {
                    setSupportSent(false);
                    setSection('help');
                  }}
                  testID="profile-menu-help"
                />
                <MenuRow
                  title="Log out"
                  subtitle="End session on this device"
                  onPress={() => setLogoutModalOpen(true)}
                  danger
                  last
                  testID="profile-menu-logout"
                />
              </View>
            </View>
          </ScrollView>
        </>
      ) : null}

      {/* Personal Details Sub-screen */}
      {section === 'personal' ? (
        <>
          {renderBackHeader('Personal Details')}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            <View style={styles.inner}>
              <View style={styles.card}>
                <Text style={styles.fieldLabel}>User ID (Read-only)</Text>
                <View style={styles.readOnlyBox}>
                  <Text style={styles.readOnlyText}>
                    {user.professionalId}
                  </Text>
                  <Text style={styles.readOnlyTag}>FIXED</Text>
                </View>

                <Text style={styles.fieldLabel}>Full Name</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                />

                <Text style={styles.fieldLabel}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                />

                <Text style={styles.fieldLabel}>Phone Number</Text>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  style={styles.input}
                />

                {detailsError ? (
                  <Text style={styles.errorText}>{detailsError}</Text>
                ) : null}
                {detailsSavedMsg ? (
                  <View style={styles.successBanner}>
                    <Text style={styles.successText}>{detailsSavedMsg}</Text>
                  </View>
                ) : null}

                {!otpRequested ? (
                  <Pressable
                    onPress={handleRequestEditOtp}
                    style={styles.primaryBtn}>
                    <Text style={styles.primaryBtnText}>
                      Request OTP to Save Changes
                    </Text>
                  </Pressable>
                ) : (
                  <View style={styles.otpBox}>
                    <Text style={styles.otpHint}>
                      OTP sent to verify your profile update (demo OTP: 123456)
                    </Text>
                    <TextInput
                      value={otpCode}
                      onChangeText={v => setOtpCode(v.replace(/[^0-9]/g, ''))}
                      placeholder="Enter 6-digit OTP"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="number-pad"
                      maxLength={6}
                      style={styles.input}
                    />
                    <Pressable
                      onPress={handleVerifyAndSaveDetails}
                      style={styles.primaryBtn}>
                      <Text style={styles.primaryBtnText}>
                        Verify OTP & Save
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>

              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Set / Change Password</Text>
                <Text style={styles.fieldLabel}>New Password</Text>
                <TextInput
                  value={newPass}
                  onChangeText={setNewPass}
                  placeholder="At least 6 characters"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                  style={styles.input}
                />
                <Text style={styles.fieldLabel}>Confirm Password</Text>
                <TextInput
                  value={confirmPass}
                  onChangeText={setConfirmPass}
                  placeholder="Re-enter password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                  style={styles.input}
                />
                {passError ? (
                  <Text style={styles.errorText}>{passError}</Text>
                ) : null}
                {passSavedMsg ? (
                  <View style={styles.successBanner}>
                    <Text style={styles.successText}>{passSavedMsg}</Text>
                  </View>
                ) : null}
                <Pressable
                  onPress={handleSavePassword}
                  style={styles.primaryBtn}>
                  <Text style={styles.primaryBtnText}>Update Password</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </>
      ) : null}

      {/* Transactions Sub-screen */}
      {section === 'transactions' ? (
        <>
          {renderBackHeader('Transactions')}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            <View style={styles.inner}>
              {transactions.map(tx => (
                <View key={tx.id} style={styles.txCard}>
                  <View style={styles.txLeft}>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.txDate}>
                      {tx.date} · {tx.status}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.txAmount,
                      tx.type === 'credit' ? styles.txCredit : styles.txDebit,
                    ]}>
                    {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </>
      ) : null}

      {/* Service Area Sub-screen */}
      {section === 'areas' ? (
        <>
          {renderBackHeader('Service Area')}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            <View style={styles.inner}>
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Select Active Zones</Text>
                <Text style={styles.helperSub}>
                  Tap areas where you want to receive job requests (keep at
                  least 1 active).
                </Text>
                <View style={styles.areaGrid}>
                  {ALL_SERVICE_AREAS.map(area => {
                    const selected = user.serviceAreas.includes(area);
                    return (
                      <Pressable
                        key={area}
                        onPress={() => toggleArea(area)}
                        style={[
                          styles.areaChip,
                          selected && styles.areaChipSelected,
                        ]}>
                        <Text
                          style={[
                            styles.areaChipText,
                            selected && styles.areaChipTextSelected,
                          ]}>
                          {selected ? `✓ ${area}` : `+ ${area}`}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>
          </ScrollView>
        </>
      ) : null}

      {/* Settings Sub-screen */}
      {section === 'settings' ? (
        <>
          {renderBackHeader('Settings')}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            <View style={styles.inner}>
              <View style={styles.card}>
                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>Push Notifications</Text>
                    <Text style={styles.helperSub}>
                      Receive instant alerts for nearby job requests
                    </Text>
                  </View>
                  <Switch
                    value={user.settings.pushNotifications}
                    onValueChange={val =>
                      updateSettings({ pushNotifications: val })
                    }
                    ios_backgroundColor={colors.border}
                    trackColor={{
                      false: colors.border,
                      true: colors.secondary,
                    }}
                    thumbColor={
                      user.settings.pushNotifications
                        ? colors.primary
                        : '#F4F4F4'
                    }
                  />
                </View>

                <View style={[styles.settingRow, styles.settingDivider]}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>Job Alert Sound</Text>
                    <Text style={styles.helperSub}>
                      Play high-priority chime for incoming jobs
                    </Text>
                  </View>
                  <Switch
                    value={user.settings.jobAlertsSound}
                    onValueChange={val =>
                      updateSettings({ jobAlertsSound: val })
                    }
                    ios_backgroundColor={colors.border}
                    trackColor={{
                      false: colors.border,
                      true: colors.secondary,
                    }}
                    thumbColor={
                      user.settings.jobAlertsSound ? colors.primary : '#F4F4F4'
                    }
                  />
                </View>

                <View style={styles.settingDivider}>
                  <Text style={styles.settingTitle}>App Language</Text>
                  <View style={styles.langRow}>
                    {LANGUAGES.map(lang => {
                      const active = user.settings.language === lang;
                      return (
                        <Pressable
                          key={lang}
                          onPress={() => updateSettings({ language: lang })}
                          style={[
                            styles.langChip,
                            active && styles.langChipActive,
                          ]}>
                          <Text
                            style={[
                              styles.langChipText,
                              active && styles.langChipTextActive,
                            ]}>
                            {lang}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </>
      ) : null}

      {/* Help and Support Sub-screen */}
      {section === 'help' ? (
        <>
          {renderBackHeader('Help & Support')}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            <View style={styles.inner}>
              <Text style={styles.sectionTitle}>FAQs</Text>
              {FAQS.map((faq, idx) => {
                const open = openFaqIdx === idx;
                return (
                  <Pressable
                    key={faq.q}
                    onPress={() => setOpenFaqIdx(open ? null : idx)}
                    style={styles.faqCard}>
                    <Text style={styles.faqQuestion}>
                      {open ? '▾ ' : '▸ '}
                      {faq.q}
                    </Text>
                    {open ? (
                      <Text style={styles.faqAnswer}>{faq.a}</Text>
                    ) : null}
                  </Pressable>
                );
              })}

              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Contact ODP Support</Text>
                <Text style={styles.helperSub}>
                  Phone: +91 80-4000-1200 · Email: support@odp.in
                </Text>
                {supportSent ? (
                  <View style={styles.successBanner}>
                    <Text style={styles.successText}>
                      Callback requested! Our operations team will reach out
                      shortly.
                    </Text>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => setSupportSent(true)}
                    style={styles.primaryBtn}>
                    <Text style={styles.primaryBtnText}>
                      Request Support Callback
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          </ScrollView>
        </>
      ) : null}

      {/* Log Out Confirmation Modal */}
      <Modal
        visible={logoutModalOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setLogoutModalOpen(false)}>
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>Log out of ODP?</Text>
            <Text style={styles.confirmBody}>
              You will stop receiving new job requests until you sign in again
              with your Professional ID ({user.professionalId}).
            </Text>
            <View style={styles.confirmRow}>
              <Pressable
                onPress={() => setLogoutModalOpen(false)}
                style={styles.cancelBtn}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setLogoutModalOpen(false);
                  logoutSession();
                }}
                style={styles.logoutBtn}
                testID="profile-confirm-logout">
                <Text style={styles.logoutBtnText}>Log out</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      </SafeAreaView>
    </View>
  );
}

function MenuRow({
  title,
  subtitle,
  onPress,
  danger = false,
  last = false,
  testID,
}: {
  title: string;
  subtitle: string;
  onPress: () => void;
  danger?: boolean;
  last?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.menuRow, !last && styles.menuRowBorder]}
      testID={testID}>
      <View style={styles.menuRowText}>
        <Text style={[styles.menuTitle, danger && styles.menuTitleDanger]}>
          {title}
        </Text>
        <Text style={styles.menuSub}>{subtitle}</Text>
      </View>
      <Text style={[styles.chevron, danger && styles.menuTitleDanger]}>›</Text>
    </Pressable>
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
  heroHeader: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.lg + 6,
    borderBottomRightRadius: radius.lg + 6,
  },
  heroInner: {
    alignItems: 'center',
  },
  avatarCircle: {
    width: 82,
    height: 82,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs + 2,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  changePhotoText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent,
    marginBottom: spacing.xs + 2,
  },
  userName: {
    ...typography.subtitle,
    color: colors.card,
    marginBottom: spacing.xs + 2,
  },
  idPill: {
    backgroundColor: 'rgba(227, 250, 28, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(227, 250, 28, 0.35)',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  idPillText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: colors.accent,
  },
  subHeader: {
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
  backText: {
    ...typography.label,
    color: colors.accent,
    marginBottom: 4,
  },
  subHeaderTitle: {
    ...typography.subtitle,
    color: colors.card,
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
  menuCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.subtle,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.md,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuRowText: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  menuTitle: {
    ...typography.label,
    fontSize: 15,
    color: colors.primary,
  },
  menuTitleDanger: {
    color: colors.error,
  },
  menuSub: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  chevron: {
    fontSize: 22,
    color: colors.textMuted,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.label,
    fontSize: 15,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  helperSub: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  fieldLabel: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  readOnlyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md - 4,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  readOnlyText: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textMuted,
  },
  readOnlyTag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.8,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md - 4,
    paddingVertical: spacing.sm + 2,
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.md,
    backgroundColor: colors.background,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md - 2,
    alignItems: 'center',
  },
  primaryBtnText: {
    ...typography.button,
    color: colors.card,
  },
  otpBox: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  otpHint: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginBottom: spacing.sm,
  },
  successBanner: {
    backgroundColor: colors.successBg,
    borderRadius: radius.sm,
    padding: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  successText: {
    ...typography.caption,
    color: colors.success,
    fontWeight: '600',
  },
  txCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm + 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  txLeft: {
    flex: 1,
  },
  txTitle: {
    ...typography.label,
    color: colors.text,
  },
  txDate: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  txCredit: {
    color: colors.success,
  },
  txDebit: {
    color: colors.error,
  },
  areaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  areaChip: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
  },
  areaChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  areaChipText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.text,
  },
  areaChipTextSelected: {
    color: colors.accent,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    ...typography.label,
    color: colors.primary,
    marginBottom: 2,
  },
  settingDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    marginTop: spacing.sm,
  },
  langRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  langChip: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  langChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  langChipText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.text,
  },
  langChipTextActive: {
    color: colors.accent,
  },
  faqCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm + 2,
  },
  faqQuestion: {
    ...typography.label,
    color: colors.primary,
  },
  faqAnswer: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs + 2,
  },
  confirmBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(1, 48, 36, 0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  confirmCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',
  },
  confirmTitle: {
    ...typography.subtitle,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  confirmBody: {
    ...typography.body,
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: spacing.lg,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
  },
  cancelBtnText: {
    ...typography.label,
    color: colors.text,
  },
  logoutBtn: {
    flex: 1,
    backgroundColor: colors.error,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
  },
  logoutBtnText: {
    ...typography.label,
    color: colors.card,
  },
});
