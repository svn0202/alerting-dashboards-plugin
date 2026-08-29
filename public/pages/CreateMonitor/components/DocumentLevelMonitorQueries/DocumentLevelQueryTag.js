/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component } from 'react';
import _ from 'lodash';
import { connect } from 'formik';
import {
  EuiBadge,
  EuiSmallButtonEmpty,
  EuiSmallButton,
  EuiFlexGroup,
  EuiFlexItem,
  EuiPopover,
  EuiPopoverTitle,
  EuiSpacer,
} from '@elastic/eui';
import { FormikFieldText } from '../../../../components/FormControls';
import { hasError, isInvalid, validateIllegalCharacters } from '../../../../utils/validate';
import { EXPRESSION_STYLE, POPOVER_STYLE } from '../MonitorExpressions/expressions/utils/constants';
import { alertingI18n } from '../../../../utils/alerting_i18n';

export const DOC_LEVEL_TAG_TOOLTIP = alertingI18n.Tags_to_associate_with_your_queries_bda496ac04; // TODO DRAFT: Placeholder wording
export const TAG_PLACEHOLDER_TEXT = alertingI18n.Enter_the_search_term_04a7e94739; // TODO DRAFT: Placeholder wording

// TODO DRAFT: What constraints should we implement?
export const ILLEGAL_TAG_CHARACTERS = [' '];

class DocumentLevelQueryTag extends Component {
  constructor(props) {
    super(props);
    const { tag } = props;
    this.state = {
      isPopoverOpen: _.isEmpty(tag),
    };
    this.closePopover = this.closePopover.bind(this);
    this.openPopover = this.openPopover.bind(this);
  }

  closePopover() {
    const { arrayHelpers, tag, tagIndex } = this.props;
    if (_.isEmpty(tag)) arrayHelpers.remove(tagIndex);
    this.setState({ isPopoverOpen: false });
  }

  openPopover() {
    this.setState({ isPopoverOpen: true });
  }

  renderPopover() {
    const { formFieldName, queryIndex, tagIndex } = this.props;
    return (
      <div
        style={{
          width: 250,
          height: 160,
          ...POPOVER_STYLE,
          ...EXPRESSION_STYLE,
        }}
      >
        <FormikFieldText
          name={formFieldName}
          formRow
          fieldProps={{
            validate: validateIllegalCharacters(ILLEGAL_TAG_CHARACTERS),
          }}
          rowProps={{
            style: { maxWidth: '100%' },
            isInvalid,
            error: hasError,
          }}
          inputProps={{
            placeholder: TAG_PLACEHOLDER_TEXT,
            fullWidth: true,
            isInvalid,
            'data-test-subj': `documentLevelQueryTag_text_field_query${queryIndex}_tag${tagIndex}`,
          }}
        />
        <EuiSpacer size={'l'} />
        <EuiFlexGroup alignItems={'center'} justifyContent={'flexEnd'}>
          <EuiFlexItem>
            <EuiSmallButtonEmpty onClick={this.closePopover}>{alertingI18n.Cancel_77dfd2135f}</EuiSmallButtonEmpty>
          </EuiFlexItem>
          <EuiFlexItem>
            <EuiSmallButton fill onClick={this.closePopover}>
              {alertingI18n.Save_efc007a393}
            </EuiSmallButton>
          </EuiFlexItem>
        </EuiFlexGroup>
      </div>
    );
  }

  render() {
    const {
      formik: { errors },
      arrayHelpers,
      formFieldName,
      queryIndex,
      tag = '',
      tagIndex = 0,
    } = this.props;
    const { isPopoverOpen } = this.state;

    let errorText;
    if (!_.isEmpty(tag)) errorText = validateIllegalCharacters(ILLEGAL_TAG_CHARACTERS)(tag);

    if (_.isEmpty(errorText)) delete errors[formFieldName];
    else _.set(errors, formFieldName, validateIllegalCharacters(ILLEGAL_TAG_CHARACTERS)(tag));

    return (
      <EuiPopover
        id={'tag-badge-popover'}
        button={
          <div>
            <EuiBadge
              color={'hollow'}
              iconSide={'right'}
              iconType={'cross'}
              iconOnClick={() => arrayHelpers.remove(tagIndex)}
              iconOnClickAriaLabel={alertingI18n.Remove_tag_bc7b89e404}
              onClick={this.openPopover}
              onClickAriaLabel={alertingI18n.Edit_tag_b50cf28f68}
              data-test-subj={`documentLevelQueryTag_badge_query${queryIndex}_tag${tagIndex}`}
            >
              {_.isEmpty(tag) ? TAG_PLACEHOLDER_TEXT : tag}
            </EuiBadge>
          </div>
        }
        isOpen={isPopoverOpen}
        closePopover={this.closePopover}
        panelPaddingSize={'none'}
        ownFocus
        withTitle
        anchorPosition={'downLeft'}
      >
        <EuiPopoverTitle> {alertingI18n.addTag} </EuiPopoverTitle>
        {this.renderPopover()}
      </EuiPopover>
    );
  }
}

export default connect(DocumentLevelQueryTag);
