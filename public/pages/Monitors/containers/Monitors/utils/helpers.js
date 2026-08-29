/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import { MONITOR_TYPE } from '../../../../../utils/constants';
import { DEFAULT_QUERY_PARAMS } from './constants';
import queryString from 'query-string';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

export function getURLQueryParams(location) {
  const {
    from = DEFAULT_QUERY_PARAMS.from,
    size = DEFAULT_QUERY_PARAMS.size,
    search = DEFAULT_QUERY_PARAMS.search,
    sortField = DEFAULT_QUERY_PARAMS.sortField,
    sortDirection = DEFAULT_QUERY_PARAMS.sortDirection,
    state = DEFAULT_QUERY_PARAMS.state,
  } = queryString.parse(location.search);

  return {
    from: isNaN(parseInt(from, 10)) ? DEFAULT_QUERY_PARAMS.from : parseInt(from, 10),
    size: isNaN(parseInt(size, 10)) ? DEFAULT_QUERY_PARAMS.size : parseInt(size, 10),
    search,
    sortField,
    sortDirection,
    state,
  };
}

export function getItemLevelType(itemType) {
  switch (itemType) {
    case MONITOR_TYPE.QUERY_LEVEL:
      return alertingI18n.Per_query_b5ef16da2d;
    case MONITOR_TYPE.BUCKET_LEVEL:
      return alertingI18n.Per_bucket_a23f5e87f3;
    case MONITOR_TYPE.CLUSTER_METRICS:
      return alertingI18n.Per_cluster_metrics_54ea982c88;
    case MONITOR_TYPE.DOC_LEVEL:
      return alertingI18n.Per_document_f892569047;
    case MONITOR_TYPE.COMPOSITE_LEVEL:
      return 'Composite';
    default:
      return '-';
  }
}
