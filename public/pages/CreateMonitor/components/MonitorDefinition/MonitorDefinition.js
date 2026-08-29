/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import FormikSelect from '../../../../components/FormControls/FormikSelect/FormikSelect';
import { OS_AD_PLUGIN } from '../../../../utils/constants';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const defaultSelectDefinitions = [
  { value: 'graph', text: alertingI18n.Define_using_visual_graph_2da0a506fe },
  { value: 'query', text: alertingI18n.Define_using_extraction_query_f393e52e26 },
];

const bucketLevelMonitorDefinitions = [
  { value: 'graph', text: alertingI18n.Define_using_visual_graph_2da0a506fe },
  { value: 'query', text: alertingI18n.Define_using_extraction_query_f393e52e26 },
];

const onChangeDefinition = (e, form, resetResponse) => {
  const type = e.target.value;
  resetResponse();
  form.setFieldValue('searchType', type);
};

const selectDefinitions = (plugins, isBucketLevelMonitor) => {
  const definitionOptions = isBucketLevelMonitor
    ? bucketLevelMonitorDefinitions
    : defaultSelectDefinitions;
  return plugins === undefined || plugins.indexOf(OS_AD_PLUGIN) == -1
    ? definitionOptions
    : [...definitionOptions, { value: 'ad', text: alertingI18n.Define_using_anomaly_detector_8b8dc17767 }];
};

const MonitorDefinition = ({ resetResponse, plugins, isBucketLevelMonitor }) => (
  <div>
    <FormikSelect
      name="searchType"
      formRow
      rowProps={{
        label: alertingI18n.Method_of_definition_27c3f14cf9,
        style: { paddingLeft: '10px' },
      }}
      inputProps={{
        options: selectDefinitions(plugins, isBucketLevelMonitor),
        onChange: (e, field, form) => {
          onChangeDefinition(e, form, resetResponse);
        },
      }}
    />
  </div>
);

export default MonitorDefinition;
