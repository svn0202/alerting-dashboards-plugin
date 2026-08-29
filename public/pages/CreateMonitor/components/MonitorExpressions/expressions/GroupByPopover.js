/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

import {
  EuiText,
  EuiSmallButton,
  EuiSmallButtonEmpty,
  EuiFlexGroup,
  EuiFlexItem,
  EuiSpacer,
} from '@elastic/eui';

import { EXPRESSION_STYLE, POPOVER_STYLE } from './utils/constants';
import { FormikComboBox } from '../../../../../components/FormControls';
import { hasError, isInvalid, requiredValidation } from '../../../../../utils/validate';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

export default function GroupByPopover(
  { values, options, closePopover, expressionWidth, index, flyoutMode } = this.props
) {
  const validationString = alertingI18n.Please_select_a_field_for_the_group_by_895cde6680;

  const disableOption = (label) => {
    options[0].options.forEach((element) => {
      if (element.label === label) {
        element.disabled = true;
      }
    });
  };

  values.groupBy.forEach((label) => {
    disableOption(label);
  });

  const onChangeFieldWrapper = (options, field, form) => {
    form.setFieldValue(`groupBy.${index}`, options[0].label);
  };

  return (
    <div
      style={{
        width: Math.max(expressionWidth, 250),
        height: flyoutMode ? 'auto' : 160,
        ...(flyoutMode ? {} : POPOVER_STYLE),
        ...(flyoutMode ? {} : EXPRESSION_STYLE),
      }}
    >
      <EuiFlexGroup direction="column" gutterSize="xs">
        <EuiFlexItem>
          <FormikComboBox
            name={`groupBy.${index}`}
            formRow
            fieldProps={{ validate: requiredValidation(validationString) }}
            rowProps={{
              label: alertingI18n.Field_c326a4660b,
              isInvalid,
            }}
            inputProps={{
              placeholder: alertingI18n.Select_a_field_fd6294adde,
              options,
              onChange: onChangeFieldWrapper,
              isClearable: false,
              singleSelection: { asPlainText: true },
              'data-test-subj': `groupBy.${index}.ofFieldComboBox`,
            }}
          />
        </EuiFlexItem>
      </EuiFlexGroup>
      {!flyoutMode && (
        <>
          <EuiSpacer size="l" />
          <EuiFlexGroup alignItems="center" justifyContent="flexEnd">
            <EuiFlexItem grow={false}>
              <EuiSmallButtonEmpty onClick={closePopover}>{alertingI18n.Cancel_77dfd2135f}</EuiSmallButtonEmpty>
            </EuiFlexItem>
            <EuiFlexItem grow={false}>
              <EuiSmallButton fill onClick={closePopover}>
                {alertingI18n.Save_efc007a393}
              </EuiSmallButton>
            </EuiFlexItem>
          </EuiFlexGroup>
        </>
      )}
    </div>
  );
}
