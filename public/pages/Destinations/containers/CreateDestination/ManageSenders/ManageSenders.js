/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import _ from 'lodash';
import { Formik, FieldArray } from 'formik';
import {
  EuiSmallButton,
  EuiSmallButtonEmpty,
  EuiFlexGroup,
  EuiFlexItem,
  EuiHorizontalRule,
  EuiModal,
  EuiModalHeader,
  EuiModalHeaderTitle,
  EuiModalBody,
  EuiModalFooter,
  EuiOverlayMask,
  EuiSpacer,
} from '@elastic/eui';
import PropTypes from 'prop-types';

import Sender from '../../../components/createDestinations/Email/Sender';
import SenderEmptyPrompt from '../../../components/createDestinations/SenderEmptyPrompt';
import { senderToFormik } from './utils/helpers';
import getSenders from '../EmailSender/utils/helpers';
import { STATE } from '../../../components/createDestinations/Email/utils/constants';
import { ignoreEscape } from '../../../../../utils/helpers';
import { getDataSourceQueryObj } from '../../../../../../public/pages/utils/helpers';
import { alertingI18n, alertingFmt } from '../../../../../utils/alerting_i18n';

const createSenderContext = (senders) => ({
  ctx: {
    senders,
  },
});

const getInitialValues = (senders) =>
  _.isEmpty(senders)
    ? { senders: [] }
    : { senders: senders.map((sender) => senderToFormik(sender)) };

