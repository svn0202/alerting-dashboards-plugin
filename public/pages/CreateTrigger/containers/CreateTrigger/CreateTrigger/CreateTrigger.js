/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, Fragment } from 'react';
import _ from 'lodash';
import moment from 'moment-timezone';
import { Formik, FieldArray } from 'formik';
import {
  EuiSmallButton,
  EuiSmallButtonEmpty,
  EuiCallOut,
  EuiFlexGroup,
  EuiFlexItem,
  EuiLink,
  EuiSpacer,
  EuiTitle,
} from '@elastic/eui';
import 'brace/theme/github';
import 'brace/mode/json';
import 'brace/mode/plain_text';
import 'brace/snippets/javascript';
import 'brace/ext/language_tools';
import ConfigureActions from '../../ConfigureActions';
import DefineTrigger from '../../DefineTrigger';
import monitorToFormik from '../../../../CreateMonitor/containers/CreateMonitor/utils/monitorToFormik';
import { buildRequest } from '../../../../CreateMonitor/containers/DefineMonitor/utils/searchRequests';
import { formikToTrigger, formikToTriggerUiMetadata } from '../utils/formikToTrigger';
import { triggerToFormik } from '../utils/triggerToFormik';
import { FORMIK_INITIAL_TRIGGER_VALUES, TRIGGER_TYPE } from '../utils/constants';
import { SEARCH_TYPE } from '../../../../../utils/constants';
import { SubmitErrorHandler } from '../../../../../utils/SubmitErrorHandler';
import { backendErrorNotification } from '../../../../../utils/helpers';
import DefineBucketLevelTrigger from '../../DefineBucketLevelTrigger';
import { getPathsPerDataType } from '../../../../CreateMonitor/containers/DefineMonitor/utils/mappings';
import { MONITOR_TYPE } from '../../../../../utils/constants';
import { buildClusterMetricsRequest } from '../../../../CreateMonitor/components/ClusterMetricsMonitor/utils/clusterMetricsMonitorHelpers';
import { getTimeZone } from '../../../utils/helper';
import { getDataSourceQueryObj } from '../../../../utils/helpers';
import { alertingI18n, alertingFmt } from '../../../../../utils/alerting_i18n';

export const DEFAULT_CLOSED_STATES = {
  WHEN: false,
  OF_FIELD: false,
  THRESHOLD: false,
  OVER: false,
  FOR_THE_LAST: false,
  WHERE: false,
};

export default class CreateTrigger extends Component {
  constructor(props) {
    super(props);

    const useTriggerToFormik = this.props.edit && this.props.triggerToEdit;
    const initialValues = useTriggerToFormik
      ? triggerToFormik(this.props.triggerToEdit, this.props.monitor)
      : _.cloneDeep(FORMIK_INITIAL_TRIGGER_VALUES);

    this.state = {
      triggerResponse: null,
      executeResponse: null,
      initialValues,
      dataTypes: {},
      openedStates: DEFAULT_CLOSED_STATES,
      madeChanges: false,
    };
  }

  componentDidMount() {
    this.onRunExecute();
    this.onQueryMappings();
  }

  componentWillUnmount() {
    this.props.setFlyout(null);
  }

  onCreate = (trigger, triggerMetadata, { setSubmitting, setErrors }) => {
    const { monitor, updateMonitor, onCloseTrigger } = this.props;
    const { ui_metadata: uiMetadata, triggers } = monitor;
    const updatedTriggers = [trigger].concat(triggers);
    const updatedUiMetadata = {
      ...uiMetadata,
      triggers: { ...uiMetadata.triggers, ...triggerMetadata },
    };
    const actionKeywords = ['create', 'trigger'];
    updateMonitor({ triggers: updatedTriggers, ui_metadata: updatedUiMetadata }, actionKeywords)
      .then((res) => {
        setSubmitting(false);
        if (res.ok) {
          onCloseTrigger();
        }
      })
      .catch((err) => {
        console.error(err);
        setSubmitting(false);
        // TODO: setErrors
      });
  };

