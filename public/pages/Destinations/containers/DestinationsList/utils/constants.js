/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import { DESTINATION_OPTIONS } from '../../../utils/constants';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

export const DEFAULT_QUERY_PARAMS = {
  from: 0,
  search: '',
  size: 20,
  sortDirection: 'desc',
  sortField: 'name',
  type: 'ALL',
};

export const MAX_DESTINATIONS = 200;

export const staticColumns = [
  {
    field: 'name',
    name: alertingI18n.Destination_name_773fd847fc,
    sortable: true,
    truncateText: true,
    textOnly: true,
    width: '100px',
  },
  {
    field: 'type',
    name: alertingI18n.Destination_type_44e6ef49af,
    truncateText: true,
    sortable: true,
    textOnly: true,
    width: '100px',
    render: (value) => {
      //TODO:: Convert this to proper map of text to avoid filters always
      const actionType = DESTINATION_OPTIONS.filter((item) => item.value === value);
      if (actionType.length > 0) {
        return actionType[0].text;
      } else {
        return alertingI18n.Unsupported_Type_19616f0d4d;
      }
    },
  },
];
