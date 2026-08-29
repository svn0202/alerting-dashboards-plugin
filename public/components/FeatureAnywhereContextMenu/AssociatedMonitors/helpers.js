/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { EuiHealth, EuiLink } from '@elastic/eui';
import { stateToLabel } from '../../../utils/contextMenu/monitors';
import { dateOptionsLong } from '../../../utils/contextMenu/helpers';
import { constructUrlFromDataSource } from '../../../pages/utils/helpers';
import { alertingI18n } from '../../../utils/alerting_i18n';

export const useColumns = ({ onUnlink, onEdit }) => {
  const columns = useMemo(
    () => [
      {
        field: 'name',
        name: alertingI18n.Monitor_Name_325ffd6f92,
        sortable: true,
        truncateText: true,
        width: '50%',
        render: (name, monitor) => (
          <EuiLink href={constructUrlFromDataSource(`#/monitors/${monitor.id}`)} target="_blank">
            {name}
          </EuiLink>
        ),
      },
      {
        field: 'state',
        name: alertingI18n.State_a725020675,
        sortable: true,
        width: '105px',
        render: (state) => (
          <EuiHealth color={stateToLabel[state].color}>{stateToLabel[state].label}</EuiHealth>
        ),
      },
      {
        field: 'date',
        name: alertingI18n.Latest_alert_f5a3688e86,
        sortable: true,
        truncateText: true,
        width: '50%',
        render: (date) => {
          if (date) {
            return new Intl.DateTimeFormat('default', dateOptionsLong).format(date);
          } else {
            return '-';
          }
        },
      },
      {
        name: alertingI18n.Actions_c3cd636a58,
        actions: [
          {
            type: 'icon',
            name: alertingI18n.Edit_monitor_9f0a5b7252,
            description: alertingI18n.Edit_monitor_9f0a5b7252,
            icon: 'pencil',
            onClick: onEdit,
          },
          {
            type: 'icon',
            name: alertingI18n.Unlink_monitor_4a79a76131,
            description: alertingI18n.Unlink_monitor_4a79a76131,
            icon: 'unlink',
            onClick: onUnlink,
          },
        ],
      },
    ],
    [onUnlink, onEdit]
  );
  return columns;
};
