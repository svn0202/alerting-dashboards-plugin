/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Field } from 'formik';
import _ from 'lodash';
import {
  EuiButton,
  EuiCodeEditor,
  EuiFlexGroup,
  EuiFlexItem,
  EuiCompressedFormRow,
  EuiLink,
  EuiText,
} from '@elastic/eui';
import 'brace/mode/json';
import 'brace/mode/plain_text';
import 'brace/snippets/javascript';
import 'brace/ext/language_tools';
import { formikToTrigger } from '../../containers/CreateTrigger/utils/formikToTrigger';
import { validateExtractionQuery } from '../../../../utils/validate';
import { TRIGGER_TYPE } from '../../containers/CreateTrigger/utils/constants';
import { MONITOR_TYPE } from '../../../../utils/constants';
import { alertingI18n } from '../../../../utils/alerting_i18n';

export const getExecuteMessage = (response) => {
  if (!response) return alertingI18n.No_response_d25165091f;
  const triggerResults = _.get(response, 'trigger_results');
  if (!triggerResults) return alertingI18n.No_trigger_results_04ab89ef6e;
  const triggerId = Object.keys(triggerResults)[0];
  if (!triggerId) return alertingI18n.No_trigger_results_04ab89ef6e;
  const executeResults = _.get(triggerResults, `${triggerId}`);
  if (!executeResults) return alertingI18n.No_execute_results_8e502730e6;
  const { error } = executeResults;
  return error || getResultsBuckets(executeResults);
};

export const getResultsBuckets = (executeResults) => {
  const results = _.get(executeResults, 'agg_result_buckets', {});
  const resultsKeys = _.keys(results);
  if (_.isEmpty(resultsKeys)) return alertingI18n.No_execute_results_8e502730e6;
  const displayResults = resultsKeys.map((key) =>
    _.get(results, `${key}.agg_alert_content.bucket`, {})
  );
  return JSON.stringify(displayResults, null, 4);
};

const BucketLevelTriggerQuery = ({
  context,
  executeResponse,
  onRun,
  setFlyout,
  triggerValues,
  isDarkMode,
  fieldPath,
}) => {
  const currentTrigger = _.isEmpty(fieldPath)
    ? triggerValues
    : _.get(triggerValues, `${fieldPath.slice(0, -1)}`, {});
  const trigger = formikToTrigger(currentTrigger, { monitor_type: MONITOR_TYPE.BUCKET_LEVEL });
  _.set(trigger, `${TRIGGER_TYPE.BUCKET_LEVEL}.actions`, []);
  const fieldName = `${fieldPath}bucketSelector`;
  return (
    <div>
      <EuiFlexGroup direction={'column'} style={{ paddingLeft: '20px', paddingRight: '20px' }}>
        <EuiFlexItem style={{ marginBottom: '20px' }}>
          <EuiFlexGroup alignItems={'stretch'} gutterSize={'m'}>
            <EuiFlexItem grow={1}>
              <Field name={fieldName} validate={validateExtractionQuery}>
                {({
                  field: { value },
                  form: { errors, touched, setFieldValue, setFieldTouched },
                }) => (
                  <EuiCompressedFormRow
                    label={
                      <EuiFlexGroup alignItems={'flexEnd'} gutterSize={'s'}>
                        <EuiFlexItem grow={false}>
                          <EuiText size={'xs'}>
                            <strong>{alertingI18n.Trigger_condition_2a9d27bb33}</strong>
                          </EuiText>
                        </EuiFlexItem>
                        <EuiFlexItem>
                          <EuiText>
                            <EuiLink
                              onClick={() => {
                                setFlyout({ type: 'triggerCondition', payload: context });
                              }}
                            >
                              {alertingI18n.info}
                            </EuiLink>
                          </EuiText>
                        </EuiFlexItem>
                      </EuiFlexGroup>
                    }
                    fullWidth={true}
                    isInvalid={_.get(touched, fieldName, false) && !!_.get(errors, fieldName)}
                    error={_.get(errors, fieldName)}
                  >
                    <EuiCodeEditor
                      grow={true}
                      mode="json"
                      theme={isDarkMode ? 'sense-dark' : 'github'}
                      height="200px"
                      width="100%"
                      onChange={(source) => {
                        setFieldValue(fieldName, source);
                      }}
                      onBlur={() => setFieldTouched(fieldName, true)}
                      value={value}
                    />
                  </EuiCompressedFormRow>
                )}
              </Field>
            </EuiFlexItem>

            <EuiFlexItem grow={1} style={{ paddingTop: '6px' }}>
              <EuiCompressedFormRow
                fullWidth={true}
                label={
                  <EuiText size={'xs'}>
                    <strong>{alertingI18n.Trigger_condition_response_e886c375fe}</strong>
                  </EuiText>
                }
              >
                <EuiCodeEditor
                  grow={true}
                  mode="plain_text"
                  theme={isDarkMode ? 'sense-dark' : 'github'}
                  height="200px"
                  width="100%"
                  value={getExecuteMessage(executeResponse)}
                  readOnly
                />
              </EuiCompressedFormRow>
            </EuiFlexItem>
          </EuiFlexGroup>
        </EuiFlexItem>
      </EuiFlexGroup>

      <EuiButton
        onClick={() => onRun(_.isArray(trigger) ? trigger : [trigger])}
        size={'s'}
        style={{ marginLeft: '10px' }}
      >
        {alertingI18n.previewConditionResponse}
      </EuiButton>
    </div>
  );
};

export default BucketLevelTriggerQuery;
