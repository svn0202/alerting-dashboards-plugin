/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiSmallButton, EuiEmptyPrompt, EuiText } from '@elastic/eui';

import { APP_PATH } from '../../../../utils/constants';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const filterText =
  alertingI18n.There_are_no_monitors_matching_your_appl_94cd08cfa8;
const emptyMonitorText =
  alertingI18n.There_are_no_existing_monitors_Create_a__f4d825c29d;
const loadingText = alertingI18n.Loading_monitors_1e357b2336;
const createMonitorButton = (
  <EuiSmallButton fill href={`#${APP_PATH.CREATE_MONITOR}`}>
    {alertingI18n.Create_monitor_7de43e6810}
  </EuiSmallButton>
);
const resetFiltersButton = (resetFilters) => (
  <EuiSmallButton fill onClick={resetFilters}>
    {alertingI18n.resetFiltersCaps}
  </EuiSmallButton>
);

const getMessagePrompt = ({ filterIsApplied, loading }) => {
  if (loading) return loadingText;
  if (filterIsApplied) return filterText;
  return emptyMonitorText;
};

const getActions = ({ filterIsApplied, loading, resetFilters }) => {
  if (loading) return null;
  if (filterIsApplied) return resetFiltersButton(resetFilters);
  return createMonitorButton;
};

const MonitorEmptyPrompt = (props) => (
  <EuiEmptyPrompt
    style={{ maxWidth: '45em' }}
    body={
      <EuiText size="s">
        <p>{getMessagePrompt(props)}</p>
      </EuiText>
    }
    actions={getActions(props)}
  />
);

export default MonitorEmptyPrompt;
