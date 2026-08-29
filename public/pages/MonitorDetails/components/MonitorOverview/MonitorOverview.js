/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { EuiFlexGrid, EuiFlexItem } from '@elastic/eui';
import ContentPanel from '../../../../components/ContentPanel/index';
import OverviewStat from '../OverviewStat/index';
import getOverviewStats from './utils/getOverviewStats';
import { RelatedMonitors } from '../RelatedMonitors/RelatedMonitors';
import { RelatedMonitorsFlyout } from '../RelatedMonitors/RelatedMonitorsFlyout';
import { getURL } from '../../../utils/helpers';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const MonitorOverview = ({
  monitor,
  monitorId,
  monitorVersion,
  activeCount,
  detector,
  detectorId,
  delegateMonitors,
  localClusterName,
  setFlyout,
  landingDataSourceId,
}) => {
  const [flyoutData, setFlyoutData] = useState(undefined);

  let relatedMonitorsStat = null;
  let relatedMonitorsData = null;
  if (monitor.associated_workflows) {
    const links = monitor.associated_workflows.map(({ id, name }) => ({
      name,
      href: getURL(`#/monitors/${id}?type=workflow`, landingDataSourceId),
    }));
    relatedMonitorsData = {
      header: alertingI18n.Associations_with_composite_monitors_8a828d93a1,
      tableHeader: alertingI18n.Composite_monitors_c57bdfe14a,
      links,
    };
  } else if (delegateMonitors.length) {
    const links = delegateMonitors.map(({ id, name }) => ({
      name,
      href: getURL(`#/monitors/${id}?type=monitor`, landingDataSourceId),
    }));

    relatedMonitorsData = {
      header: alertingI18n.Delegate_monitors_79a3573702,
      tableHeader: alertingI18n.Delegate_monitors_79a3573702,
      links,
    };
  }
  if (relatedMonitorsData) {
    const { header, links } = relatedMonitorsData;
    const value =
      links.length > 0 ? (
        <RelatedMonitors links={links} onShowAll={() => setFlyoutData(relatedMonitorsData)} />
      ) : (
        '-'
      );

    relatedMonitorsStat = (
      <EuiFlexItem style={{ overflow: 'hidden' }}>
        <OverviewStat key={header} header={header} value={value} />
      </EuiFlexItem>
    );
  }

  const onFlyoutClose = () => setFlyoutData(undefined);

  const items = getOverviewStats(
    monitor,
    monitorId,
    monitorVersion,
    activeCount,
    detector,
    detectorId,
    localClusterName,
    setFlyout
  );
  return (
    <>
      {flyoutData && (
        <RelatedMonitorsFlyout
          links={flyoutData.links}
          flyoutData={flyoutData}
          onClose={onFlyoutClose}
        />
      )}
      <ContentPanel title={alertingI18n.Overview_0efc2e6be4} titleSize="s">
        <EuiFlexGrid columns={4}>
          {items.map((props) => (
            <OverviewStat key={props.header} {...props} />
          ))}
          {relatedMonitorsStat}
        </EuiFlexGrid>
      </ContentPanel>
    </>
  );
};

export default MonitorOverview;
