/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import _ from 'lodash';
import { alertingI18n } from '../../../../../../utils/alerting_i18n';

export const validateEmailSender = (senders) => (value) => {
  if (_.isEmpty(value)) return 'Required';
  // In case existing sender (email account) doesn't exist in list, invalidate the field
  const senderMatches = senders.filter((sender) => sender.value === value[0].value);
  if (senderMatches.length === 0) {
    return alertingI18n.Matching_sender_required_a4aa056fb0;
  }
};
