/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import _ from 'lodash';
import Mustache from 'mustache';
import {
  EuiCompressedCheckbox,
  EuiFlexGroup,
  EuiFlexItem,
  EuiCompressedFormRow,
  EuiLink,
  EuiSpacer,
  EuiText,
  EuiCompressedTextArea,
} from '@elastic/eui';

import {
  FormikTextArea,
  FormikFieldRadio,
  FormikFieldText,
  FormikCheckbox,
  FormikFieldNumber,
  FormikComboBox,
} from '../../../../../components/FormControls';
import {
  isInvalid,
  isInvalidActionThrottle,
  validateActionThrottle,
  hasError,
  required,
} from '../../../../../utils/validate';
import { URL, MAX_THROTTLE_VALUE } from '../../../../../../utils/constants';
import { MONITOR_TYPE } from '../../../../../utils/constants';
import OverviewStat from '../../../../MonitorDetails/components/OverviewStat';
import { alertingI18n, alertingFmt } from '../../../../../utils/alerting_i18n';

export const NOTIFY_OPTIONS_VALUES = {
  PER_ALERT: 'per_alert',
  PER_EXECUTION: 'per_execution',
};

export const NOTIFY_OPTIONS_LABELS = {
  PER_ALERT: alertingI18n.Per_alert_ec301c3d08,
  PER_EXECUTION: alertingI18n.Per_execution_62449edd22,
};

export const ACTIONABLE_ALERTS_OPTIONS_VALUES = {
  COMPLETED: 'COMPLETED',
  DEDUPED: 'DEDUPED',
  NEW: 'NEW',
};

export const ACTIONABLE_ALERTS_OPTIONS_LABELS = {
  COMPLETED: alertingI18n.Completed_1798b3ba42,
  DEDUPED: alertingI18n.De_duplicated_923ddea3e8,
  NEW: 'New',
};

export const ACTIONABLE_ALERTS_OPTIONS = [
  {
    value: ACTIONABLE_ALERTS_OPTIONS_VALUES.COMPLETED,
    label: ACTIONABLE_ALERTS_OPTIONS_LABELS.COMPLETED,
  },
  {
    value: ACTIONABLE_ALERTS_OPTIONS_VALUES.DEDUPED,
    label: ACTIONABLE_ALERTS_OPTIONS_LABELS.DEDUPED,
  },
  {
    value: ACTIONABLE_ALERTS_OPTIONS_VALUES.NEW,
    label: ACTIONABLE_ALERTS_OPTIONS_LABELS.NEW,
  },
];

export const DEFAULT_ACTIONABLE_ALERTS_SELECTIONS = [
  {
    value: ACTIONABLE_ALERTS_OPTIONS_VALUES.DEDUPED,
    label: ACTIONABLE_ALERTS_OPTIONS_LABELS.DEDUPED,
  },
  {
    value: ACTIONABLE_ALERTS_OPTIONS_VALUES.NEW,
    label: ACTIONABLE_ALERTS_OPTIONS_LABELS.NEW,
  },
];

export const NO_ACTIONABLE_ALERT_SELECTIONS = alertingI18n.Must_select_at_least_1_option_50b972b12e;

const renderSendTestMessageButton = (
  index,
  sendTestMessage,
  isBucketLevelMonitor,
  displayPreview,
  setDisplayPreview,
  fieldPath
) => {
  return (
    <EuiFlexGroup justifyContent="spaceBetween" alignItems="flexStart">
      <EuiFlexItem>
        <EuiCompressedCheckbox
          id={`${fieldPath}actions.${index}`}
          label={alertingI18n.Preview_message_fa769fbac7}
          checked={displayPreview}
          onChange={(e) => setDisplayPreview(e)}
        />
      </EuiFlexItem>
      <EuiFlexItem grow={false}>
        <EuiFlexGroup alignItems="flexEnd" direction="column" gutterSize="xs">
          <EuiFlexItem grow={false}>
            <EuiLink
              onClick={() => {
                sendTestMessage(index);
              }}
            >
              <EuiText>{alertingI18n.Send_test_message_8250accb00}</EuiText>
            </EuiLink>
          </EuiFlexItem>
          {isBucketLevelMonitor ? (
            <EuiFlexItem>
              <EuiText size="xs">
                For bucket-level triggers, at least one bucket of data is required from the monitor
                input query.
              </EuiText>
            </EuiFlexItem>
          ) : null}
        </EuiFlexGroup>
      </EuiFlexItem>
    </EuiFlexGroup>
  );
};

