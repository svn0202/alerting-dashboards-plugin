/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiFlexGrid, EuiFlexItem, EuiFormLabel, EuiSpacer, EuiText } from '@elastic/eui';
import FormikCheckableCard from '../../../../components/FormControls/FormikCheckableCard';
import { MONITOR_TYPE, SEARCH_TYPE } from '../../../../utils/constants';
import { FORMIK_INITIAL_TRIGGER_VALUES } from '../../../CreateTrigger/containers/CreateTrigger/utils/constants';
import { alertingI18n } from '../../../../utils/alerting_i18n';
import {
  DEFAULT_DOCUMENT_LEVEL_QUERY,
  FORMIK_INITIAL_VALUES,
} from '../../containers/CreateMonitor/utils/constants';

export const MONITOR_TYPE_CARD_WIDTH = 400; // TODO DRAFT: Determine width

const onChangeDefinition = (e, form) => {
  const type = e.target.value;
  form.setFieldValue('monitor_type', type);

  // Clearing various form fields when changing monitor types.
  // TODO: Implement modal that confirms the change before clearing.
  form.setFieldValue('index', FORMIK_INITIAL_VALUES.index);
  form.setFieldValue('searchType', FORMIK_INITIAL_VALUES.searchType);
  form.setFieldValue('triggerDefinitions', FORMIK_INITIAL_TRIGGER_VALUES.triggerConditions);
  switch (type) {
    case MONITOR_TYPE.COMPOSITE_LEVEL:
      form.setFieldValue('searchType', SEARCH_TYPE.GRAPH);
      break;
    case MONITOR_TYPE.CLUSTER_METRICS:
      form.setFieldValue('searchType', SEARCH_TYPE.CLUSTER_METRICS);
      break;
    case MONITOR_TYPE.DOC_LEVEL:
      form.setFieldValue('query', DEFAULT_DOCUMENT_LEVEL_QUERY);
      break;
    default:
      form.setFieldValue('query', FORMIK_INITIAL_VALUES.query);
  }
};

const queryLevelDescription = (
  <EuiText color={'subdued'} size={'xs'} style={{ paddingBottom: '10px', paddingTop: '0px' }}>
    {alertingI18n.queryMonitorDescription}
  </EuiText>
);

const bucketLevelDescription = (
  <EuiText color={'subdued'} size={'xs'} style={{ paddingBottom: '10px', paddingTop: '0px' }}>
    {alertingI18n.bucketMonitorDescription}
  </EuiText>
);

const clusterMetricsDescription = (
  <EuiText color={'subdued'} size={'xs'} style={{ paddingBottom: '10px', paddingTop: '0px' }}>
    {alertingI18n.clusterMonitorDescription}
  </EuiText>
);

const documentLevelDescription = (
  <EuiText color={'subdued'} size={'xs'} style={{ paddingBottom: '10px', paddingTop: '0px' }}>
    {alertingI18n.documentMonitorDescription}
  </EuiText>
);

const compositeLevelDescription = (
  <EuiText color={'subdued'} size={'xs'} style={{ paddingBottom: '10px', paddingTop: '0px' }}>
    {alertingI18n.compositeMonitorDescription}
  </EuiText>
);

const MonitorType = ({ values }) => (
  <>
    <EuiFormLabel>{alertingI18n.Monitor_type_4ef0b19416}</EuiFormLabel>
    <EuiSpacer size="xs" />
    <EuiFlexGrid gutterSize={'m'}>
      <EuiFlexItem grow={false} style={{ width: 350 }}>
        <FormikCheckableCard
          name="monitorTypeQueryLevel"
          inputProps={{
            id: 'queryLevelMonitorRadioCard',
            label: alertingI18n.Per_query_monitor_063e5b3870,
            checked: values.monitor_type === MONITOR_TYPE.QUERY_LEVEL,
            value: MONITOR_TYPE.QUERY_LEVEL,
            onChange: (e, field, form) => onChangeDefinition(e, form),
            children: queryLevelDescription,
            'data-test-subj': 'queryLevelMonitorRadioCard',
          }}
        />
      </EuiFlexItem>
      <EuiFlexItem grow={false} style={{ width: 350 }}>
        <FormikCheckableCard
          name="monitorTypeBucketLevel"
          inputProps={{
            id: 'bucketLevelMonitorRadioCard',
            label: alertingI18n.Per_bucket_monitor_ef078020ec,
            checked: values.monitor_type === MONITOR_TYPE.BUCKET_LEVEL,
            value: MONITOR_TYPE.BUCKET_LEVEL,
            onChange: (e, field, form) => onChangeDefinition(e, form),
            children: bucketLevelDescription,
            'data-test-subj': 'bucketLevelMonitorRadioCard',
          }}
        />
      </EuiFlexItem>
      <EuiFlexItem grow={false} style={{ width: 350 }}>
        <FormikCheckableCard
          name="monitorTypeClusterMetrics"
          inputProps={{
            id: 'clusterMetricsMonitorRadioCard',
            label: alertingI18n.Per_cluster_metrics_monitor_8af63fb1ac,
            checked: values.monitor_type === MONITOR_TYPE.CLUSTER_METRICS,
            value: MONITOR_TYPE.CLUSTER_METRICS,
            onChange: (e, field, form) => onChangeDefinition(e, form),
            children: clusterMetricsDescription,
            'data-test-subj': 'clusterMetricsMonitorRadioCard',
          }}
        />
      </EuiFlexItem>
      <EuiFlexItem grow={false} style={{ width: 350 }}>
        <FormikCheckableCard
          name="monitorTypeDocLevel"
          inputProps={{
            id: 'docLevelMonitorRadioCard',
            label: alertingI18n.Per_document_monitor_18efeda483,
            checked: values.monitor_type === MONITOR_TYPE.DOC_LEVEL,
            value: MONITOR_TYPE.DOC_LEVEL,
            onChange: (e, field, form) => onChangeDefinition(e, form),
            children: documentLevelDescription,
            'data-test-subj': 'docLevelMonitorRadioCard',
          }}
        />
      </EuiFlexItem>
      <EuiFlexItem grow={false} style={{ width: 350 }}>
        <FormikCheckableCard
          name="monitorTypeCompositeLevel"
          inputProps={{
            id: 'compositeLevelMonitorRadioCard',
            label: alertingI18n.Composite_monitor_d8cd8f670e,
            checked: values.monitor_type === MONITOR_TYPE.COMPOSITE_LEVEL,
            value: MONITOR_TYPE.COMPOSITE_LEVEL,
            onChange: (e, field, form) => onChangeDefinition(e, form),
            children: compositeLevelDescription,
            'data-test-subj': 'compositeLevelMonitorRadioCard',
          }}
        />
      </EuiFlexItem>
    </EuiFlexGrid>
  </>
);

export default MonitorType;
