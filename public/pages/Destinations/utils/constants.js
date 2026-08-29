/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import { alertingI18n } from '../../../utils/alerting_i18n';

export const DESTINATION_TYPE = {
  CHIME: 'chime',
  SLACK: 'slack',
  CUSTOM_HOOK: 'custom_webhook',
  EMAIL: 'email',
};

export const DESTINATION_OPTIONS = [
  { value: DESTINATION_TYPE.CHIME, text: alertingI18n.Amazon_Chime_d83905e4b9 },
  { value: DESTINATION_TYPE.SLACK, text: alertingI18n.Slack_430b38bf6d },
  { value: DESTINATION_TYPE.CUSTOM_HOOK, text: alertingI18n.Custom_webhook_1c5dca4699 },
  { value: DESTINATION_TYPE.EMAIL, text: alertingI18n.Email_84add5b295 },
];

export const ALLOW_LIST_SETTING_PATH = 'plugins.alerting.destination.allow_list';

export const NOTIFICATIONS_LEARN_MORE_HREF =
  'https://opensearch.org/docs/monitoring-plugins/alerting/monitors/#questions-about-destinations';
