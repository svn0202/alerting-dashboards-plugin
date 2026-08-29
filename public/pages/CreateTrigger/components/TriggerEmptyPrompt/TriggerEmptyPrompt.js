/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiEmptyPrompt, EuiText } from '@elastic/eui';
import AddTriggerButton from '../AddTriggerButton';
import { FORMIK_INITIAL_TRIGGER_VALUES } from '../../containers/CreateTrigger/utils/constants';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const addTriggerButton = (arrayHelpers, monitorType, script) => (
  <AddTriggerButton arrayHelpers={arrayHelpers} script={script} monitorType={monitorType} />
);

const TriggerEmptyPrompt = ({
  arrayHelpers,
  monitorType,
  script = FORMIK_INITIAL_TRIGGER_VALUES.script,
}) => (
  <EuiEmptyPrompt
    style={{ maxWidth: '45em' }}
    body={
      <EuiText size="s">
        <h4>{alertingI18n.No_triggers_d1fdc9b3a0}</h4>
        <p>{alertingI18n.Add_a_trigger_to_define_conditions_and_a_de6ba9c434}</p>
      </EuiText>
    }
    actions={addTriggerButton(arrayHelpers, monitorType, script)}
  />
);

export default TriggerEmptyPrompt;
