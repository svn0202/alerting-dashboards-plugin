/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import _ from 'lodash';
import { EuiPopover, EuiBadge, EuiPopoverTitle, EuiSpacer } from '@elastic/eui';
import { GroupByPopover } from './index';
import { alertingI18n } from '../../../../../utils/alerting_i18n';

export default function GroupByItem(
  { values, arrayHelpers, fieldOptions, expressionWidth, groupByItem, index, flyoutMode } = this
    .props
) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(groupByItem === '');
  const closePopover = () => {
    if (_.isEmpty(groupByItem)) arrayHelpers.remove(index);
    setIsPopoverOpen(false);
  };
  const badge = (
    <EuiBadge
      color="hollow"
      iconSide="right"
      iconType="cross"
      iconOnClick={() => {
        arrayHelpers.remove(index);
      }}
      iconOnClickAriaLabel={alertingI18n.Remove_group_by_61af6d7eb8}
      onClick={() => {
        setIsPopoverOpen(true);
      }}
      onClickAriaLabel={alertingI18n.Edit_group_by_c5fbd8451e}
    >
      {groupByItem}
    </EuiBadge>
  );

  if (flyoutMode) {
    return (
      <>
        {badge}
        <EuiSpacer size="s" />
        <GroupByPopover
          values={values}
          options={fieldOptions}
          closePopover={closePopover}
          expressionWidth={expressionWidth}
          index={index}
          flyoutMode={flyoutMode}
        />
      </>
    );
  }

  return (
    <EuiPopover
      id="groupBy-badge-popover"
      button={<div>{badge}</div>}
      isOpen={isPopoverOpen}
      closePopover={closePopover}
      panelPaddingSize="none"
      ownFocus
      withTitle
      anchorPosition="downLeft"
    >
      <EuiPopoverTitle> {alertingI18n.addGroupBy} </EuiPopoverTitle>

      <GroupByPopover
        values={values}
        options={fieldOptions}
        closePopover={closePopover}
        expressionWidth={expressionWidth}
        index={index}
      />
    </EuiPopover>
  );
}
