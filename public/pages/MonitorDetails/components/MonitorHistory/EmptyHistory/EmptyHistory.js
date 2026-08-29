/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import PropTypes from 'prop-types';
import { EuiSmallButton, EuiEmptyPrompt, EuiText } from '@elastic/eui';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const EmptyHistory = ({ onShowTrigger }) => (
  <EuiEmptyPrompt
    style={{ maxWidth: '45em' }}
    body={
      <EuiText size="s">
        <p>{alertingI18n.emptyHistoryBody}</p>
      </EuiText>
    }
    actions={
      <EuiSmallButton fill onClick={onShowTrigger}>
        {alertingI18n.Edit_monitor_9f0a5b7252}
      </EuiSmallButton>
    }
  />
);

EmptyHistory.propTypes = {
  onShowTrigger: PropTypes.func.isRequired,
};

export default EmptyHistory;
