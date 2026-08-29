/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import { FieldArray } from 'formik';
import SubHeader from '../../../../../components/SubHeader';
import { FormikSelect } from '../../../../../components/FormControls';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const methodOptions = [
  { value: 'POST', text: 'POST' },
  { value: 'PUT', text: 'PUT' },
  { value: 'PATCH', text: 'PATCH' },
];

const propTypes = {
  type: PropTypes.string.isRequired,
};
const MethodEditor = ({ type }) => (
  <Fragment>
    <SubHeader title={<h6>{alertingI18n.Method_Selection_d91fd4c73e}</h6>} description={''} />
    <FormikSelect
      name={`${type}.method`}
      formRow
      rowProps={{
        label: alertingI18n.Method_88306943fe,
        style: { paddingLeft: '10px' },
      }}
      inputProps={{
        disabled: true,
        options: methodOptions,
      }}
    />
  </Fragment>
);

MethodEditor.propTypes = propTypes;

export default MethodEditor;
