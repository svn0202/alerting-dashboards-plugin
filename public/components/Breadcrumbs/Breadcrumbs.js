/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import _ from 'lodash';
import queryString from 'query-string';
import {
  APP_PATH,
  DESTINATION_ACTIONS,
  MONITOR_ACTIONS,
  TRIGGER_ACTIONS,
} from '../../utils/constants';
import { getDataSourceQueryObj } from '../../pages/utils/helpers';
import { alertingI18n } from '../../utils/alerting_i18n';

export async function getBreadcrumbs(httpClient, history, location) {
  const { state: routeState } = location;
  const rawBreadcrumbs = await getBreadcrumbsData(window.location.hash, routeState, httpClient);

  return rawBreadcrumbs.map((breadcrumb) => createEuiBreadcrumb(breadcrumb, history));
}

export function createEuiBreadcrumb(breadcrumb, history) {
  const { text, href } = breadcrumb;
  return {
    text,
    href: `#${href}`,
    onClick: (e) => {
      e.preventDefault();
      history.push(href);
    },
  };
}

export async function getBreadcrumbsData(hash, routeState, httpClient) {
  const routes = parseLocationHash(hash);
  const asyncBreadcrumbs = await Promise.all(
    routes.map((route) => getBreadcrumb(route, routeState, httpClient))
  );
  const breadcrumbs = _.flatten(asyncBreadcrumbs).filter((breadcrumb) => !!breadcrumb);
  return breadcrumbs;
}

export function parseLocationHash(hash) {
  return hash.split('/').filter((route) => !!route);
}

export async function getBreadcrumb(route, routeState, httpClient) {
  const [base, queryParams] = route.split('?');
  if (!base) return null;
  // This condition is true for any auto generated 20 character long,
  // URL-safe, base64-encoded document ID by opensearch
  if (RegExp(/^[0-9a-z_-]{20}$/i).test(base)) {
    const { action, type, monitorType } = queryString.parse(`?${queryParams}`);
    switch (action) {
      case DESTINATION_ACTIONS.UPDATE_DESTINATION:
        const destinationName = _.get(routeState, 'destinationToEdit.name', base);
        const destinationBreadcrumbs = [{ text: destinationName, href: `/destinations/${base}` }];
        if (action === DESTINATION_ACTIONS.UPDATE_DESTINATION) {
          destinationBreadcrumbs.push({ text: alertingI18n.Update_destination_b0fcb4a8ae, href: '/' });
        }
        return destinationBreadcrumbs;
      default:
        // TODO::Everything else is considered as monitor, we should break this.
        let monitorName = base;
        try {
          const searchPool =
            type === 'workflow' || monitorType === 'composite' ? 'workflows' : 'monitors';

          // Construct the full URL with the query parameters
          const dataSourceQueryObj = getDataSourceQueryObj();

          const response = await httpClient.get(
            `../api/alerting/${searchPool}/${base}`,
            dataSourceQueryObj
          );

          if (response.ok) {
            monitorName = response.resp.name;
          }
        } catch (err) {
          console.error(err);
        }
        const breadcrumbs = [{ text: monitorName, href: `/monitors/${base}` }];
        if (action === MONITOR_ACTIONS.EDIT_MONITOR)
          breadcrumbs.push({ text: alertingI18n.Edit_monitor_9f0a5b7252, href: '/' });
        if (action === TRIGGER_ACTIONS.CREATE_TRIGGER)
          breadcrumbs.push({ text: alertingI18n.Create_trigger_e8ac3a805f, href: '/' });
        if (action === TRIGGER_ACTIONS.UPDATE_TRIGGER)
          breadcrumbs.push({ text: alertingI18n.Update_trigger_4986e13a24, href: '/' });
        return breadcrumbs;
    }
  }

  return {
    '#': { text: alertingI18n.Alerting_60c76bdbb8, href: '/' },
    monitors: { text: alertingI18n.Monitors_08cc506800, href: '/monitors' },
    dashboard: { text: alertingI18n.Alerts_d0efe0b2c7, href: '/dashboard' },
    destinations: { text: alertingI18n.Destinations_0fc66bc436, href: '/destinations' },
    'create-monitor': [
      { text: alertingI18n.Monitors_08cc506800, href: '/monitors' },
      { text: alertingI18n.Create_monitor_7de43e6810, href: APP_PATH.CREATE_MONITOR },
    ],
    'create-destination': [
      { text: alertingI18n.Destinations_0fc66bc436, href: '/destinations' },
      { text: alertingI18n.Create_destination_044642289a, href: APP_PATH.CREATE_DESTINATION },
    ],
  }[base];
}
