/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState, useCallback } from 'react';
import {
  EuiFlexItem,
  EuiFlexGroup,
  EuiFlyoutHeader,
  EuiFlyoutBody,
  EuiFlyoutFooter,
  EuiTitle,
  EuiSpacer,
  EuiSmallButton,
  EuiSmallButtonEmpty,
  EuiFormFieldset,
  EuiCheckableCard,
  EuiText
} from '@elastic/eui';
import './styles.scss';
import CreateNew from './CreateNew';
import AssociateExisting from './AssociateExisting';
import _ from 'lodash';
import { Formik } from 'formik';
import {
  getInitialValues,
  submit,
} from '../../../pages/CreateMonitor/containers/CreateMonitor/utils/helpers';
import {
  createSavedObjectAssociation,
  validateAssociationIsAllow,
} from '../../../utils/savedObjectHelper';
import { SEARCH_TYPE } from '../../../utils/constants';
import { getClient, getNotifications } from '../../../services';
import { alertingI18n, alertingFmt } from '../../../utils/alerting_i18n';

function AddAlertingMonitor({
  embeddable,
  closeFlyout,
  flyoutMode,
  setFlyoutMode,
  monitors,
  selectedMonitorId,
  setSelectedMonitorId,
  index,
  detectorId,
  isAssociateAllowed,
  limitReachedCallout,
}) {
  const history = {
    location: { pathname: '/create-monitor', search: '', hash: '', state: undefined },
    push: () => null,
    goBack: closeFlyout,
  };
  const setFlyout = () => null;
  const httpClient = getClient();
  const notifications = getNotifications();
  const title = embeddable.vis?.title;
  const timeField = _.get(embeddable, 'vis.data.aggs.aggs.[1].params.field.displayName');
  const searchType = flyoutMode === 'adMonitor' ? SEARCH_TYPE.AD : '';
  const initialValues = useMemo(
    () =>
      getInitialValues({ ...history, title, index, timeField, flyoutMode, searchType, detectorId, embeddable }),
    []
  );
  const [isLoading, setIsLoading] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const onCreate = useCallback( async (values, formikBag) => {
    if (await validateAssociationIsAllow(embeddable.vis.id, true)) {
      submit({
        values,
        formikBag,
        history,
        updateMonitor: () => null,
        notifications,
        httpClient,
        onSuccess: async ({ monitor }) => {
          await createSavedObjectAssociation(monitor._id, embeddable)
            .then((resp) => {
              closeFlyout();
              notifications.toasts.addSuccess({
                title: alertingFmt.associatedWithVisualization(monitor.name, title),
                text: alertingI18n.The_alert_appears_on_the_visualization_w_1b54e2a33a,
              });
            })
            .catch((error) => {
              notifications.toasts.addDanger(
                alertingFmt.associateFailedCreated(monitor.name, title, error.message)
              );
            });
        },
      });
    }
  }, [history, notifications, httpClient, closeFlyout, title, embeddable]);
  const onAssociateExisting = useCallback( async () => {
    const monitorName = _.get(
      monitors.find((monitor) => monitor.id === selectedMonitorId),
      'name',
      alertingFmt.failedMonitorName()
    );

    // create saved object or dispatch an event that will create the obj
    await createSavedObjectAssociation(selectedMonitorId, embeddable)
      .then((resp) => {
        closeFlyout();
        notifications.toasts.addSuccess({
          title: alertingFmt.associatedWithVisualization(monitorName, title),
          text: alertingI18n.The_alert_appears_on_the_visualization_w_1b54e2a33a,
        });
      })
      .catch((error) => {
        closeFlyout();
        notifications.toasts.addDanger(
          alertingFmt.associateFailed(monitorName, title, error.message)
        );
      });
  }, [monitors, selectedMonitorId, embeddable, closeFlyout, notifications, title]);
  const onSubmit = useCallback( async ({ handleSubmit, validateForm }) => {
    setIsLoading(true);
    if (['create', 'adMonitor'].includes(flyoutMode)) {
      const errors = await validateForm();

      if (Object.keys(errors).length > 0) {
        // Delay to allow errors to render
        setTimeout(() => {
          document
            .querySelector('.euiFlyoutBody__overflow')
            .scrollTo({ top: 0, behavior: 'smooth' });
        }, 300);
        setIsLoading(false);
        setShowErrors(true);
      }

      handleSubmit();
    } else if (flyoutMode === 'existing') {
      onAssociateExisting();
    }
  }, [setIsLoading, flyoutMode, setShowErrors, onAssociateExisting]);

  return (
    <div className="add-alerting-monitor">
      <Formik initialValues={initialValues} onSubmit={onCreate} validateOnChange={false}>
        {(formikProps) => {
          const { handleSubmit, isSubmitting, validateForm } = formikProps;

          return (
            <>
              <EuiFlyoutHeader hasBorder>
                <EuiText size="s">
                  <h2 id="add-alerting-monitor__title">
                    {flyoutMode === 'adMonitor' ? alertingI18n.Set_up_alerts_5eb98a66d9 : alertingI18n.Add_alerting_monitor_ec2c0c6ef7}
                  </h2>
                </EuiText>
              </EuiFlyoutHeader>
              <EuiFlyoutBody>
                {!isAssociateAllowed && (
                  <div>
                    {limitReachedCallout}
                    <EuiSpacer size="m" />
                  </div>
                )}
                <div className="add-alerting-monitor__scroll">
                  {flyoutMode !== 'adMonitor' && isAssociateAllowed && (
                    <>
                      <EuiFormFieldset
                        legend={{
                          display: 'hidden',
                          children: (
                            <EuiTitle>
                              <span>
                                {alertingI18n.createMonitorOrAssociate}
                              </span>
                            </EuiTitle>
                          ),
                        }}
                        className="add-alerting-monitor__modes"
                      >
                        {[
                          {
                            id: 'add-alerting-monitor__create',
                            label: alertingI18n.Create_new_monitor_4b353cad4b,
                            value: 'create',
                          },
                          {
                            id: 'add-alerting-monitor__existing',
                            label: alertingI18n.Associate_existing_monitor_6cbefec717,
                            value: 'existing',
                          },
                        ].map((option) => (
                          <EuiCheckableCard
                            {...{
                              ...option,
                              key: option.id,
                              name: option.id,
                              checked: option.value === flyoutMode,
                              onChange: () => setFlyoutMode(option.value),
                            }}
                          />
                        ))}
                      </EuiFormFieldset>
                      <EuiSpacer size="m" />
                    </>
                  )}
                  {['create', 'adMonitor'].includes(flyoutMode) && (
                    <CreateNew
                      {...{
                        embeddable,
                        flyoutMode,
                        formikProps,
                        history,
                        setFlyout,
                        detectorId,
                        isAssociateAllowed,
                        showErrors,
                      }}
                    />
                  )}
                  {flyoutMode === 'existing' && (
                    <AssociateExisting {...{ monitors, selectedMonitorId, setSelectedMonitorId }} />
                  )}
                  <EuiSpacer size="l" />
                </div>
              </EuiFlyoutBody>
              <EuiFlyoutFooter>
                <EuiFlexGroup justifyContent="spaceBetween">
                  <EuiFlexItem grow={false}>
                    <EuiSmallButtonEmpty onClick={closeFlyout}>{alertingI18n.Cancel_77dfd2135f}</EuiSmallButtonEmpty>
                  </EuiFlexItem>
                  <EuiFlexItem grow={false}>
                    <EuiSmallButton
                      onClick={() => onSubmit({ handleSubmit, validateForm })}
                      fill
                      isLoading={isLoading}
                      disabled={!isAssociateAllowed}
                    >
                      {flyoutMode === 'existing' ? alertingI18n.associateMonitorButton : alertingI18n.createMonitorButton}
                    </EuiSmallButton>
                  </EuiFlexItem>
                </EuiFlexGroup>
              </EuiFlyoutFooter>
            </>
          );
        }}
      </Formik>
    </div>
  );
}

export default AddAlertingMonitor;
