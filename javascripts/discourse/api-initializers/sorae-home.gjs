import { apiInitializer } from "discourse/lib/api";
import SoraeHome from "../components/sorae-home";

export default apiInitializer((api) => {
  if (!settings.enabled) {
    return;
  }
  // Register exactly one outlet, never both. No DOM injection or core replacement.
  const outlet =
    settings.position === "discovery_top"
      ? "discovery-list-container-top"
      : "welcome-banner-below-input";

  api.renderInOutlet(
    outlet,
    <template>
      <SoraeHome />
    </template>
  );
});
