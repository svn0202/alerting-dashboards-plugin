/*
* Copyright OpenSearch Contributors
* SPDX-License-Identifier: Apache-2.0
*/

import React from "react";
import {
  EuiFlexGroup,
  EuiFlexItem,
  EuiSmallButton
} from "@elastic/eui";
import { alertingI18n } from '../../utils/alerting_i18n';

export interface CommentEditorProps {
  isLoading: boolean;
  saveDisabled?: boolean;
  draftCommentContent: string;
  onSave: React.MouseEventHandler;
  onCancel?: React.MouseEventHandler;
  onContentChange: React.ChangeEventHandler<HTMLTextAreaElement>;
}

export const CommentEditor: React.FC<CommentEditorProps> = ({
  isLoading,
  draftCommentContent,
  saveDisabled,
  onSave,
  onCancel,
  onContentChange,
}) => (
  <EuiFlexGroup gutterSize="s" direction="column" >
    <EuiFlexItem>
      <textarea style={{ resize: 'vertical', fontSize: 14, minHeight: 45 }} value={draftCommentContent} onChange={onContentChange}/>
    </EuiFlexItem>
    <EuiFlexItem grow={false} style={{ alignSelf: 'flex-end' }}>
      <EuiFlexGroup gutterSize="s">
        {onCancel && (
          <EuiFlexItem grow={false}>
            <EuiSmallButton onClick={onCancel}>
              {alertingI18n.Cancel_77dfd2135f}
            </EuiSmallButton>
          </EuiFlexItem>
        )}
        <EuiFlexItem grow={false}>
          <EuiSmallButton onClick={onSave} color="primary" isLoading={isLoading} disabled={saveDisabled} fill>
            {alertingI18n.Save_efc007a393}
          </EuiSmallButton>
        </EuiFlexItem>
      </EuiFlexGroup>
    </EuiFlexItem>
  </EuiFlexGroup>
)
