/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import { MAX_QUERY_RESULT_SIZE } from '../../../../../../utils/constants';
import { getDataSourceId } from '../../../../../utils/helpers';
import { alertingI18n } from '../../../../../../utils/alerting_i18n';

export default async function getEmailGroups(httpClient, searchText = '') {
  try {
    const response = await httpClient.get('../api/alerting/destinations/email_groups', {
      query: {
        search: searchText,
        size: MAX_QUERY_RESULT_SIZE,
        dataSourceId: getDataSourceId(),
      },
    });
    if (response.ok) {
      return response.emailGroups;
    } else {
      console.log(alertingI18n.Unable_to_get_email_groups_985798def0, response.err);
      // TODO: 'response.ok' is 'false' when there is no alerting config index in the cluster, and notification should not be shown to new Alerting users
      // backendErrorNotification(notifications, 'get', 'email groups', response.err);
      return [];
    }
  } catch (err) {
    console.log(alertingI18n.Unable_to_get_email_groups_985798def0, err);
    return [];
  }
}
