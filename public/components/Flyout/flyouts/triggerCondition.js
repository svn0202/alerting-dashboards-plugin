/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiCodeBlock, EuiCodeEditor, EuiSpacer, EuiText } from '@elastic/eui';
import { alertingI18n } from '../../../utils/alerting_i18n';

const CONTEXT_VARIABLES = JSON.stringify(
  {
    monitor: '...',
    trigger: '...',
    results: '...',
    periodStart: '...',
    periodEnd: '...',
    alert: '...',
    error: '...',
  },
  null,
  4
);

const triggerCondition = (context) => ({
  flyoutProps: {
    'aria-labelledby': 'triggerConditionFlyout',
    maxWidth: 500,
    size: 'm',
  },
  headerProps: { hasBorder: true },
  header: (
    <EuiText size="s">
      <h2>
        <strong>{alertingI18n.Trigger_condition_2a9d27bb33}</strong>
      </h2>
    </EuiText>
  ),
  body: (
    <div>
      <EuiText size="s">
        <p>{alertingI18n.You_have_access_to_a_ctx_variable_in_you_6880ec2dfd}</p>
        <p>{alertingI18n.ctxJsonExample}</p>
      </EuiText>

      <EuiSpacer size="m" />

      <EuiCodeBlock language="json">{CONTEXT_VARIABLES}</EuiCodeBlock>

      <EuiSpacer size="m" />

      <EuiCodeEditor
        mode="json"
        theme="github"
        width="100%"
        height="700px"
        readOnly
        value={JSON.stringify(context, null, 4)}
        setOptions={{ fontSize: '12px' }}
      />
    </div>
  ),
});

export default triggerCondition;
