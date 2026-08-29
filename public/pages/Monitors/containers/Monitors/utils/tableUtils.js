/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiLink } from '@elastic/eui';
import moment from 'moment';
import { DEFAULT_EMPTY_DATA, MONITOR_TYPE } from '../../../../../utils/constants';
import { getItemLevelType } from './helpers';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const renderTime = (time) => {
  const momentTime = moment(time);
  if (time && momentTime.isValid()) return momentTime.format('MM/DD/YY h:mm a');
  return DEFAULT_EMPTY_DATA;
};

export const columns = [
  {
    field: 'name',
    name: alertingI18n.Monitor_name_8f3d2b89f0,
    sortable: true,
    textOnly: true,
    render: (name, item) => (
      <EuiLink data-test-subj={name} href={`#/monitors/${item.id}?type=${item.monitor.type}`}>
        {name}
      </EuiLink>
    ),
  },
  {
    field: 'enabled',
    name: alertingI18n.State_a725020675,
    sortable: false,
    truncateText: false,
    render: (enabled) => (enabled ? alertingI18n.Enabled_df174a3f2f : alertingI18n.Disabled_f4f4473df8),
  },
  {
    field: 'item_type',
    name: alertingI18n.Type_3deb745651,
    sortable: false,
    truncateText: false,
    render: (item_type) => getItemLevelType(item_type),
  },
  {
    field: 'latestAlert',
    name: alertingI18n.Latest_alert_f5a3688e86,
    sortable: false,
    truncateText: true,
    textOnly: true,
  },
  {
    field: 'lastNotificationTime',
    name: alertingI18n.Last_notification_time_626ab76894,
    sortable: true,
    truncateText: false,
    render: renderTime,
    dataType: 'date',
  },
  {
    field: 'active',
    name: alertingI18n.Active_a733b809d2,
    sortable: true,
    truncateText: false,
    render: (count) => count || 0,
  },
  {
    field: 'acknowledged',
    name: alertingI18n.Acknowledged_9415af18fe,
    sortable: true,
    truncateText: false,
    render: (count) => count || 0,
  },
  {
    field: 'errors',
    name: alertingI18n.Errors_805e86a8cb,
    sortable: true,
    truncateText: false,
    render: (count) => count || 0,
  },
  {
    field: 'ignored',
    name: alertingI18n.Ignored_78fee1435d,
    sortable: true,
    truncateText: false,
    render: (count) => count || 0,
  },
  {
    field: 'associatedCompositeMonitorCnt',
    name: alertingI18n.Associations_with_composite_monitors_8a828d93a1,
    truncateText: false,
    render: (count, item) => (item.item_type === MONITOR_TYPE.COMPOSITE_LEVEL ? '–' : count),
  },
];
