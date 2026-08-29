/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import { alertingI18n, alertingFmt } from '../../../../../utils/alerting_i18n';
// dateFields is a string array of available time field names
export const validateTimeField = (dateFields) => (value) => {
  if (!value) return alertingI18n.Select_a_time_field_1ed7c6cf0a;
  if (!dateFields.filter((opt) => opt === value).length)
    return alertingFmt.fieldMissingInMappings(value);
};
