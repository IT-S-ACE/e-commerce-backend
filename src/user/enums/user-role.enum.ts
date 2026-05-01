/**
 * User role enum - provides type safety and prevents invalid role values.
 * Using enum instead of string literals prevents typos and enables IDE autocomplete.
 */
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}
