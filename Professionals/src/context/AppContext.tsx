import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  INITIAL_JOBS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYOUTS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER,
  JobItem,
  JobStepStatus,
  NotificationItem,
  PayoutItem,
  TransactionItem,
  UserProfile,
  computeWalletSettlement,
} from '../data/mockData';
import {
  loadStoredJson,
  removeStoredKey,
  saveStoredJson,
} from '../utils/storage';

const APP_STATE_KEY = 'odp_professionals_state_v1';

interface PersistedState {
  isAuthenticated: boolean;
  rememberMe: boolean;
  user: UserProfile;
  isLocationOn: boolean;
  jobs: JobItem[];
  notifications: NotificationItem[];
  transactions: TransactionItem[];
  walletBalance: number;
}

interface AppContextValue {
  isAuthenticated: boolean;
  user: UserProfile;
  isLocationOn: boolean;
  jobs: JobItem[];
  notifications: NotificationItem[];
  payouts: PayoutItem[];
  transactions: TransactionItem[];
  walletBalance: number;
  pendingPayoutAmount: number;
  selectedJobId: string | null;
  setSelectedJobId: (id: string | null) => void;
  loginSession: (professionalId: string, rememberMe?: boolean) => void;
  logoutSession: () => void;
  toggleLocation: () => void;
  markAllNotificationsRead: () => void;
  acceptJob: (jobId: string) => void;
  advanceJobStatus: (jobId: string, nextStatus: JobStepStatus) => void;
  startJobWithOtp: (jobId: string, enteredOtp: string) => string | null;
  completeJobWithPhotos: (
    jobId: string,
    beforePhotoUri: string | null,
    afterPhotoUri: string | null,
  ) => string | null;
  cancelJobWithReason: (jobId: string, reason: string) => string | null;
  updatePersonalDetails: (updates: {
    name: string;
    email: string;
    phone: string;
  }) => void;
  updateAvatarUri: (uri: string | undefined) => void;
  updateServiceAreas: (areas: string[]) => void;
  updateSettings: (updates: Partial<UserProfile['settings']>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialSaved = useMemo(
    () => loadStoredJson<PersistedState>(APP_STATE_KEY),
    [],
  );

  const [rememberMe, setRememberMe] = useState(
    initialSaved?.rememberMe ?? true,
  );
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(initialSaved?.rememberMe && initialSaved?.isAuthenticated),
  );
  const [user, setUser] = useState<UserProfile>(
    initialSaved?.user ?? INITIAL_USER,
  );
  const [isLocationOn, setIsLocationOn] = useState(
    initialSaved?.isLocationOn ?? true,
  );
  const [jobs, setJobs] = useState<JobItem[]>(
    initialSaved?.jobs ?? INITIAL_JOBS,
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    initialSaved?.notifications ?? INITIAL_NOTIFICATIONS,
  );
  const [payouts] = useState<PayoutItem[]>(INITIAL_PAYOUTS);
  const [transactions, setTransactions] = useState<TransactionItem[]>(
    initialSaved?.transactions ?? INITIAL_TRANSACTIONS,
  );
  const [walletBalance, setWalletBalance] = useState(
    initialSaved?.walletBalance ?? 3240,
  );
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  useEffect(() => {
    saveStoredJson(APP_STATE_KEY, {
      isAuthenticated: rememberMe ? isAuthenticated : false,
      rememberMe,
      user,
      isLocationOn,
      jobs,
      notifications,
      transactions,
      walletBalance,
    } satisfies PersistedState);
  }, [
    isAuthenticated,
    rememberMe,
    user,
    isLocationOn,
    jobs,
    notifications,
    transactions,
    walletBalance,
  ]);

  const pendingPayoutAmount = useMemo(
    () =>
      payouts
        .filter(p => p.status === 'Processing')
        .reduce((sum, p) => sum + p.amount, 0),
    [payouts],
  );

  const loginSession = (professionalId: string, keepSignedIn = true) => {
    const cleanId =
      professionalId.trim().toUpperCase() || INITIAL_USER.professionalId;
    setRememberMe(keepSignedIn);
    setUser(prev => ({ ...prev, professionalId: cleanId }));
    setIsAuthenticated(true);
  };

  const logoutSession = () => {
    setSelectedJobId(null);
    setIsAuthenticated(false);
    if (!rememberMe) {
      removeStoredKey(APP_STATE_KEY);
    }
  };

