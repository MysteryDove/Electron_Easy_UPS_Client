import { useTranslation } from 'react-i18next';
import { useDashboardDataContext } from '../DashboardDataProvider';
import {
  batteryTone,
  percentageFill,
  InstrumentPanel,
  Reading,
  Runtime,
  VoltageStrip,
} from './InstrumentPanel';
import styles from './InstrumentPanel.module.css';

export function MinimalGlanceTemplate() {
  const { t } = useTranslation();
  const values = useDashboardDataContext().telemetry.latest?.values;
  const charge = values?.battery_charge_pct;
  return (
    <InstrumentPanel>
      <section className={styles.glance} data-tone={batteryTone(charge)}>
        <h2>
          {t('metrics.batteryCharge')}
          {batteryTone(charge) === 'critical' && (
            <> · {t('dashboard.statusBatteryLow')}</>
          )}
        </h2>
        <strong>
          <Reading value={charge} unit="%" />
        </strong>
        <div className={styles.bar} aria-hidden="true">
          <div
            style={{
              width: percentageFill(charge) + '%',
            }}
          />
        </div>
        <dl>
          <div>
            <dt>{t('metrics.batteryRuntime')}</dt>
            <dd>
              <Runtime seconds={values?.battery_runtime_sec} />
            </dd>
          </div>
          <div>
            <dt>{t('metrics.upsLoad')}</dt>
            <dd>
              <Reading value={values?.ups_load_pct} unit="%" />
            </dd>
          </div>
        </dl>
      </section>
      <VoltageStrip power />
    </InstrumentPanel>
  );
}
