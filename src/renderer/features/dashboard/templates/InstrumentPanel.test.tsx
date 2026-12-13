/** @vitest-environment jsdom */

import { defaultAppConfig } from '../../../../main/config/configSchema';
import type { TelemetryValues } from '../../../../shared/ipc/contracts';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDashboardDataContext } from '../DashboardDataProvider';
import type { DashboardData } from '../types';
import { MinimalGlanceTemplate } from './MinimalGlanceTemplate';
import { TwinGaugesTemplate } from './TwinGaugesTemplate';

vi.mock('../DashboardDataProvider', () => ({
  useDashboardDataContext: vi.fn(),
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}));

afterEach(cleanup);

function mockData(
  values: TelemetryValues,
  state: DashboardData['connection']['state'] = 'ready',
  stale = false,
) {
  const updated = new Date(Date.now() - 60000);
  vi.mocked(useDashboardDataContext).mockReturnValue({
    connection: {
      state,
      isStale: stale,
      lastUpdateTime: updated,
      driverIssue: null,
    },
    ups: { static: null, dynamic: { 'ups.status': 'OL' } },
    telemetry: {
      latest: { ts: updated.toISOString(), values },
      history: [],
      onUpdate: () => () => undefined,
    },
    config: defaultAppConfig,
  });
}

describe.each([TwinGaugesTemplate, MinimalGlanceTemplate])('%s', (Template) => {
  it('distinguishes absent readings from zero and shows short runtime in seconds', () => {
    mockData({ ups_load_pct: 0, battery_runtime_sec: 35, input_voltage: NaN });
    const { container } = render(<Template />);
    expect(container.querySelector('strong')).toHaveTextContent('—');
    expect(container).toHaveTextContent('0%');
    expect(container).toHaveTextContent('35 sec');
    expect(container).not.toHaveTextContent('NaN');
    expect(container).not.toHaveTextContent('dashboard.statusBatteryLow');
  });

  it('shows stale data and low battery warnings', () => {
    mockData({ battery_charge_pct: 12 }, 'ready', true);
    render(<Template />);
    expect(screen.getByRole('status')).toHaveTextContent(
      'dashboard.modifierStale',
    );
    expect(
      screen.getByRole('heading', { name: /dashboard.statusBatteryLow/ }),
    ).toBeInTheDocument();
  });

  it('prioritizes disconnects over the last online status', () => {
    mockData({}, 'idle');
    render(<Template />);
    expect(screen.getByRole('status')).toHaveTextContent(
      'dashboard.statusDisconnected',
    );
  });
});

it('preserves the actual load when it exceeds the dial scale', () => {
  mockData({ ups_load_pct: 114 });
  const { container } = render(<TwinGaugesTemplate />);
  expect(container).toHaveTextContent('114%');
  expect(container).toHaveTextContent('dashboard.statusOverload');
});
