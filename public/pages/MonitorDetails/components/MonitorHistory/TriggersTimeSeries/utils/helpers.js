/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import moment from 'moment';
import { TIME_SERIES_ALERT_STATE } from '../../../../containers/MonitorHistory/utils/constants';
import { alertingI18n, alertingFmt } from '../../../../../../utils/alerting_i18n';

//TODO:: Confirm text with PM / UX
export const formatTooltip = ({ meta = {}, state: dataPointState }) => {
  const formatHintDisplayDate = (date) => moment(date).format('MMM Do YYYY, h:mm A');
  if (dataPointState == TIME_SERIES_ALERT_STATE.NO_ALERTS) {
    return meta.startTime && meta.endTime
      ? [
          {
            title: alertingI18n.No_Alerts_0cc6c10669,
            value: alertingFmt.betweenTimes(
              formatHintDisplayDate(meta.startTime),
              formatHintDisplayDate(meta.endTime)
            ),
          },
        ]
      : [];
  } else {
    const alertsToolTip = [];
    alertsToolTip.push({
      title: alertingI18n.Alert_Started_at_fcc5626a46,
      value: formatHintDisplayDate(meta.startTime),
    });

    if (meta.acknowledgedTime) {
      alertsToolTip.push({
        title: alertingI18n.Alert_Acknowledged_at_d2d9c5bdae,
        value: formatHintDisplayDate(meta.acknowledgedTime),
      });
    }

    if (meta.endTime) {
      alertsToolTip.push({
        title: alertingI18n.Alert_Ended_at_ff5158f29d,
        value: formatHintDisplayDate(meta.endTime),
      });
    }

    alertsToolTip.push({
      title: alertingI18n.State_a725020675,
      value: meta.state,
    });

    if (meta.errorsCount) {
      alertsToolTip.push({
        title: alertingI18n.Errors_805e86a8cb,
        value: meta.errorsCount,
      });
    }

    return alertsToolTip;
  }
};

export const formatTooltipAlertCount = ({
  meta = {},
  state: dataPointState,
  x0: serieStartTime,
  x: seriesEndTime,
}) => {
  const formatHintDisplayDate = (date) => moment(date).format('MMM Do YYYY, h:mm A');
  if (dataPointState == TIME_SERIES_ALERT_STATE.NO_ALERTS) {
    return meta.startTime && meta.endTime
      ? [
          {
            title: alertingI18n.No_Alerts_0cc6c10669,
            value: alertingFmt.betweenTimes(
              formatHintDisplayDate(meta.startTime),
              formatHintDisplayDate(meta.endTime)
            ),
          },
        ]
      : [];
  } else {
    return [
      {
        title: `${formatHintDisplayDate(serieStartTime)} to  ${formatHintDisplayDate(
          seriesEndTime
        )}`,
      },
      {
        title: alertingI18n.Active_a733b809d2,
        value: meta[TIME_SERIES_ALERT_STATE.TRIGGERED],
      },
      {
        title: alertingI18n.Acknowledged_9415af18fe,
        value: meta[TIME_SERIES_ALERT_STATE.ACKNOWLEDGED],
      },
      {
        title: alertingI18n.error,
        value: meta[TIME_SERIES_ALERT_STATE.ERROR],
      },
    ];
  }
};