export default class ManageSenders extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      // initialValues is required in Formik v2, and unit test fails without giving it an object
      initialValues: {},
      sendersToDelete: [],
      loadingSenders: true,
      failedSenders: false,
    };
  }

  componentDidMount() {
    const { isEmailAllowed } = this.props;
    // Don't load initial values if Email is disallowed since the API will be blocked
    if (isEmailAllowed) {
      this.loadInitialValues();
    }
  }

  // Reload initial values when modal is no longer visible
  // or when email availability is updated
  componentDidUpdate(prevProps) {
    if (
      (prevProps.isVisible && !this.props.isVisible) ||
      prevProps.isEmailAllowed !== this.props.isEmailAllowed
    ) {
      this.loadInitialValues();
    }
  }

  loadInitialValues = async () => {
    const { httpClient } = this.props;
    this.setState({ loadingSenders: true });

    const senders = await getSenders(httpClient);
    const initialValues = getInitialValues(senders);

    this.setState({
      initialValues,
      sendersToDelete: [],
      loadingSenders: false,
    });
  };

  createSender = async (sender) => {
    const { httpClient, notifications } = this.props;
    const body = {
      name: sender.name,
      email: sender.email,
      host: sender.host,
      port: sender.port,
      method: sender.method,
    };
    try {
      const dataSourceQuery = getDataSourceQueryObj();
      const response = await httpClient.post(`../api/alerting/destinations/email_accounts`, {
        body: JSON.stringify(body),
        query: dataSourceQuery?.query,
      });
      if (!response.ok) {
        this.setState({ failedSenders: true });
        notifications.toasts.addDanger({
          title: alertingFmt.failedToActionNamed('create', 'sender', sender.name),
          text: alertingFmt.reason(response.resp),
        });
      }
    } catch (err) {
      console.error(alertingI18n.Unable_to_create_sender_2b039bf7bc, err);
      this.setState({ failedSenders: true });
      notifications.toasts.addDanger({
        title: alertingFmt.failedToActionNamed('create', 'sender', sender.name),
        text: alertingFmt.reason(err),
      });
    }
  };

  updateSender = async (updatedSender) => {
    const { httpClient, notifications } = this.props;
    const { id, ifSeqNo, ifPrimaryTerm } = updatedSender;
    const body = {
      name: updatedSender.name,
      email: updatedSender.email,
      host: updatedSender.host,
      port: updatedSender.port,
      method: updatedSender.method,
    };
    try {
      const dataSourceQuery = getDataSourceQueryObj()?.query;
      const response = await httpClient.put(`../api/alerting/destinations/email_accounts/${id}`, {
        query: { ifSeqNo, ifPrimaryTerm, dataSourceQuery },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        this.setState({ failedSenders: true });
        notifications.toasts.addDanger({
          title: alertingFmt.failedToActionNamed('update', 'sender', updatedSender.name),
          text: alertingFmt.reason(response.resp),
        });
      }
    } catch (err) {
      console.error(alertingI18n.Unable_to_update_sender_3cea0851cc, err);
      this.setState({ failedSenders: true });
      notifications.toasts.addDanger({
        title: alertingFmt.failedToActionNamed('update', 'sender', updatedSender.name),
        text: alertingFmt.reason(err),
      });
    }
  };

  deleteSender = async (sender) => {
    const { httpClient, notifications } = this.props;
    const { id } = sender;
    try {
      const dataSourceQuery = getDataSourceQueryObj();
      const response = await httpClient.delete(
        `../api/alerting/destinations/email_accounts/${id}`,
        dataSourceQuery
      );
      if (!response.ok) {
        this.setState({ failedSenders: true });
        notifications.toasts.addDanger({
          title: alertingFmt.failedToActionNamed('delete', 'sender', sender.name),
          text: alertingFmt.reason(response.resp),
        });
      }
    } catch (err) {
      console.error(alertingI18n.Unable_to_delete_sender_ae15b1b925, err);
      this.setState({ failedSenders: true });
      notifications.toasts.addDanger({
        title: alertingFmt.failedToActionNamed('delete', 'sender', sender.name),
        text: alertingFmt.reason(err),
      });
    }
  };

  // TODO: Cleanup this function (currently making sequential API calls since each one has 'awaits' on it)
  processSenders = async (values) => {
    const { sendersToDelete } = this.state;
    const { senders } = values;

    // Create or update email senders
    for (const sender of senders) {
      if (sender.state === STATE.CREATED) {
        await this.createSender(sender);
      } else if (sender.state === STATE.UPDATED) {
        await this.updateSender(sender);
      }
    }

    // Delete any removed email senders
    for (const sender of sendersToDelete) {
      await this.deleteSender(sender);
    }

    // If there were no failures, show a success toast
    const { failedSenders } = this.state;
    if (!failedSenders) {
      this.props.notifications.toasts.addSuccess(alertingI18n.Successfully_saved_senders_8f34601a6c);
    }
    this.setState({ failedSenders: false });
  };

  renderSenders = ({ values, arrayHelpers }) => {
    const hasSenders = !_.isEmpty(values.senders);
    return hasSenders ? (
      <div>
        {values.senders.map((sender, index) => (
          <div key={index}>
            <Sender
              sender={sender}
              arrayHelpers={arrayHelpers}
              context={createSenderContext(values.senders)}
              index={index}
              onDelete={() => {
                if (sender.id) {
                  this.setState((prevState) => ({
                    sendersToDelete: [...prevState.sendersToDelete, sender],
                  }));
                }
                arrayHelpers.remove(index);
              }}
            />
            <EuiSpacer className="accordion-separator" />
          </div>
        ))}
      </div>
    ) : (
      <SenderEmptyPrompt />
    );
  };

  hasSendersToProcess = (values) => {
    const { sendersToDelete } = this.state;
    return !_.isEmpty(values.senders) || !_.isEmpty(sendersToDelete);
  };

  render() {
    const { isEmailAllowed, isVisible, onClickCancel, onClickSave } = this.props;
    const { initialValues, loadingSenders } = this.state;
    return isVisible ? (
      <Formik
        initialValues={initialValues}
        onSubmit={(values, formikBag) => {
          this.processSenders(values).then(() => onClickSave());
        }}
        validateOnChange={false}
      >
        {({ values, handleSubmit, isSubmitting }) => (
          <EuiOverlayMask>
            <EuiModal
              className="modal-manage-email"
              maxWidth={1000}
              onClose={ignoreEscape(onClickCancel)}
            >
              <EuiModalHeader>
                <EuiModalHeaderTitle>{alertingI18n.Manage_email_senders_9dfd5de19d}</EuiModalHeaderTitle>
              </EuiModalHeader>

              <EuiHorizontalRule margin="s" />

              <EuiModalBody>
                <FieldArray name="senders" validateOnChange={true}>
                  {(arrayHelpers) =>
                    !isEmailAllowed || loadingSenders ? (
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        {isEmailAllowed ? alertingI18n.Loading_Senders_18f2c66e70 : alertingI18n.Email_is_disallowed_47c6069e22}
                      </div>
                    ) : (
                      this.renderSenders({ values, arrayHelpers })
                    )
                  }
                </FieldArray>
              </EuiModalBody>

              {this.hasSendersToProcess(values) ? (
                <div>
                  <EuiHorizontalRule margin="s" />
                  <EuiModalFooter>
                    <EuiFlexGroup alignItems="center" justifyContent="flexEnd">
                      <EuiFlexItem grow={false}>
                        <EuiSmallButtonEmpty onClick={onClickCancel}>{alertingI18n.Close_bbfa773e5a}</EuiSmallButtonEmpty>
                      </EuiFlexItem>
                    </EuiFlexGroup>
                  </EuiModalFooter>
                </div>
              ) : null}
            </EuiModal>
          </EuiOverlayMask>
        )}
      </Formik>
    ) : null;
  }
}

ManageSenders.propTypes = {
  httpClient: PropTypes.object.isRequired,
  isEmailAllowed: PropTypes.bool,
  isVisible: PropTypes.bool,
  onClickCancel: PropTypes.func,
  onClickSave: PropTypes.func,
  notifications: PropTypes.object.isRequired,
};

ManageSenders.defaultProps = {
  isEmailAllowed: false,
  isVisible: false,
};
