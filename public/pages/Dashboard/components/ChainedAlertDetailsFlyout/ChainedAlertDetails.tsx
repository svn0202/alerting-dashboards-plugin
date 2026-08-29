/*
* Copyright OpenSearch Contributors
* SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import {
  EuiFlexGrid,
  EuiTitle,
  EuiSpacer,
  EuiBasicTableColumn,
  EuiInMemoryTable
} from '@elastic/eui';
import OverviewStat from '../../../MonitorDetails/components/OverviewStat';
import { DEFAULT_EMPTY_DATA } from '../../../../utils/constants';
import { associatedAlertsTableColumns, renderTime } from '../../utils/tableUtils';
import _ from 'lodash';
import { alertingI18n } from '../../../../utils/alerting_i18n';

export const ChainedAlertDetails = ({ alert, associatedAlerts }) => {
  const overviewItems = [
    {
      header: alertingI18n.Trigger_name_04922bb199,
      value: alert.trigger_name || DEFAULT_EMPTY_DATA
    },
    {
      header: alertingI18n.Alert_start_time_c1e708aa56,
      value: renderTime(alert.start_time) || DEFAULT_EMPTY_DATA
    },
    {
      header: alertingI18n.State_a725020675,
      value: typeof alert.state !== 'string' ? DEFAULT_EMPTY_DATA : _.capitalize(alert.state.toLowerCase())
    },
    {
      header: alertingI18n.Severity_de314fa0c9,
      value: alert.severity
    }
  ];

  return (
    <>
      <EuiFlexGrid columns={4}>
        {overviewItems.map((props) => (
          <OverviewStat key={props.header} {...props} />
        ))}
      </EuiFlexGrid>
      <EuiSpacer size='xl' />
      <EuiTitle size='s'>
        <p>{alertingI18n.Delegate_monitor_alerts_2bc0191572}</p>
      </EuiTitle>
      <EuiSpacer size='m' />
      <EuiInMemoryTable
        columns={associatedAlertsTableColumns as EuiBasicTableColumn<any>[]}
        items={associatedAlerts}
        isExpandable={true}
        pagination={true}
        sorting={true}
      />
    </>
  )
}