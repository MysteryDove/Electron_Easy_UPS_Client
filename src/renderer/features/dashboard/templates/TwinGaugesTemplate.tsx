import { BatteryFull, Gauge, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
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

function Dial({
  icon: Icon,
  tone,
  label,
  value,
  detail,
  children,
}: {
  icon: LucideIcon;
  tone?: 'critical' | 'warning';
  label: string;
  value?: number | null;
  detail: string;
  children: ReactNode;
}) {
  const fill = percentageFill(value);
  return (
    <section className={styles.card} data-tone={tone}>
      <h2>
        <Icon size={20} />
        {label}
      </h2>
      <div className={styles.dial}>
        <svg aria-hidden="true" viewBox="0 0 240 202">
          <g transform="rotate(135 120 120)" fill="none">
            {/* 60 intervals span the 270° scale, leaving the bottom quarter open. */}
            <circle
              cx="120"
              cy="120"
              r="105"
              pathLength="400"
              stroke="currentColor"
              strokeWidth="6"
              strokeDasharray={'1 4 '.repeat(60) + '1 99'}
            />
            <g strokeWidth="13" strokeLinecap="round">
              <circle
                cx="120"
                cy="120"
                r="88"
                pathLength="400"
                stroke="var(--track)"
                strokeDasharray="300 100"
              />
              {fill > 0 && (
                <circle
                  cx="120"
                  cy="120"
                  r="88"
                  pathLength="400"
                  stroke="var(--accent)"
                  strokeDasharray={`${fill * 3} 400`}
                />
              )}
            </g>
          </g>
        </svg>
        <strong>
          <Reading value={value} unit="%" />
        </strong>
      </div>
      <dl>
        <dt>{detail}</dt>
        <dd>{children}</dd>
      </dl>
    </section>
  );
}

export function TwinGaugesTemplate() {
  const { t } = useTranslation();
  const values = useDashboardDataContext().telemetry.latest?.values;
  const tone = batteryTone(values?.battery_charge_pct);
  const overloaded = (values?.ups_load_pct ?? 0) > 100;
  return (
    <InstrumentPanel>
      <div className={styles.pair}>
        <Dial
          icon={BatteryFull}
          tone={tone}
          label={
            tone === 'critical'
              ? t('dashboard.statusBatteryLow')
              : t('metrics.batteryCharge')
          }
          value={values?.battery_charge_pct}
          detail={t('metrics.batteryRuntime')}
        >
          <Runtime seconds={values?.battery_runtime_sec} />
        </Dial>
        <Dial
          icon={Gauge}
          tone={overloaded ? 'critical' : undefined}
          label={
            overloaded ? t('dashboard.statusOverload') : t('metrics.upsLoad')
          }
          value={values?.ups_load_pct}
          detail={t('metrics.realPower')}
        >
          <Reading value={values?.ups_realpower_watts} unit="W" />
        </Dial>
      </div>
      <VoltageStrip />
    </InstrumentPanel>
  );
}
