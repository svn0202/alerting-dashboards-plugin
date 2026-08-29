/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiAccordion, EuiSmallButton, EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import {
  FormikFieldText,
  FormikFieldNumber,
  FormikSelect,
} from '../../../../../components/FormControls';
import { isInvalid, hasError } from '../../../../../utils/validate';
import { validateEmail, validateHost, validatePort, validateSenderName } from './utils/validate';
import { METHOD_TYPE, STATE } from './utils/constants';
import { alertingI18n, alertingFmt } from '../../../../../utils/alerting_i18n';

const methodOptions = [
  { value: METHOD_TYPE.NONE, text: alertingI18n.none },
  { value: METHOD_TYPE.SSL, text: alertingI18n.ssl },
  { value: METHOD_TYPE.TLS, text: alertingI18n.tls },
];

const onSenderChange = (index, sender, arrayHelpers) => {
  // Checking for id here since new senders should not be marked as updated
  // Also will not replace the sender state if it has already been marked as updated
  if (sender.id && sender.state !== STATE.UPDATED) {
    arrayHelpers.replace(index, {
      ...sender,
      state: STATE.UPDATED,
    });
  }
};

const Sender = ({ sender, arrayHelpers, context, index, onDelete }) => {
  const { name } = sender;
  return (
    <EuiAccordion id={name} buttonContent={!name ? alertingI18n.New_sender_81af0d06c7 : name} paddingSize="l">
      <FormikFieldText
        name={`senders.${index}.name`}
        formRow
        fieldProps={{ validate: validateSenderName(context.ctx.senders) }}
        rowProps={{
          label: alertingI18n.Sender_name_96d72a95c9,
          helpText:
            alertingI18n.uniqueDescriptiveName +
            ' ' +
            alertingI18n.Valid_characters_are_upper_and_lowercase_24beeb4f8f,
          style: { padding: '10px 0px' },
          isInvalid,
          error: hasError,
        }}
        inputProps={{
          placeholder: 'my_sender',
          onChange: (e, field, form) => {
            field.onChange(e);
            onSenderChange(index, sender, arrayHelpers);
          },
          isInvalid,
          disabled: true,
        }}
      />
      <EuiFlexGroup
        alignItems="baseline"
        justifyContent="flexStart"
        style={{ padding: '10px 0px' }}
      >
        <EuiFlexItem grow={false}>
          <FormikFieldText
            name={`senders.${index}.email`}
            formRow
            fieldProps={{ validate: validateEmail }}
            rowProps={{
              label: alertingI18n.Email_address_c94d3175a6,
              isInvalid,
              error: hasError,
            }}
            inputProps={{
              placeholder: 'username@xxx.com',
              onChange: (e, field, form) => {
                field.onChange(e);
                onSenderChange(index, sender, arrayHelpers);
              },
              isInvalid,
              disabled: true,
            }}
          />
        </EuiFlexItem>
        <EuiFlexItem grow={false}>
          <FormikFieldText
            name={`senders.${index}.host`}
            formRow
            fieldProps={{ validate: validateHost }}
            rowProps={{
              label: alertingI18n.Host_3960ec4ca5,
              isInvalid,
              error: hasError,
            }}
            inputProps={{
              placeholder: 'smtp.xxx.com',
              onChange: (e, field, form) => {
                field.onChange(e);
                onSenderChange(index, sender, arrayHelpers);
              },
              isInvalid,
              disabled: true,
            }}
          />
        </EuiFlexItem>
        <EuiFlexItem grow={false}>
          <FormikFieldNumber
            name={`senders.${index}.port`}
            formRow
            fieldProps={{ validate: validatePort }}
            rowProps={{
              label: alertingI18n.Port_fe035157cd,
              isInvalid,
              error: hasError,
            }}
            inputProps={{
              placeholder: '25',
              onChange: (e, field, form) => {
                field.onChange(e);
                onSenderChange(index, sender, arrayHelpers);
              },
              isInvalid,
              disabled: true,
            }}
          />
        </EuiFlexItem>
      </EuiFlexGroup>
      <FormikSelect
        name={`senders.${index}.method`}
        formRow
        rowProps={{
          label: alertingI18n.Encryption_method_1f48da4390,
          helpText: alertingFmt.sslTlsHelp(!name ? '[sender name]' : name),
          style: { padding: '10px 0px' },
        }}
        inputProps={{
          options: methodOptions,
          onChange: (e, field, form) => {
            field.onChange(e);
            onSenderChange(index, sender, arrayHelpers);
          },
          disabled: true,
        }}
      />
    </EuiAccordion>
  );
};

export default Sender;
