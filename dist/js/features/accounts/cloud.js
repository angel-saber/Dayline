// Compatibility exports for existing adapter tests and private developer tools.
// App features use services.js instead of depending on a provider implementation.
export {
  SupabaseClient as CloudClient,
  validateConfig,
} from './providers/supabase.js?v=a44b7e392d73';
export { CloudError } from './errors.js?v=a44b7e392d73';
export { takeSignInReturn } from './sign-in-return.js?v=a44b7e392d73';
