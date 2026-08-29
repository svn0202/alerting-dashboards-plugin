/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiText, EuiTitle } from '@elastic/eui';
import { alertingI18n } from '../../../utils/alerting_i18n';

const messageFrequency = () => ({
  flyoutProps: {
    'aria-labelledby': 'messageFrequencyFlyout',
    maxWidth: 500,
    size: 'm',
  },
  headerProps: { hasBorder: true },
  header: (
    <EuiTitle size="m" style={{ fontSize: '25px' }}>
      <h2>
        <strong>{alertingI18n.Message_frequency_e56b188ca9}</strong>
      </h2>
    </EuiTitle>
  ),
  body: (
    <EuiText size="s">
      <p>{alertingI18n.messageFrequencyHelp}</p>
      <p>{alertingI18n.Consider_the_following_example_d7f69e049d}</p>
      <ul>
        <li>{alertingI18n.A_trigger_condition_is_met_cb17f0c701}</li>
        <li>{alertingI18n.The_monitor_sends_a_message_20032d3c5d}</li>
        <li>{alertingI18n.Message_frequency_is_set_to_10_minutes_5d47a0f819}</li>
      </ul>
      <p>{alertingI18n.messageFrequencyNext10}</p>
    </EuiText>
  ),
});

export default messageFrequency;
