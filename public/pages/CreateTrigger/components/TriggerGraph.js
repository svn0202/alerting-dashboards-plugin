/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiSpacer } from '@elastic/eui';
import VisualGraph from '../../CreateMonitor/components/VisualGraph';
import TriggerExpressions from './TriggerExpressions';
import { alertingI18n } from '../../../utils/alerting_i18n';

const TriggerGraph = ({
  monitorValues,
  response,
  thresholdValue,
  thresholdEnum,
  fieldPath,
  flyoutMode,
}) => (
  <div style={flyoutMode ? {} : { padding: '0px 10px' }}>
    <TriggerExpressions
      thresholdValue={thresholdValue}
      thresholdEnum={thresholdEnum}
      keyFieldName={`${fieldPath}thresholdEnum`}
      valueFieldName={`${fieldPath}thresholdValue`}
      label={alertingI18n.Trigger_condition_2a9d27bb33}
      flyoutMode={flyoutMode}
    />
    {!flyoutMode && (
      <>
        <EuiSpacer size="m" />
        <VisualGraph
          annotation
          values={monitorValues}
          thresholdValue={thresholdValue}
          response={response}
        />
      </>
    )}
  </div>
);

export default TriggerGraph;
