/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component } from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';
import {
  EuiAccordion,
  EuiButton,
  EuiCallOut,
  EuiSpacer,
  EuiText,
  EuiTitle,
  EuiFlexGroup,
  EuiFlexItem,
} from '@elastic/eui';
import 'brace/mode/plain_text';
import { FormikFieldText, FormikSelect } from '../../../../components/FormControls';
import { isInvalid, hasError } from '../../../../utils/validate';
import TriggerQuery from '../../components/TriggerQuery';
import TriggerGraph from '../../components/TriggerGraph';
import { validateTriggerName } from './utils/validation';
import { OS_NOTIFICATION_PLUGIN, SEARCH_TYPE, SEVERITY_OPTIONS } from '../../../../utils/constants';
import { AnomalyDetectorTrigger } from './AnomalyDetectorTrigger';
import { TRIGGER_TYPE } from '../CreateTrigger/utils/constants';
import { FieldArray } from 'formik';
import ConfigureActions from '../ConfigureActions';
import monitorToFormik from '../../../CreateMonitor/containers/CreateMonitor/utils/monitorToFormik';
import { buildRequest } from '../../../CreateMonitor/containers/DefineMonitor/utils/searchRequests';
import { backendErrorNotification } from '../../../../utils/helpers';
import {
  buildClusterMetricsRequest,
  canExecuteClusterMetricsMonitor,
} from '../../../CreateMonitor/components/ClusterMetricsMonitor/utils/clusterMetricsMonitorHelpers';
import { DEFAULT_TRIGGER_NAME } from '../../utils/constants';
import MinimalAccordion from '../../../../components/FeatureAnywhereContextMenu/MinimalAccordion';
import { getTriggerContext } from '../../utils/helper';
import { getDataSourceQueryObj } from '../../../utils/helpers';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const defaultRowProps = {
  label: alertingI18n.Trigger_name_04922bb199,
  // helpText: `Trigger names must be unique. Names can only contain letters, numbers, and special characters.`,
  style: { paddingLeft: '10px' },
  isInvalid,
  error: hasError,
};

const defaultInputProps = { isInvalid };

const selectFieldProps = {
  validate: () => {},
};

const selectRowProps = {
  label: alertingI18n.Severity_level_51858535ec,
  // helpText: `Severity levels help you organize your triggers and actions. A trigger with a high severity level might page a specific individual, whereas a trigger with a low severity level might email a list.`,
  style: { paddingLeft: '10px', marginTop: '0px' },
  isInvalid,
  error: hasError,
};

const triggerOptions = [
  { value: TRIGGER_TYPE.AD, text: alertingI18n.Anomaly_detector_grade_and_confidence_1b0d31dca1 },
  { value: TRIGGER_TYPE.ALERT_TRIGGER, text: alertingI18n.Extraction_query_response_f9696761a7 },
];

const selectInputProps = {
  options: SEVERITY_OPTIONS,
};

const propTypes = {
  executeResponse: PropTypes.object,
  monitorValues: PropTypes.object.isRequired,
  onRun: PropTypes.func.isRequired,
  setFlyout: PropTypes.func.isRequired,
  triggers: PropTypes.arrayOf(PropTypes.object).isRequired,
  triggerValues: PropTypes.object.isRequired,
  isDarkMode: PropTypes.bool.isRequired,
  flyoutMode: PropTypes.string,
  submitCount: PropTypes.number,
};

const defaultProps = {
  flyoutMode: null,
};

class DefineTrigger extends Component {
  constructor(props) {
    super(props);
    this.state = {
      OuterAccordion: props.flyoutMode ? ({ children }) => <>{children}</> : EuiAccordion,
      currentSubmitCount: 0,
      accordionsOpen: {},
    };
  }

  // TODO query-level monitor trigger graph only get the input
  //  when this component mount (new trigger added)
  //  see how to subscribe the formik related value change
  componentDidMount() {
    const {
      monitorValues: { searchType, uri },
    } = this.props;
    switch (searchType) {
      case SEARCH_TYPE.CLUSTER_METRICS:
        if (canExecuteClusterMetricsMonitor(uri)) this.onRunExecute();
        break;
      default:
        this.onRunExecute();
    }
  }

