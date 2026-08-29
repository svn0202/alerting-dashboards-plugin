/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import { alertingI18n } from '../../../../../../utils/alerting_i18n';
export const POPOVER_STYLE = { zIndex: '200' };
export const EXPRESSION_STYLE = { padding: '20px', whiteSpace: 'nowrap' };
export const Expressions = {
  THRESHOLD: 'THRESHOLD',
  WHEN: 'WHEN',
  OF_FIELD: 'OF_FIELD',
  OVER: 'OVER',
  FOR_THE_LAST: 'FOR_THE_LAST',
  WHERE: 'WHERE',
  METRICS: 'METRICS',
  GROUP_BY: 'GROUP_BY',
};
export const NUMBER_TYPES = [
  'long',
  'integer',
  'short',
  'byte',
  'double',
  'float',
  'half_float',
  'scaled_float',
];
export const UNITS_OF_TIME = [
  { value: 'm', text: alertingI18n.minute_s_ddb9924752 },
  { value: 'h', text: alertingI18n.hour_s_8aaa7d9aea },
  { value: 'd', text: alertingI18n.day_s_1e0b597ec3 },
];

export const WHERE_BOOLEAN_FILTERS = [
  { text: alertingI18n.Select_value_24115b2099, value: '' },
  { text: alertingI18n.True_88b33e4e12, value: true },
  { text: alertingI18n.False_97cdbdc7fe, value: false },
];

export const OPERATORS_MAP = {
  IS: {
    text: alertingI18n.isOperator,
    value: 'is',
    dataTypes: ['number', 'text', 'keyword', 'boolean'],
  },
  IS_NOT: {
    text: alertingI18n.is_not_e82fdbe87d,
    value: 'is_not',
    dataTypes: ['number', 'text', 'keyword', 'boolean'],
  },
  IS_NULL: {
    text: alertingI18n.is_null_0e4f54fa15,
    value: 'is_null',
    dataTypes: ['number', 'text', 'keyword', 'boolean'],
  },
  IS_NOT_NULL: {
    text: alertingI18n.is_not_null_a0a1906b49,
    value: 'is_not_null',
    dataTypes: ['number', 'text', 'keyword'],
  },
  IS_GREATER: {
    text: alertingI18n.is_greater_than_4fd9ee075d,
    value: 'is_greater',
    dataTypes: ['number'],
  },
  IS_GREATER_EQUAL: {
    text: alertingI18n.is_greater_than_equal_0eb9f2fad2,
    value: 'is_greater_equal',
    dataTypes: ['number'],
  },
  IS_LESS: {
    text: alertingI18n.is_less_than_04ba37a0ef,
    value: 'is_less',
    dataTypes: ['number'],
  },
  IS_LESS_EQUAL: {
    text: alertingI18n.is_less_than_equal_883b46f1f0,
    value: 'is_less_equal',
    dataTypes: ['number'],
  },
  STARTS_WITH: {
    text: alertingI18n.starts_with_2e2ec9b5dc,
    value: 'starts_with',
    dataTypes: ['text', 'keyword'],
  },
  ENDS_WITH: {
    text: alertingI18n.ends_with_8cfa56f5b1,
    value: 'ends_with',
    dataTypes: ['text', 'keyword'],
  },
  CONTAINS: {
    text: alertingI18n.containsOperator,
    value: 'contains',
    dataTypes: ['text', 'keyword'],
  },
  DOES_NOT_CONTAINS: {
    text: alertingI18n.does_not_contain_28a8c9dd6a,
    value: 'does_not_contains',
    dataTypes: ['text'],
  },
  IN_RANGE: {
    text: alertingI18n.is_in_range_64583d82f8,
    value: 'in_range',
    dataTypes: ['number'],
  },
  NOT_IN_RANGE: {
    text: alertingI18n.is_not_in_range_8088ae7fbe,
    value: 'not_in_range',
    dataTypes: ['number'],
  },
};

export const OVER_TYPES = [{ value: 'all documents', text: alertingI18n.all_documents_baa3e82c03 }];

export const AGGREGATION_TYPES = [
  { value: 'avg', text: 'average()' },
  { value: 'count', text: 'count()' },
  { value: 'sum', text: 'sum()' },
  { value: 'min', text: 'min()' },
  { value: 'max', text: 'max()' },
];

export const GROUP_BY_ERROR = alertingI18n.Must_specify_at_least_1_group_by_express_4e9228ed75;
export const QUERY_TYPE_GROUP_BY_ERROR = alertingI18n.Can_have_a_maximum_of_1_group_by_selecti_8aea074657;

export const QUERY_TYPE_METRIC_ERROR = alertingI18n.Can_have_a_maximum_of_1_metric_selection_d18c22a8be;

export const MAX_NUM_QUERY_LEVEL_GROUP_BYS = 1;
export const MAX_NUM_BUCKET_LEVEL_GROUP_BYS = 2;
export const MAX_NUM_WHERE_EXPRESSION = 1;
export const WHERE_FILTER_ALLOWED_TYPES = ['number', 'text', 'keyword', 'boolean'];
