/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, useEffect, useState } from 'react';
import {
  EuiConfirmModal,
  EuiLink,
  EuiOverlayMask
} from '@elastic/eui';
import { getDataSourceQueryObj, constructUrlFromDataSource } from '../../pages/utils/helpers';
import { alertingI18n, alertingFmt } from '../../utils/alerting_i18n';

interface DeleteModalProps {
  monitors: any[];
  httpClient?: any;
  onClickDelete: () => void;
  closeDeleteModal: () => void;
}

export const DEFAULT_DELETION_TEXT = 'delete';

export const DeleteMonitorModal = ({
    monitors,
    httpClient,
    closeDeleteModal,
    onClickDelete
  }: DeleteModalProps) => {
  const [associatedWorkflows, setAssociatedWorkflows] = useState<undefined | any[]>(undefined);
  const monitorNames = monitors.map(monitor => monitor.name);
  const [warningHeading, setWarningHeading] = useState<string>(alertingFmt.deleteMonitorQ(monitorNames[0]));
  const [warningBody, setWarningBody] = useState<React.ReactNode>(alertingI18n.This_action_cannot_be_undone_951f495b34);
  const [allowDelete, setAllowDelete] = useState(true);

  useEffect(() => {
    if (monitors.length === 1 && monitors[0].associatedCompositeMonitorCnt > 0) {
      if (monitors[0].associated_workflows) {
        setAssociatedWorkflows(monitors[0].associated_workflows);
      }
      else {
        const dataSourceQuery = getDataSourceQueryObj();
        httpClient?.get(`../api/alerting/monitors/${monitors[0].id}`, dataSourceQuery)
        .then((res: any) => {
          setAssociatedWorkflows(res.resp.associated_workflows);
        })
        .catch((err :any) => {
          console.error('err', err);
        });
      }
  
      setWarningHeading(alertingFmt.unableToDelete(monitorNames[0]));
      setWarningBody(
        <>
          {alertingFmt.delegateMonitorWarning(monitorNames[0])}
          { associatedWorkflows ?
                <ul>
                  {associatedWorkflows.map(({ id, name }) => <li><EuiLink target='_blank' href={constructUrlFromDataSource(`#/monitors/${id}?type=workflow`)}>{name}</EuiLink></li>)}
                </ul>
              : null
          }
        </>
      );
      setAllowDelete(false);
    }
    else if (monitorNames.length > 1) {
      setWarningHeading(alertingFmt.deleteNMonitorsQ(monitorNames.length));
      setWarningBody(
        <>
          {alertingFmt.monitorsPermanentlyDeleted(warningBody)}
          <ul>
            {monitorNames.map((name, idx) => <li key={idx}>{name}</li>)}
          </ul>
        </>
      );
    }
  }, [associatedWorkflows]);

  return (
    <EuiOverlayMask>
      <EuiConfirmModal
        title={warningHeading}
        onCancel={closeDeleteModal}
        onConfirm={() => {
          if (allowDelete) {
            onClickDelete();
          }
          closeDeleteModal();
        }}
        cancelButtonText={allowDelete ? alertingI18n.Cancel_77dfd2135f : undefined}
        confirmButtonText={allowDelete ? alertingI18n.Delete_f6fdbe48dc : alertingI18n.Close_bbfa773e5a}
        buttonColor={allowDelete ? 'danger' : 'primary'}
        defaultFocusedButton="confirm"
      >
        {warningBody}
      </EuiConfirmModal>
    </EuiOverlayMask>
  );
}
