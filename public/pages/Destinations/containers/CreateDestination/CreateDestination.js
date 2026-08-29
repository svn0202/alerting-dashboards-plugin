/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';
import { Formik } from 'formik';
import {
  EuiSpacer,
  EuiTitle,
  EuiFlexGroup,
  EuiFlexItem,
  EuiSmallButton,
  EuiSmallButtonEmpty,
} from '@elastic/eui';
import ContentPanel from '../../../../components/ContentPanel';
import { hasError, isInvalid, required } from '../../../../utils/validate';
import { FormikFieldText, FormikSelect } from '../../../../components/FormControls';
import SubHeader from '../../../../components/SubHeader';
import { formikInitialValues } from './utils/constants';
import { DESTINATION_OPTIONS, DESTINATION_TYPE } from '../../utils/constants';
import { validateDestinationName, validateDestinationType } from './utils/validations';
import { formikToDestination } from './utils/formikToDestination';
import { destinationToFormik } from './utils/destinationToFormik';
import { Webhook, CustomWebhook, Email } from '../../components/createDestinations';
import { SubmitErrorHandler } from '../../../../utils/SubmitErrorHandler';
import { getAllowList } from '../../utils/helpers';
import { backendErrorNotification } from '../../../../utils/helpers';
import { getDataSourceQueryObj } from '../../../utils/helpers';
import { alertingI18n, alertingFmt } from '../../../../utils/alerting_i18n';

const destinationType = {
  [DESTINATION_TYPE.SLACK]: (props) => <Webhook {...props} />,
  [DESTINATION_TYPE.CHIME]: (props) => <Webhook {...props} />,
  [DESTINATION_TYPE.CUSTOM_HOOK]: (props) => <CustomWebhook {...props} />,
  [DESTINATION_TYPE.EMAIL]: (props) => <Email {...props} />,
};

