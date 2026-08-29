/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiLink, EuiText, EuiTitle } from '@elastic/eui';
import { URL } from '../../../../utils/constants';
import { alertingI18n } from '../../../utils/alerting_i18n';

const message = () => ({
  flyoutProps: {
    'aria-labelledby': 'messageFlyout',
    maxWidth: 500,
    size: 'm',
  },
  headerProps: { hasBorder: true },
  header: (
    <EuiTitle size="m" style={{ fontSize: '25px' }}>
      <h2>
        <strong>{alertingI18n.Message_68f4145fee}</strong>
      </h2>
    </EuiTitle>
  ),
  body: (
    <EuiText size="s">
      <p>
        {alertingI18n.ctxVariableHelp}
      </p>
      <h3>{alertingI18n.Learn_More_378cbbf54c}</h3>
      <ul>
        <li>
          <EuiLink target="_blank" href={URL.MUSTACHE} external>
            {alertingI18n.mustacheTemplates}
          </EuiLink>
        </li>
      </ul>
    </EuiText>
  ),
});

export default message;
