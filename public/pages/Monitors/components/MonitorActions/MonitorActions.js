/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component } from 'react';
import {
  EuiSmallButton,
  EuiContextMenuItem,
  EuiContextMenuPanel,
  EuiFlexGroup,
  EuiFlexItem,
  EuiPopover,
} from '@elastic/eui';

import { APP_PATH } from '../../../../utils/constants';
import { PageHeader } from '../../../../components/PageHeader/PageHeader';
import { alertingI18n } from '../../../../utils/alerting_i18n';

export default class MonitorActions extends Component {
  state = {
    isActionsOpen: false,
  };

  getActions = () => {
    // TODO: Support bulk acknowledge alerts across multiple monitors after figuring out the correct parameter for getAlerts API.
    // Disabling the acknowledge button for now when more than 1 monitors selected.
    const { isEditDisabled, isDeleteDisabled } = this.props;
    const actions = [
      <EuiContextMenuItem
        key="acknowledge"
        data-test-subj="acknowledgeItem"
        onClick={() => {
          this.onCloseActions();
          this.props.onBulkAcknowledge();
        }}
      >
        {alertingI18n.Acknowledge_9beb96dac8}
      </EuiContextMenuItem>,
      <EuiContextMenuItem
        key="edit"
        data-test-subj="editItem"
        onClick={() => {
          this.onCloseActions();
          this.props.onClickEdit();
        }}
        disabled={isEditDisabled}
      >
        {alertingI18n.Edit_5301648dcf}
      </EuiContextMenuItem>,
      <EuiContextMenuItem
        key="enable"
        data-test-subj="enableItem"
        onClick={() => {
          this.onCloseActions();
          this.props.onBulkEnable();
        }}
      >
        {alertingI18n.Enable_20063ad905}
      </EuiContextMenuItem>,
      <EuiContextMenuItem
        key="disable"
        data-test-subj="disableItem"
        onClick={() => {
          this.onCloseActions();
          this.props.onBulkDisable();
        }}
      >
        {alertingI18n.Disable_9a7d4e0687}
      </EuiContextMenuItem>,
      <EuiContextMenuItem
        key="delete"
        data-test-subj="deleteItem"
        onClick={() => {
          this.onCloseActions();
          this.props.onBulkDelete();
        }}
        disabled={isDeleteDisabled}
      >
        {alertingI18n.Delete_f6fdbe48dc}
      </EuiContextMenuItem>,
    ];
    if (isEditDisabled) actions.splice(0, 1);
    return actions;
  };

  onCloseActions = () => {
    this.setState({ isActionsOpen: false });
  };

  onClickActions = () => {
    this.setState((prevState) => ({ isActionsOpen: !prevState.isActionsOpen }));
  };

  render() {
    const { isActionsOpen } = this.state;
    const { isEditDisabled, onClickEdit } = this.props;
    const createMonitorControl = (
      <EuiSmallButton
        fill href={`#${APP_PATH.CREATE_MONITOR}`}
        data-test-subj="createButton"
        iconType="plus"
        iconSide="left"
        iconGap="s"
      >
        {alertingI18n.Create_monitor_7de43e6810}
      </EuiSmallButton>
    );

    return (
      <EuiFlexGroup justifyContent="spaceBetween" alignItems="center" gutterSize="s">
        <EuiFlexItem grow={false}>
          <EuiPopover
            id="actionsPopover"
            button={
              <EuiSmallButton
                onClick={this.onClickActions}
                iconType="arrowDown"
                iconSide="right"
                data-test-subj="actionsButton"
              >
                {alertingI18n.Actions_c3cd636a58}
              </EuiSmallButton>
            }
            isOpen={isActionsOpen}
            closePopover={this.onCloseActions}
            panelPaddingSize="none"
            anchorPosition="downLeft"
          >
            <EuiContextMenuPanel items={this.getActions()} size="s" />
          </EuiPopover>
        </EuiFlexItem>
        <PageHeader
          appRightControls={[
            {
              renderComponent: createMonitorControl,
            },
          ]}
        >
          <EuiFlexItem grow={false}>{createMonitorControl}</EuiFlexItem>
        </PageHeader>
      </EuiFlexGroup>
    );
  }
}
