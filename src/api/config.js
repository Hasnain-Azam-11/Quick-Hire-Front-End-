// ============================================================================
// SINGLE SWITCH TO SEPARATE FRONTEND FROM BACKEND
// ============================================================================
// - `true`  (default): Frontend runs 100% standalone using localStorage mock
//                      data (src/api/mockServer.js + TeamContext). No Django
//                      server needed, zero ECONNREFUSED proxy errors.
// - `false`:           Frontend sends real HTTP requests to the Django backend
//                      via Axios (src/api/client.js -> vite.config.js proxy).
//
// You can also override this in a `.env` file without editing code:
//   VITE_USE_MOCK_API=false
// ============================================================================
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';
