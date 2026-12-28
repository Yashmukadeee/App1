export type JobBucket =
  | 'new'
  | 'upcoming'
  | 'ongoing'
  | 'completed'
  | 'cancelled';

export type JobStepStatus =
  | 'Pending'
  | 'Accepted'
  | 'On the way'
  | 'Arrived'
  | 'In progress'
  | 'Completed'
  | 'Cancelled';

export type PaymentMethod = 'UPI' | 'Online' | 'Cash';

export interface JobItem {
  id: string;
  bucket: JobBucket;
  status: JobStepStatus;
  service: string;
  customerName: string;
  maskedPhone: string;
  address: string;
  area: string;
  scheduledAt: string;
  notes: string;
  price: number;
  commission: number;
  tax: number;
  tips: number;
  paymentMethod: PaymentMethod;
  customerOtp: string;
  beforePhotoAttached: boolean;
  afterPhotoAttached: boolean;
  beforePhotoUri?: string;
  afterPhotoUri?: string;
  cancellationReason?: string;
  dateKey: 'day' | 'week' | 'month';
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  unread: boolean;
}

export interface PayoutItem {
  id: string;
  reference: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Processing';
}

export interface TransactionItem {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: 'credit' | 'debit';
  status: 'Completed' | 'Pending';
}

export interface UserProfile {
  professionalId: string;
  name: string;
  email: string;
  phone: string;
  roleTitle: string;
  rating: number;
  avatarUri?: string;
  serviceAreas: string[];
  settings: {
    pushNotifications: boolean;
    jobAlertsSound: boolean;
    language: 'English' | 'Hindi' | 'Kannada';
  };
}

export const ALL_SERVICE_AREAS = [
  'Indiranagar',
  'Koramangala',
  'HSR Layout',
  'Whitefield',
  'Jayanagar',
  'BTM Layout',
  'Bellandur',
];

export const INITIAL_USER: UserProfile = {
  professionalId: 'PRO-1024',
  name: 'Rohan Sharma',
  email: 'rohan.sharma@odp.in',
  phone: '+91 98765 43210',
  roleTitle: 'Senior AC & Appliance Technician',
  rating: 4.9,
  serviceAreas: ['Indiranagar', 'Koramangala', 'HSR Layout'],
  settings: {
    pushNotifications: true,
    jobAlertsSound: true,
    language: 'English',
  },
};

export const INITIAL_JOBS: JobItem[] = [
  {
    id: 'JOB-8421',
    bucket: 'ongoing',
    status: 'On the way',
    service: 'Split AC Deep Service & Gas Check',
    customerName: 'Ananya Verma',
    maskedPhone: '+91 80-XXXX-1920',
    address: 'Flat 402, Palm Grove Residency, 12th Main, Indiranagar',
    area: 'Indiranagar',
    scheduledAt: 'Today, 2:30 PM',
    notes: 'Outdoor unit is on the balcony. Please bring ladder & foam kit.',
    price: 1499,
    commission: 225,
    tax: 40,
    tips: 0,
    paymentMethod: 'UPI',
    customerOtp: '4821',
    beforePhotoAttached: false,
    afterPhotoAttached: false,
    dateKey: 'day',
  },
  {
    id: 'JOB-8425',
    bucket: 'new',
    status: 'Pending',
    service: 'Inverter AC Cooling Repair',
    customerName: 'Vikram Nair',
    maskedPhone: '+91 80-XXXX-4418',
    address: 'No. 18, 4th Block, Near Sony Signal, Koramangala',
    area: 'Koramangala',
    scheduledAt: 'Today, 4:45 PM',
    notes: 'AC turns on but blows warm air after 10 minutes.',
    price: 899,
    commission: 135,
    tax: 24,
    tips: 0,
    paymentMethod: 'Cash',
    customerOtp: '7390',
    beforePhotoAttached: false,
    afterPhotoAttached: false,
    dateKey: 'day',
  },
  {
    id: 'JOB-8428',
    bucket: 'new',
    status: 'Pending',
    service: 'Washing Machine Drain Pump Fix',
    customerName: 'Priya Menon',
    maskedPhone: '+91 80-XXXX-7731',
    address: '27th Main, Sector 1, HSR Layout',
    area: 'HSR Layout',
    scheduledAt: 'Today, 6:00 PM',
    notes: 'Front-load LG 7kg showing OE error.',
    price: 749,
    commission: 112,
    tax: 20,
    tips: 0,
    paymentMethod: 'Online',
    customerOtp: '5194',
    beforePhotoAttached: false,
    afterPhotoAttached: false,
    dateKey: 'day',
  },
  {
    id: 'JOB-8432',
    bucket: 'upcoming',
    status: 'Accepted',
    service: 'Dual Split AC Annual Maintenance',
    customerName: 'Karthik Rao',
    maskedPhone: '+91 80-XXXX-6052',
    address: 'Prestige Shantiniketan, Tower 6, Whitefield',
    area: 'Whitefield',
    scheduledAt: 'Tomorrow, 10:00 AM',
    notes: 'Gate pass pre-approved via MyGate.',
    price: 2199,
    commission: 330,
    tax: 59,
    tips: 0,
    paymentMethod: 'UPI',
    customerOtp: '3012',
    beforePhotoAttached: false,
    afterPhotoAttached: false,
    dateKey: 'week',
  },
  {
    id: 'JOB-8410',
    bucket: 'completed',
    status: 'Completed',
    service: 'AC Foam-Jet Cleaning',
    customerName: 'Meera Iyer',
    maskedPhone: '+91 80-XXXX-2201',
    address: '100 Feet Road, Indiranagar',
    area: 'Indiranagar',
    scheduledAt: 'Today, 10:15 AM',
    notes: 'Completed on time; customer rated 5 stars.',
    price: 1199,
    commission: 180,
    tax: 32,
    tips: 100,
    paymentMethod: 'UPI',
    customerOtp: '6641',
    beforePhotoAttached: true,
    afterPhotoAttached: true,
    dateKey: 'day',
  },
  {
    id: 'JOB-8398',
    bucket: 'completed',
    status: 'Completed',
    service: 'Refrigerator Compressor Inspection',
    customerName: 'Sandeep Kulkarni',
    maskedPhone: '+91 80-XXXX-9914',
    address: '80 Feet Road, Koramangala',
    area: 'Koramangala',
    scheduledAt: 'Yesterday, 3:30 PM',
    notes: 'Collected cash payment from customer.',
    price: 950,
    commission: 143,
    tax: 26,
    tips: 50,
    paymentMethod: 'Cash',
    customerOtp: '1182',
    beforePhotoAttached: true,
    afterPhotoAttached: true,
    dateKey: 'week',
  },
  {
    id: 'JOB-8364',
    bucket: 'completed',
    status: 'Completed',
    service: 'Split AC Installation',
    customerName: 'Neha Joshi',
    maskedPhone: '+91 80-XXXX-5309',
    address: 'Sector 2, HSR Layout',
    area: 'HSR Layout',
    scheduledAt: '18 Dec, 11:00 AM',
    notes: 'Copper piping 3m included.',
    price: 2499,
    commission: 375,
    tax: 68,
    tips: 150,
    paymentMethod: 'Online',
    customerOtp: '9045',
    beforePhotoAttached: true,
    afterPhotoAttached: true,
    dateKey: 'month',
  },
  {
    id: 'JOB-8385',
    bucket: 'cancelled',
    status: 'Cancelled',
    service: 'Microwave Heating Issue',
    customerName: 'Arjun Das',
    maskedPhone: '+91 80-XXXX-3140',
    address: '5th Block, Jayanagar',
    area: 'Jayanagar',
    scheduledAt: '24 Dec, 5:00 PM',
    notes: 'Customer rescheduled out of town.',
    price: 599,
    commission: 90,
    tax: 16,
    tips: 0,
    paymentMethod: 'Online',
    customerOtp: '8820',
    beforePhotoAttached: false,
    afterPhotoAttached: false,
    cancellationReason: 'Customer not available at address',
    dateKey: 'month',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'N-1',
    title: 'New job request nearby',
    body: 'Inverter AC Cooling Repair in Koramangala (₹899). Accept within 60s.',
    timeAgo: '2m ago',
    unread: true,
  },
  {
    id: 'N-2',
    title: 'Weekly payout released',
    body: '₹4,820 has been transferred to your linked bank account (HDFC ••4912).',
    timeAgo: '3h ago',
    unread: true,
  },
  {
    id: 'N-3',
    title: '5-star rating received',
    body: 'Meera Iyer rated your AC Foam-Jet Cleaning 5.0 ★ with a ₹100 tip.',
    timeAgo: '5h ago',
    unread: false,
  },
];

