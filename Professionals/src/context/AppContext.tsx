import React, { createContext, useContext, useMemo, useState } from 'react';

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
  computeNetEarnings,
} from '../data/mockData';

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
  loginSession: (professionalId: string) => void;
  logoutSession: () => void;
  toggleLocation: () => void;
  markAllNotificationsRead: () => void;
  acceptJob: (jobId: string) => void;
  advanceJobStatus: (jobId: string, nextStatus: JobStepStatus) => void;
  startJobWithOtp: (jobId: string, enteredOtp: string) => string | null;
  completeJobWithPhotos: (
    jobId: string,
    beforeAttached: boolean,
    afterAttached: boolean,
  ) => string | null;
  cancelJobWithReason: (jobId: string, reason: string) => string | null;
  updatePersonalDetails: (updates: {
    name: string;
    email: string;
    phone: string;
  }) => void;
  updateServiceAreas: (areas: string[]) => void;
  updateSettings: (updates: Partial<UserProfile['settings']>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [isLocationOn, setIsLocationOn] = useState(true);
  const [jobs, setJobs] = useState<JobItem[]>(INITIAL_JOBS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS,
  );
  const [payouts] = useState<PayoutItem[]>(INITIAL_PAYOUTS);
  const [transactions, setTransactions] =
    useState<TransactionItem[]>(INITIAL_TRANSACTIONS);
  const [walletBalance, setWalletBalance] = useState(3240);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const pendingPayoutAmount = useMemo(
    () =>
      payouts
        .filter(p => p.status === 'Processing')
        .reduce((sum, p) => sum + p.amount, 0),
    [payouts],
  );

  const loginSession = (professionalId: string) => {
    const cleanId = professionalId.trim() || INITIAL_USER.professionalId;
    setUser(prev => ({ ...prev, professionalId: cleanId }));
    setIsAuthenticated(true);
  };

  const logoutSession = () => {
    setSelectedJobId(null);
    setIsAuthenticated(false);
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
    beforeAttached: boolean,
    afterAttached: boolean,
  ): string | null => {
    if (!beforeAttached || !afterAttached) {
      return 'Please attach both Before and After photos to complete the job.';
    }
    const target = jobs.find(j => j.id === jobId);
    if (!target) {
      return 'Job not found.';
    }
    const net = computeNetEarnings(target);
    setJobs(prev =>
      prev.map(j =>
        j.id === jobId
          ? {
              ...j,
              bucket: 'completed',
              status: 'Completed',
              beforePhotoAttached: true,
              afterPhotoAttached: true,
            }
          : j,
      ),
    );
    setWalletBalance(prev => prev + net);
    setTransactions(prev => [
      {
        id: `TX-${Date.now().toString().slice(-4)}`,
        title: `Job #${target.id} Net Earnings`,
        date: 'Today',
        amount: net,
        type: 'credit',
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
