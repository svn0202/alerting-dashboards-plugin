/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import _ from 'lodash';
import {
  EuiSmallButton,
  EuiButton,
  EuiSmallButtonEmpty,
  EuiCodeEditor,
  EuiFlexGroup,
  EuiFlexItem,
  EuiCompressedFormRow,
  EuiLink,
  EuiModal,
  EuiModalBody,
  EuiModalFooter,
  EuiModalHeader,
  EuiModalHeaderTitle,
  EuiOverlayMask,
  EuiSpacer,
  EuiText,
} from '@elastic/eui';
import { isInvalidApiPath } from '../../../../utils/validate';
import { FormikComboBox, FormikFieldText } from '../../../../components/FormControls';
import {
  API_PATH_REQUIRED_PLACEHOLDER_TEXT,
  EMPTY_PATH_PARAMS_TEXT,
  REST_API_REFERENCE,
  API_TYPES,
} from './utils/clusterMetricsMonitorConstants';
import {
  getApiPath,
  getExamplePathParams,
  isInvalidApiPathParameter,
  validateApiPathParameter,
} from './utils/clusterMetricsMonitorHelpers';
import { FORMIK_INITIAL_VALUES } from '../../containers/CreateMonitor/utils/constants';
import { alertingI18n, alertingFmt } from '../../../../utils/alerting_i18n';

const setApiType = (form, apiType) => {
  const pathParams = _.get(form, 'uri.path_params', FORMIK_INITIAL_VALUES.uri.path_params);
  form.setFieldValue('uri.api_type', apiType);
  form.setFieldValue('uri.path', getApiPath(_.isEmpty(pathParams), apiType));
};

const renderModal = (closeModal, prevApiType, selectedApiType, form) => {
  const onClear = () => {
    setApiType(form, selectedApiType);
    form.setFieldValue('triggerDefinitions', []);
    closeModal();
  };
  const onKeep = () => {
    setApiType(form, selectedApiType);
    closeModal();
  };
  const onClose = () => {
    setApiType(form, prevApiType);
    closeModal();
  };
  return (
    <EuiOverlayMask>
      <EuiModal onClose={onClose} data-test-subj={'clusterMetricsClearTriggersModal'}>
        <EuiModalHeader>
          <EuiModalHeaderTitle>{alertingI18n.Clear_all_trigger_conditions_6166d09588}</EuiModalHeaderTitle>
        </EuiModalHeader>
        <EuiModalBody>
          {alertingI18n.clearTriggerConditionsConfirm}
        </EuiModalBody>

        <EuiModalFooter>
          <EuiFlexGroup justifyContent={'flexEnd'}>
            <EuiFlexItem grow={false}>
              <EuiSmallButtonEmpty
                fullWidth={false}
                onClick={onKeep}
                data-test-subj={'clusterMetricsClearTriggersModalKeepButton'}
              >
                {alertingI18n.keep}
              </EuiSmallButtonEmpty>
            </EuiFlexItem>

            <EuiFlexItem grow={false}>
              <EuiSmallButton
                color={'danger'}
                fill={true}
                fullWidth={false}
                onClick={onClear}
                data-test-subj={'clusterMetricsClearTriggersModalClearButton'}
              >
                {alertingI18n.clear}
              </EuiSmallButton>
            </EuiFlexItem>
          </EuiFlexGroup>
        </EuiModalFooter>
      </EuiModal>
    </EuiOverlayMask>
  );
};

