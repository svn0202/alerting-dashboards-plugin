/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiCallOut, EuiSmallButton, EuiLink, EuiSpacer } from '@elastic/eui';
import { NOTIFICATIONS_LEARN_MORE_HREF } from '../../utils/constants';
import { getManageChannelsUrl } from '../../../../utils/helpers';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const noNotificationsTitle = alertingI18n.Unable_to_send_notifications_Notificatio_9dd964d473;
const noNotificationsBodyText = (
  <>
    <p>
      {alertingI18n.destinationsDeprecated}
    </p>
    <p>
      {alertingI18n.destinationsAutoMigrated}
    </p>
  </>
);
const noNotificationsButton = (
  <EuiSmallButton
    external
    href={NOTIFICATIONS_LEARN_MORE_HREF}
    iconSide={'right'}
    iconType={'popout'}
    target={'_blank'}
  >
    {alertingI18n.viewInstallInstructions}
  </EuiSmallButton>
);

const hasNotificationsTitle = alertingI18n.Destinations_have_become_channels_in_Not_485c512bab;
const hasNotificationsBodyText = (
  <p>
    {alertingI18n.destinationsMigratedTo}&nbsp;
    <EuiLink external href={NOTIFICATIONS_LEARN_MORE_HREF} target={'_blank'}>
      {alertingI18n.learnMore}
    </EuiLink>
  </p>
);

const NotificationsInfoCallOut = ({ hasNotificationPlugin }) => {
  const hasNotificationsButton = (
    <EuiSmallButton href={getManageChannelsUrl()}>{alertingI18n.View_in_Notifications_a53e402ebd}</EuiSmallButton>
  );

  return (
    <div>
      <EuiCallOut
        color={hasNotificationPlugin ? 'primary' : 'danger'}
        iconType={hasNotificationPlugin ? undefined : 'alert'}
        title={hasNotificationPlugin ? hasNotificationsTitle : noNotificationsTitle}
      >
        {hasNotificationPlugin ? hasNotificationsBodyText : noNotificationsBodyText}
        <EuiSpacer size={'l'} />
        {hasNotificationPlugin ? hasNotificationsButton : noNotificationsButton}
      </EuiCallOut>
      <EuiSpacer size={'l'} />
    </div>
  );
};

export default NotificationsInfoCallOut;
