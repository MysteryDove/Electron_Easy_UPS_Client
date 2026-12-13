import type { AppConfig, AppConfigPatch } from '../config/types';
import type { ShutdownPolicyDecisionLogEntry } from '../shutdownPolicy/types';
import type { TelemetryColumn } from '../telemetry/types';

export type { AppConfig, AppConfigPatch } from '../config/types';
export type { ShutdownPolicyDecisionLogEntry } from '../shutdownPolicy/types';
export type { TelemetryColumn } from '../telemetry/types';

export const IPC_CHANNELS = {
  settingsGet: 'settings:get',
  settingsUpdate: 'settings:update',
  wizardEnter: 'wizard:enter',
  telemetryGetAvailableColumns: 'telemetry:get-available-columns',
  telemetryGetLatest: 'telemetry:get-latest',
  telemetryQueryRange: 'telemetry:query-range',
  telemetryGetMinMaxForRange: 'telemetry:get-minmax-for-range',
  wizardTestConnection: 'wizard:test-connection',
  wizardComplete: 'wizard:complete',
  nutSetupChooseFolder: 'nut-setup:choose-folder',
  nutSetupValidateFolder: 'nut-setup:validate-folder',
  nutSetupPrepareLocalNut: 'nut-setup:prepare-local-nut',
  nutSetupListSerialDrivers: 'nutSetup:listSerialDrivers',
  nutSetupListComPorts: 'nutSetup:listComPorts',
  nutSetupPrepareLocalDriver: 'nutSetup:prepareLocalDriver',
  nutSetupPrepareUsbHid: 'nutSetup:prepareUsbHid',
  systemOpenExternal: 'system:open-external',
  nutGetState: 'nut:get-state',
  nutRetryLocalDriverLaunch: 'nut:retry-local-driver-launch',
  criticalAlertTest: 'critical-alert:test',
  shutdownPolicyGetDecisionLog: 'shutdown-policy:get-decision-log',
} as const;

export const IPC_EVENTS = {
  connectionStateChanged: 'connection:state-changed',
  upsStaticData: 'ups:static-data',
  upsDynamicData: 'ups:dynamic-data',
  upsTelemetryUpdated: 'ups:telemetry-updated',
  themeSystemChanged: 'theme:system-changed',
  localDriverLaunchIssueChanged: 'local-driver-launch-issue:changed',
} as const;

export type ConnectionState =
  | 'idle'
  | 'connecting'
  | 'initializing'
  | 'ready'
  | 'degraded'
  | 'reconnecting';

export type TelemetryValues = Partial<Record<TelemetryColumn, number | null>>;

export type TelemetryDataPoint = {
  ts: string;
  values: TelemetryValues;
};

export type QueryRangePayload = {
  startIso: string;
  endIso: string;
  columns?: TelemetryColumn[];
  maxPoints?: number;
};

export type TelemetryMinMaxRangePayload = {
  startIso: string;
  endIso: string;
  columns?: TelemetryColumn[];
};

export type TelemetryRangeLimits = Record<
  string,
  { min: number | null; max: number | null }
>;

export type WizardTestConnectionPayload = {
  host: string;
  port: number;
  username?: string;
  password?: string;
  upsName: string;
};

export type WizardTestConnectionResult = {
  loginDenied?: boolean;
  success: boolean;
  error?: string;
  upsDescription?: string;
  variables?: Record<string, string>;
};

export type WizardSetupMode =
  | 'directNut'
  | 'snmpSetup'
  | 'serialSetup'
  | 'usbHidSetup';

export type WizardCompletePayload = {
  host: string;
  port: number;
  username?: string;
  password?: string;
  upsName: string;
  mapping?: Record<string, string>;
  line?: { nominalVoltage: number; nominalFrequency: number };
  setupMode?: WizardSetupMode;
  launchLocalComponents?: boolean;
  localNutFolderPath?: string;
};

export type NutSetupChooseFolderResult = {
  cancelled: boolean;
  folderPath?: string;
};

export type NutSetupValidateFolderPayload = {
  folderPath: string;
  requireUsbHidExperimentalSupport?: boolean;
};

export type NutSetupUsbHidExperimentalIssueCode =
  | 'FOLDER_EMPTY'
  | 'FOLDER_INCOMPLETE'
  | 'MISSING_DRIVER_BINARY'
  | 'INCOMPATIBLE_WINDOWS_BUILD'
  | 'RUN_HELP_FAILED';

export type NutSetupValidateFolderResult = {
  valid: boolean;
  missing: string[];
  writable: boolean;
  usbHidExperimentalSupport?: boolean;
  usbHidExperimentalMessage?: string;
  usbHidExperimentalIssueCode?: NutSetupUsbHidExperimentalIssueCode;
};

export type NutSetupPrepareLocalNutPayload = {
  folderPath: string;
  upsName: string;
  port: string;
  snmpVersion: 'v1' | 'v2c' | 'v3';
  mibs: string;
  community: string;
  pollfreq: number;
  secLevel?: 'noAuthNoPriv' | 'authNoPriv' | 'authPriv';
  secName?: string;
  authProtocol?: 'MD5' | 'SHA';
  authPassword?: string;
  privProtocol?: 'DES' | 'AES';
  privPassword?: string;
};

export type NutSetupPrepareLocalNutResult = {
  success: boolean;
  error?: string;
  technicalDetails?: string;
};

export type NutSetupListSerialDriversPayload = {
  folderPath: string;
};

export type NutSetupListSerialDriversResult = {
  drivers: string[];
};

export type NutSetupListComPortsResult = {
  ports: string[];
};

export type NutSetupPrepareLocalDriverPayload = {
  folderPath: string;
  upsName: string;
  driver: string;
  port: string;
  ttymode?: string;
};

