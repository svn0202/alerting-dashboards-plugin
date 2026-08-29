/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import _ from 'lodash';
import { INDEX, MAX_THROTTLE_VALUE } from '../../utils/constants';
import { MONITOR_TYPE } from './constants';
import { TRIGGER_TYPE } from '../pages/CreateTrigger/containers/CreateTrigger/utils/constants';
import { getDataSourceQueryObj } from '../pages/utils/helpers';
import { alertingI18n, alertingFmt } from '../utils/alerting_i18n';

// TODO: Use a validation framework to clean all of this up or create own.

export const isInvalid = (name, form) =>
  !!_.get(form.touched, name, false) && !!_.get(form.errors, name, false);

export const isInvalidWithoutTouch = (name, form) => !!_.get(form.errors, name, false);

export const hasError = (name, form) => _.get(form.errors, name);

export const validateActionName = (monitor, trigger) => (value) => {
  if (!value) return alertingI18n.Required_fd6df7d74d;
  // GetMonitor is being used to retrieve the Trigger which means it will always
  // be wrapped in Trigger type (even for old Monitors)
  // TODO: Should clean this up later since a similar check is done in several places.
  // TODO: Expand on this validation by passing in triggerValues and comparing the current
  //  action's name with names of other actions in the trigger creation form.
  let actions;
  switch (monitor.monitor_type) {
    case MONITOR_TYPE.QUERY_LEVEL:
    case MONITOR_TYPE.CLUSTER_METRICS:
      actions = _.get(trigger, `${TRIGGER_TYPE.QUERY_LEVEL}.actions`, []);
      break;
    case MONITOR_TYPE.BUCKET_LEVEL:
      actions = _.get(trigger, `${TRIGGER_TYPE.BUCKET_LEVEL}.actions`, []);
      break;
    case MONITOR_TYPE.DOC_LEVEL:
      actions = _.get(trigger, `${TRIGGER_TYPE.DOC_LEVEL}.actions`, []);
      break;
  }
  const matches = actions.filter((action) => action.name === value);
  if (matches.length > 1) return alertingI18n.Action_name_is_already_used_8468cb470e;
};

export const isInvalidActionThrottle = (action) => {
  if (_.get(action, 'throttle_enabled')) {
    var value = _.get(action, 'throttle.value');
    if (!value || value < 1 || value > MAX_THROTTLE_VALUE) {
      return true;
    }
  }
  return false;
};

export const validateActionThrottle = (action) => (value) => {
  if (isInvalidActionThrottle(action)) {
    return alertingFmt.throttleWarning(MAX_THROTTLE_VALUE);
  }
};

export const required = (value) => {
  if (!value) return alertingI18n.Required_fd6df7d74d;
};

export const requiredValidation = (text) => (value) => {
  if (!value || (Array.isArray(value) && value.length === 0)) return text;
};

export const requiredNumber = (value) => {
  if (isNaN(parseFloat(value))) return alertingI18n.Requires_numerical_value_e3e6820372;
};

export const validateIllegalCharacters =
  (illegalCharacters = ILLEGAL_CHARACTERS) =>
  (value) => {
    if (_.isEmpty(value)) return required(value);

    const illegalCharactersString = illegalCharacters.join(' ');
    let errorText = alertingFmt.invalidCharacters(illegalCharactersString);

    if (_.includes(illegalCharacters, ' ')) {
      errorText =
        illegalCharacters.length === 1
          ? alertingI18n.Cannot_contain_spaces_74a0cdfc51
          : alertingFmt.invalidCharactersOrSpaces(illegalCharactersString);
    }

    let includesIllegalCharacter = false;
    illegalCharacters.forEach((character) => {
      if (_.includes(value, character)) includesIllegalCharacter = true;
    });
    if (includesIllegalCharacter) return errorText;
  };

export const validateRequiredNumber = (value) => {
  if (value === undefined || typeof value === 'string') return alertingI18n.Provide_a_value_bfa81313c6;
};

export const isInvalidApiPath = (name, form) => {
  const path = _.get(form, `values.${name}`);
  return _.get(form.touched, name, false) && _.isEmpty(path);
};

export const validateMonitorName = (httpClient, monitorToEdit, isFullText) => async (value) => {
  try {
    const dataSourceQuery = getDataSourceQueryObj();
    if (!value) return isFullText ? alertingI18n.Monitor_name_is_required_2b3267cb66 : alertingI18n.Required_fd6df7d74d;
    const options = {
      index: INDEX.SCHEDULED_JOBS,
      query: { query: { term: { 'monitor.name.keyword': value } } },
    };
    const response = await httpClient.post('../api/alerting/monitors/_search', {
      body: JSON.stringify(options),
      query: dataSourceQuery?.query,
    });

    if (_.get(response, 'resp.hits.total.value', 0)) {
      if (!monitorToEdit) return alertingI18n.Monitor_name_is_already_used_13f1410e23;
      if (monitorToEdit && monitorToEdit.name !== value) {
        return alertingI18n.Monitor_name_is_already_used_13f1410e23;
      }
    }
    // TODO: Handle the situation that monitors with a same name can be created when user don't have the permission of 'cluster:admin/opendistro/alerting/monitor/search'
  } catch (err) {
    if (typeof err === 'string') throw err;
    throw alertingI18n.There_was_a_problem_validating_monitor_n_d1747b8a29;
  }
};

export const validateTimezone = (value) => {
  if (!Array.isArray(value)) return alertingI18n.Select_a_timezone_ce6734460f;
  if (!value.length) return alertingI18n.Select_a_timezone_ce6734460f;
};

export const validatePositiveInteger = (value) => {
  if (!Number.isInteger(value) || value < 1) return alertingI18n.Must_be_a_positive_integer_0e108e0ad4;
};

export const validateUnit = (value) => {
  if (!['MINUTES', 'HOURS', 'DAYS'].includes(value)) return alertingI18n.Must_be_one_of_minutes_hours_days_a97405436c;
};

export const validateMonthlyDay = (value) => {
  if (!Number.isInteger(value) || value < 1 || value > 31)
    return alertingI18n.Must_be_a_positive_integer_between_1_31_d455bd469c;
};

export const ILLEGAL_CHARACTERS = ['?', '"', ',', ' '];

export const validateDetector = (detectorId, selectedDetector) => {
  if (!detectorId) return alertingI18n.Must_select_detector_fd06c9baba;
  if (selectedDetector && selectedDetector.features.length === 0)
    return alertingI18n.Must_choose_detector_which_has_features_f602e541ae;
};

export const validateIndex = (options) => {
  if (!Array.isArray(options)) return alertingI18n.Must_specify_an_index_6594a115a8;
  if (!options.length) return alertingI18n.Must_specify_an_index_6594a115a8;

  const illegalCharacters = ILLEGAL_CHARACTERS.join(' ');
  const pattern = options.map(({ value, label }) => value || label).join('');
  if (!isIndexPatternQueryValid(pattern, ILLEGAL_CHARACTERS)) {
    return alertingFmt.invalidInputCharacters(illegalCharacters);
  }
};

export function isIndexPatternQueryValid(pattern, illegalCharacters) {
  if (!pattern || !pattern.length) {
    return false;
  }

  if (pattern === '.' || pattern === '..') {
    return false;
  }

  return !illegalCharacters.some((char) => pattern.includes(char));
}

export function validateExtractionQuery(value) {
  try {
    JSON.parse(value);
  } catch (err) {
    return alertingI18n.Invalid_JSON_01ccb74fb5;
  }
}
