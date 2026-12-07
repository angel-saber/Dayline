// Compatibility exports for existing adapter tests and private developer tools.
// App features use services.js instead of depending on a provider implementation.
export {
  SupabaseClient as CloudClient,
  validateConfig,
} from './providers/supabase.js?v=02d1437dc5f1';
export { CloudError } from './errors.js?v=02d1437dc5f1';
export { takeSignInReturn } from './sign-in-return.js?v=02d1437dc5f1';
