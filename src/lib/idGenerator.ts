import { nanoid } from 'nanoid';

export const newPersonId = () => nanoid(12);
export const newTreeId = () => nanoid(12);
export const newRelationshipId = () => nanoid(12);
export const newShareToken = () => nanoid(32);
export const newUserId = () => nanoid(16);

export function getOrCreateUserId(): string {
  const key = 'familytree_user_id';
  let userId = localStorage.getItem(key);
  if (!userId) {
    userId = newUserId();
    localStorage.setItem(key, userId);
  }
  return userId;
}
