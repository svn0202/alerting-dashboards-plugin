/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import { FieldArray } from 'formik';
import AttributeEditor from '../../../../../components/AttributeEditor';
import SubHeader from '../../../../../components/SubHeader';
import { FormikFieldText } from '../../../../../components/FormControls';
import { hasError, isInvalid, required } from '../../../../../utils/validate';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const handleRenderKeyField = (fieldName, index, isEnabled) => (
  <FormikFieldText
    formRow={index === 0}
    fieldProps={{
      validate: required,
    }}
    rowProps={{
      label: index === 0 ? 'Key' : null,
      isInvalid,
      error: hasError,
    }}
    inputProps={{
      isInvalid,
      disabled: !isEnabled,
    }}
    name={fieldName}
  />
);

const handleRenderValueField = (fieldName, index, isEnabled) => (
  <FormikFieldText
    formRow={index === 0}
    fieldProps={{
      validate: required,
    }}
    rowProps={{
      label: index === 0 ? alertingI18n.Value_8dce170de2 : null,
    }}
    inputProps={{
      isInvalid,
      disabled: !isEnabled,
    }}
    name={fieldName}
  />
);

const propTypes = {
  type: PropTypes.string.isRequired,
  headerParams: PropTypes.array.isRequired,
};
const HeaderParamsEditor = ({ type, headerParams }) => (
  <Fragment>
    <SubHeader title={<h6>{alertingI18n.Header_information_f893bf5d62}</h6>} description={''} />
    <FieldArray name={`${type}.headerParams`} validateOnChange={true}>
      {(arrayHelpers) => (
        <AttributeEditor
          onAdd={() => arrayHelpers.push({ key: '', value: '' })}
          onRemove={(index) => index !== 0 && arrayHelpers.remove(index)}
          items={headerParams}
          name={`${type}.headerParams`}
          addButtonText={alertingI18n.Add_header_d5a110d69b}
          removeButtonText={alertingI18n.Remove_header_3e19869f4c}
          onRenderKeyField={handleRenderKeyField}
          onRenderValueField={handleRenderValueField}
          isEnabled={false}
        />
      )}
    </FieldArray>
  </Fragment>
);

HeaderParamsEditor.propTypes = propTypes;

export default HeaderParamsEditor;