  onEdit = (trigger, triggerMetadata, { setSubmitting, setErrors }) => {
    const { monitor, updateMonitor, onCloseTrigger, triggerToEdit } = this.props;
    const { ui_metadata: uiMetadata = {}, triggers, monitor_type } = monitor;
    const triggerType =
      monitor_type === MONITOR_TYPE.BUCKET_LEVEL
        ? TRIGGER_TYPE.BUCKET_LEVEL
        : TRIGGER_TYPE.QUERY_LEVEL;
    const { name } = triggerToEdit[triggerType];
    const updatedTriggersMetadata = _.cloneDeep(uiMetadata.triggers || {});
    delete updatedTriggersMetadata[name];
    const updatedUiMetadata = {
      ...uiMetadata,
      triggers: { ...updatedTriggersMetadata, ...triggerMetadata },
    };

    const findTriggerName = (element) => element[triggerType].name;

    const indexToUpdate = _.findIndex(triggers, findTriggerName);
    const updatedTriggers = triggers.slice();
    updatedTriggers.splice(indexToUpdate, 1, trigger);
    const actionKeywords = ['update', 'trigger'];
    updateMonitor({ triggers: updatedTriggers, ui_metadata: updatedUiMetadata }, actionKeywords)
      .then((res) => {
        setSubmitting(false);
        if (res.ok) {
          onCloseTrigger();
        }
      })
      .catch((err) => {
        console.error(err);
        setSubmitting(false);
        // TODO: setErrors
      });
  };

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
        _.set(monitorToExecute, 'inputs[0].search', searchRequest);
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

  renderSuccessCallOut = () => {
    const { monitor, showSuccessCallOut, onCloseTrigger } = this.props;
    if (showSuccessCallOut) {
      return (
        <Fragment>
          <EuiCallOut
            title={
              <span>
                {alertingFmt.monitorCreatedAddTrigger(monitor.name)}{' '}
                <EuiLink style={{ textDecoration: 'underline' }} onClick={onCloseTrigger}>
                  {alertingI18n.cancelLower}
                </EuiLink>{' '}
                {alertingI18n.toViewMonitor}
              </span>
            }
            color="success"
            iconType="alert"
            size="s"
          />
          <EuiSpacer size="s" />
        </Fragment>
      );
    }
    return null;
  };

  onSubmit = (values, formikBag) => {
    const monitorUiMetadata = _.get(this.props.monitor, 'ui_metadata', {});
    const trigger = formikToTrigger(values, monitorUiMetadata);
    const triggerMetadata = formikToTriggerUiMetadata(values, monitorUiMetadata);
    if (this.props.edit) this.onEdit(trigger, triggerMetadata, formikBag);
    else this.onCreate(trigger, triggerMetadata, formikBag);
  };

  getTriggerContext = (executeResponse, monitor, values) => ({
    periodStart: moment
      .utc(_.get(executeResponse, 'period_start', Date.now()))
      .tz(getTimeZone())
      .format(),
    periodEnd: moment
      .utc(_.get(executeResponse, 'period_end', Date.now()))
      .tz(getTimeZone())
      .format(),
    results: [_.get(executeResponse, 'input_results.results[0]')].filter((result) => !!result),
    trigger: formikToTrigger(values, _.get(this.props.monitor, 'ui_metadata', {})),
    alert: null,
    error: null,
    monitor: monitor,
  });

  openExpression = (expression) => {
    this.setState({
      openedStates: {
        ...DEFAULT_CLOSED_STATES,
        [expression]: true,
      },
    });
  };

  closeExpression = (expression) => {
    const { madeChanges, openedStates } = this.state;
    if (madeChanges && openedStates[expression]) {
      // if made changes and close expression that was currently open => run query

      // TODO: Re-enable once we have implementation to support
      //  rendering visual graphs for bucket-level triggers.
      // this.props.onRunQuery();

      this.setState({ madeChanges: false });
    }
    this.setState({ openedStates: { ...openedStates, [expression]: false } });
  };

  onMadeChanges = () => {
    this.setState({ madeChanges: true });
  };

  getExpressionProps = () => ({
    openedStates: this.state.openedStates,
    closeExpression: this.closeExpression,
    openExpression: this.openExpression,
    onMadeChanges: this.onMadeChanges,
  });

  async queryMappings(index) {
    if (!index.length) {
      return {};
    }

    try {
      const dataSourceQuery = getDataSourceQueryObj();
      const response = await this.props.httpClient.post('../api/alerting/_mappings', {
        body: JSON.stringify({ index }),
        query: dataSourceQuery?.query,
      });
      if (response.ok) {
        return response.resp;
      }
      return {};
    } catch (err) {
      throw err;
    }
  }

