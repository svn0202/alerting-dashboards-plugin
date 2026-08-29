/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Fragment } from 'react';
import _ from 'lodash';
import {
  EuiSmallButton,
  EuiCallOut,
  EuiFlexGroup,
  EuiFlexItem,
  EuiIcon,
  EuiLink,
  EuiModal,
  EuiModalBody,
  EuiModalFooter,
  EuiModalHeader,
  EuiModalHeaderTitle,
  EuiSpacer,
  EuiText,
} from '@elastic/eui';
import { DEFAULT_EMPTY_DATA, MONITOR_TYPE } from '../../../../utils/constants';
import ContentPanel from '../../../../components/ContentPanel';
import { alertingI18n } from '../../../../utils/alerting_i18n';

export const RECOMMENDED_DURATION = 100;
export const SEARCH_DOCUMENTATION = 'https://opensearch.org/docs/latest/search-plugins/';

const getPerformanceCallOut = () => (
  <EuiCallOut
    title={alertingI18n.Large_queries_may_impact_monitor_and_rem_a8835b3e15}
    color={'warning'}
    iconType={'alert'}
  >
    We recommend reducing your query size and time range or changing data sources to optimize for
    monitor performance.{' '}
    <EuiLink external href={SEARCH_DOCUMENTATION} target={'_blank'}>
      {alertingI18n.learnMore}
    </EuiLink>
  </EuiCallOut>
);

export const getPerformanceModal = ({ edit, onClose, onSubmit, values }) => {
  const monitorType = _.get(
    values,
    'monitor_type',
    _.get(values, 'workflow_type', MONITOR_TYPE.QUERY_LEVEL)
  );

  let hasRemoteClusters;
  switch (monitorType) {
    case MONITOR_TYPE.CLUSTER_METRICS:
      hasRemoteClusters = !_.isEmpty(_.get(values, 'uri.clusters', []));
      break;
    default:
      // Indexes for remote clusters will store the index name in
      // the 'value' attribute of the object, not the 'label' attribute.
      hasRemoteClusters = _.get(values, 'index', [])
        .map(({ label, value }) => value || label)
        .some((indexName) => indexName.includes(':'));
  }

  return (
    <EuiModal onClose={onClose}>
      <EuiModalHeader>
        <EuiModalHeaderTitle>
          <EuiText size="s">
            <h2>{alertingI18n.Monitor_is_not_optimized_de70047eb0}</h2>
          </EuiText>
        </EuiModalHeaderTitle>
      </EuiModalHeader>

      <EuiModalBody>
        <EuiText size="s">
          <p>{alertingI18n.The_following_use_cases_may_impact_this__1d752c35bb}</p>
          <ul>
            {hasRemoteClusters && <li>{alertingI18n.One_or_more_remote_indexes_may_affect_mo_0c8f04dfc5}</li>}
            <li>{alertingI18n.Large_queries_may_impact_monitor_and_rem_a8835b3e15}</li>
          </ul>
        </EuiText>
      </EuiModalBody>

      <EuiModalFooter>
        <EuiSmallButton fill={false} onClick={onSubmit}>
          {edit ? alertingI18n.updateAnyway : alertingI18n.createAnyway}
        </EuiSmallButton>

        <EuiSmallButton fill={true} onClick={onClose}>
          {alertingI18n.reconfigure}
        </EuiSmallButton>
      </EuiModalFooter>
    </EuiModal>
  );
};

const QueryPerformance = ({ response, actions }) => {
  const monitorDuration = _.get(response, 'took', DEFAULT_EMPTY_DATA);
  const monitorDurationCallout = monitorDuration >= RECOMMENDED_DURATION;

  // TODO: Need to confirm the purpose of requestDuration.
  //  There's no explanation for it in the frontend code even back to opendistro implementation.
  const requestDuration = _.get(response, 'invalid.path', DEFAULT_EMPTY_DATA);
  const requestDurationCallout = requestDuration >= RECOMMENDED_DURATION;
  const displayPerfCallOut = monitorDurationCallout || requestDurationCallout;
  const alertIcon = (
    <>
      &nbsp;
      <EuiIcon type={'alert'} />
    </>
  );
  return (
    <Fragment>
      {displayPerfCallOut && (
        <>
          {getPerformanceCallOut()}
          <EuiSpacer />
        </>
      )}

      <ContentPanel
        title={alertingI18n.Monitor_performance_5046db6674}
        titleSize="s"
        panelStyles={{ paddingLeft: '10px', paddingRight: '10px' }}
        actions={actions}
      >
        <EuiSpacer size="s" />
        <EuiFlexGroup alignItems="flexStart" gutterSize="xl">
          <EuiFlexItem grow={false}>
            <EuiText size={'xs'} color={monitorDurationCallout ? 'danger' : undefined}>
              <strong>{alertingI18n.Monitor_duration_db44d63b5f}</strong>
              <span style={{ display: 'block' }}>
                {`${monitorDuration} ms`}
                {monitorDurationCallout ? alertIcon : undefined}
              </span>
            </EuiText>
          </EuiFlexItem>
          <EuiFlexItem grow={false}>
            <EuiText size={'xs'} color={requestDurationCallout ? 'danger' : undefined}>
              <strong>{alertingI18n.Request_duration_b694af6810}</strong>
              <span style={{ display: 'block' }}>
                {requestDuration}
                {requestDurationCallout ? alertIcon : undefined}
              </span>
            </EuiText>
          </EuiFlexItem>
          <EuiFlexItem grow={false}>
            <EuiText size="xs">
              <strong>{alertingI18n.Hits_a6179b4c31}</strong>
              <span style={{ display: 'block' }}>
                {_.get(response, 'hits.total.value', DEFAULT_EMPTY_DATA)}
              </span>
            </EuiText>
          </EuiFlexItem>
        </EuiFlexGroup>
      </ContentPanel>
    </Fragment>
  );
};

export default QueryPerformance;
