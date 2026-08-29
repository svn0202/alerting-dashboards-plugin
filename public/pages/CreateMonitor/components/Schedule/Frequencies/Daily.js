/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Field } from 'formik';
import moment from 'moment';
import { EuiFormRow, EuiDatePicker, EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import TimezoneComboBox from './TimezoneComboBox';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const Daily = ({ compressed }) => {
  return (
    <EuiFlexGroup direction="column" style={{ marginTop: '5px' }}>
      <EuiFlexItem style={{ marginTop: '0px' }}>
        <Field name="daily">
          {({
            field: { value, onChange, onBlur, className, ...rest },
            form: { touched, errors, setFieldValue },
          }) => (
            <EuiFormRow label={alertingI18n.Around_68908ffb5e} style={{ marginTop: '0px' }} compressed={compressed}>
              <EuiDatePicker
                showTimeSelect
                showTimeSelectOnly
                selected={moment().hours(value).minutes(0)}
                onChange={(date) => {
                  setFieldValue('daily', date.hours());
                }}
                dateFormat="hh:mm A"
                timeIntervals={60}
                className={compressed ? 'euiFieldText--compressed' : ''}
                {...rest}
              />
            </EuiFormRow>
          )}
        </Field>
      </EuiFlexItem>
      <EuiFlexItem style={{ marginTop: '0px' }}>
        <TimezoneComboBox />
      </EuiFlexItem>
    </EuiFlexGroup>
  );
};

export default Daily;