  const toggleLocation = () => {
    setIsLocationOn(prev => !prev);
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const acceptJob = (jobId: string) => {
    setJobs(prev =>
      prev.map(job =>
        job.id === jobId
          ? { ...job, bucket: 'upcoming', status: 'Accepted' }
          : job,
      ),
    );
  };

  const advanceJobStatus = (jobId: string, nextStatus: JobStepStatus) => {
    setJobs(prev =>
      prev.map(job => {
        if (job.id !== jobId) {
          return job;
        }
        const bucket =
          nextStatus === 'On the way' ||
          nextStatus === 'Arrived' ||
          nextStatus === 'In progress'
            ? 'ongoing'
            : nextStatus === 'Completed'
              ? 'completed'
              : job.bucket;
        return { ...job, status: nextStatus, bucket };
      }),
    );
  };

  const startJobWithOtp = (jobId: string, enteredOtp: string): string | null => {
    const target = jobs.find(j => j.id === jobId);
    if (!target) {
      return 'Job not found.';
    }
    const cleanOtp = enteredOtp.trim();
    if (!cleanOtp) {
      return 'Please enter the customer OTP.';
    }
    if (cleanOtp !== target.customerOtp) {
      return `Invalid OTP. For this demo job, use ${target.customerOtp}.`;
    }
    setJobs(prev =>
      prev.map(j =>
        j.id === jobId
          ? { ...j, bucket: 'ongoing', status: 'In progress' }
          : j,
      ),
    );
    return null;
  };

  const completeJobWithPhotos = (
    jobId: string,
    beforePhotoUri: string | null,
    afterPhotoUri: string | null,
  ): string | null => {
    if (!beforePhotoUri || !afterPhotoUri) {
      return 'Please attach both Before and After photos to complete the job.';
    }
    const target = jobs.find(j => j.id === jobId);
    if (!target) {
      return 'Job not found.';
    }
    const settlement = computeWalletSettlement(target);
    setJobs(prev =>
      prev.map(j =>
        j.id === jobId
          ? {
              ...j,
              bucket: 'completed',
              status: 'Completed',
              beforePhotoAttached: true,
              afterPhotoAttached: true,
              beforePhotoUri,
              afterPhotoUri,
            }
          : j,
      ),
    );
    setWalletBalance(prev => prev + settlement.delta);
    setTransactions(prev => [
      {
        id: `TX-${Date.now().toString().slice(-4)}`,
        title: settlement.title,
        date: 'Today',
        amount: settlement.amount,
        type: settlement.type,
        status: 'Completed',
      },
      ...prev,
    ]);
    return null;
  };

  const cancelJobWithReason = (jobId: string, reason: string): string | null => {
    const trimmed = reason.trim();
    if (!trimmed) {
      return 'Please select or enter a cancellation reason.';
    }
    setJobs(prev =>
      prev.map(j =>
        j.id === jobId
          ? {
              ...j,
              bucket: 'cancelled',
              status: 'Cancelled',
              cancellationReason: trimmed,
            }
          : j,
      ),
    );
    return null;
  };

  const updatePersonalDetails = (updates: {
    name: string;
    email: string;
    phone: string;
  }) => {
    setUser(prev => ({
      ...prev,
      name: updates.name.trim(),
      email: updates.email.trim(),
      phone: updates.phone.trim(),
    }));
  };

  const updateAvatarUri = (uri: string | undefined) => {
    setUser(prev => ({ ...prev, avatarUri: uri }));
  };

  const updateServiceAreas = (areas: string[]) => {
    setUser(prev => ({ ...prev, serviceAreas: areas }));
  };

  const updateSettings = (updates: Partial<UserProfile['settings']>) => {
    setUser(prev => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        user,
        isLocationOn,
        jobs,
        notifications,
        payouts,
        transactions,
        walletBalance,
        pendingPayoutAmount,
        selectedJobId,
        setSelectedJobId,
        loginSession,
        logoutSession,
        toggleLocation,
        markAllNotificationsRead,
        acceptJob,
        advanceJobStatus,
        startJobWithOtp,
        completeJobWithPhotos,
        cancelJobWithReason,
        updatePersonalDetails,
        updateAvatarUri,
        updateServiceAreas,
        updateSettings,
      }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
