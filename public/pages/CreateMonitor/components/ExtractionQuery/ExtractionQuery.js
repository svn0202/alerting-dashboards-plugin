/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiCodeEditor, EuiFlexGroup, EuiFlexItem, EuiCompressedFormRow } from '@elastic/eui';
import 'brace/mode/json';
import 'brace/mode/plain_text';
import 'brace/snippets/javascript';
import 'brace/ext/language_tools';

import { FormikCodeEditor } from '../../../../components/FormControls';
import { isInvalid, hasError, validateExtractionQuery } from '../../../../utils/validate';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const ExtractionQuery = ({ isDarkMode, response }) => (
  <EuiFlexGroup>
    <EuiFlexItem>
      <FormikCodeEditor
        name="query"
        formRow
        fieldProps={{ validate: validateExtractionQuery }}
        rowProps={{
          label: alertingI18n.Define_extraction_query_2afe065310,
          fullWidth: true,
          isInvalid,
          error: hasError,
        }}
        inputProps={{
          mode: 'json',
          width: '100%',
          height: '500px',
          theme: isDarkMode ? 'sense-dark' : 'github',
          onChange: (query, field, form) => {
            form.setFieldValue('query', query);
          },
          onBlur: (e, field, form) => {
            form.setFieldTouched('query', true);
          },
          'data-test-subj': 'extractionQueryCodeEditor',
        }}
      />
    </EuiFlexItem>
    <EuiFlexItem>
      <EuiCompressedFormRow label={alertingI18n.Extraction_query_response_f9696761a7} fullWidth>
        <EuiCodeEditor
          mode="json"
          theme={isDarkMode ? 'sense-dark' : 'github'}
          width="100%"
          height="500px"
          value={response}
          readOnly
        />
      </EuiCompressedFormRow>
    </EuiFlexItem>
  </EuiFlexGroup>
);

export default ExtractionQuery;
