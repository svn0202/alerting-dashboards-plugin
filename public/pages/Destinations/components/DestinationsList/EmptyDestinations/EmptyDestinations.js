/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import PropTypes from 'prop-types';
import { EuiSmallButton, EuiEmptyPrompt, EuiLink, EuiText } from '@elastic/eui';
import { getManageChannelsUrl } from '../../../../../utils/helpers';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const filterText = (hasNotificationPlugin) =>
  hasNotificationPlugin ? (
    <>
      <p>
        {alertingI18n.noDestinationsMatchingFilters}
      </p>
      <p>
        {alertingI18n.migratedDestinationsFoundIn}&nbsp;
        {<EuiLink href={getManageChannelsUrl()}>{alertingI18n.notifications}</EuiLink>}
      </p>
    </>
  ) : (
    <p>
      {alertingI18n.noDestinationsMatchingFilters}
    </p>
  );

const emptyText = <p>{alertingI18n.There_are_no_existing_destinations_05794685cf}</p>;

const resetFiltersButton = (resetFilters) => (
  <EuiSmallButton fill onClick={resetFilters}>
    {alertingI18n.resetFilters}
  </EuiSmallButton>
);

const propTypes = {
  isFilterApplied: PropTypes.bool.isRequired,
  onResetFilters: PropTypes.func.isRequired,
};

const EmptyDestinations = ({ hasNotificationPlugin, isFilterApplied, onResetFilters }) => (
  <EuiEmptyPrompt
    style={{ maxWidth: '45em' }}
    body={<EuiText>{isFilterApplied ? filterText(hasNotificationPlugin) : emptyText}</EuiText>}
    actions={isFilterApplied ? resetFiltersButton(onResetFilters) : undefined}
  />
);

EmptyDestinations.propTypes = propTypes;

export default EmptyDestinations;
