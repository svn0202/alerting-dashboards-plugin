/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import { getClient } from '../services';
import {
  VisLayerTypes,
  VisLayerError,
  VisLayerErrorTypes,
  PointInTimeEventsVisLayer,
} from '../../../../src/plugins/vis_augmenter/public';
import { Alert } from '../models/interfaces';
import { getDataSourceId, getDataSourceQueryObj } from '../pages/utils/helpers';
import { alertingI18n } from '../utils/alerting_i18n';

export const getAlerts = async (
  monitorId: string,
  startTime: number,
  endTime: number
): Promise<Alert[]> => {
  const params = {
    size: 1000,
    sortField: 'start_time',
    sortDirection: 'asc',
    monitorIds: [monitorId],
  };

  const dataSourceId = getDataSourceId();
  const extendedParams = {
    ...(dataSourceId !== undefined && { dataSourceId }),
    ...params // Other parameters
  };
  const resp = await getClient().get('/api/alerting/alerts', { query: extendedParams });

  if (resp.ok) {
    const filteredAlerts = resp.alerts.filter(
      (alert) => alert.start_time >= startTime && alert.start_time <= endTime
    );
    return filteredAlerts;
  } else {
    console.error(alertingI18n.Error_getting_alerts_to_overlay_84452321da, resp);
  }
  return [];
};

export const getMonitorName = async (monitorId: string, dataSourceEnabled?: boolean): Promise<string> => {
  const dataSourceQuery = getDataSourceQueryObj();
  const resp = await getClient().get(`/api/alerting/monitors/${monitorId}`, dataSourceQuery);
  if (resp.ok) {
    return resp.resp.name;
  } else if (resp.resp === '[alerting_exception] Monitor not found.') {
    return VisLayerErrorTypes.RESOURCE_DELETED
  } else if (
    resp.resp.includes(alertingI18n.Do_not_have_permissions_to_resource_7734ec670a) ||
    resp.resp.includes('security_exception')
  ) {
    return VisLayerErrorTypes.FETCH_FAILURE
  }
  return 'error loading monitor';
};

export const convertAlertsToLayer = (
  alerts: Alert[],
  monitorId: string,
  monitorName: string,
  error?: VisLayerError,
): PointInTimeEventsVisLayer => {
  const events = alerts.map((alert) => {
    return {
      timestamp: alert.start_time,
      metadata: {
        pluginResourceId: monitorId,
      },
    };
  });
  return {
    originPlugin: 'alertingDashboards',
    events,
    pluginResource: {
      type: alertingI18n.Alerting_Monitors_954f73ab85,
      id: monitorId,
      name: monitorName,
      urlPath: `alerting#/monitors/${monitorId}`,
    },
    pluginEventType: alertingI18n.Alerts_d0efe0b2c7,
    type: VisLayerTypes.PointInTimeEvents,
    error,
  };
};
