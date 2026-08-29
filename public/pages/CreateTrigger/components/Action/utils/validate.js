import { alertingI18n } from '../../../../../utils/alerting_i18n';
/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

export const validateDestination = (destinations, isFullText) => (value) => {
  if (!value)
    return isFullText ? alertingI18n.Please_select_a_channel_or_remove_this_n_3161a257a9 : alertingI18n.Required_fd6df7d74d;
  // In case existing destination doesn't exist in list , invalidate the field
  const destinationMatches = destinations.filter((destination) => destination.value === value);
  if (destinationMatches.length === 0) {
    return alertingI18n.Required_fd6df7d74d;
  }
};
