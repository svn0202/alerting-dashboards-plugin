/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FormikSelect } from '../../../../../components/FormControls';
import { isInvalid, hasError } from '../../../../../utils/validate';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const frequencies = [
  { value: 'interval', text: alertingI18n.By_interval_1fabcec14a },
  { value: 'daily', text: alertingI18n.Daily_728298d3db },
  { value: 'weekly', text: alertingI18n.Weekly_158f3da592 },
  { value: 'monthly', text: alertingI18n.Monthly_d31edb7b8a },
  { value: 'cronExpression', text: alertingI18n.Custom_cron_expression_a330193e7e },
];

const flyoutFrequencies = [
  { value: 'interval', text: alertingI18n.By_interval_1fabcec14a },
  { value: 'daily', text: alertingI18n.Daily_728298d3db },
  { value: 'weekly', text: alertingI18n.Weekly_158f3da592 },
  { value: 'monthly', text: alertingI18n.Monthly_d31edb7b8a },
];

const Frequency = ({ flyoutMode }) => (
  <FormikSelect
    name="frequency"
    formRow
    rowProps={{
      label: alertingI18n.Frequency_89836a870e,
      isInvalid,
      error: hasError,
    }}
    inputProps={{
      options: flyoutMode ? flyoutFrequencies : frequencies,
      isInvalid,
      'data-test-subj': 'frequency_field',
    }}
  />
);

export default Frequency;
