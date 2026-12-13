/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SetupWizardPage } from './SetupWizardPage';

const testConnection = vi.hoisted(() => vi.fn());

vi.mock('../app/electronApi', () => ({
  electronApi: { wizard: { testConnection } },
}));
vi.mock('../app/providers', () => ({
  useAppConfig: () => ({ config: { nut: { username: 'viewer', password: 'test-only' } } }),
}));
vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

afterEach(() => {
  cleanup();
  testConnection.mockReset();
});

function startTest() {
  render(<SetupWizardPage />);
  fireEvent.click(screen.getByText('wizard.modeNutDirect'));
  fireEvent.click(screen.getByText('wizard.testConnection'));
}

describe('NUT read-only retry', () => {
  it('requires consent and only continues after a successful read', async () => {
    testConnection.mockResolvedValueOnce({ success: false, loginDenied: true, error: 'Denied' })
      .mockResolvedValueOnce({ success: true, variables: { 'ups.status': 'OL' } });
    startTest();
    const retry = await screen.findByText('wizard.retryReadOnly');
    expect(testConnection).toHaveBeenCalledTimes(1);
    expect(screen.getByText('wizard.continueToMapping')).toBeDisabled();
    fireEvent.click(retry);
    await screen.findByText('wizard.testSuccess');
    expect(testConnection).toHaveBeenLastCalledWith({
      ...testConnection.mock.calls[0][0], username: undefined, password: undefined,
    });
    expect(screen.getByPlaceholderText('admin')).toHaveValue('');
    expect(screen.getByPlaceholderText('******')).toHaveValue('');
    expect(screen.getByText('wizard.continueToMapping')).toBeEnabled();
  });

  it('does not suggest retrying without credentials on other errors', async () => {
    testConnection.mockResolvedValueOnce({ success: false, error: 'PASSWORD failed: ERR ACCESS-DENIED' });
    startTest();
    await screen.findByText('PASSWORD failed: ERR ACCESS-DENIED');
    expect(screen.queryByText('wizard.retryReadOnly')).toBeNull();
    expect(screen.getByText('wizard.continueToMapping')).toBeDisabled();
  });
});