export type NutSetupPrepareLocalDriverErrorCode =
  | 'SERIAL_COM_PORT_ACCESS'
  | 'SERIAL_COM_PORT_MISSING'
  | 'SERIAL_DRIVER_INIT_TIMEOUT'
  | 'SERIAL_DRIVER_STARTUP_FAILED';

export type NutSetupPrepareLocalDriverResult = {
  success: boolean;
  error?: string;
  errorCode?: NutSetupPrepareLocalDriverErrorCode;
  technicalDetails?: string;
};

export type NutSetupPrepareUsbHidPayload = {
  folderPath: string;
  upsName: string;
  port: string;
  vendorid?: string;
  productid?: string;
};

export type NutSetupPrepareUsbHidResult = {
  success: boolean;
  error?: string;
  technicalDetails?: string;
};

export type NutRetryLocalDriverLaunchResult = {
  success: boolean;
  error?: string;
};

export type SystemOpenExternalPayload = {
  url: string;
};

export type LocalDriverLaunchIssueCode =
  | 'SERIAL_COM_PRECHECK_MISSING'
  | 'SERIAL_COM_OPEN_FAILED'
  | 'SERIAL_DRIVER_LAUNCH_FAILED'
  | 'USB_HID_DRIVER_LAUNCH_FAILED'
  | 'USB_HID_UPS_NOT_FOUND';

export type LocalDriverLaunchIssue = {
  code: LocalDriverLaunchIssueCode;
  summary: string;
  occurredAt: string;
  signature: string;
  driverExecutable?: string;
  port?: string;
  commandLine?: string;
  stdout?: string;
  stderr?: string;
  technicalDetails?: string;
};

export type NutStateSnapshot = {
  state: ConnectionState;
  staticData: Record<string, string> | null;
  dynamicData: Record<string, string> | null;
  localDriverLaunchIssue: LocalDriverLaunchIssue | null;
};

export type MainToRendererEventPayloads = {
  [IPC_EVENTS.connectionStateChanged]: {
    state: ConnectionState;
  };
  [IPC_EVENTS.upsStaticData]: {
    values: Record<string, string>;
    fields: {
      available: string[];
      static: string[];
      dynamic: string[];
    };
  };
  [IPC_EVENTS.upsDynamicData]: {
    values: Record<string, string>;
  };
  [IPC_EVENTS.upsTelemetryUpdated]: {
    ts: string;
    values: TelemetryValues;
  };
  [IPC_EVENTS.themeSystemChanged]: {
    shouldUseDarkColors: boolean;
  };
  [IPC_EVENTS.localDriverLaunchIssueChanged]: {
    issue: LocalDriverLaunchIssue | null;
  };
};

export type RendererInvokeMap = {
  [IPC_CHANNELS.settingsGet]: {
    request: void;
    response: AppConfig;
  };
  [IPC_CHANNELS.settingsUpdate]: {
    request: AppConfigPatch;
    response: AppConfig;
  };
  [IPC_CHANNELS.wizardEnter]: {
    request: void;
    response: void;
  };
  [IPC_CHANNELS.telemetryGetAvailableColumns]: {
    request: void;
    response: TelemetryColumn[];
  };
  [IPC_CHANNELS.telemetryGetLatest]: {
    request: void;
    response: TelemetryDataPoint | null;
  };
  [IPC_CHANNELS.telemetryQueryRange]: {
    request: QueryRangePayload;
    response: TelemetryDataPoint[];
  };
  [IPC_CHANNELS.telemetryGetMinMaxForRange]: {
    request: TelemetryMinMaxRangePayload;
    response: TelemetryRangeLimits;
  };
  [IPC_CHANNELS.wizardTestConnection]: {
    request: WizardTestConnectionPayload;
    response: WizardTestConnectionResult;
  };
  [IPC_CHANNELS.wizardComplete]: {
    request: WizardCompletePayload;
    response: AppConfig;
  };
  [IPC_CHANNELS.nutSetupChooseFolder]: {
    request: void;
    response: NutSetupChooseFolderResult;
  };
  [IPC_CHANNELS.nutSetupValidateFolder]: {
    request: NutSetupValidateFolderPayload;
    response: NutSetupValidateFolderResult;
  };
  [IPC_CHANNELS.nutSetupPrepareLocalNut]: {
    request: NutSetupPrepareLocalNutPayload;
    response: NutSetupPrepareLocalNutResult;
  };
  [IPC_CHANNELS.nutSetupListSerialDrivers]: {
    request: NutSetupListSerialDriversPayload;
    response: NutSetupListSerialDriversResult;
  };
  [IPC_CHANNELS.nutSetupListComPorts]: {
    request: void;
    response: NutSetupListComPortsResult;
  };
  [IPC_CHANNELS.nutSetupPrepareLocalDriver]: {
    request: NutSetupPrepareLocalDriverPayload;
    response: NutSetupPrepareLocalDriverResult;
  };
  [IPC_CHANNELS.nutSetupPrepareUsbHid]: {
    request: NutSetupPrepareUsbHidPayload;
    response: NutSetupPrepareUsbHidResult;
  };
  [IPC_CHANNELS.systemOpenExternal]: {
    request: SystemOpenExternalPayload;
    response: void;
  };
  [IPC_CHANNELS.nutGetState]: {
    request: void;
    response: NutStateSnapshot;
  };
  [IPC_CHANNELS.nutRetryLocalDriverLaunch]: {
    request: void;
    response: NutRetryLocalDriverLaunchResult;
  };
  [IPC_CHANNELS.shutdownPolicyGetDecisionLog]: {
    request: void;
    response: ShutdownPolicyDecisionLogEntry[];
  };
};

export type RendererInvokeChannel = keyof RendererInvokeMap;
