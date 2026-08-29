/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import PropTypes from 'prop-types';

import { EuiConfirmModal, EuiOverlayMask, EUI_MODAL_CANCEL_BUTTON } from '@elastic/eui';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

const propTypes = {
  isVisible: PropTypes.bool.isRequired,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

const DeleteConfirmation = ({ isVisible, onConfirm, onCancel }) => {
  return isVisible ? (
    <EuiOverlayMask>
      <EuiConfirmModal
        title={alertingI18n.Delete_this_destination_6dc1b0d009}
        onCancel={onCancel}
        onConfirm={onConfirm}
        cancelButtonText={alertingI18n.no}
        confirmButtonText={alertingI18n.yes}
        buttonColor="danger"
        defaultFocusedButton={EUI_MODAL_CANCEL_BUTTON}
      />
    </EuiOverlayMask>
  ) : null;
};

DeleteConfirmation.propTypes = propTypes;

export default DeleteConfirmation;
