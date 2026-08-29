import { alertingI18n } from '../../../../../utils/alerting_i18n';
/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

export const validateTriggerName = (triggers = [], index, isFlyOut = false) => {
  return (value) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) return isFlyOut ? alertingI18n.Required_fd6df7d74d : alertingI18n.Trigger_name_is_required_427578c311;
    const triggerNameExistWithIndex = triggers.some((trigger, i) => {
      return i !== index && trimmedValue === trigger.name.trim();
    });
    if (triggerNameExistWithIndex) {
      return alertingI18n.Trigger_name_already_used_f6a67218bf;
    }

    // TODO: character restrictions
    // TODO: character limits
  };
};
