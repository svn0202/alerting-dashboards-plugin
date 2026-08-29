/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { alertingI18n, alertingFmt } from '../../../utils/alerting_i18n';
import {
  EuiSmallButton,
  EuiSmallButtonEmpty,
  EuiModal,
  EuiModalBody,
  EuiModalFooter,
  EuiModalHeader,
  EuiModalHeaderTitle,
  EuiOverlayMask,
  EuiSpacer,
  EuiText,
} from '@elastic/eui';

export const ConfirmUnlinkDetectorModal = (props) => {
  const [isModalLoading, setIsModalLoading] = useState(false);
  const isLoading = isModalLoading || props.isListLoading;
  return (
    <EuiOverlayMask>
      <EuiModal data-test-subj="startDetectorsModal" onClose={props.onHide} maxWidth={450}>
        <EuiModalHeader>
          <EuiModalHeaderTitle>{alertingI18n.Remove_association_17e6003817}&nbsp;</EuiModalHeaderTitle>
        </EuiModalHeader>
        <EuiModalBody>
          <EuiText>
            {alertingFmt.unlinkAssociation(props.monitor.name)}
          </EuiText>
          <EuiSpacer size="s" />
        </EuiModalBody>
        <EuiModalFooter>
          {isLoading ? null : (
            <EuiSmallButtonEmpty data-test-subj="cancelButton" onClick={props.onHide}>
              {alertingI18n.Cancel_77dfd2135f}
            </EuiSmallButtonEmpty>
          )}
          <EuiSmallButton
            data-test-subj="confirmButton"
            color="primary"
            fill
            isLoading={isLoading}
            onClick={async () => {
              setIsModalLoading(true);
              props.onConfirm();
            }}
          >
            {alertingI18n.Remove_association_81ff3863fb}
          </EuiSmallButton>
        </EuiModalFooter>
      </EuiModal>
    </EuiOverlayMask>
  );
};
