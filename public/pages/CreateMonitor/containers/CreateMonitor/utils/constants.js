/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  WHERE_FILTER_ALLOWED_TYPES,
  OPERATORS_MAP,
} from '../../../components/MonitorExpressions/expressions/utils/constants';
import { MONITOR_TYPE } from '../../../../../utils/constants';
import { SUPPORTED_DOC_LEVEL_QUERY_OPERATORS } from '../../../components/DocumentLevelMonitorQueries/utils/constants';
import { dataSourceEnabled } from '../../../../utils/helpers';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

export const BUCKET_COUNT = 5;

export const MATCH_ALL_QUERY = JSON.stringify({ size: 0, query: { match_all: {} } }, null, 4);

export const FORMIK_INITIAL_WHERE_EXPRESSION_VALUES = {
  fieldName: [{ label: '', type: WHERE_FILTER_ALLOWED_TYPES[0] }], // This is an array because the EuiCombobox returns an array of {label: string, type: string} objects.
  operator: OPERATORS_MAP.IS.value,
  fieldValue: '',
  fieldRangeStart: undefined,
  fieldRangeEnd: undefined,
};

/** Sample delegate
 *  {
      order: 1,
      monitor_id: '{{m1}}',
    }
 */
export const DEFAULT_ASSOCIATED_MONITORS_VALUE = {
  sequence: {
    delegates: [],
  },
};

export const FORMIK_INITIAL_VALUES = {
  /* CONFIGURE MONITOR */
  name: '',
  disabled: false,
  frequency: 'interval',
  timezone: [],
  daily: 0,
  period: { interval: 1, unit: 'MINUTES' },
  weekly: { mon: false, tue: false, wed: false, thur: false, fri: false, sat: false, sun: false },
  monthly: { type: 'day', day: 1 },
  cronExpression: '0 */1 * * *',

  /* DEFINE MONITOR */
  monitor_type: MONITOR_TYPE.QUERY_LEVEL,
  searchType: 'graph',
  clusterNames: [],
  uri: {
    api_type: '',
    clusters: [],
    path: '',
    path_params: '',
    url: '',
  },
  index: [],
  timeField: '',
  query: MATCH_ALL_QUERY,
  queries: [],
  description: '',
  aggregationType: 'count',
  fieldName: [],
  aggregations: [],
  groupBy: [],
  groupByField: [{ label: '' }],
  overDocuments: 'all documents',
  groupedOverTop: 5,
  groupedOverFieldName: 'bytes',
  bucketValue: 1,
  bucketUnitOfTime: 'h', // m = minute, h = hour, d = day
  filters: [], // array of FORMIK_INITIAL_WHERE_EXPRESSION_VALUES
  detectorId: '',
  associatedMonitors: DEFAULT_ASSOCIATED_MONITORS_VALUE,
  associatedMonitorsList: [],
  associatedMonitorsEditor: '',
  preventVisualEditor: false,
};

if (dataSourceEnabled()) {
  FORMIK_INITIAL_VALUES["dataSourceId"] = "random-dataSourceId";
}

export const FORMIK_INITIAL_AGG_VALUES = {
  aggregationType: 'count',
  fieldName: '',
};

export const FORMIK_INITIAL_DOCUMENT_LEVEL_QUERY_VALUES = {
  id: undefined,
  queryName: '',
  field: '',
  operator: SUPPORTED_DOC_LEVEL_QUERY_OPERATORS[0],
  query: '',
  tags: [],
};

// TODO DRAFT: Is this an appropriate default to display when defining as an extraction query?
export const DEFAULT_DOCUMENT_LEVEL_QUERY = JSON.stringify(
  {
    description: 'DESCRIPTION_TEXT',
    queries: [
      {
        name: 'QUERY_NAME',
        query: { match_all: {} },
        tags: ['TAG_TEXT'],
      },
    ],
  },
  null,
  4
);

export const DEFAULT_COMPOSITE_AGG_SIZE = 50;

export const METRIC_TOOLTIP_TEXT = alertingI18n.Extracted_statistics_such_as_simple_calc_21d0168e65;
export const TIME_RANGE_TOOLTIP_TEXT = alertingI18n.The_time_frame_of_data_the_plugin_should_9b899e6da0;
export const FILTERS_TOOLTIP_TEXT =
  alertingI18n.Use_a_filter_to_retrieve_a_subset_of_the_ee794c7066;
export const GROUP_BY_TOOLTIP_TEXT = alertingI18n.Specify_a_field_whose_every_unique_value_b1f290b99c;
