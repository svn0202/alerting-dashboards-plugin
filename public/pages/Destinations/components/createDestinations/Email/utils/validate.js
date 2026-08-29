/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import _ from 'lodash';
import { alertingI18n, alertingFmt } from '../../../../../../utils/alerting_i18n';

export const validateSenderName = (senders) => (value) => {
  if (!value) return 'Required';

  if (!/^[A-Z0-9_]+$/i.test(value)) return alertingI18n.Invalid_sender_name_0d67717782;

  const matches = senders.filter((sender) => sender.name === value);
  if (matches.length > 1) return alertingI18n.Sender_name_is_already_being_used_6baf2af3c8;
};

export const validateEmailGroupName = (emailGroups) => (value) => {
  if (!value) return 'Required';

  if (!/^[A-Z0-9_-]+$/i.test(value)) {
    return alertingI18n.Invalid_email_group_name_dbf705d1cb;
  }

  const matches = emailGroups.filter((emailGroup) => emailGroup.name === value);
  if (matches.length > 1) return alertingI18n.Email_group_name_is_already_being_used_072130010a;
};

export const validateEmailGroupEmails = (options) => {
  if (_.isEmpty(options)) return alertingI18n.Must_specify_an_email_e3a94f629f;

  const invalidEmails = options
    .map((option) => option.label)
    .filter((email) => !isValidEmail(email));
  if (invalidEmails.length > 0) {
    return alertingFmt.invalidEmails(invalidEmails.join(', '));
  }
};

export const validateEmail = (value) => {
  if (!value) return 'Required';

  if (!isValidEmail(value)) {
    return alertingI18n.Invalid_email_address_9e4ee6d718;
  }
};

export const validateHost = (value) => {
  // SMTP hosts are usually of the format smtp.serveraddress.com
  // but this is not always the case so choosing not to validate the format here
  if (!value) return 'Required';
};

export const validatePort = (value) => {
  if (!value) return 'Required';
};

/**
 * Validating email against a RFC 5322 (https://www.ietf.org/rfc/rfc5322.txt) compliant pattern
 */
export const isValidEmail = (value) =>
  /^(?:[a-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+\/=?^_`{|}~-]+)*|"(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21\x23-\x5b\x5d-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])*")@(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?|\[(?:(?:(2(5[0-5]|[0-4][0-9])|1[0-9][0-9]|[1-9]?[0-9]))\.){3}(?:(2(5[0-5]|[0-4][0-9])|1[0-9][0-9]|[1-9]?[0-9])|[a-z0-9-]*[a-z0-9]:(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21-\x5a\x53-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])+)\])$/i.test(
    value
  );
