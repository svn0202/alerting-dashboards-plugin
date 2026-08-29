/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import { EuiConfirmModal, EuiInMemoryTable, EuiOverlayMask } from '@elastic/eui';
import { alertingI18n } from '../../../../utils/alerting_i18n';

export default class AcknowledgeModal extends Component {
  constructor(props) {
    super(props);

    this.state = { selectedItems: [] };

    this.onConfirm = this.onConfirm.bind(this);
    this.onSelectionChange = this.onSelectionChange.bind(this);
  }

  onConfirm() {
    const { selectedItems } = this.state;
    if (!selectedItems.length) return;
    this.props.onAcknowledge(selectedItems);
  }

  onSelectionChange(selectedItems) {
    this.setState({ selectedItems });
  }

  renderTime(time) {
    const momentTime = moment(time);
    if (time && momentTime.isValid()) return momentTime.format('MM/DD/YY h:mm a');
    return '--';
  }

  render() {
    const { alerts, totalAlerts } = this.props;

    const columns = [
      {
        field: 'monitor_name',
        name: alertingI18n.Monitor_ec0f106980,
        truncateText: true,
      },
      {
        field: 'trigger_name',
        name: alertingI18n.Trigger_d3f06a581b,
        truncateText: true,
      },
      {
        field: 'start_time',
        name: alertingI18n.Start_Time_41c1074ddb,
        truncateText: false,
        render: this.renderTime,
      },
      {
        field: 'severity',
        name: alertingI18n.Severity_de314fa0c9,
        align: 'right',
        truncateText: false,
      },
    ];
    // TODO: Acknowledge loading, disable selection
    // TODO: Empty state, no active alerts found, or too many alerts found
    const selection = { onSelectionChange: this.onSelectionChange };

    return (
      <EuiOverlayMask>
        <EuiConfirmModal
          title={alertingI18n.Acknowledge_Alerts_93a6f46b45}
          maxWidth={650}
          onCancel={this.props.onClickCancel}
          onConfirm={this.onConfirm}
          cancelButtonText="cancel"
          confirmButtonText={alertingI18n.Acknowledge_9beb96dac8}
        >
          <p>{alertingI18n.Select_which_alerts_to_acknowledge_7ee2ad12a3}</p>
          <EuiInMemoryTable
            items={alerts}
            itemId="id"
            columns={columns}
            isSelectable={true}
            selection={selection}
            onTableChange={this.onTableChange}
            style={{
              // TODO: Move to classname
              borderTop: '1px solid #D9D9D9',
              borderLeft: '1px solid #D9D9D9',
              borderRight: '1px solid #D9D9D9',
            }}
          />
        </EuiConfirmModal>
      </EuiOverlayMask>
    );
  }
}

const AlertType = PropTypes.shape({});

AcknowledgeModal.propTypes = {
  alerts: PropTypes.arrayOf(PropTypes.any).isRequired,
  totalAlerts: PropTypes.number.isRequired,
  onClickCancel: PropTypes.func.isRequired,
  onAcknowledge: PropTypes.func.isRequired,
};
