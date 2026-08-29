/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiAccordion, EuiSmallButton } from '@elastic/eui';
import { FormikComboBox, FormikFieldText } from '../../../../../components/FormControls';
import { isInvalid, hasError } from '../../../../../utils/validate';
import { validateEmailGroupEmails, validateEmailGroupName } from './utils/validate';
import { STATE } from './utils/constants';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const onEmailGroupChange = (index, emailGroup, arrayHelpers) => {
  // Checking for id here since new email groups should not be marked as updated
  // Also will not replace the email group state if it has already been marked as updated
  if (emailGroup.id && emailGroup.state !== STATE.UPDATED) {
    arrayHelpers.replace(index, {
      ...emailGroup,
      state: STATE.UPDATED,
    });
  }
};

const onCreateOption = (fieldName, value, selectedOptions, setFieldValue) => {
  const normalizedValue = value.trim().toLowerCase();

  if (!normalizedValue) return false;

  const newOption = { label: value };
  setFieldValue(fieldName, [...selectedOptions, newOption]);
};

const EmailGroup = ({ emailGroup, emailOptions, arrayHelpers, context, index, onDelete }) => {
  const { name } = emailGroup;
  return (
    <EuiAccordion id={name} buttonContent={!name ? alertingI18n.New_email_group_de27451ab2 : name} paddingSize="l">
      <FormikFieldText
        name={`emailGroups.${index}.name`}
        formRow
        fieldProps={{ validate: validateEmailGroupName(context.ctx.emailGroups) }}
        rowProps={{
          label: alertingI18n.Email_group_name_be4e999481,
            helpText:
              alertingI18n.uniqueDescriptiveName +
              ' ' +
              alertingI18n.Valid_characters_are_upper_and_lowercase_dc4a58f12d,
          style: { padding: '10px 0px' },
          isInvalid,
          error: hasError,
        }}
        inputProps={{
          placeholder: 'my-email-group',
          onChange: (e, field, form) => {
            field.onChange(e);
            onEmailGroupChange(index, emailGroup, arrayHelpers);
          },
          disabled: true,
        }}
      />
      <FormikComboBox
        name={`emailGroups.${index}.emails`}
        formRow
        fieldProps={{ validate: validateEmailGroupEmails }}
        rowProps={{
          label: alertingI18n.Emails_4735583939,
          helpText: alertingI18n.Search_for_previously_used_email_address_ae12e91bbd,
          isInvalid,
          error: hasError,
        }}
        inputProps={{
          placeholder: alertingI18n.Email_addresses_50e2fdcd26,
          options: emailOptions,
          onChange: (options, field, form) => {
            form.setFieldValue(`emailGroups.${index}.emails`, options);
            onEmailGroupChange(index, emailGroup, arrayHelpers);
          },
          onBlur: (e, field, form) => {
            form.setFieldTouched(`emailGroups.${index}.emails`, true);
          },
          onCreateOption: (value, field, form) => {
            onEmailGroupChange(index, emailGroup, arrayHelpers);
            onCreateOption(`emailGroups.${index}.emails`, value, field.value, form.setFieldValue);
          },
          isClearable: true,
          isDisabled: true,
        }}
      />
    </EuiAccordion>
  );
};

export default EmailGroup;