class CreateDestination extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      initialValues: formikInitialValues,
      allowList: [],
    };
  }

  async componentDidMount() {
    const { httpClient, location, edit, history } = this.props;

    const allowList = await getAllowList(httpClient);
    this.setState({ allowList });

    let ifSeqNo, ifPrimaryTerm;
    if (edit) {
      // In case user is refreshing in edit mode , redirect them to the destination page.
      // TODO:: Ideally this should fetch the destination from OpenSearch and fill in value
      const destinationToEdit = _.get(location, 'state.destinationToEdit', null);
      if (destinationToEdit) {
        const initialValues = { ...(await destinationToFormik(httpClient, destinationToEdit)) };
        ifSeqNo = destinationToEdit.ifSeqNo;
        ifPrimaryTerm = destinationToEdit.ifPrimaryTerm;
        this.setState({
          initialValues,
          ifSeqNo,
          ifPrimaryTerm,
        });
      } else {
        history.push('/destinations');
      }
    }
  }

  getAllowedDestinationOptions() {
    const { allowList } = this.state;
    return DESTINATION_OPTIONS.filter((option) => allowList.includes(option.value));
  }

  getDestination = async (destinationId) => {
    const { httpClient, history, notifications } = this.props;
    try {
      const dataSourceQuery = getDataSourceQueryObj();
      const resp = await httpClient.get(
        `../api/alerting/destinations/${destinationId}`,
        dataSourceQuery
      );
      if (resp.ok) {
        const ifSeqNo = _.get(resp, 'ifSeqNo');
        const ifPrimaryTerm = _.get(resp, 'ifPrimaryTerm');
        this.setState({
          ifSeqNo,
          ifPrimaryTerm,
        });
      } else {
        // Handle error, show message in case of 404
        backendErrorNotification(notifications, 'get', 'destination', resp.resp);
        history.push(`/destinations`);
      }
    } catch (e) {
      console.log(alertingI18n.Unable_to_get_the_data_539f0586af);
    }
  };

  handleUpdate = async (requestData, { setSubmitting }) => {
    const {
      httpClient,
      match: {
        params: { destinationId },
      },
      history,
      notifications,
    } = this.props;
    const { ifSeqNo, ifPrimaryTerm } = this.state;
    try {
      const dataSourceQuery = getDataSourceQueryObj()?.query;
      const resp = await httpClient.put(`../api/alerting/destinations/${destinationId}`, {
        query: { ifSeqNo, ifPrimaryTerm, dataSourceQuery },
        body: JSON.stringify(requestData),
      });
      if (resp.ok) {
        history.push(`/destinations`);
      } else {
        backendErrorNotification(notifications, 'update', 'destination', resp.resp);
        // Handles stale Destination data.
        setSubmitting(false);
        this.getDestination(destinationId);
      }
    } catch (e) {
      console.log(alertingI18n.Unable_to_update_destination_9d421d1353, e);
      setSubmitting(false);
    }
  };

  handleCreate = async (requestData, { setSubmitting }) => {
    const { httpClient, history, notifications } = this.props;
    try {
      const dataSourceQuery = getDataSourceQueryObj();
      const resp = await httpClient.post('../api/alerting/destinations', {
        body: JSON.stringify(requestData),
        query: dataSourceQuery?.query,
      });
      setSubmitting(false);
      if (resp.ok) {
        history.push(`/destinations`);
      } else {
        backendErrorNotification(notifications, 'create', 'destination', resp.resp);
      }
    } catch (e) {
      setSubmitting(false);
      console.error(alertingI18n.Unable_to_create_destination_5595a5614c, e);
    }
  };
  // Handle Submit
  handleSubmit = (values, formikBag) => {
    const destinationRequest = formikToDestination(values);
    if (this.props.edit) {
      this.handleUpdate(destinationRequest, formikBag);
    } else {
      this.handleCreate(destinationRequest, formikBag);
    }
  };

  handleCancel = () => {
    const { edit, history } = this.props;
    if (edit) {
      history.goBack();
    } else {
      history.push('/destinations');
    }
  };

  render() {
    const { edit, httpClient, location, notifications } = this.props;
    const { initialValues } = this.state;
    return (
      <div style={{ padding: '25px 50px' }}>
        <Formik
          initialValues={initialValues}
          enableReinitialize={true}
          validateOnChange={false}
          onSubmit={this.handleSubmit}
        >
          {({ values, handleSubmit, isSubmitting, errors, isValid }) => (
            <Fragment>
              <EuiTitle size="l">
                <h1>{edit ? alertingI18n.View_69bd4ef9fb : 'Add'} destination</h1>
              </EuiTitle>
              <EuiSpacer size="m" />
              <ContentPanel title={alertingI18n.destination} titleSize="s" bodyStyles={{ padding: 'initial' }}>
                <div style={{ padding: '0px 10px' }}>
                  <FormikFieldText
                    name="name"
                    formRow
                    fieldProps={{
                      validate: validateDestinationName(
                        httpClient,
                        _.get(location, 'state.destinationToEdit')
                      ),
                    }}
                    rowProps={{
                      label: alertingI18n.Name_709a23220f,
                      helpText: alertingI18n.Specify_a_name_of_the_destination_5812bb16d2,
                      style: { paddingLeft: '10px' },
                      isInvalid,
                      error: hasError,
                    }}
                    inputProps={{
                      isInvalid,
                      /* To reduce the frequency of search request,
                      the comprehension 'validateDestinationName()' is only called onBlur,
                      but we enable the basic 'required()' validation onChange for good user experience.*/
                      onChange: (e, field, form) => {
                        field.onChange(e);
                        form.setFieldError('name', required(e.target.value));
                      },
                      disabled: true,
                    }}
                  />
                  <FormikSelect
                    name="type"
                    formRow
                    fieldProps={{
                      validate: validateDestinationType(httpClient, notifications),
                    }}
                    rowProps={{
                      label: alertingI18n.Type_3deb745651,
                      style: { paddingLeft: '10px' },
                      isInvalid,
                      error: hasError,
                    }}
                    inputProps={{
                      disabled: true,
                      options: this.getAllowedDestinationOptions(),
                      isInvalid,
                    }}
                  />
                  <EuiSpacer size="m" />
                  <SubHeader title={<h4>{alertingI18n.Settings_c7f73bb54d}</h4>} description={''} />
                  <EuiSpacer size="m" />
                  {destinationType[values.type]({
                    httpClient,
                    values,
                    type: values.type,
                    notifications,
                  })}
                </div>
                <EuiSpacer size="m" />
              </ContentPanel>
              <EuiSpacer />
              <EuiFlexGroup alignItems="center" justifyContent="flexEnd">
                <EuiFlexItem grow={false}>
                  <EuiSmallButtonEmpty onClick={this.handleCancel}>{alertingI18n.Close_bbfa773e5a}</EuiSmallButtonEmpty>
                </EuiFlexItem>
              </EuiFlexGroup>
              <SubmitErrorHandler
                errors={errors}
                isSubmitting={isSubmitting}
                isValid={isValid}
                onSubmitError={() =>
                  this.props.notifications.toasts.addDanger({
                    title: alertingFmt.failedToActionObject(edit ? 'update' : 'create', 'destination'),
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

CreateDestination.propTypes = {
  edit: PropTypes.bool,
  httpClient: PropTypes.object.isRequired,
  location: PropTypes.object.isRequired,
  match: PropTypes.object.isRequired,
  notifications: PropTypes.object.isRequired,
};

CreateDestination.defaultProps = {
  edit: false,
};
export default CreateDestination;
