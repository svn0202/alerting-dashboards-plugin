/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import _ from 'lodash';
import { Formik, FieldArray } from 'formik';
import {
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

import EmailGroup from '../../../components/createDestinations/Email/EmailGroup';
import EmailGroupEmptyPrompt from '../../../components/createDestinations/EmailGroupEmptyPrompt';
import { emailGroupToFormik } from './utils/helpers';
import getEmailGroups from '../EmailRecipients/utils/helpers';
import { STATE } from '../../../components/createDestinations/Email/utils/constants';
import { ignoreEscape } from '../../../../../utils/helpers';
import { getDataSourceQueryObj } from '../../../../utils/helpers';
import { alertingI18n, alertingFmt } from '../../../../../utils/alerting_i18n';

const createEmailGroupContext = (emailGroups) => ({
  ctx: {
    emailGroups,
  },
});

const getInitialValues = (emailGroups) =>
  _.isEmpty(emailGroups)
    ? { emailGroups: [] }
    : { emailGroups: emailGroups.map((emailGroup) => emailGroupToFormik(emailGroup)) };

const getEmailOptions = (emailGroups) => {
  if (_.isEmpty(emailGroups)) return [];

  // Get emails from email groups
  const nestedEmails = emailGroups.map((emailGroup) => emailGroup.emails);
  const emailOptions = [].concat(...nestedEmails);

  // Extract the email if it's already wrapped in a label (custom option)
  // so it can be filtered out
  const emails = emailOptions.map((email) => (_.isString(email) ? email : email.label));

  // Return a unique list of emails as options
  return [...new Set(emails)].map((email) => ({ label: email }));
};

export default class ManageEmailGroups extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      // initialValues is required in Formik v2, https://github.com/formium/formik/issues/1967
      initialValues: {},
      emailGroupsToDelete: [],
      loadingEmailGroups: true,
      failedEmailGroups: false,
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
      this.loadInitialValues(this.props.emailGroups);
    }
  }

  loadInitialValues = async () => {
    const { httpClient } = this.props;
    this.setState({ loadingEmailGroups: true });

    const emailGroups = await getEmailGroups(httpClient);
    const initialValues = getInitialValues(emailGroups);

    this.setState({
      initialValues,
      emailGroupsToDelete: [],
      loadingEmailGroups: false,
    });
  };

  createEmailGroup = async (emailGroup) => {
    const { httpClient, notifications } = this.props;
    const body = {
      name: emailGroup.name,
      emails: emailGroup.emails.map((email) => ({ email: email.label })),
    };
    try {
      const dataSourceQuery = getDataSourceQueryObj();
      const response = await httpClient.post(`../api/alerting/destinations/email_groups`, {
        body: JSON.stringify(body),
        query: dataSourceQuery?.query,
      });
      if (!response.ok) {
        this.setState({ failedEmailGroups: true });
        notifications.toasts.addDanger({
          title: alertingFmt.failedToActionNamed('create', 'email group', emailGroup.name),
          text: alertingFmt.reason(response.resp),
        });
      }
    } catch (err) {
      console.error(alertingI18n.Unable_to_create_email_group_e0ecc8fe36, err);
      this.setState({ failedEmailGroups: true });
      notifications.toasts.addDanger({
        title: alertingFmt.failedToActionNamed('create', 'email group', emailGroup.name),
        text: alertingFmt.reason(err),
      });
    }
  };

  updateEmailGroup = async (updatedEmailGroup) => {
    const { httpClient, notifications } = this.props;
    const { id, ifSeqNo, ifPrimaryTerm } = updatedEmailGroup;
    const body = {
      name: updatedEmailGroup.name,
      emails: updatedEmailGroup.emails.map((email) => ({ email: email.label })),
    };
    try {
      const dataSourceQuery = getDataSourceQueryObj()?.query;
      const response = await httpClient.put(`../api/alerting/destinations/email_groups/${id}`, {
        query: { ifSeqNo, ifPrimaryTerm, dataSourceQuery },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        this.setState({ failedEmailGroups: true });
        notifications.toasts.addDanger({
          title: alertingFmt.failedToActionNamed('update', 'email group', updatedEmailGroup.name),
          text: alertingFmt.reason(response.resp),
        });
      }
    } catch (err) {
      console.error(alertingI18n.Unable_to_update_email_group_fae6e356f3, err);
      this.setState({ failedEmailGroups: true });
      notifications.toasts.addDanger({
        title: alertingFmt.failedToActionNamed('update', 'email group', updatedEmailGroup.name),
        text: alertingFmt.reason(err),
      });
    }
  };

  deleteEmailGroup = async (emailGroup) => {
    const { httpClient, notifications } = this.props;
    const { id } = emailGroup;
    try {
      const dataSourceQuery = getDataSourceQueryObj();
      const response = await httpClient.delete(
        `../api/alerting/destinations/email_groups/${id}`,
        dataSourceQuery
      );
      if (!response.ok) {
        this.setState({ failedEmailGroups: true });
        notifications.toasts.addDanger({
          title: alertingFmt.failedToActionNamed('delete', 'email group', emailGroup.name),
          text: alertingFmt.reason(respons.resp),
        });
      }
    } catch (err) {
      console.err(alertingI18n.Unable_to_delete_email_group_064a53980d, err);
      this.setState({ failedEmailGroups: true });
      notifications.toasts.addDanger({
        title: alertingFmt.failedToActionNamed('delete', 'email group', emailGroup.name),
        text: alertingFmt.reason(err),
      });
    }
  };

  // TODO: Cleanup this function (currently making sequential API calls since each one has 'awaits' on it)
  processEmailGroups = async (values) => {
    const { emailGroupsToDelete } = this.state;
    const { emailGroups } = values;

    // Create or update email groups
    for (const emailGroup of emailGroups) {
      if (emailGroup.state === STATE.CREATED) {
        await this.createEmailGroup(emailGroup);
      } else if (emailGroup.state === STATE.UPDATED) {
        await this.updateEmailGroup(emailGroup);
      }
    }

    // Delete any removed email groups
    for (const emailGroup of emailGroupsToDelete) {
      await this.deleteEmailGroup(emailGroup);
    }

    // If there were no failures, show a success toast
    const { failedEmailGroups } = this.state;
    if (!failedEmailGroups) {
      this.props.notifications.toasts.addSuccess(alertingI18n.Successfully_saved_email_groups_b04d2a27fc);
    }
    this.setState({ failedEmailGroups: false });
  };

  renderEmailGroups = ({ values, arrayHelpers }) => {
    const hasEmailGroups = !_.isEmpty(values.emailGroups);
    // TODO: Change this to getEmailOptions from stored emailGroups state
    const emailOptions = getEmailOptions(values.emailGroups);
    return hasEmailGroups ? (
      <div>
        {values.emailGroups.map((emailGroup, index) => (
          <div key={index}>
            <EmailGroup
              emailGroup={emailGroup}
              emailOptions={emailOptions}
              arrayHelpers={arrayHelpers}
              context={createEmailGroupContext(values.emailGroups)}
              index={index}
              onDelete={() => {
                if (emailGroup.id) {
                  this.setState((prevState) => ({
                    emailGroupsToDelete: [...prevState.emailGroupsToDelete, emailGroup],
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
      <EmailGroupEmptyPrompt />
    );
  };

  hasEmailGroupsToProcess = (values) => {
    const { emailGroupsToDelete } = this.state;
    return !_.isEmpty(values.emailGroups) || !_.isEmpty(emailGroupsToDelete);
  };

  render() {
    const { isEmailAllowed, isVisible, onClickCancel, onClickSave } = this.props;
    const { initialValues, loadingEmailGroups } = this.state;
    return isVisible ? (
      <Formik
        initialValues={initialValues}
        onSubmit={(values, formikBag) => {
          this.processEmailGroups(values).then(() => onClickSave());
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
                <EuiModalHeaderTitle>{alertingI18n.Manage_email_groups_2e5c3233d2}</EuiModalHeaderTitle>
              </EuiModalHeader>

              <EuiHorizontalRule margin="s" />

              <EuiModalBody>
                <FieldArray name="emailGroups" validateOnChange={true}>
                  {(arrayHelpers) =>
                    !isEmailAllowed || loadingEmailGroups ? (
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        {isEmailAllowed ? alertingI18n.Loading_Email_Groups_5615a667a8 : alertingI18n.Email_is_disallowed_47c6069e22}
                      </div>
                    ) : (
                      this.renderEmailGroups({ values, arrayHelpers })
                    )
                  }
                </FieldArray>
              </EuiModalBody>

              {this.hasEmailGroupsToProcess(values) ? (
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

ManageEmailGroups.propTypes = {
  httpClient: PropTypes.object.isRequired,
  isEmailAllowed: PropTypes.bool,
  isVisible: PropTypes.bool,
  onClickCancel: PropTypes.func,
  onClickSave: PropTypes.func,
  notifications: PropTypes.object.isRequired,
};

ManageEmailGroups.defaultProps = {
  isEmailAllowed: false,
  isVisible: false,
};
