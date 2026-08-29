/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import _ from 'lodash';
import { renderTime } from '../../utils/tableUtils';
import FindingFlyout from './FindingFlyout';
import FindingsPopover from './FindingsPopover';
import queryString from 'query-string';
import { backendErrorNotification } from '../../../../utils/helpers';
import { MAX_FINDINGS_COUNT } from '../../containers/FindingsDashboard';
import { OPERATORS_MAP } from '../../../CreateMonitor/components/MonitorExpressions/expressions/utils/constants';
import { validDocLevelGraphQueries } from '../../../CreateMonitor/components/DocumentLevelMonitorQueries/utils/helpers';
import { getDataSourceQueryObj } from '../../../utils/helpers';
import { alertingI18n } from '../../../../utils/alerting_i18n';

export const TABLE_TAB_IDS = {
  ALERTS: { id: 'alerts', name: alertingI18n.Alerts_d0efe0b2c7 },
  FINDINGS: { id: 'findings', name: alertingI18n.Document_findings_a42173c518 },
};

export const ALERTS_FINDING_COLUMN = {
  field: 'related_doc_ids',
  name: alertingI18n.Document_e214b8a299,
  sortable: true,
  truncateText: true,
  render: (related_doc_ids, alert) => {
    if (_.isEmpty(related_doc_ids))
      console.log(alertingI18n.Alerts_index_contains_an_entry_with_0_re_1504476f71, alert);
    return related_doc_ids.length > 1 ? (
      <FindingsPopover docIds={related_doc_ids} />
    ) : (
      related_doc_ids[0]
    );
  },
};

export const getAlertsFindingColumn = (
  httpClient,
  history,
  location,
  notifications,
  flyoutIsOpen,
  openFlyout,
  closeFlyout
) => {
  return {
    field: 'related_doc_ids',
    name: alertingI18n.Document_e214b8a299,
    sortable: true,
    truncateText: true,
    render: (related_doc_ids, alert) => {
      if (_.isEmpty(related_doc_ids))
        console.log(alertingI18n.Alerts_index_contains_an_entry_with_0_re_1504476f71, alert);
      return (
        <FindingFlyout
          alert={alert}
          httpClient={httpClient}
          history={history}
          location={location}
          notifications={notifications}
          dashboardFlyoutIsOpen={flyoutIsOpen}
          openFlyout={openFlyout}
          closeFlyout={closeFlyout}
        />
      );
    },
  };
};

export const findingsColumnTypes = (isAlertsFlyout = false) => [
  {
    field: 'document_list',
    name: alertingI18n.Document_e214b8a299,
    sortable: true,
    truncateText: true,
    render: (document_list, finding) => {
      // TODO FIXME: ExecuteMonitor API currently only returns a list of query names/IDs and the relevant docIds.
      //  As a result, the preview dashboard cannot display document contents.
      return _.isEmpty(document_list) ? (
        finding.related_doc_id
      ) : (
        <FindingFlyout
          isAlertsFlyout={isAlertsFlyout}
          finding={finding}
          document_list={document_list}
        />
      );
    },
  },
  {
    field: 'queries',
    name: alertingI18n.Query_a618b4be8d,
    sortable: true,
    truncateText: false,
    render: (queries, finding) => {
      if (_.isEmpty(queries))
        console.log(alertingI18n.Findings_index_contains_an_entry_with_0__89e0edbb36, finding);
      return queries.length > 1 ? (
        <FindingsPopover queries={queries} />
      ) : (
        `${queries[0].name} (${queries[0].query})`
      );
    },
  },
  {
    field: 'timestamp',
    name: alertingI18n.Time_found_9bb57c0b43,
    sortable: true,
    truncateText: false,
    render: renderTime,
    dataType: 'date',
  },
];

export const getFindingsForMonitor = (findings = [], monitorId = '') => {
  const monitorFindings = [];
  findings.map((finding) => {
    const findingId = _.keys(finding)[0];
    const findingValues = _.get(finding, `${findingId}.finding`);
    const findingMonitorId = findingValues.monitor_id;
    if (!_.isEmpty(findingValues) && findingMonitorId === monitorId)
      monitorFindings.push({ ...findingValues, document_list: finding[findingId].document_list });
  });
  return { findings: monitorFindings, totalFindings: monitorFindings.length };
};

export const parseFindingsForPreview = (previewResponse = {}, index = '', queries = []) => {
  // TODO FIXME: ExecuteMonitor API currently only returns a list of query names/IDs and the relevant docIds.
  //  As a result, the preview dashboard cannot display document contents.
  const findings = [];
  if (validDocLevelGraphQueries(queries)) {
    const queryNames = queries.map((query) => query.queryName);
    const timestamp = Date.now();
    const docIdsToQueries = {};
    _.keys(previewResponse).forEach((queryName) => {
      if (_.includes(queryNames, queryName)) {
        _.get(previewResponse, queryName, []).forEach((id) => {
          if (_.includes(_.keys(docIdsToQueries), id)) {
            const query = _.find(queries, { queryName: queryName });
            docIdsToQueries[id].push({ name: queryName, query: query.query });
          } else {
            const query = _.find(queries, { queryName: queryName });
            const operator = OPERATORS_MAP[_.toUpper(query.operator)].text;
            const querySource = `${query.field} ${operator} ${query.query}`;
            docIdsToQueries[id] = [{ name: queryName, query: querySource }];
          }
        });
      }
    });
    _.keys(docIdsToQueries).forEach((docId) => {
      const finding = {
        index: index,
        related_doc_id: docId,
        queries: docIdsToQueries[docId],
        timestamp: timestamp,
      };
      findings.push(finding);
    });
  }
  return findings;
};

export async function getFindings({
  id,
  from,
  size,
  search,
  sortField,
  sortDirection,
  httpClient,
  history,
  location,
  monitorId,
  notifications,
}) {
  const params = {
    id,
    from,
    size,
    search,
    sortDirection,
    sortField,
  };
  const queryParamsString = queryString.stringify(params);
  location.search;
  history.replace({ ...location, search: queryParamsString });

  // TODO FIXME: Refactor 'size' logic to return all findings for a monitor
  //  once the backend supports retrieving findings for a monitorId.
  params['size'] = Math.max(size, MAX_FINDINGS_COUNT);
  const dataSourceId = getDataSourceQueryObj()?.query?.dataSourceId;
  const extendedParams = {
    ...(dataSourceId !== undefined && { dataSourceId }), // Only include dataSourceId if it exists
    ...params, // Other parameters
  };
  const resp = await httpClient.get('../api/alerting/findings/_search', { query: extendedParams });
  if (resp.ok) {
    return getFindingsForMonitor(resp.findings, monitorId);
  } else {
    console.log(alertingI18n.Error_getting_findings_8f7b1fc8bf, resp);
    backendErrorNotification(notifications, 'get', 'findings', resp.err);
  }
}
