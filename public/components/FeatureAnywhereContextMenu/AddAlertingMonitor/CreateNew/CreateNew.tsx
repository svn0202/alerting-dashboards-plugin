/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { EuiCallOut, EuiIcon, EuiSpacer, EuiCompressedSwitch, EuiText, EuiTitle } from '@elastic/eui';
import _ from 'lodash';
import { FieldArray } from 'formik';
import { EmbeddableRenderer, ErrorEmbeddable } from '../../../../../../../src/plugins/embeddable/public';
import {
  getClient,
  getEmbeddable,
  getNotifications,
  getQueryService,
  getUISettings,
  NotificationService,
} from '../../../../services';
import DefineMonitor from '../../../../pages/CreateMonitor/containers/DefineMonitor';
import { formikToMonitor } from '../../../../pages/CreateMonitor/containers/CreateMonitor/utils/formikToMonitor';
import { SEARCH_TYPE } from '../../../../utils/constants';
import MonitorDetails from '../../../../pages/CreateMonitor/containers/MonitorDetails';
import ConfigureTriggers from '../../../../pages/CreateTrigger/containers/ConfigureTriggers';
import { unitToLabel } from '../../../../pages/CreateMonitor/components/Schedule/Frequencies/Interval';
import EnhancedAccordion from '../../EnhancedAccordion';
import { getPlugins } from '../../../../pages/CreateMonitor/containers/CreateMonitor/utils/helpers';
import { dotNotate } from '../../../../utils/SubmitErrorHandler';
import './styles.scss';
import { fetchVisEmbeddable } from '../../../../../../../src/plugins/vis_augmenter/public';
import { VisualizeEmbeddable } from '../../../../../../../src/plugins/visualizations/public';
import { alertingI18n, alertingFmt } from '../../../../utils/alerting_i18n';