export const INITIAL_PAYOUTS: PayoutItem[] = [
  {
    id: 'PO-901',
    reference: 'UTR-261228-4410',
    date: '28 Dec 2026',
    amount: 2150,
    status: 'Processing',
  },
  {
    id: 'PO-884',
    reference: 'UTR-261221-8892',
    date: '21 Dec 2026',
    amount: 4820,
    status: 'Paid',
  },
  {
    id: 'PO-859',
    reference: 'UTR-261214-3105',
    date: '14 Dec 2026',
    amount: 5390,
    status: 'Paid',
  },
];

export const INITIAL_TRANSACTIONS: TransactionItem[] = [
  {
    id: 'TX-401',
    title: 'Job #JOB-8410 Net Earnings + Tip',
    date: '28 Dec 2026',
    amount: 1087,
    type: 'credit',
    status: 'Completed',
  },
  {
    id: 'TX-400',
    title: 'Scheduled Payout (HDFC ••4912)',
    date: '28 Dec 2026',
    amount: 2150,
    type: 'debit',
    status: 'Pending',
  },
  {
    id: 'TX-395',
    title: 'Cash Job #JOB-8398 Commission',
    date: '27 Dec 2026',
    amount: 169,
    type: 'debit',
    status: 'Completed',
  },
  {
    id: 'TX-389',
    title: 'Job #JOB-8364 Net Earnings + Tip',
    date: '18 Dec 2026',
    amount: 2206,
    type: 'credit',
    status: 'Completed',
  },
];

export function computeNetEarnings(job: JobItem): number {
  return job.price - job.commission - job.tax + job.tips;
}

export interface WalletSettlement {
  delta: number;
  amount: number;
  type: 'credit' | 'debit';
  title: string;
}

/**
 * Online/UPI jobs credit the professional's wallet with net earnings.
 * Cash jobs are collected directly from the customer, so the platform
 * commission + tax is deducted from the wallet instead.
 */
export function computeWalletSettlement(job: JobItem): WalletSettlement {
  if (job.paymentMethod === 'Cash') {
    const owed = job.commission + job.tax;
    return {
      delta: -owed,
      amount: owed,
      type: 'debit',
      title: `Cash Job #${job.id} Commission & Tax`,
    };
  }

  const net = computeNetEarnings(job);
  return {
    delta: net,
    amount: net,
    type: 'credit',
    title: `Job #${job.id} Net Earnings`,
  };
}
