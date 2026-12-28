import {
  INITIAL_JOBS,
  JobItem,
  computeNetEarnings,
  computeWalletSettlement,
} from '../src/data/mockData';
import { buildStatementCsv } from '../src/utils/statementExport';

describe('earnings and wallet settlement', () => {
  const baseJob: JobItem = {
    ...INITIAL_JOBS[0],
    id: 'JOB-9001',
    price: 1000,
    commission: 150,
    tax: 27,
    tips: 50,
  };

  test('computeNetEarnings subtracts commission and tax and adds tips', () => {
    expect(computeNetEarnings(baseJob)).toBe(873);
  });

  test('UPI and Online jobs credit net earnings to the wallet', () => {
    const upiSettlement = computeWalletSettlement({
      ...baseJob,
      paymentMethod: 'UPI',
    });
    expect(upiSettlement).toEqual({
      delta: 873,
      amount: 873,
      type: 'credit',
      title: 'Job #JOB-9001 Net Earnings',
    });

    const onlineSettlement = computeWalletSettlement({
      ...baseJob,
      paymentMethod: 'Online',
    });
    expect(onlineSettlement.delta).toBe(873);
    expect(onlineSettlement.type).toBe('credit');
  });

  test('Cash jobs deduct commission and tax from the wallet instead of crediting net earnings', () => {
    const cashSettlement = computeWalletSettlement({
      ...baseJob,
      paymentMethod: 'Cash',
    });
    expect(cashSettlement).toEqual({
      delta: -177,
      amount: 177,
      type: 'debit',
      title: 'Cash Job #JOB-9001 Commission & Tax',
    });
  });

  test('buildStatementCsv outputs header and escaped job rows', () => {
    const csv = buildStatementCsv([baseJob]);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('Job ID,Schedule,Service');
    expect(lines[1]).toContain('JOB-9001');
    expect(lines[1]).toContain(',873');
  });
});
