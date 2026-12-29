import { apiInitializer } from "discourse/lib/api";
import SoraeHome from "../components/sorae-home";

export default apiInitializer((api) => {
  if (!settings.enabled) {
    return;
  }

  // Keep the configured desktop outlet. On mobile the welcome banner can
  // be absent entirely, so use the main content area's own outlet.
  // SoraeHome checks the reactive site.mobileView at render time, making
  // the two placements mutually exclusive even after a viewport resize.
  const desktopOutlet =
    settings.position === "discovery_top"
      ? "discovery-list-container-top"
      : "welcome-banner-below-input";

  api.renderInOutlet(
    desktopOutlet,
    <template>
      <SoraeHome @placement="desktop" />
    </template>
  );

  api.renderInOutlet(
    "above-main-container",
    <template>
      <SoraeHome @placement="mobile" />
    </template>
  );
});
