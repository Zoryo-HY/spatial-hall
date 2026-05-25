/**
 * WindowBridge — Tauri 窗口控制接口（预留）
 *
 * Phase 1: 空壳，定义 API 签名
 * Phase 2+: 接入 Tauri window API
 */

interface WindowState {
  isFullscreen: boolean;
  isFocused: boolean;
}

export const windowBridge = {
  async toggleFullscreen(): Promise<void> {
    // TODO: Tauri window API
  },

  async setAlwaysOnTop(_enabled: boolean): Promise<void> {
    // TODO: Tauri window API
  },

  async getWindowState(): Promise<WindowState> {
    return { isFullscreen: true, isFocused: true };
  },

  async minimizeWindow(): Promise<void> {
    // TODO: Tauri window API
  },
};
