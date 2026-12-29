// Keep mobile and desktop mutually exclusive. Evaluate mobileView during
// rendering rather than capturing it when the Discourse app starts.
export function isActivePlacement(placement, mobileView) {
  return placement === (mobileView ? "mobile" : "desktop");
}

// Preserve the desktop introduction link for visitors. On mobile only
// users authorized by the Manager plugin get a management shortcut.
export function showManagerShortcut({ enabled, managerEnabled, mobile, managerAllowed }) {
  return !!(enabled && managerEnabled && (!mobile || managerAllowed));
}
