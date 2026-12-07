// Compatibility exports for existing adapter tests and private developer tools.
// App features use services.js instead of depending on a provider implementation.
export {
  SupabaseClient as CloudClient,
  validateConfig,
} from './providers/supabase.js?v=dd5e1730c69d';
export { CloudError } from './errors.js?v=dd5e1730c69d';
export { takeSignInReturn } from './sign-in-return.js?v=dd5e1730c69d';
