export function redirectSystemPath({ path }: { path: string }) {
  // The branding provider reads the invite via expo-linking alongside the protected stack.
  return /^(?:(?:institute|techapp):\/\/|\/)?open-institute\?/.test(path) ? '/' : path;
}
