/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Fragment } from 'react';
import { EuiSpacer } from '@elastic/eui';

import SubHeader from '../../../../components/SubHeader';
import { FormikCheckbox } from '../../../../components/FormControls';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const MonitorState = () => (
  <Fragment>
    <SubHeader
      title={<h4>{alertingI18n.Monitor_state_1b819ef54a}</h4>}
      description={<span>{alertingI18n.Disabled_monitors_do_not_run_431ff40fd9}</span>}
    />
    <EuiSpacer size="s" />
    <FormikCheckbox
      name="disabled"
      formRow
      rowProps={{ style: { paddingLeft: '10px' } }}
      inputProps={{ label: alertingI18n.Disable_monitor_4d986bc0fd }}
    />
  </Fragment>
);

export default MonitorState;
