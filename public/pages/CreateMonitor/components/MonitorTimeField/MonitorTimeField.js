/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import PropTypes from 'prop-types';
import { hasError, isInvalid } from '../../../../utils/validate';
import { validateTimeField } from './utils/validation';
import { FormikComboBox } from '../../../../components/FormControls';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const MonitorTimeField = ({ dataTypes }) => {
  // Default empty option + options from index mappings mapped to ui select form
  const dateFields = Array.from(dataTypes.date || []).concat(
    Array.from(dataTypes.date_nanos || [])
  );
  const options = [].concat(dateFields).map((option) => ({ label: option }));
  return (
    <FormikComboBox
      name="timeField"
      formRow
      fieldProps={{ validate: validateTimeField(dateFields) }}
      rowProps={{
        label: alertingI18n.Time_field_b693da350b,
        helpText: alertingI18n.Choose_the_time_field_you_want_to_use_fo_8414fa81c6,
        isInvalid,
        error: hasError,
        style: { paddingLeft: '10px' },
      }}
      inputProps={{
        placeholder: alertingI18n.Select_a_time_field_c7cd05ccde,
        options,
        onChange: (options, field, form) => {
          form.setFieldValue('timeField', options[0].label);
        },
        isClearable: false,
        singleSelection: { asPlainText: true },
        'data-test-subj': 'timeFieldComboBox',
      }}
    />
  );
};

export default MonitorTimeField;

MonitorTimeField.propTypes = {
  dataTypes: PropTypes.object.isRequired,
};