  onRunExecute = (triggers = []) => {
    const { httpClient, monitor, notifications } = this.props;
    const formikValues = monitorToFormik(monitor);
    const searchType = formikValues.searchType;
    const monitorToExecute = _.cloneDeep(monitor);
    _.set(monitorToExecute, 'triggers', triggers);

    switch (searchType) {
      case SEARCH_TYPE.QUERY:
      case SEARCH_TYPE.GRAPH:
        const searchRequest = buildRequest(formikValues);
        _.set(monitorToExecute, 'inputs[0]', searchRequest);
        break;
      case SEARCH_TYPE.AD:
        break;
      case SEARCH_TYPE.CLUSTER_METRICS:
        const clusterMetricsRequest = buildClusterMetricsRequest(formikValues);
        _.set(monitorToExecute, 'inputs[0].uri', clusterMetricsRequest);
        break;
      default:
        console.log(`Unsupported searchType found: ${JSON.stringify(searchType)}`, searchType);
    }

    const dataSourceQuery = getDataSourceQueryObj();
    httpClient
      .post('../api/alerting/monitors/_execute', {
        body: JSON.stringify(monitorToExecute),
        query: dataSourceQuery?.query,
      })
      .then((resp) => {
        if (resp.ok) {
          this.setState({ executeResponse: resp.resp });
        } else {
          // TODO: need a notification system to show errors or banners at top
          console.error('err:', resp);
          backendErrorNotification(notifications, 'run', 'trigger', resp.resp);
        }
      })
      .catch((err) => {
        console.log('err:', err);
      });
  };

  onAccordionToggle = (key) => {
    const accordionsOpen = { ...this.state.accordionsOpen };
    accordionsOpen[key] = !accordionsOpen[key];
    this.setState({ accordionsOpen, currentSubmitCount: this.props.submitCount });
  };