function CreateNew({ embeddable, flyoutMode, formikProps, history, setFlyout, detectorId, isAssociateAllowed, showErrors }) {
  const isDarkMode = getUISettings().get('theme:darkMode') || false;
  const notifications = getNotifications();
  const httpClient = getClient();
  const { values, errors, touched, isSubmitting, isValid } = formikProps;
  const [plugins, setPlugins] = useState([]);
  const [generatedEmbeddable, setGeneratedEmbeddable] = useState<
    VisualizeEmbeddable | ErrorEmbeddable
  >();
  const isAd = values.searchType === SEARCH_TYPE.AD;
  const [accordionsOpen, setAccordionsOpen] = useState(detectorId ? { monitorDetails: true } : {});
  const [isShowVis, setIsShowVis] = useState(false);
  const title = embeddable?.vis.title;
  const notificationService = useMemo(() => new NotificationService(httpClient), []);

  const onAccordionToggle = (key) => {
    const newAccordionsOpen = { ...accordionsOpen };
    newAccordionsOpen[key] = !accordionsOpen[key];
    setAccordionsOpen(newAccordionsOpen);
  };
  const { isShowingErrors, errorList } = useMemo(() => {
    const isShowingErrors = Object.keys(errors).length > 0 && !isSubmitting && !isValid;
    const errorList = new Set();

    if (isShowingErrors) {
      const errorPaths = dotNotate(errors);

      Object.keys(errorPaths).forEach((path) => {
        errorList.add(errorPaths[path]);
      });
      // Set accordion values if there are errors for top level
      const newAccordionsOpen = { ...accordionsOpen };
      if (!newAccordionsOpen.advancedData)
        newAccordionsOpen.advancedData = 'aggregations' in errors || 'groupBy' in errors || 'where' in errors || 'bucketValue' in errors;
      if (!newAccordionsOpen.monitorDetails)
        newAccordionsOpen.monitorDetails = 'name' in errors || 'period' in errors;
      setAccordionsOpen(newAccordionsOpen);
    }

    return { isShowingErrors: errorList.size !== 0, errorList: [...errorList] };
  }, [errors, isSubmitting, isValid]);

  // On load
  useEffect(() => {
    const updatePlugins = async () => {
      const newPlugins = await getPlugins(httpClient);
      setPlugins(newPlugins);
    };

    const createEmbeddable = async () => {
      const visEmbeddable = await fetchVisEmbeddable(embeddable.vis.id, getEmbeddable(), getQueryService());
      setGeneratedEmbeddable(visEmbeddable);
    };

    updatePlugins();
    createEmbeddable();
  }, []);

  return (
    <div className="create-new">
      <EuiText size="xs">
        <p>
          {flyoutMode === 'create' &&
            alertingI18n.Create_query_level_monitor_associated_wi_2671271b73}
          {flyoutMode === 'adMonitor' &&
            alertingI18n.Set_up_and_configure_alerting_monitor_fo_8b006f731c}{' '}
          <a
            href="https://opensearch.org/docs/latest/monitoring-plugins/alerting/index/"
            target="_blank"
          >
            {alertingI18n.learnMore} <EuiIcon type="popout" />
          </a>
        </p>
      </EuiText>
      {isShowingErrors && showErrors && (
        <>
          <EuiSpacer size="m" />
          <EuiCallOut title={alertingI18n.Address_the_following_errors_5541b38ab1} color="danger" iconType="alert">
            <ul>
              {errorList.map((text, index) => (
                <li key={index}>{text}</li>
              ))}
            </ul>
          </EuiCallOut>
        </>
      )}
      <EuiSpacer size="m" />
      <div className="create-new__title-and-toggle">
        <EuiTitle size="xxs">
          <h4>
            <EuiIcon type="visLine" className="create-new__title-icon" />
            {title}
          </h4>
        </EuiTitle>
        <EuiCompressedSwitch
          label={alertingI18n.Show_visualization_8f99a18092}
          checked={isShowVis}
          onChange={() => setIsShowVis(!isShowVis)}
        />
      </div>
      <div className={`create-new__vis ${!isShowVis && 'create-new__vis--hidden'}`}>
        <EuiSpacer size="s" />
        <EmbeddableRenderer embeddable={generatedEmbeddable} />
      </div>
      {isAssociateAllowed && (
        <>
        <EuiSpacer size="l" />
        <EuiTitle size="s">
          <h3>{alertingI18n.Monitor_details_45410a088f}</h3>
        </EuiTitle>
        <EuiSpacer size="m" />

        <EnhancedAccordion
        {...{
          id: 'monitorDetails',
          isOpen: accordionsOpen.monitorDetails,
          onToggle: () => onAccordionToggle('monitorDetails'),
          title: values.name,
          subTitle: values.frequency === 'interval' && (
            <>
              <EuiText size="s" className="create-monitor__frequency">
                <p>
                  {alertingFmt.runsEvery(values.period.interval)}{' '}
                  <span>{unitToLabel[values.period.unit]}</span>
                </p>
              </EuiText>
            </>
          ),
        }}
        >
          <MonitorDetails
            values={values}
            errors={errors}
            history={history}
            httpClient={httpClient}
            plugins={plugins}
            isAd={isAd}
            detectorId={detectorId}
            flyoutMode={flyoutMode}
          />
        </EnhancedAccordion>
        <EuiSpacer size="m" />
      {!isAd && (
        <EnhancedAccordion
        {...{
          id: 'advancedData',
          isOpen: accordionsOpen.advancedData ?? true,
          onToggle: () => onAccordionToggle('advancedData'),
          title: alertingI18n.Advanced_data_source_configuration_a3ff9db091,
        }}
        >
          <DefineMonitor
            values={values}
            errors={errors}
            touched={touched}
            httpClient={httpClient}
            location={location}
            detectorId={detectorId}
            notifications={notifications}
            isDarkMode={isDarkMode}
            flyoutMode={flyoutMode}
          />
        </EnhancedAccordion>
        )}
        <EuiSpacer size="xl" />
        <EuiTitle size="s">
          <h3>{alertingI18n.triggers}</h3>
        </EuiTitle>
        <EuiSpacer size="m" />
        <FieldArray name={'triggerDefinitions'} validateOnChange={true}>
          {(triggerArrayHelpers) => (
            <ConfigureTriggers
              triggerArrayHelpers={triggerArrayHelpers}
              monitor={formikToMonitor(values)}
              monitorValues={values}
              setFlyout={setFlyout}
              triggers={_.get(formikToMonitor(values), 'triggers', [])}
              triggerValues={values}
              isDarkMode={isDarkMode}
              httpClient={httpClient}
              notifications={notifications}
              notificationService={notificationService}
              plugins={plugins}
              flyoutMode={flyoutMode}
              submitCount={formikProps.submitCount}
              errors={errors}
            />
          )}
        </FieldArray>
        </>
      )}
    </div>
  );
}

export default CreateNew;
