/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import _ from 'lodash';
import { EuiBadge, EuiLink } from '@elastic/eui';
import moment from 'moment-timezone';
import getScheduleFromMonitor from './getScheduleFromMonitor';
import {
  DEFAULT_EMPTY_DATA,
  MONITOR_TYPE,
  OPENSEARCH_DASHBOARDS_AD_PLUGIN,
  SEARCH_TYPE,
} from '../../../../../utils/constants';
import { API_TYPES } from '../../../../CreateMonitor/components/ClusterMetricsMonitor/utils/clusterMetricsMonitorConstants';
import { getApiType } from '../../../../CreateMonitor/components/ClusterMetricsMonitor/utils/clusterMetricsMonitorHelpers';
import { DATA_SOURCES_FLYOUT_TYPE } from '../../../../../components/Flyout/flyouts/dataSources';
import { getDataSources } from '../../../../CreateMonitor/components/CrossClusterConfigurations/utils/helpers';
import { alertingI18n, alertingFmt } from '../../../../../utils/alerting_i18n';

// TODO: used in multiple places, move into helper
export function getTime(time) {
  // TODO: Use OpenSearch Dashboards saved timezone (if there is one, if not THEN default to using browser)
  const momentTime = moment.tz(time, moment.tz.guess());
  if (time && momentTime.isValid()) return momentTime.format('MM/DD/YY h:mm a z');
  return DEFAULT_EMPTY_DATA;
}

function getMonitorType(searchType, monitor) {
  switch (searchType) {
    case SEARCH_TYPE.GRAPH:
      return alertingI18n.Visual_Graph_77212c3d05;
    case SEARCH_TYPE.AD:
      return alertingI18n.Anomaly_Detector_9cad0b6b73;
    case SEARCH_TYPE.CLUSTER_METRICS:
      const uri = _.get(monitor, 'inputs.0.uri');
      const apiType = getApiType(uri);
      return _.get(API_TYPES, `${apiType}.label`);
    default:
      return alertingI18n.Extraction_Query_f097fab67f;
  }
}

function getMonitorLevelType(monitorType) {
  switch (monitorType) {
    case MONITOR_TYPE.QUERY_LEVEL:
      return alertingI18n.Per_query_monitor_063e5b3870;
    case MONITOR_TYPE.BUCKET_LEVEL:
      return alertingI18n.Per_bucket_monitor_ef078020ec;
    case MONITOR_TYPE.CLUSTER_METRICS:
      return alertingI18n.Per_cluster_metrics_monitor_8af63fb1ac;
    case MONITOR_TYPE.DOC_LEVEL:
      return alertingI18n.Per_document_monitor_18efeda483;
    case MONITOR_TYPE.COMPOSITE_LEVEL:
      return alertingI18n.Composite_monitor_d8cd8f670e;
    default:
      // TODO: May be valuable to implement a toast that displays in this case.
      console.log(alertingI18n.Unexpected_monitor_type_86ed4dbfa3, monitorType);
      return '-';
  }
}

const getDataSourcesDisplay = (
  dataSources = [],
  localClusterName = DEFAULT_EMPTY_DATA,
  monitorType,
  setFlyout
) => {
  const closeFlyout = () => {
    if (typeof setFlyout === 'function') setFlyout(null);
  };

  const openFlyout = () => {
    if (typeof setFlyout === 'function') {
      setFlyout({
        type: DATA_SOURCES_FLYOUT_TYPE,
        payload: {
          closeFlyout: closeFlyout,
          dataSources: dataSources,
          localClusterName: localClusterName,
          monitorType: monitorType,
        },
      });
    }
  };

  return dataSources.length <= 1 ? (
    dataSources[0] || localClusterName
  ) : (
    <>
      {dataSources[0]}&nbsp;
      <EuiBadge
        color={'primary'}
        onClick={openFlyout}
        onClickAriaLabel={alertingI18n.View_all_data_sources_6c77a247a2}
        data-test-subj={'dataSourcesFlyout_badge'}
      >
        {alertingFmt.viewAllCount(dataSources.length)}
      </EuiBadge>
    </>
  );
};

export default function getOverviewStats(
  monitor,
  monitorId,
  monitorVersion,
  activeCount,
  detector,
  detectorId,
  localClusterName,
  setFlyout
) {
  const searchType = _.has(monitor, 'inputs[0].uri')
    ? SEARCH_TYPE.CLUSTER_METRICS
    : _.get(monitor, 'ui_metadata.search.searchType', 'query');

  const detectorOverview = detector
    ? [
        {
          header: alertingI18n.Detector_8e9b36e234,
          value: (
            <EuiLink
              href={`${OPENSEARCH_DASHBOARDS_AD_PLUGIN}#/detectors/${detectorId}`}
              target="_blank"
            >
              {detector.name}
            </EuiLink>
          ),
        },
      ]
    : [];
  let monitorLevelType = _.get(monitor, 'monitor_type', undefined);
  if (!monitorLevelType) {
    monitorLevelType = _.get(monitor, 'ui_metadata.monitor_type', 'query_level_monitor');
  }

  const dataSources = getDataSources(monitor, localClusterName);

  const overviewStats = [
    {
      header: alertingI18n.Monitor_type_4ef0b19416,
      value: getMonitorLevelType(monitorLevelType),
    },
    {
      header: alertingI18n.Monitor_definition_type_48bb2f7fed,
      value: getMonitorType(searchType, monitor),
    },
    ...detectorOverview,
    {
      header: alertingI18n.Index_c2df9b9326,
      value: getDataSourcesDisplay(dataSources, localClusterName, monitorLevelType, setFlyout),
    },
    {
      header: alertingI18n.Total_active_alerts_634d781867,
      value: activeCount,
    },
    {
      header: alertingI18n.Schedule_0a8adac9d6,
      value: getScheduleFromMonitor(monitor),
    },
    {
      header: alertingI18n.Last_updated_583c9e2357,
      value: getTime(monitor.last_update_time),
    },
    {
      header: alertingI18n.Monitor_ID_014f763c81,
      value: monitorId,
    },
    {
      header: alertingI18n.Monitor_version_number_cea1726077,
      value: monitorVersion,
    },
  ];

  return overviewStats;
}
