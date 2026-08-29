/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  EuiSmallButton,
  EuiSpacer,
  EuiModal,
  EuiModalBody,
  EuiModalFooter,
  EuiModalHeader,
  EuiModalHeaderTitle,
} from '@elastic/eui';
import Message from '../../components/Action/actions';
import { FORMIK_INITIAL_ACTION_VALUES } from '../../utils/constants';
import { getTriggerContext } from '../../utils/helper';
import { formikToMonitor } from '../../../CreateMonitor/containers/CreateMonitor/utils/formikToMonitor';
import _ from 'lodash';
import { formikToTrigger } from '../CreateTrigger/utils/formikToTrigger';
import { backendErrorNotification, titleTemplate } from '../../../../utils/helpers';
import { checkForError } from '../ConfigureActions/ConfigureActions';
import { TRIGGER_TYPE } from '../CreateTrigger/utils/constants';
import { getDataSourceId } from '../../../utils/helpers';
import { alertingI18n, alertingFmt } from '../../../../utils/alerting_i18n';

const NotificationConfigDialog = ({
  closeModal,
  triggerValues,
  httpClient,
  notifications,
  actionIndex,
  triggerIndex,
  formikFieldPath,
}) => {
  const monitor = formikToMonitor(triggerValues);
  delete monitor.monitor_type;
  const context = getTriggerContext({}, monitor, triggerValues, 0);

  const initialActionValues = _.cloneDeep(FORMIK_INITIAL_ACTION_VALUES);
  let action = _.get(triggerValues, `${formikFieldPath}actions[${actionIndex}]`, {
    ...initialActionValues,
  });

  const [initialValues, setInitialValues] = useState({});

  useEffect(() => {
    setInitialValues({
      [`action${actionIndex}`]: _.get(
        triggerValues,
        `${formikFieldPath}actions.${actionIndex}`,
        ''
      ),
    });
  }, []);

  const sendTestMessage = async (index) => {
    const monitorData = _.cloneDeep(monitor);
    let testTrigger = _.cloneDeep(
      formikToTrigger(triggerValues, monitorData.ui_metadata)[triggerIndex]
    );

    testTrigger = {
      ...testTrigger,
      name: _.get(triggerValues, `${formikFieldPath}name`, ''),
      severity: _.get(triggerValues, `${formikFieldPath}severity`, ''),
    };
    const action = _.get(testTrigger, `${TRIGGER_TYPE.COMPOSITE_LEVEL}.actions[${index}]`);
    const condition = {
      ..._.get(testTrigger, `${TRIGGER_TYPE.COMPOSITE_LEVEL}.condition`),
      script: { lang: 'painless', source: 'return true' },
    };

    delete testTrigger[TRIGGER_TYPE.COMPOSITE_LEVEL];

    _.set(testTrigger, 'actions', [action]);
    _.set(testTrigger, 'condition', condition);

    const testMonitor = { ...monitor, triggers: [{ ...testTrigger }] };

    try {
      const response = await httpClient.post('../api/alerting/monitors/_execute', {
        query: { dryrun: false, dataSourceId: getDataSourceId() },
        body: JSON.stringify(testMonitor),
      });
      let error = null;
      if (response.ok) {
        error = checkForError(response, error);
        if (!_.isEmpty(action.destination_id))
          notifications.toasts.addSuccess(alertingFmt.testMessageSent(action.name));
      }
      if (error || !response.ok) {
        const errorMessage = error == null ? response.resp : error;
        console.error(alertingI18n.There_was_an_error_trying_to_send_test_m_4be3a45dfe, errorMessage);
        backendErrorNotification(notifications, 'send', 'test message', errorMessage);
      }
    } catch (err) {
      console.error(alertingI18n.There_was_an_error_trying_to_send_test_m_4be3a45dfe, err);
    }
  };

  const clearConfig = () => {
    _.set(
      triggerValues,
      `${formikFieldPath}actions.${actionIndex}`,
      initialValues[`action${actionIndex}`]
    );
    closeModal();
  };

  return (
    <EuiModal onClose={() => clearConfig()}>
      <EuiModalHeader>
        <EuiModalHeaderTitle>
          <h1>{alertingI18n.Configure_notification_a873766f78}</h1>
        </EuiModalHeaderTitle>
      </EuiModalHeader>
      <EuiModalBody>
        {titleTemplate(alertingI18n.Customize_message_b59753c3ae)}

        <EuiSpacer size={'m'} />

        <Message
          fieldPath={formikFieldPath}
          index={actionIndex}
          values={triggerValues}
          action={action}
          context={{
            ctx: context,
          }}
          sendTestMessage={sendTestMessage}
        />
      </EuiModalBody>
      <EuiModalFooter>
        <EuiSmallButton onClick={() => clearConfig()}>{alertingI18n.Cancel_77dfd2135f}</EuiSmallButton>
        <EuiSmallButton onClick={() => closeModal()} fill>
          {alertingI18n.update}
        </EuiSmallButton>
      </EuiModalFooter>
    </EuiModal>
  );
};

export default NotificationConfigDialog;
