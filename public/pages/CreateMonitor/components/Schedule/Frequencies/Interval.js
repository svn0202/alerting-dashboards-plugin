/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiFlexItem, EuiFlexGroup } from '@elastic/eui';

import { FormikFieldNumber, FormikSelect } from '../../../../../components/FormControls';
import { alertingI18n } from '../../../../../utils/alerting_i18n';
import {
  isInvalid,
  hasError,
  validatePositiveInteger,
  validateUnit,
} from '../../../../../utils/validate';

export const unitOptions = [
  { value: 'MINUTES', text: alertingI18n.Minute_s_5ba9ff0f83 },
  { value: 'HOURS', text: alertingI18n.Hours_9e25a34e63 },
  { value: 'DAYS', text: alertingI18n.Days_f6bb0f468a },
];

export const unitToLabel = unitOptions.reduce(
  (acc, cur) => ({
    ...acc,
    [cur.value]: cur.text,
  }),
  {}
);

const Interval = () => (
  <EuiFlexGroup alignItems="flexStart" gutterSize="m">
    <EuiFlexItem>
      <FormikFieldNumber
        name="period.interval"
        formRow
        fieldProps={{ validate: validatePositiveInteger }}
        rowProps={{
          label: alertingI18n.Run_every_443c2e28f1,
          isInvalid,
          error: hasError,
        }}
        inputProps={{
          icon: 'clock',
          min: 1,
          'data-test-subj': 'interval_interval_field',
        }}
      />
    </EuiFlexItem>
    <EuiFlexItem>
      <FormikSelect
        name="period.unit"
        formRow
        fieldProps={{ validate: validateUnit }}
        rowProps={{
          hasEmptyLabelSpace: true,
          isInvalid,
          error: hasError,
        }}
        inputProps={{
          options: unitOptions,
          'data-test-subj': 'interval_unit_field',
        }}
      />
    </EuiFlexItem>
  </EuiFlexGroup>
);

export default Interval;
