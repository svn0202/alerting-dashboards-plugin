/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiSmallButton, EuiEmptyPrompt, EuiText } from '@elastic/eui';
import AddActionButton from '../AddActionButton';
import { getManageChannelsUrl } from '../../../../utils/helpers';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const actionEmptyText = alertingI18n.Add_an_action_to_perform_when_this_trigg_8375ef80f8;
const destinationEmptyText = alertingI18n.There_are_no_existing_channels_Add_a_cha_a90e6b5739;

const ActionEmptyPrompt = ({
  arrayHelpers,
  hasDestinations,
  hasNotificationPlugin,
  flyoutMode,
  onPostAdd,
  numActions,
}) =>
  flyoutMode ? (
    <AddActionButton {...{ arrayHelpers, flyoutMode, onPostAdd, numActions }} />
  ) : (
    <EuiEmptyPrompt
      style={{ maxWidth: '45em' }}
      body={
        <EuiText size="s">
          <p>{hasDestinations ? actionEmptyText : destinationEmptyText}</p>
        </EuiText>
      }
      actions={
        hasDestinations ? (
          <AddActionButton {...{ arrayHelpers, flyoutMode, onPostAdd, numActions }} />
        ) : (
          <EuiSmallButton
            fill
            disabled={!hasNotificationPlugin}
            iconType="popout"
            iconSide="right"
            onClick={() => window.open(getManageChannelsUrl())}
          >
            {alertingI18n.manageChannels}
          </EuiSmallButton>
        )
      }
    />
  );

export default ActionEmptyPrompt;
