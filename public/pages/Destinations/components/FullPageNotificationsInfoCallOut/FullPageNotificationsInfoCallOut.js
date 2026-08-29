/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiSmallButton, EuiEmptyPrompt, EuiLink, EuiPanel, EuiText } from '@elastic/eui';
import { NOTIFICATIONS_LEARN_MORE_HREF } from '../../utils/constants';
import { getManageChannelsUrl } from '../../../../utils/helpers';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const noNotificationsTitle = alertingI18n.Destinations_will_become_channels_in_Not_6f3dc56038;
const noNotificationsText = (
  <EuiText>
    {alertingI18n.destinationsDeprecated}
  </EuiText>
);
const noNotificationsButton = (
  <EuiSmallButton
    external
    fill
    href={NOTIFICATIONS_LEARN_MORE_HREF}
    target={'_blank'}
    iconSide={'right'}
    iconType={'popout'}
  >
    {alertingI18n.viewInstallInstructions}
  </EuiSmallButton>
);

const hasNotificationsTitle = alertingI18n.Destinations_have_become_channels_in_Not_106c6e2c7f;
const hasNotificationsText = (
  <EuiText size="s">
    <p>
      {alertingI18n.destinationsMigratedAs}&nbsp;
      <EuiLink external href={NOTIFICATIONS_LEARN_MORE_HREF} target={'_blank'}>
        {alertingI18n.learnMore}
      </EuiLink>
    </p>
  </EuiText>
);

const FullPageNotificationsInfoCallOut = ({ hasNotificationPlugin }) => {
  const hasNotificationsButton = (
    <EuiSmallButton fill href={getManageChannelsUrl()}>
      {alertingI18n.View_in_Notifications_a53e402ebd}
    </EuiSmallButton>
  );

  return (
    <EuiPanel>
      <EuiEmptyPrompt
        title={<h2>{hasNotificationPlugin ? hasNotificationsTitle : noNotificationsTitle}</h2>}
        body={hasNotificationPlugin ? hasNotificationsText : noNotificationsText}
        actions={hasNotificationPlugin ? hasNotificationsButton : noNotificationsButton}
      />
    </EuiPanel>
  );
};

export default FullPageNotificationsInfoCallOut;
