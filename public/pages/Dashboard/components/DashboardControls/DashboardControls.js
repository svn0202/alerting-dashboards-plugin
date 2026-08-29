/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import _ from 'lodash';
import {
  EuiCompressedFieldSearch,
  EuiFlexGroup,
  EuiCompressedSelect,
  EuiFlexItem,
  EuiPagination,
} from '@elastic/eui';
import { ALERT_STATE, MONITOR_TYPE } from '../../../../utils/constants';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const severityOptions = [
  { value: 'ALL', text: alertingI18n.All_severity_levels_e0b1254595 },
  { value: '1', text: alertingI18n.s_1_Highest_ed85e1d9a1 },
  { value: '2', text: alertingI18n.s_2_High_30e2f16ec8 },
  { value: '3', text: alertingI18n.s_3_Medium_b47e73066d },
  { value: '4', text: alertingI18n.s_4_Low_304515c01f },
  { value: '5', text: alertingI18n.s_5_Lowest_2f78c65df8 },
];

const stateOptions = [
  { value: 'ALL', text: alertingI18n.All_alerts_aeae2d71be },
  { value: ALERT_STATE.ACTIVE, text: alertingI18n.Active_a733b809d2 },
  { value: ALERT_STATE.ACKNOWLEDGED, text: alertingI18n.Acknowledged_9415af18fe },
  { value: ALERT_STATE.COMPLETED, text: alertingI18n.Completed_1798b3ba42 },
  { value: ALERT_STATE.ERROR, text: alertingI18n.error },
  { value: ALERT_STATE.DELETED, text: alertingI18n.Deleted_441bda6cd8 },
];

const DashboardControls = ({
  activePage,
  pageCount,
  search,
  severity = severityOptions[0],
  state = stateOptions[0],
  onSearchChange,
  onSeverityChange,
  onStateChange,
  onPageChange,
  isAlertsFlyout = false,
  monitorType,
  alertActions = [],
  panelStyles = {},
}) => {
  let supportedStateOptions = stateOptions;
  switch (monitorType) {
    case MONITOR_TYPE.DOC_LEVEL:
      const supportedStates = [ALERT_STATE.ACKNOWLEDGED, ALERT_STATE.ACTIVE, ALERT_STATE.ERROR];
      supportedStateOptions = stateOptions.filter((state) =>
        _.includes(supportedStates, state.value)
      );
      break;
  }
  return (
    <EuiFlexGroup style={{ padding: '0px 0px 16px', ...panelStyles }} gutterSize="s">
      <EuiFlexItem>
        <EuiCompressedFieldSearch
          fullWidth={true}
          placeholder={alertingI18n.Search_bce0641417}
          onChange={onSearchChange}
          value={search}
        />
      </EuiFlexItem>

      {isAlertsFlyout ? null : (
        <EuiFlexItem grow={false}>
          <EuiCompressedSelect
            options={severityOptions}
            value={severity}
            onChange={onSeverityChange}
          />
        </EuiFlexItem>
      )}

      <EuiFlexItem grow={false}>
        <EuiCompressedSelect
          options={supportedStateOptions}
          value={state}
          onChange={onStateChange}
          data-test-subj={'dashboardAlertStateFilter'}
        />
      </EuiFlexItem>
      {alertActions.map((action, idx) => (
        <EuiFlexItem grow={false}>{action}</EuiFlexItem>
      ))}
    </EuiFlexGroup>
  );
};

export default DashboardControls;
