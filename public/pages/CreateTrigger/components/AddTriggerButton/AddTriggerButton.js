/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import _ from 'lodash';
import { EuiButton } from '@elastic/eui';
import {
  FORMIK_COMPOSITE_INITIAL_TRIGGER_VALUES,
  FORMIK_INITIAL_TRIGGER_VALUES,
} from '../../containers/CreateTrigger/utils/constants';
import EnhancedAccordion from '../../../../components/FeatureAnywhereContextMenu/EnhancedAccordion';
import { getInitialTriggerValues } from './utils';
import { MONITOR_TYPE } from '../../../../utils/constants';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const AddTriggerButton = ({
  arrayHelpers,
  disabled,
  monitorType,
  script = FORMIK_INITIAL_TRIGGER_VALUES.script,
  flyoutMode,
  onPostAdd,
}) => {
  const triggers = _.get(arrayHelpers, 'form.values.triggerDefinitions', []);
  const buttonText =
    _.get(arrayHelpers, 'form.values.triggerDefinitions', []).length === 0
      ? alertingI18n.Add_trigger_4e63e68a14
      : alertingI18n.Add_another_trigger_b4759b823e;
  const onClick = () => {
    const monitorType = _.get(arrayHelpers, 'form.values.monitor_type', MONITOR_TYPE.QUERY_LEVEL);
    const values = getInitialTriggerValues({ script, flyoutMode, triggers, monitorType });
    arrayHelpers.push(values);

    if (flyoutMode && onPostAdd) {
      onPostAdd(values);
    }
  };

  if (flyoutMode) {
    return (
      <EnhancedAccordion
        {...{
          id: 'addTrigger',
          isOpen: false,
          isButton: true,
          iconType: 'plusInCircle',
          onToggle: onClick,
          title: alertingI18n.Add_trigger_4e63e68a14,
        }}
      />
    );
  }

  return (
    <EuiButton fill={false} size={'s'} onClick={onClick} disabled={disabled}>
      {buttonText}
    </EuiButton>
  );
};

export default AddTriggerButton;
