// Deprecated: authenticated identity now comes from the JWT at the API Gateway.
// Kept as a compatibility module so old imports do not silently generate fake IDs.
export function getUserId() {
  throw new Error('getUserId() is no longer supported. Use the authenticated user context.');
}
