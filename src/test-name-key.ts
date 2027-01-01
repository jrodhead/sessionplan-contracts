/**
 * When two test names mean the same test (exercise-test-results).
 *
 * A shared rule: the API uses it to refuse two tests with one name in a session
 * and to give each saved result to its test, and the app uses it to offer the
 * result when a log is edited. If they disagreed, a pass recorded in the app
 * could be missing from the session list. Pure and import-free (see AGENTS.md,
 * shared rules).
 */

/** Every Unicode dash, plus the minus sign, which Unicode classes as a symbol. */
const DASHES = /[\p{Dash_Punctuation}\u2212]/gu;

/**
 * The key two test names share when they name the same test. Case, spacing and
 * the kind of dash are ignored, as are Unicode's compatibility forms (full-width
 * letters, for example), and nothing else: "C# major" is not "C major", and
 * "+10 kg" is not "-10 kg".
 *
 * For comparing only. It is not a slug, and is never shown or stored.
 */
export function testNameKey(name: string): string {
  return name.normalize('NFKC').toLowerCase().replace(DASHES, '-').replace(/\s+/g, ' ').trim();
}
