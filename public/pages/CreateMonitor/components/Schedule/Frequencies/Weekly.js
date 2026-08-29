/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Fragment } from 'react';
import { Field } from 'formik';
import _ from 'lodash';
import { EuiCompressedFormRow, EuiFlexGroup, EuiFlexItem, EuiCheckbox } from '@elastic/eui';
import Daily from './Daily';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const checkboxFlexItem = (day, checked, setFieldValue, setFieldTouched) => (
  <EuiFlexItem key={day} grow={false} style={{ marginRight: '0px' }}>
    <EuiCheckbox
      id={day}
      label={_.startCase(day)}
      checked={checked}
      onChange={(e) => {
        setFieldValue(`weekly.${day}`, e.target.checked);
      }}
      onBlur={() => setFieldTouched('weekly')}
      compressed
    />
  </EuiFlexItem>
);

const validate = (value) => {
  const booleans = Object.values(value);
  if (!booleans.some((bool) => bool)) return alertingI18n.Must_select_at_least_one_weekday_a8c28e9e56;
};

const Weekly = ({ compressed }) => (
  <Fragment>
    <Field name="weekly" validate={validate}>
      {({ field: { value }, form: { touched, errors, setFieldValue, setFieldTouched } }) => (
        <EuiCompressedFormRow
          label={alertingI18n.Run_every_443c2e28f1}
          isInvalid={touched.weekly && !!errors.weekly}
          error={errors.weekly}
          style={{ marginTop: '5px' }}
        >
          <EuiFlexGroup alignItems="center">
            {days.map((day) => checkboxFlexItem(day, value[day], setFieldValue, setFieldTouched))}
          </EuiFlexGroup>
        </EuiCompressedFormRow>
      )}
    </Field>
    <Daily compressed={compressed} />
  </Fragment>
);

export default Weekly;