const validateActionableAlertsSelections = (options) => {
  if (!_.isArray(options) || _.isEmpty(options)) return NO_ACTIONABLE_ALERT_SELECTIONS;
};

export default function Message(
  { action, context, index, isSubjectDisabled = false, sendTestMessage, fieldPath, values } = this
    .props
) {
  const [displayPreview, setDisplayPreview] = useState(false);
  const onDisplayPreviewChange = (e) => setDisplayPreview(e.target.checked);
  const monitorType = _.get(context, 'ctx.monitor.monitor_type', MONITOR_TYPE.QUERY_LEVEL);
  const editableActionExecutionPolicy =
    monitorType === MONITOR_TYPE.BUCKET_LEVEL || monitorType === MONITOR_TYPE.DOC_LEVEL;

  const actionPath = `${fieldPath}actions.${index}`;
  const actionExecutionPolicyPath = editableActionExecutionPolicy
    ? `${actionPath}.action_execution_policy`
    : actionPath;
  const actionableAlertsSelectionsPath = `${actionExecutionPolicyPath}.action_execution_scope.${NOTIFY_OPTIONS_VALUES.PER_ALERT}.actionable_alerts`;

  let defaultNotifyOption;
  switch (monitorType) {
    case MONITOR_TYPE.BUCKET_LEVEL:
      defaultNotifyOption = NOTIFY_OPTIONS_VALUES.PER_ALERT;
      break;
    case MONITOR_TYPE.DOC_LEVEL:
      defaultNotifyOption = NOTIFY_OPTIONS_VALUES.PER_EXECUTION;
      break;
    default:
      defaultNotifyOption = NOTIFY_OPTIONS_VALUES.PER_EXECUTION;
  }
  let actionExecutionScopeId = editableActionExecutionPolicy
    ? _.get(action, 'action_execution_policy.action_execution_scope', defaultNotifyOption)
    : '';
  if (!_.isString(actionExecutionScopeId))
    actionExecutionScopeId = _.keys(actionExecutionScopeId)[0];

  let actionableAlertsSelections;
  let displayActionableAlertsOptions;
  let displayThrottlingSettings;
  switch (monitorType) {
    case MONITOR_TYPE.BUCKET_LEVEL:
      displayActionableAlertsOptions = true;
      displayThrottlingSettings = actionExecutionScopeId === NOTIFY_OPTIONS_VALUES.PER_ALERT;
      actionableAlertsSelections = _.get(values, actionableAlertsSelectionsPath);
      break;
    case MONITOR_TYPE.DOC_LEVEL:
      displayActionableAlertsOptions = false;
      displayThrottlingSettings = false;
      actionableAlertsSelections = [];
      _.set(action, 'action_execution_policy.action_execution_scope', actionExecutionScopeId);
      break;
    case MONITOR_TYPE.COMPOSITE_LEVEL:
      displayActionableAlertsOptions = false;
      displayThrottlingSettings = true;
      break;
    default:
      displayActionableAlertsOptions = false;
      displayThrottlingSettings = actionExecutionScopeId !== NOTIFY_OPTIONS_VALUES.PER_EXECUTION;
  }

  if (actionExecutionScopeId === NOTIFY_OPTIONS_VALUES.PER_ALERT) {
    if (_.get(values, `${actionPath}.throttle.value`) === undefined)
      _.set(values, `${actionPath}.throttle.value`, 10);

    if (actionableAlertsSelections === undefined)
      actionableAlertsSelections = DEFAULT_ACTIONABLE_ALERTS_SELECTIONS;
    _.set(values, actionableAlertsSelectionsPath, actionableAlertsSelections);
  }

  if (!displayThrottlingSettings) _.set(values, `${actionPath}.throttle_enabled`, false);

  let preview = '';
  try {
    preview = Mustache.render(action.message_template.source, context);
  } catch (err) {
    preview = err.message;
    console.error(alertingI18n.There_was_an_error_rendering_mustache_te_2b2d0dfbc4, err);
  }

  return (
    <div>
      {!isSubjectDisabled ? (
        <FormikFieldText
          name={`${fieldPath}actions.${index}.subject_template.source`}
          formRow
          fieldProps={{ validate: required }}
          rowProps={{
            label: alertingI18n.Message_subject_3649d342d6,
            style: { maxWidth: '100%' },
            isInvalid,
            error: hasError,
          }}
          inputProps={{
            placeholder: alertingI18n.Enter_a_subject_d315db80a4,
            fullWidth: true,
            isInvalid,
          }}
        />
      ) : null}
      <FormikTextArea
        name={`${fieldPath}actions.${index}.message_template.source`}
        formRow
        fieldProps={{ validate: required }}
        rowProps={{
          label: (
            <div>
              <EuiText size={'xs'} style={{ paddingBottom: '0px', marginBottom: '0px' }}>
                <h4>{alertingI18n.Message_68f4145fee}</h4>
              </EuiText>
              <EuiText color={'subdued'} size={'xs'}>
                {alertingI18n.embedMustacheHelp}{' '}
                <EuiLink external href={URL.MUSTACHE} target="_blank">
                  {alertingI18n.learnMore}
                </EuiLink>
              </EuiText>
            </div>
          ),
          style: { maxWidth: '100%' },
          isInvalid,
          error: hasError,
        }}
        inputProps={{
          placeholder: alertingI18n.Can_use_mustache_templates_7dd3038ef6,
          fullWidth: true,
          isInvalid,
        }}
      />

      <EuiCompressedFormRow style={{ maxWidth: '100%' }}>
        {renderSendTestMessageButton(
          index,
          sendTestMessage,
          monitorType === MONITOR_TYPE.BUCKET_LEVEL,
          displayPreview,
          onDisplayPreviewChange,
          fieldPath
        )}
      </EuiCompressedFormRow>

      {displayPreview ? (
        <EuiCompressedFormRow label={alertingI18n.Message_preview_58de145082} style={{ maxWidth: '100%' }}>
          <EuiCompressedTextArea
            placeholder={alertingI18n.Preview_of_mustache_template_fb5c923759}
            fullWidth
            value={preview}
            readOnly
            className="read-only-text-area"
          />
        </EuiCompressedFormRow>
      ) : null}

      <EuiSpacer size="m" />

      <EuiText>
        <h4>{alertingI18n.Action_configuration_813185b2ad}</h4>
      </EuiText>

      <EuiSpacer size="m" />

      {editableActionExecutionPolicy ? (
        <EuiCompressedFormRow
          label={<span style={{ color: '#343741' }}>{alertingI18n.Perform_action_6610f1ce84}</span>}
          style={{ maxWidth: '100%' }}
        >
          <EuiFlexGroup direction={'column'} gutterSize={'xs'}>
            <EuiFlexItem>
              <FormikFieldRadio
                name={`${actionExecutionPolicyPath}.action_execution_scope`}
                formRow
                inputProps={{
                  id: `${actionExecutionPolicyPath}.${NOTIFY_OPTIONS_VALUES.PER_EXECUTION}`,
                  value: NOTIFY_OPTIONS_VALUES.PER_EXECUTION,
                  checked: actionExecutionScopeId === NOTIFY_OPTIONS_VALUES.PER_EXECUTION,
                  label: NOTIFY_OPTIONS_LABELS.PER_EXECUTION,
                  onChange: (e, field, form) => field.onChange(e),
                }}
              />
            </EuiFlexItem>
            <EuiFlexItem>
              <FormikFieldRadio
                name={`${actionExecutionPolicyPath}.action_execution_scope`}
                formRow
                inputProps={{
                  id: `${actionExecutionPolicyPath}.${NOTIFY_OPTIONS_VALUES.PER_ALERT}`,
                  value: NOTIFY_OPTIONS_VALUES.PER_ALERT,
                  checked: actionExecutionScopeId === NOTIFY_OPTIONS_VALUES.PER_ALERT,
                  label: NOTIFY_OPTIONS_LABELS.PER_ALERT,
                  onChange: (e, field, form) => field.onChange(e),
                }}
              />
            </EuiFlexItem>

            {actionExecutionScopeId === NOTIFY_OPTIONS_VALUES.PER_ALERT &&
            displayActionableAlertsOptions ? (
              <EuiCompressedFormRow style={{ maxWidth: '100%' }}>
                <EuiFlexGroup
                  alignItems="center"
                  style={{
                    margin: '0px',
                    maxWidth: '100%',
                  }}
                >
                  <FormikComboBox
                    name={actionableAlertsSelectionsPath}
                    formRow
                    fieldProps={{ validate: validateActionableAlertsSelections }}
                    rowProps={{
                      label: alertingI18n.Actionable_alerts_83941f5ff6,
                      style: { width: '400px' },
                      isInvalid:
                        actionExecutionScopeId === NOTIFY_OPTIONS_VALUES.PER_ALERT &&
                        _.isEmpty(actionableAlertsSelections),
                      error: NO_ACTIONABLE_ALERT_SELECTIONS,
                    }}
                    inputProps={{
                      placeholder: alertingI18n.Select_alert_options_98174be691,
                      options: ACTIONABLE_ALERTS_OPTIONS,
                      onBlur: (e, field, form) => {
                        form.setFieldTouched(actionableAlertsSelectionsPath, true);
                      },
                      onChange: (options, field, form) => {
                        form.setFieldValue(actionableAlertsSelectionsPath, options);
                      },
                      isClearable: true,
                      selectedOptions: actionableAlertsSelections,
                    }}
                  />
                </EuiFlexGroup>
              </EuiCompressedFormRow>
            ) : null}
          </EuiFlexGroup>
        </EuiCompressedFormRow>
      ) : (
        <div>
          <OverviewStat header={alertingI18n.Perform_action_6610f1ce84} value={alertingI18n.Per_monitor_execution_234ece9a87} />
          <EuiSpacer size={'s'} />
        </div>
      )}

      {displayThrottlingSettings ? (
        <EuiCompressedFormRow
          label={'Throttling'}
          style={{ paddingBottom: '10px', maxWidth: '100%' }}
        >
          <EuiFlexGroup direction="column">
            <EuiFlexItem grow={false} style={{ marginBottom: '0px' }}>
              <FormikCheckbox
                name={`${fieldPath}actions.${index}.throttle_enabled`}
                inputProps={{ label: alertingI18n.Enable_action_throttling_0142ca5e98 }}
              />
            </EuiFlexItem>
            <EuiFlexGroup
              alignItems="center"
              style={{ margin: '0px', display: _.get(action, `throttle_enabled`) ? '' : 'none' }}
            >
              <EuiFlexItem grow={false} style={{ marginRight: '0px' }}>
                <EuiCompressedFormRow label={alertingI18n.Throttle_actions_to_only_trigger_every_cf7f9b1a10}>
                  <FormikFieldNumber
                    name={`${actionPath}.throttle.value`}
                    fieldProps={{ validate: validateActionThrottle(action) }}
                    formRow={true}
                    rowProps={{
                      isInvalid: isInvalidActionThrottle(action),
                      helpText: !isInvalidActionThrottle(action) && alertingFmt.throttleWarning(MAX_THROTTLE_VALUE),
                      error: [alertingFmt.throttleWarning(MAX_THROTTLE_VALUE)],
                    }}
                    inputProps={{
                      style: { width: '400px' },
                      min: 1,
                      max: MAX_THROTTLE_VALUE,
                      append: (
                        <EuiText
                          style={{
                            backgroundColor: 'transparent',
                            paddingLeft: '4px',
                          }}
                        >
                          {alertingI18n.minutesUnit}
                        </EuiText>
                      ),
                      className: 'euiFieldText',
                      disabled: !_.get(action, `throttle_enabled`) ? 'disabled' : '',
                    }}
                  />
                </EuiCompressedFormRow>
              </EuiFlexItem>
            </EuiFlexGroup>
          </EuiFlexGroup>
        </EuiCompressedFormRow>
      ) : null}
    </div>
  );
}
