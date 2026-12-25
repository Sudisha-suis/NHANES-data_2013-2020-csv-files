import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "org.steadybreath.app",
  appName: "Steady Breath",
  webDir: "dist",
  plugins: { LocalNotifications: { iconColor: "#0B5E68" } },
};
export default config;
