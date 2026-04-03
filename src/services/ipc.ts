export const getRuntimeInfo = async (): Promise<RuntimeInfo> =>
  window.adaptiveBrowser.getRuntimeInfo();

