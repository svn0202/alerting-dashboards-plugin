/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import PropTypes from 'prop-types';
import { EuiEmptyPrompt, EuiText } from '@elastic/eui';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const EmptyDetectorMessage = (props) => (
  <div
    style={{
      borderRadius: '5px',
      padding: '10px',
      border: '1px solid #D9D9D9',
      height: '250px',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...props.containerStyle,
    }}
  >
    <EuiEmptyPrompt
      style={{ maxWidth: '45em' }}
      body={<EuiText>{alertingI18n.You_must_specify_a_detector_4a3d6c2ce9}</EuiText>}
    />
  </div>
);

EmptyDetectorMessage.propTypes = {
  containerStyle: PropTypes.object,
};
EmptyDetectorMessage.defaultProps = {
  containerStyle: {},
};

export { EmptyDetectorMessage };
