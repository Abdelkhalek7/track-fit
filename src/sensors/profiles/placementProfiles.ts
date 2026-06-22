import { PlacementProfile } from '../types/segmentation.types';

export const PLACEMENT_PROFILES: Record<string, PlacementProfile> = {
  'phone-armband': { version: 'placement-v1', id: 'phone-armband', location: 'phone-armband', secureMountRequired: true, maximumOrientationShiftDegrees: 18 },
  'phone-pocket': { version: 'placement-v1', id: 'phone-pocket', location: 'phone-pocket', secureMountRequired: true, maximumOrientationShiftDegrees: 25 },
};
