/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import PropTypes from 'prop-types';
import { EuiSmallButton, EuiSmallButtonEmpty, EuiEmptyPrompt, EuiText } from '@elastic/eui';

import { APP_PATH } from '../../../../utils/constants';
import { MONITORS_NAV_ID } from '../../../../../utils/constants';
import { getUseUpdatedUx } from '../../../../services';
import { getURL } from '../../../utils/helpers';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const createMonitorText =
  alertingI18n.There_are_no_existing_alerts_Create_a_mo_9af3712b7f;
const createTriggerText =
  alertingI18n.There_are_no_existing_alerts_Create_a_tr_f3f06b33c1;
const editTriggerConditionsText =
  alertingI18n.There_are_no_existing_alerts_Adjust_trig_5de02b439f;

const getCreateMonitorButton = (landingDataSourceId) => (
  <EuiSmallButton
    fill
    href={getURL(
      `${getUseUpdatedUx() ? MONITORS_NAV_ID : ''}#${APP_PATH.CREATE_MONITOR}`,
      landingDataSourceId
    )}
  >
    {alertingI18n.Create_monitor_7de43e6810}
  </EuiSmallButton>
);
const editMonitorButton = (onCreateTrigger) => (
  <EuiSmallButtonEmpty onClick={onCreateTrigger}>{alertingI18n.Edit_monitor_9f0a5b7252}</EuiSmallButtonEmpty>
);

const DashboardEmptyPrompt = ({ onCreateTrigger, landingDataSourceId, isModal = false }) => {
  const inMonitorDetails = typeof onCreateTrigger === 'function';
  const displayText = isModal
    ? editTriggerConditionsText
    : inMonitorDetails
    ? createTriggerText
    : createMonitorText;
  const actions = inMonitorDetails
    ? undefined
    : isModal
    ? editMonitorButton(onCreateTrigger)
    : getCreateMonitorButton(landingDataSourceId);
  return (
    <EuiEmptyPrompt
      style={{ maxWidth: '45em' }}
      body={
        <EuiText size="s">
          <p>{displayText}</p>
        </EuiText>
      }
      actions={actions}
    />
  );
};

DashboardEmptyPrompt.propTypes = {
  onCreateTrigger: PropTypes.func,
  landingDataSourceId: PropTypes.string
};

export default DashboardEmptyPrompt;
