/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component } from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';
import { EuiSpacer, EuiTitle, EuiAccordion, EuiButton } from '@elastic/eui';
import { FormikFieldText, FormikSelect } from '../../../../components/FormControls';
import { hasError, isInvalid } from '../../../../utils/validate';
import { DEFAULT_TRIGGER_NAME } from '../../utils/constants';
import CompositeTriggerCondition from '../../components/CompositeTriggerCondition/CompositeTriggerCondition';
import TriggerNotifications from './TriggerNotifications';
import { validateTriggerName } from '../DefineTrigger/utils/validation';
import { FORMIK_COMPOSITE_INITIAL_TRIGGER_VALUES } from '../CreateTrigger/utils/constants';
import { titleTemplate } from '../../../../utils/helpers';
import { SEVERITY_OPTIONS } from '../../../../utils/constants';
import { alertingI18n } from '../../../../utils/alerting_i18n';

const defaultRowProps = {
  label: titleTemplate(alertingI18n.Trigger_name_04922bb199),
  style: { paddingLeft: '10px' },
  isInvalid,
  error: hasError,
};

const defaultInputProps = { isInvalid };

const selectFieldProps = {
  validate: () => {},
};

const selectRowProps = {
  label: alertingI18n.Severity_level_51858535ec,
  style: { paddingLeft: '10px', marginTop: '0px' },
  isInvalid,
  error: hasError,
};

const selectInputProps = {
  options: SEVERITY_OPTIONS,
};

const propTypes = {
  values: PropTypes.object.isRequired,
  isDarkMode: PropTypes.bool.isRequired,
};

class DefineCompositeLevelTrigger extends Component {
  render() {
    const {
      values,
      httpClient,
      notifications,
      notificationService,
      plugins,
      touched,
      edit,
      triggerIndex,
      triggerArrayHelpers,
    } = this.props;

    const formikFieldPath = `triggerDefinitions[${triggerIndex}].`;
    const triggerName = _.get(values, `${formikFieldPath}name`, alertingI18n.Trigger_d3f06a581b);
    const triggerDefinitions = _.get(values, 'triggerDefinitions', []);
    !triggerDefinitions.length &&
      _.set(values, 'triggerDefinitions', [
        {
          ...FORMIK_COMPOSITE_INITIAL_TRIGGER_VALUES,
          ...triggerDefinitions[triggerIndex],
          severity: 1,
          name: triggerName,
        },
      ]);
    const triggerActions = _.get(values, `${formikFieldPath}actions`, []);

    return (
      <EuiAccordion
        id={triggerName}
        buttonContent={
          <EuiTitle size={'s'} data-test-subj={`${formikFieldPath}_triggerAccordion`}>
            <h1>{_.isEmpty(triggerName) ? DEFAULT_TRIGGER_NAME : triggerName}</h1>
          </EuiTitle>
        }
        initialIsOpen={edit ? false : triggerIndex === 0}
        extraAction={
          <EuiButton
            color={'danger'}
            onClick={() => {
              triggerArrayHelpers.remove(triggerIndex);
            }}
            size={'s'}
          >
            {alertingI18n.removeTrigger}
          </EuiButton>
        }
        style={{ paddingBottom: '15px', paddingTop: '10px' }}
      >
        <div style={{ padding: '0px 30px' }}>
          <EuiSpacer size={'m'} />

          <FormikFieldText
            name={`${formikFieldPath}name`}
            fieldProps={{
              validate: (val) => validateTriggerName(values?.triggerDefinitions, triggerIndex)(val),
            }}
            formRow
            rowProps={{
              ...defaultRowProps,
              style: {
                paddingLeft: 0,
              },
            }}
            inputProps={{
              ...defaultInputProps,
              value: triggerName,
              'data-test-subj': 'composite-trigger-name',
            }}
          />

          <EuiSpacer size={'l'} />

          <CompositeTriggerCondition
            triggerIndex={triggerIndex}
            edit={edit}
            formikFieldPath={formikFieldPath}
            formikFieldName={`triggerConditions`}
            label={titleTemplate(
              alertingI18n.Trigger_condition_2a9d27bb33,
              alertingI18n.When_selected_monitors_meet_the_specifie_527fd0fd1a
            )}
            values={values}
            touched={touched}
            isDarkMode={this.props.isDarkMode}
            httpClient={httpClient}
          />

          <EuiSpacer size={'l'} />

          {titleTemplate(alertingI18n.Alert_severity_5d326e5531)}
          <FormikSelect
            name={`${formikFieldPath}severity`}
            formRow
            fieldProps={selectFieldProps}
            rowProps={selectRowProps}
            inputProps={selectInputProps}
          />

          <EuiSpacer size={'xl'} />

          <TriggerNotifications
            formikFieldPath={formikFieldPath}
            triggerIndex={triggerIndex}
            httpClient={httpClient}
            plugins={plugins}
            notifications={notifications}
            notificationService={notificationService}
            triggerValues={values}
            triggerActions={triggerActions}
          />
        </div>
      </EuiAccordion>
    );
  }
}

DefineCompositeLevelTrigger.propTypes = propTypes;

export default DefineCompositeLevelTrigger;
