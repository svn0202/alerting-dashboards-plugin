/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiCallOut, EuiLink, EuiSpacer } from '@elastic/eui';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const NotificationsCallOut = () => {
  return (
    <div>
      <EuiCallOut title={alertingI18n.Notifications_plugin_is_not_installed_76ce415cf7} color="danger" iconType="alert">
        <p>
          {alertingI18n.installNotificationsToCreateChannels}{' '}
          <EuiLink href="#" external>
            {alertingI18n.learnMore}
          </EuiLink>
          .
        </p>
      </EuiCallOut>
      <EuiSpacer size="m" />
    </div>
  );
};

export default NotificationsCallOut;
