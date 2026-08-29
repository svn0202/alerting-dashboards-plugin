/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiEmptyPrompt, EuiText } from '@elastic/eui';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const emailGroupEmptyText =
  'Use an email group to manage a list of email addresses you frequently send to at the same time. ' +
  'You can create as many email groups as needed and use them together with individual email addresses when ' +
  'specifying recipients.';

const EmailGroupEmptyPrompt = () => (
  <EuiEmptyPrompt
    style={{ maxWidth: '45em' }}
    body={
      <EuiText>
        <h1>{alertingI18n.You_have_no_email_group_set_up_f996904755}</h1>
        <p>{emailGroupEmptyText}</p>
      </EuiText>
    }
  />
);

export default EmailGroupEmptyPrompt;
