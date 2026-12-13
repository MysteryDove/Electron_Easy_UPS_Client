import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  deriveUpsBannerState,
  parseUpsStatusTokens,
} from '../../../../shared/upsStatus/statusModel';
import { UpsStatusBanner } from '../../../components/UpsStatusBanner';
import { useDashboardDataContext } from '../DashboardDataProvider';
import styles from './InstrumentPanel.module.css';

export function percentageFill(value?: number | null) {
  return value != null && Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : 0;
}

export function batteryTone(charge?: number | null) {
  if (charge == null || !Number.isFinite(charge)) return;
  if (charge < 20) return 'critical';
  if (charge < 50) return 'warning';
}

export function InstrumentPanel({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation();
  const { connection, ups, telemetry } = useDashboardDataContext();
  const tokens = parseUpsStatusTokens(ups.dynamic?.['ups.status']);
  const alarm = ups.dynamic?.['ups.alarm']?.trim();
  if (alarm && !tokens.includes('ALARM')) tokens.push('ALARM');
  const updated = connection.lastUpdateTime;
  const status = deriveUpsBannerState({
    tokens,
    legacyStatusNum: telemetry.latest?.values.ups_status_num,
    connection: connection.state,
    staleSeconds:
      connection.isStale && updated
        ? (Date.now() - updated.getTime()) / 1000
        : 0,
    driverIssue: connection.driverIssue,
  });
  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <UpsStatusBanner {...status} rawTokens={tokens} alarmText={alarm} />
        {updated && Number.isFinite(updated.getTime()) ? (
          <time dateTime={updated.toISOString()}>
            {t('dashboard.lastUpdate', {
              time: updated.toLocaleTimeString(i18n.language),
            })}
          </time>
        ) : (
          connection.state === 'ready' && t('dashboard.waitingTelemetry')
        )}
      </header>
      {children}
    </div>
  );
}

export function Reading({
  value,
  unit,
  digits = 0,
}: {
  value?: number | null;
  unit: string;
  digits?: number;
}) {
  const { i18n } = useTranslation();
  if (value == null || !Number.isFinite(value)) return <>—</>;
  const formatted = value.toLocaleString(i18n.language, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return (
    <bdi dir="ltr">
      {formatted}
      <small>{unit}</small>
    </bdi>
  );
}

export function Runtime({ seconds }: { seconds?: number | null }) {
  const { i18n } = useTranslation();
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0)
    return <>—</>;
  const short = seconds > 0 && seconds < 60;
  return (
    <>
      {new Intl.NumberFormat(i18n.language, {
        style: 'unit',
        unit: short ? 'second' : 'minute',
      }).format(short ? Math.floor(seconds) : Math.floor(seconds / 60))}
    </>
  );
}

export function VoltageStrip({ power }: { power?: boolean }) {
  const { t } = useTranslation();
  const values = useDashboardDataContext().telemetry.latest?.values;
  return (
    <dl className={styles.strip}>
      <div>
        <dt>{t('metrics.inputVoltage')}</dt>
        <dd>
          <Reading value={values?.input_voltage} unit="V" digits={1} />
        </dd>
      </div>
      <div>
        <dt>{t('metrics.outputVoltage')}</dt>
        <dd>
          <Reading value={values?.output_voltage} unit="V" digits={1} />
        </dd>
      </div>
      {power ? (
        <div>
          <dt>{t('metrics.realPower')}</dt>
          <dd>
            <Reading value={values?.ups_realpower_watts} unit="W" />
          </dd>
        </div>
      ) : (
        <>
          <div>
            <dt>{t('metrics.inputFrequency')}</dt>
            <dd>
              <Reading
                value={values?.input_frequency_hz}
                unit="Hz"
                digits={1}
              />
            </dd>
          </div>
          <div>
            <dt>{t('metrics.outputFrequency')}</dt>
            <dd>
              <Reading
                value={values?.output_frequency_hz}
                unit="Hz"
                digits={1}
              />
            </dd>
          </div>
        </>
      )}
    </dl>
  );
}
