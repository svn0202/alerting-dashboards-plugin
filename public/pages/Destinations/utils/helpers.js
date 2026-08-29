/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import _ from 'lodash';
import { ALLOW_LIST_SETTING_PATH } from './constants';
import { getDataSourceQueryObj } from '../../utils/helpers';
import { alertingI18n } from '../../../utils/alerting_i18n';

export async function getAllowList(httpClient) {
  try {
    const dataSourceQuery = getDataSourceQueryObj();
    const response = await httpClient.get('../api/alerting/_settings', dataSourceQuery);
    if (response.ok) {
      // Attempt to resolve the value of allow_list in the order of 'persistent, 'transient' and 'defaults' settings
      const { defaults, transient, persistent } = response.resp;
      const defaultList = _.get(defaults, `${ALLOW_LIST_SETTING_PATH}`, []);
      const transientList = _.get(transient, `${ALLOW_LIST_SETTING_PATH}`, null);
      const persistentList = _.get(persistent, `${ALLOW_LIST_SETTING_PATH}`, null);

      return persistentList || transientList || defaultList;
    } else {
      console.log(alertingI18n.Unable_to_get_destination_allow_list_8de951ba67, response.resp);
      return [];
    }
  } catch (err) {
    console.log(alertingI18n.Unable_to_get_destination_allow_list_8de951ba67, err);
    return [];
  }
}
