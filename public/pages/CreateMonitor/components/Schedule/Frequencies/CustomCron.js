/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EuiText, EuiLink, EuiFlexGroup, EuiFlexItem } from '@elastic/eui';

import FormikTextArea from '../../../../../components/FormControls/FormikTextArea/FormikTextArea';
import TimezoneComboBox from './TimezoneComboBox';
import { isInvalid, hasError } from '../../../../../utils/validate';
import { URL } from '../../../../../../utils/constants';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const cronHelpLink = (
  <EuiLink target="_blank" href={URL.DOCUMENTATION} external>
    {alertingI18n.cronExpressions}
  </EuiLink>
);

const cronHelpText = <EuiText size="s">{alertingI18n.cronHelpPrefix} {cronHelpLink} {alertingI18n.cronHelpSuffix}</EuiText>;

const CustomCron = () => (
  <EuiFlexGroup direction="column" style={{ marginTop: '5px' }}>
    <EuiFlexItem style={{ marginTop: '0px' }}>
      <FormikTextArea
        name="cronExpression"
        formRow
        rowProps={{
          label: alertingI18n.Run_every_443c2e28f1,
          helpText: cronHelpText,
          isInvalid,
          error: hasError,
          style: { marginTop: '0px' },
        }}
        inputProps={{ 'data-test-subj': 'customCron_cronExpression_field' }}
      />
    </EuiFlexItem>
    <EuiFlexItem style={{ marginTop: '0px' }}>
      <TimezoneComboBox />
    </EuiFlexItem>
  </EuiFlexGroup>
);

export default CustomCron;
