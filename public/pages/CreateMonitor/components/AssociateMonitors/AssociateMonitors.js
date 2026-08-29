/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Fragment, useState, useEffect } from 'react';
import { EuiLink, EuiSpacer, EuiText, EuiTitle } from '@elastic/eui';
import MonitorsList from './components/MonitorsList';
import MonitorsEditor from './components/MonitorsEditor';
import { monitorTypesForComposition } from '../../../../utils/constants';
import { titleTemplate } from '../../../../utils/helpers';
import { getDataSourceId } from '../../../utils/helpers';
import { alertingI18n } from '../../../../utils/alerting_i18n';

export const getMonitors = async (httpClient) => {
  const queryObj = {
    from: 0,
    size: 1000,
    search: '',
    sortField: 'name',
    sortDirection: 'desc',
    state: 'all',
    dataSourceId: getDataSourceId()
  };
  const response = await httpClient.get('../api/alerting/monitors', {
    query: queryObj,
  });

  if (response.ok) {
    const { monitors } = response;
    return monitors
      .filter(
        (monitor) =>
          monitor.monitor?.type === 'monitor' &&
          monitorTypesForComposition.has(monitor.monitor?.monitor_type)
      )
      .map((monitor) => ({
        monitor_id: monitor.id,
        monitor_name: monitor.name,
        monitor_type: monitor.monitor?.monitor_type,
      }));
  } else {
    console.log('error getting monitors:', response);
    return [];
  }
};

const AssociateMonitors = ({ isDarkMode, values, httpClient, errors }) => {
  const [graphUi, setGraphUi] = useState(false);

  useEffect(() => {
    setGraphUi(values.searchType === 'graph');
  }, [values.searchType]);

  return (
    <Fragment>
      {titleTemplate(alertingI18n.Delegate_monitors_79a3573702)}
      <EuiText color={'subdued'} size={'xs'}>
        {alertingI18n.delegateMonitorsHelp}&nbsp;
        <EuiLink
          href={
            'https://opensearch.org/docs/latest/observing-your-data/alerting/monitors/#monitor-types'
          }
          target="_blank"
        >
          {alertingI18n.learnMoreDot}
        </EuiLink>
      </EuiText>

      <EuiSpacer size="m" />

      {graphUi ? (
        <MonitorsList values={values} httpClient={httpClient} />
      ) : (
        <MonitorsEditor values={values} errors={errors} isDarkMode={isDarkMode} />
      )}
    </Fragment>
  );
};

export default AssociateMonitors;
