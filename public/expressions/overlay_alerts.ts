/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import { get } from 'lodash';
import { i18n } from '@osd/i18n';
import {
  ExpressionFunctionDefinition,
  ExprVisLayers,
} from '../../../../src/plugins/expressions/public';
import { TimeRange, calculateBounds } from '../../../../src/plugins/data/common';
import { VisLayers, VisLayerError, VisLayerErrorTypes } from '../../../../src/plugins/vis_augmenter/public';
import { convertAlertsToLayer, getAlerts, getMonitorName } from './helpers';
import { alertingI18n } from '../utils/alerting_i18n';

type Input = ExprVisLayers;
type Output = Promise<ExprVisLayers>;

interface Arguments {
  monitorId: string;
}

const name = 'overlay_alerts';

export type OverlayAlertsExpressionFunctionDefinition = ExpressionFunctionDefinition<
  'overlay_alerts',
  Input,
  Arguments,
  Output
  >;


export const overlayAlertsFunction = (dataSourceEnabled): OverlayAlertsExpressionFunctionDefinition => ({
  name,
  type: 'vis_layers',
  inputTypes: ['vis_layers'],
  help: i18n.translate('data.functions.overlay_alerts.help', {
    defaultMessage: 'Add an alert vis layer',
  }),
  args: {
    monitorId: {
      types: ['string'],
      default: '""',
      help: '',
    },
  },

  async fn(input, args, context): Promise<ExprVisLayers> {
    // Parsing all of the args & input
    const monitorId = get(args, 'monitorId', '');
    const timeRange = get(context, 'searchContext.timeRange', '') as TimeRange;
    const origVisLayers = get(input, 'layers', {
      layers: [] as VisLayers,
    }) as VisLayers;
    const parsedTimeRange = timeRange ? calculateBounds(timeRange) : null;
    const startTimeInMillis = parsedTimeRange?.min?.unix() * 1000 || undefined;
    const endTimeInMillis = parsedTimeRange?.max?.unix() * 1000 || undefined;

    // If time range is invalid return the original vis layers.
    if (startTimeInMillis === undefined || endTimeInMillis === undefined) {
      console.error(alertingI18n.Start_or_end_time_invalid_so_cannot_retr_4360dcc905);
      return {
        type: 'vis_layers',
        layers: origVisLayers,
      };
    }

    const alerts = await getAlerts(monitorId, startTimeInMillis, endTimeInMillis);
    const monitorName = await getMonitorName(monitorId, dataSourceEnabled);
    let error: VisLayerError | undefined;
    if (monitorName === VisLayerErrorTypes.RESOURCE_DELETED)
      error = {
        type: 'RESOURCE_DELETED',
        message: alertingI18n.The_monitor_does_not_exist_3a5ec883ad
      }
    else if (monitorName === VisLayerErrorTypes.FETCH_FAILURE)
      error = {
        type: 'FETCH_FAILURE',
        message: alertingI18n.The_user_does_not_have_permissions_to_th_53b2b2a977
      }
    const alertLayer = convertAlertsToLayer(alerts, monitorId, monitorName, error);

    // adding the alerting layer to the list of VisLayers
    return {
      type: 'vis_layers',
      layers: origVisLayers ? origVisLayers.concat(alertLayer) : [alertLayer],
    };
  },
});