  async onQueryMappings() {
    const indices = this.props.monitor.inputs[0].search?.indices || [];
    try {
      const mappings = await this.queryMappings(indices);
      const dataTypes = getPathsPerDataType(mappings);
      this.setState({ dataTypes });
    } catch (err) {
      console.error(alertingI18n.There_was_an_error_getting_mappings_for__936ad40273, err);
    }
  }

  render() {
    const {
      monitor,
      onCloseTrigger,
      setFlyout,
      edit,
      httpClient,
      notifications,
      notificationService,
      plugins,
    } = this.props;
    const { dataTypes, initialValues, executeResponse } = this.state;
    const isBucketLevelMonitor = _.get(monitor, 'monitor_type') === MONITOR_TYPE.BUCKET_LEVEL;

    return (
      <div style={{ padding: '25px 50px' }}>
        {this.renderSuccessCallOut()}
        <Formik initialValues={initialValues} onSubmit={this.onSubmit} validateOnChange={false}>
          {({ values, handleSubmit, isSubmitting, errors, isValid }) => (
            <Fragment>
              <EuiTitle size="l">
                <h1>{edit ? alertingI18n.Edit_trigger_a1b2c3d4e5 : alertingI18n.Create_trigger_e8ac3a805f}</h1>
              </EuiTitle>
              <EuiSpacer />
              {isBucketLevelMonitor ? (
                <FieldArray name={'triggerConditions'} validateOnChange={true}>
                  {(arrayHelpers) => (
                    <DefineBucketLevelTrigger
                      arrayHelpers={arrayHelpers}
                      context={this.getTriggerContext(executeResponse, monitor, values)}
                      executeResponse={executeResponse}
                      monitor={monitor}
                      monitorValues={monitorToFormik(monitor)}
                      onRun={this.onRunExecute}
                      setFlyout={setFlyout}
                      triggers={monitor.triggers}
                      triggerValues={values}
                      isDarkMode={this.props.isDarkMode}
                      openedStates={this.state.openedStates}
                      closeExpression={this.closeExpression}
                      openExpression={this.openExpression}
                      onMadeChanges={this.onMadeChanges}
                      dataTypes={dataTypes}
                      notificationService={notificationService}
                      plugins={plugins}
                    />
                  )}
                </FieldArray>
              ) : (
                <DefineTrigger
                  context={this.getTriggerContext(executeResponse, monitor, values)}
                  executeResponse={executeResponse}
                  monitorValues={monitorToFormik(monitor)}
                  onRun={this.onRunExecute}
                  setFlyout={setFlyout}
                  triggers={monitor.triggers}
                  triggerValues={values}
                  isDarkMode={this.props.isDarkMode}
                  notificationService={notificationService}
                  plugins={plugins}
                />
              )}
              <EuiSpacer />
              <FieldArray name="actions" validateOnChange={true}>
                {(arrayHelpers) => (
                  <ConfigureActions
                    arrayHelpers={arrayHelpers}
                    context={this.getTriggerContext(executeResponse, monitor, values)}
                    httpClient={httpClient}
                    setFlyout={setFlyout}
                    values={values}
                    notifications={notifications}
                    notificationService={notificationService}
                    plugins={plugins}
                  />
                )}
              </FieldArray>
              <EuiSpacer />
              <EuiFlexGroup alignItems="center" justifyContent="flexEnd">
                <EuiFlexItem grow={false}>
                  <EuiSmallButtonEmpty onClick={onCloseTrigger}>{alertingI18n.Cancel_77dfd2135f}</EuiSmallButtonEmpty>
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                  <EuiSmallButton onClick={handleSubmit} isLoading={isSubmitting} fill>
                    {edit ? alertingI18n.update : alertingI18n.Create_6e157c5da4}
                  </EuiSmallButton>
                </EuiFlexItem>
              </EuiFlexGroup>
              <SubmitErrorHandler
                errors={errors}
                isSubmitting={isSubmitting}
                isValid={isValid}
                onSubmitError={() =>
                  this.props.notifications.toasts.addDanger({
                    title: alertingFmt.failedToActionObject(edit ? 'update' : 'create', 'trigger'),
                    text: alertingI18n.Fix_all_highlighted_error_s_before_conti_74d4d3dbc8,
                  })
                }
              />
            </Fragment>
          )}
        </Formik>
      </div>
    );
  }
}
