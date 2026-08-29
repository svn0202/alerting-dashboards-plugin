/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

import { get } from 'lodash';
import {
  createAugmentVisSavedObject,
  getAugmentVisSavedObjs,
  ISavedAugmentVis,
  ISavedPluginResource,
  VisLayerExpressionFn,
  VisLayerTypes,
} from '../../../../src/plugins/vis_augmenter/public';
import { getSavedAugmentVisLoader, getUISettings, getNotifications } from '../services';
import { alertingI18n, alertingFmt } from '../utils/alerting_i18n';
import {
  PLUGIN_AUGMENTATION_ENABLE_SETTING,
  PLUGIN_AUGMENTATION_MAX_OBJECTS_SETTING,
} from './constants';

export const validateAssociationIsAllow = async (visId, sendDangerToast = false) => {
  const uiSettings = getUISettings();
  const notifications = getNotifications();

  const isAugmentationEnabled = uiSettings.get(PLUGIN_AUGMENTATION_ENABLE_SETTING);
  if (!isAugmentationEnabled) {
    if (sendDangerToast) {
      notifications.toasts.addDanger(
        alertingI18n.Visualization_augmentation_is_disabled_p_207f19f631
      );
    }
    return false;
  }

  const maxAssociatedCount = uiSettings.get(PLUGIN_AUGMENTATION_MAX_OBJECTS_SETTING);
  const currentAssociatedCount = await getCountOfAssociatedObjects(visId);
  if (maxAssociatedCount <= currentAssociatedCount) {
    if (sendDangerToast) {
      notifications.toasts.addDanger(
        alertingFmt.cannotAssociateLimit(maxAssociatedCount, currentAssociatedCount)
      );
    }
    return false;
  } else {
    return true;
  }
};

export const getCountOfAssociatedObjects = async (visId) => {
  const loader = getSavedAugmentVisLoader();

  return await loader.findAll('', 100, [], {
      type: 'visualization',
      id: visId,
    }
  ).then(async (resp) => {
    if (resp !== undefined) {
      const savedAugmentObjects = get(resp, 'hits', []);
      return savedAugmentObjects.length;
    }
  });
};

export const createSavedObjectAssociation = async (monitorId, embeddable) => {
  const loader = getSavedAugmentVisLoader();
  const uiSettings = getUISettings();

  const pluginResource: ISavedPluginResource = {
    type: 'alerting monitor',
    id: monitorId,
  };

  // create the fields needed for the saved obj
  const fn: VisLayerExpressionFn = {
    type: VisLayerTypes.PointInTimeEvents,
    name: 'overlay_alerts',
    args: {
      monitorId,
    },
  };
  const savedObjectToCreate: ISavedAugmentVis = {
    title: embeddable.vis.title,
    description: alertingI18n.Association_to_Alerting_monitor_a88fd371df,
    originPlugin: 'alertingDashboards',
    pluginResource,
    visName: embeddable.vis.title,
    visId: embeddable.vis.id,
    visLayerExpressionFn: fn,
  };

  const newSavedObj = await createAugmentVisSavedObject(savedObjectToCreate, loader, uiSettings);
  return newSavedObj.save({});
};

export const getAlertingAugmentVisSavedObjs = async (
  visId: string
): Promise<ISavedAugmentVis[]> => {
  const loader = getSavedAugmentVisLoader();
  const uiSettings = getUISettings();
  const savedObjects = await getAugmentVisSavedObjs(visId, loader, uiSettings);
  return savedObjects.filter(
    (savedObject) => savedObject.visLayerExpressionFn.name === 'overlay_alerts'
  );
};

export const getAssociatedMonitorIds = async (visId: string): Promise<string[]> => {
  const savedObjects = await getAlertingAugmentVisSavedObjs(visId);
  const associatedMonitorIds: string[] = [];
  for (const associatedObject of savedObjects) {
    associatedMonitorIds.push(associatedObject.pluginResource.id);
  }
  return associatedMonitorIds;
};

export const deleteAlertingAugmentVisSavedObj = async (
  visId: string,
  monitorId: string
): Promise<void> => {
  const savedObjectLoader = getSavedAugmentVisLoader();
  await savedObjectLoader.findAll('', 100, [], {
      type: 'visualization',
      id: visId,
    }
  ).then(async (resp) => {
    if (resp !== undefined) {
      const savedAugmentObjects = get(resp, 'hits', []);
      // find saved Augment object matching detector we want to unlink
      // There should only be one detector and vis pairing
      const savedAugmentToUnlink = savedAugmentObjects.find(
        (savedObject) => get(savedObject, 'pluginResource.id', '') === monitorId
      );
      const savedObjectToUnlinkId = get(savedAugmentToUnlink, 'id', '');
      if (savedObjectToUnlinkId === '') {
        throw new Error(
          alertingI18n.Failed_to_retrieve_the_saved_object_that_6796ba7f39
        );
      }
      try {
        await savedObjectLoader.delete(savedObjectToUnlinkId);
      } catch (e) {
        throw new Error(
          alertingI18n.Failed_to_delete_the_saved_object_that_a_f1f2e39cc2 +
          e.message
        );
      }
    }
  });
};
