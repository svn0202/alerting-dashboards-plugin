/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component } from 'react';
import _ from 'lodash';
import { EuiSmallButton, EuiFlexGroup, EuiFlexItem, EuiCompressedFormRow } from '@elastic/eui';
import { FormikComboBox, FormikSelect } from '../../../../components/FormControls';
import { AND_OR_CONDITION_OPTIONS } from '../../utils/constants';
import { hasError, isInvalid, required } from '../../../../utils/validate';
import { alertingI18n } from '../../../../utils/alerting_i18n';

class DocumentLevelTriggerExpression extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    const {
      arrayHelpers,
      formFieldName,
      index,
      querySelectOptions = [],
      tagSelectOptions = [],
      values,
    } = this.props;
    const isFirstCondition = index === 0;
    if (index > 0)
      values['andOrCondition'] = values.andOrCondition || AND_OR_CONDITION_OPTIONS[0].value;
    return (
      <EuiFlexGroup alignItems={'flexStart'} gutterSize={'m'}>
        {/* Do not display AND/OR selector for the first condition */}
        {!isFirstCondition && (
          <EuiFlexItem grow={false} style={{ width: '100px' }}>
            <FormikSelect
              name={`${formFieldName}.andOrCondition`}
              formRow={true}
              rowProps={{
                hasEmptyLabelSpace: true,
              }}
              inputProps={{
                onChange: (e, field) => field.onChange(e),
                options: AND_OR_CONDITION_OPTIONS,
                'data-test-subj': `documentLevelTriggerExpression_andOr_${formFieldName}`,
              }}
            />
          </EuiFlexItem>
        )}

        <EuiFlexItem grow={false} style={{ width: '300px' }}>
          <FormikComboBox
            name={`${formFieldName}.query`}
            formRow={true}
            fieldProps={{ validate: required }}
            rowProps={{
              label: isFirstCondition ? alertingI18n.Specify_queries_or_tags_0b26a8738f : undefined,
              hasEmptyLabelSpace: !isFirstCondition,
              isInvalid,
              error: hasError,
            }}
            inputProps={{
              placeholder: alertingI18n.Select_another_query_or_tag_4dcbe09a72,
              onChange: (e, field, form) => form.setFieldValue(field.name, e[0].value),
              onBlur: (e, field, form) => form.setFieldTouched(field.name, true),
              isClearable: false,
              singleSelection: { asPlainText: true },
              options: [
                { label: alertingI18n.queries, options: querySelectOptions },
                { label: alertingI18n.Tags_848eed0fbd, options: tagSelectOptions },
              ],
              selectedOptions:
                !_.isEmpty(values.query) && !_.isEmpty(values.query.queryName)
                  ? [
                      {
                        value: values.query.queryName,
                        label: values.query.queryName,
                        query: values.query,
                      },
                    ]
                  : undefined,
              'data-test-subj': `documentLevelTriggerExpression_query_${formFieldName}`,
            }}
          />
        </EuiFlexItem>

        {/* Do not display this button for the first condition */}
        {!isFirstCondition && (
          <EuiFlexItem grow={false}>
            <EuiCompressedFormRow hasEmptyLabelSpace={true}>
              <EuiSmallButton
                color={'danger'}
                onClick={() => arrayHelpers.remove(index)}
                data-test-subj={`documentLevelTriggerExpression_removeConditionButton_${formFieldName}`}
              >
                {alertingI18n.removeCondition}
              </EuiSmallButton>
            </EuiCompressedFormRow>
          </EuiFlexItem>
        )}
      </EuiFlexGroup>
    );
  }
}

export default DocumentLevelTriggerExpression;