  render() {
    const { OuterAccordion, accordionsOpen, currentSubmitCount } = this.state;
    const {
      edit,
      triggerArrayHelpers,
      monitor,
      monitorValues,
      onRun,
      setFlyout,
      triggers,
      triggerValues,
      isDarkMode,
      triggerIndex,
      httpClient,
      notifications,
      notificationService,
      plugins,
      flyoutMode,
      submitCount,
      errors,
    } = this.props;
    const hasNotificationPlugin = plugins.indexOf(OS_NOTIFICATION_PLUGIN) !== -1;
    const executeResponse = _.get(this.state, 'executeResponse', this.props.executeResponse);
    const context = getTriggerContext(executeResponse, monitor, triggerValues, triggerIndex);
    const fieldPath = triggerIndex !== undefined ? `triggerDefinitions[${triggerIndex}].` : '';
    const isGraph = _.get(monitorValues, 'searchType') === SEARCH_TYPE.GRAPH;
    const isAd = _.get(monitorValues, 'searchType') === SEARCH_TYPE.AD;
    const detectorId = _.get(monitorValues, 'detectorId');
    const response = _.get(executeResponse, 'input_results.results[0]');
    const error = _.get(executeResponse, 'error') || _.get(executeResponse, 'input_results.error');
    const thresholdEnum = _.get(triggerValues, `${fieldPath}thresholdEnum`);
    const thresholdValue = _.get(triggerValues, `${fieldPath}thresholdValue`);
    const adTriggerType = _.get(triggerValues, `${fieldPath}anomalyDetector.triggerType`);
    const triggerName = _.get(triggerValues, `${fieldPath}name`, DEFAULT_TRIGGER_NAME);

    if (flyoutMode && submitCount > currentSubmitCount) {
      accordionsOpen.triggerCondition =
        accordionsOpen?.metrics ||
        (errors.triggerDefinitions?.[triggerIndex] &&
          'name' in errors.triggerDefinitions?.[triggerIndex]);
    }

    let triggerContent = (
      <TriggerQuery
        context={context}
        error={error}
        executeResponse={executeResponse}
        onRun={_.isEmpty(fieldPath) ? onRun : this.onRunExecute}
        response={response}
        setFlyout={setFlyout}
        triggerValues={triggerValues}
        isDarkMode={isDarkMode}
        fieldPath={fieldPath}
        isAd={isAd}
      />
    );
    if (isAd && adTriggerType === TRIGGER_TYPE.AD) {
      const adValues = _.get(triggerValues, `${fieldPath}anomalyDetector`);
      triggerContent = (
        <AnomalyDetectorTrigger
          detectorId={detectorId}
          adValues={adValues}
          fieldPath={fieldPath}
          flyoutMode={flyoutMode}
        />
      );
    }
    if (isGraph) {
      triggerContent = (
        <TriggerGraph
          monitorValues={monitorValues}
          response={response}
          thresholdEnum={thresholdEnum}
          thresholdValue={thresholdValue}
          fieldPath={fieldPath}
          flyoutMode={flyoutMode}
        />
      );
    }
    const nameField = (
      <FormikFieldText
        name={`${fieldPath}name`}
        fieldProps={{
          validate: (val) =>
            validateTriggerName(triggerValues?.triggerDefinitions, triggerIndex, flyoutMode)(val),
        }}
        formRow
        rowProps={{ ...defaultRowProps, ...(flyoutMode ? { style: {} } : {}) }}
        inputProps={defaultInputProps}
      />
    );
    const severityField = (
      <FormikSelect
        name={`${fieldPath}severity`}
        formRow
        fieldProps={selectFieldProps}
        rowProps={{ ...selectRowProps, ...(flyoutMode ? { style: {} } : {}) }}
        inputProps={selectInputProps}
      />
    );

    return (
      <OuterAccordion
        id={triggerName}
        buttonContent={
          <EuiTitle size={'s'} data-test-subj={`${fieldPath}_triggerAccordion`}>
            <h1>{_.isEmpty(triggerName) ? DEFAULT_TRIGGER_NAME : triggerName}</h1>
          </EuiTitle>
        }
        initialIsOpen={edit ? false : triggerIndex === 0}
        extraAction={
          <EuiButton
            color={'danger'}
            onClick={() => {
              triggerArrayHelpers.remove(triggerIndex);
            }}
            size={'s'}
          >
            {alertingI18n.removeTrigger}
          </EuiButton>
        }
        style={{ paddingBottom: '15px', paddingTop: '10px' }}
      >
        <div style={flyoutMode ? {} : { padding: '0px 20px', paddingTop: '20px' }}>
          {flyoutMode && (
            <>
              <EuiTitle size="xs">
                <h5>{alertingI18n.Trigger_details_146ab945e5}</h5>
              </EuiTitle>
              <EuiSpacer size="m" />
              <MinimalAccordion
                {...{
                  title: alertingI18n.Trigger_condition_2a9d27bb33,
                  id: 'metric-expression__trigger-condition',
                  isOpen: accordionsOpen.triggerCondition ?? true,
                  onToggle: () => this.onAccordionToggle('triggerCondition'),
                }}
              >
                <EuiFlexGroup gutterSize="m">
                  {/*Change this to <EuiFlexItem grow style={{ maxWidth: 400 }}> since max eui row input is 400px*/}
                  <EuiFlexItem grow style={{ width: 150 }}>
                    {nameField}
                  </EuiFlexItem>
                  <EuiFlexItem grow={false} style={{ width: 150 }}>
                    {severityField}
                  </EuiFlexItem>
                </EuiFlexGroup>
                <EuiSpacer size="m" />
                {triggerContent}
              </MinimalAccordion>
            </>
          )}
          {!flyoutMode && (
            <>
              {nameField}
              <EuiSpacer size={'m'} />
              {severityField}
              <EuiSpacer size={'m'} />
            </>
          )}

          {!flyoutMode && isAd ? (
            <div style={{ paddingLeft: '10px', marginTop: '0px' }}>
              <EuiText size={'xs'} style={{ paddingBottom: '0px', marginBottom: '0px' }}>
                <h4>{alertingI18n.Trigger_type_a8b3dc9890}</h4>
              </EuiText>
              <EuiText color={'subdued'} size={'xs'} style={{ paddingBottom: '5px' }}>
                {alertingI18n.defineAnomalyTriggerType}
              </EuiText>
              <FormikSelect
                name={`${fieldPath}anomalyDetector.triggerType`}
                formRow
                rowProps={{ style: { paddingTop: '0px', marginTop: '0px', width: '390px' } }}
                inputProps={{ options: triggerOptions }}
              />
              <EuiSpacer size={'m'} />
            </div>
          ) : null}

          {!flyoutMode && triggerContent}

          {!flyoutMode && <EuiSpacer size={'l'} />}

          {flyoutMode && (
            <>
              <EuiSpacer size="l" />
              <EuiTitle size="xs">
                <h5>{alertingI18n.notifications}</h5>
              </EuiTitle>
              <EuiSpacer size="m" />
            </>
          )}
          {((flyoutMode && hasNotificationPlugin) || !flyoutMode) && (
            <FieldArray name={`${fieldPath}actions`} validateOnChange={true}>
              {(arrayHelpers) => (
                <ConfigureActions
                  arrayHelpers={arrayHelpers}
                  context={context}
                  httpClient={httpClient}
                  setFlyout={setFlyout}
                  values={triggerValues}
                  notifications={notifications}
                  fieldPath={fieldPath}
                  triggerIndex={triggerIndex}
                  notificationService={notificationService}
                  plugins={plugins}
                  flyoutMode={flyoutMode}
                  submitCount={submitCount}
                  errors={errors}
                />
              )}
            </FieldArray>
          )}
          {flyoutMode && !hasNotificationPlugin && (
            <div>
              <EuiCallOut title={alertingI18n.The_Notifications_plugin_is_not_installe_e3c360cb4d} color="warning">
            <p>
              {alertingI18n.alertsStillAppearOnVis}
            </p>
              </EuiCallOut>
              <EuiSpacer size="m" />
            </div>
          )}
        </div>
      </OuterAccordion>
    );
  }
}

DefineTrigger.propTypes = propTypes;
DefineTrigger.defaultProps = defaultProps;

export default DefineTrigger;
