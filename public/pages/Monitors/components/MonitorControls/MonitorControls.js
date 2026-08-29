/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { alertingI18n } from '../../../../utils/alerting_i18n';
import {
  EuiCompressedFieldSearch,
  EuiFlexGroup,
  EuiFlexItem,
  EuiPagination,
  EuiCompressedSelect,
} from '@elastic/eui';

const MONITOR_STATES = {
  ALL: 'all',
  ENABLED: 'enabled',
  DISABLED: 'disabled',
};

const states = [
  { value: MONITOR_STATES.ALL, text: alertingI18n.All_states_1740d80893 },
  { value: MONITOR_STATES.ENABLED, text: alertingI18n.Enabled_df174a3f2f },
  { value: MONITOR_STATES.DISABLED, text: alertingI18n.Disabled_f4f4473df8 },
];

const MonitorControls = ({
  activePage,
  pageCount,
  search,
  state,
  onSearchChange,
  onStateChange,
  onPageClick,
  monitorActions = null,
}) => (
  <EuiFlexGroup style={{ padding: '0px 0px 16px' }} gutterSize="s">
    <EuiFlexItem>
      <EuiCompressedFieldSearch
        fullWidth={true}
        value={search}
        placeholder={alertingI18n.Search_bce0641417}
        onChange={onSearchChange}
      />
    </EuiFlexItem>
    <EuiFlexItem grow={false}>
      <EuiCompressedSelect options={states} value={state} onChange={onStateChange} />
    </EuiFlexItem>
    {monitorActions && <EuiFlexItem grow={false}>{monitorActions}</EuiFlexItem>}
  </EuiFlexGroup>
);

export default MonitorControls;
