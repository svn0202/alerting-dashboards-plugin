/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiFlexGroup, EuiFlexItem, EuiText } from '@elastic/eui';
import { ALERT_TIMELINE_COLORS_MAP } from '../../../containers/MonitorHistory/utils/constants';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const timeSeriesLegend = [
  {
    title: alertingI18n.triggered,
    color: ALERT_TIMELINE_COLORS_MAP.TRIGGERED,
  },
  {
    title: alertingI18n.error,
    color: ALERT_TIMELINE_COLORS_MAP.ERROR,
  },
  {
    title: alertingI18n.Acknowledge_9beb96dac8,
    color: ALERT_TIMELINE_COLORS_MAP.ACKNOWLEDGED,
  },
  {
    title: alertingI18n.No_alerts_e5d64448e5,
    color: ALERT_TIMELINE_COLORS_MAP.NO_ALERTS,
  },
];

const bucketTimeSeriesLegend = [
  {
    title: alertingI18n.triggered,
    color: ALERT_TIMELINE_COLORS_MAP.TRIGGERED,
  },
  {
    title: alertingI18n.No_alerts_e5d64448e5,
    color: ALERT_TIMELINE_COLORS_MAP.NO_ALERTS,
  },
];

const Legend = ({ showBucketLegend }) => {
  const legend = showBucketLegend ? bucketTimeSeriesLegend : timeSeriesLegend;
  return (
    <EuiFlexGroup style={{ marginLeft: '20px' }} alignItems="center">
      {legend.map((legendItem) => (
        <EuiFlexItem grow={false} key={legendItem.title}>
          <EuiFlexGroup gutterSize="xs" style={{ height: '30px' }} alignItems="center">
            <EuiFlexItem style={{ height: '30px' }}>
              <div
                style={{
                  height: '100%',
                  width: '15px',
                  backgroundColor: legendItem.color,
                }}
              />
            </EuiFlexItem>
            <EuiFlexItem grow={false}>
              <EuiText size="xs">{legendItem.title}</EuiText>
            </EuiFlexItem>
          </EuiFlexGroup>
        </EuiFlexItem>
      ))}
    </EuiFlexGroup>
  );
};

export default Legend;
