// Compatibility exports for existing adapter tests and private developer tools.
// App features use services.js instead of depending on a provider implementation.
export {
  SupabaseClient as CloudClient,
  validateConfig,
} from './providers/supabase.js?v=b7353f70f8ae';
export { CloudError } from './errors.js?v=b7353f70f8ae';
export { takeSignInReturn } from './sign-in-return.js?v=b7353f70f8ae';
