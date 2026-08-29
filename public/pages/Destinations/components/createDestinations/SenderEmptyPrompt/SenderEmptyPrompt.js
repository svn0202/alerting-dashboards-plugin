/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiEmptyPrompt, EuiText } from '@elastic/eui';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const senderEmptyText =
  'A sender specifies the sender name, sender email, port, host, ' +
  'and encryption method for your destination(s). You can reuse the same sender across different destinations ' +
  'or create as many senders as needed.';

const SenderEmptyPrompt = () => (
  <EuiEmptyPrompt
    style={{ maxWidth: '45em' }}
    body={
      <EuiText>
        <h1>{alertingI18n.You_have_no_sender_set_up_aadd6d5ac8}</h1>
        <p>{senderEmptyText}</p>
      </EuiText>
    }
  />
);

export default SenderEmptyPrompt;