const ClusterMetricsMonitor = ({
  isDarkMode,
  loadingResponse = false,
  loadingSupportedApiList = false,
  onRunQuery,
  resetResponse,
  response,
  supportedApiList = [],
  values,
}) => {
  const apiType = _.get(values, 'uri.api_type');
  const path = _.get(values, 'uri.path');
  const pathIsEmpty = _.isEmpty(path);
  const pathParams = _.get(values, 'uri.path_params', FORMIK_INITIAL_VALUES.uri.path_params);
  const supportsPathParams = !_.isEmpty(_.get(API_TYPES, `${apiType}.paths.withPathParams`));
  const requirePathParams = _.isEmpty(_.get(API_TYPES, `${apiType}.paths.withoutPathParams`));
  const hidePathParams = pathIsEmpty || loadingSupportedApiList || !supportsPathParams;
  const disableRunButton = pathIsEmpty || (_.isEmpty(pathParams) && requirePathParams);
  const hasTriggers = _.get(values, 'triggerDefinitions', []).length > 0;

  const [displayingModal, setDisplayingModal] = useState(false);
  const [clearTriggersModal, setClearTriggersModal] = useState(undefined);
  const closeModal = () => {
    setDisplayingModal(false);
    setClearTriggersModal(undefined);
  };
  const openModal = (prevApiType, selectedApiType, form) => {
    setDisplayingModal(true);
    setClearTriggersModal(renderModal(closeModal, prevApiType, selectedApiType, form));
  };

  return (
    <div>
      <EuiSpacer size={'m'} />

      <FormikComboBox
        name={'uri.api_type'}
        formRow
        rowProps={{
          label: (
            <div>
              <EuiText size={'xs'}>
                <strong>{alertingI18n.Request_type_b6933e0170}</strong>
              </EuiText>
              <EuiText color={'subdued'} size={'xs'}>
                {alertingI18n.specifyRequestTypeHelp}{' '}
                <EuiLink external href={REST_API_REFERENCE} target={'_blank'}>
                  {alertingI18n.learnMore}
                </EuiLink>
              </EuiText>
            </div>
          ),
          isInvalid: isInvalidApiPath,
          error: API_PATH_REQUIRED_PLACEHOLDER_TEXT,
        }}
        inputProps={{
          placeholder: loadingSupportedApiList ? alertingI18n.Loading_API_options_8556a283ff : alertingI18n.Select_an_API_26bac575c7,
          options: supportedApiList,
          onBlur: (e, field, form) => {
            form.setFieldTouched('uri.api_type');
          },
          onChange: (options, field, form) => {
            const selectedApiType = _.get(options, '0.value');
            let changingApiType = true;
            if (selectedApiType !== apiType) {
              const doesNotUsePathParams = _.isEmpty(
                _.get(API_TYPES, `${selectedApiType}.paths.withPathParams`)
              );
              if (doesNotUsePathParams)
                form.setFieldValue('uri.path_params', FORMIK_INITIAL_VALUES.uri.path_params);
              if (hasTriggers && !_.isEmpty(apiType)) {
                changingApiType = false;
                openModal(apiType, selectedApiType, form);
              }
              resetResponse();
              form.setFieldTouched('uri.path_params', false);
            }
            if (changingApiType) setApiType(form, selectedApiType);
          },
          isClearable: false,
          singleSelection: { asPlainText: true },
          selectedOptions: !_.isEmpty(apiType)
            ? [
                {
                  value: _.get(API_TYPES, `${apiType}.type`),
                  label: _.get(API_TYPES, `${apiType}.label`),
                },
              ]
            : undefined,
          isDisabled: loadingSupportedApiList,
          isLoading: loadingSupportedApiList,
          'data-test-subj': 'clusterMetricsApiTypeComboBox',
        }}
      />

      {displayingModal && clearTriggersModal}
      <EuiSpacer size={'l'} />

      {!hidePathParams ? (
        <div>
          <FormikFieldText
            name={'uri.path_params'}
            formRow
            fieldProps={{
              validate: (value, field) =>
                validateApiPathParameter(field, hidePathParams, pathParams, requirePathParams),
            }}
            rowProps={{
              label: (
                <div>
                  <EuiText size={'xs'}>
                    <strong>{alertingI18n.Path_parameters_efe8959f94}</strong>
                    {!requirePathParams && <i> - {alertingI18n.optional} </i>}
                  </EuiText>
                  <EuiText color={'subdued'} size={'xs'}>
                    {alertingFmt.pathParamsHelp(
                      _.lowerCase(_.get(API_TYPES, `${apiType}.label`)) || alertingI18n.selectedApi
                    )}{' '}
                    {!pathIsEmpty && !_.isEmpty(_.get(API_TYPES, `${apiType}.documentation`)) && (
                      <EuiLink
                        external
                        href={_.get(API_TYPES, `${apiType}.documentation`)}
                        target={'_blank'}
                      >
                        {alertingI18n.learnMore}
                      </EuiLink>
                    )}
                  </EuiText>
                </div>
              ),
              style: { maxWidth: '600px' },
              isInvalid: (value, field) =>
                isInvalidApiPathParameter(field, hidePathParams, pathParams, requirePathParams),
              error: (value, field) =>
                validateApiPathParameter(field, hidePathParams, pathParams, requirePathParams),
            }}
            inputProps={{
              placeholder: pathIsEmpty ? EMPTY_PATH_PARAMS_TEXT : getExamplePathParams(apiType),
              fullWidth: true,
              prepend: (
                <EuiText
                  size={'s'}
                  style={{ backgroundColor: 'transparent', paddingRight: !hidePathParams && '0px' }}
                >
                  GET {'/' + _.get(API_TYPES, `${apiType}.prependText`) + '/'}
                </EuiText>
              ),
              append: !_.isEmpty(_.get(API_TYPES, `${apiType}.appendText`)) && (
                <EuiText
                  size={'s'}
                  style={{ backgroundColor: 'transparent', paddingLeft: !hidePathParams && '0px' }}
                >
                  {_.get(API_TYPES, `${apiType}.appendText`)}
                </EuiText>
              ),
              'data-test-subj': 'clusterMetricsParamsFieldText',
            }}
          />

          <EuiSpacer size={'l'} />
        </div>
      ) : null}

      <EuiButton
        disabled={disableRunButton}
        fill={false}
        isLoading={loadingResponse}
        onClick={onRunQuery}
        size={'s'}
        data-test-subj={'clusterMetricsPreviewButton'}
      >
        {alertingI18n.previewQuery}
      </EuiButton>

      <EuiSpacer size={'l'} />

      <EuiCompressedFormRow label={alertingI18n.Response_6e617e4fc9} fullWidth={true}>
        <EuiCodeEditor
          mode={'json'}
          theme={isDarkMode ? 'sense-dark' : 'github'}
          height={'500px'}
          width={'100%'}
          value={pathIsEmpty || loadingResponse ? undefined : response}
          readOnly
          data-test-subj={'clusterMetricsRunResponseBox'}
        />
      </EuiCompressedFormRow>
    </div>
  );
};

export default ClusterMetricsMonitor;
