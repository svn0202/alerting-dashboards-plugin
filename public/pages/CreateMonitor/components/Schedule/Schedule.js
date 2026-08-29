/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Fragment } from 'react';
import { EuiSpacer, EuiText } from '@elastic/eui';
import { Frequency, FrequencyPicker } from './Frequencies';
import Interval from './Frequencies/Interval';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const Schedule = ({ isAd, flyoutMode }) => (
  <Fragment>
    {!flyoutMode && (
      <EuiText style={{ marginBottom: '0px' }}>
        <h4>{alertingI18n.Schedule_0a8adac9d6}</h4>
      </EuiText>
    )}

    {isAd && !flyoutMode ? (
      <EuiText color={'subdued'} size={'xs'} style={{ maxWidth: '400px' }}>
        <p>{alertingI18n.adScheduleHelp}</p>
      </EuiText>
    ) : null}

    {!flyoutMode && <EuiSpacer size="m" />}
    <div style={{ maxWidth: '400px' }}>
      {isAd ? (
        <Interval />
      ) : (
        <div>
          <Frequency flyoutMode={flyoutMode} />
          <EuiSpacer size={flyoutMode ? 'm' : 's'} />
          <FrequencyPicker />
        </div>
      )}
    </div>
  </Fragment>
);

export default Schedule;
