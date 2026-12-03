import { create } from "zustand";
import { persist } from "zustand/middleware";

const getWindowPosition = (windows) => {
  const offset = 30;
  const base = 80;
  const maxPositions = 8;

  for (let i = 0; i < maxPositions; i++) {
    const x = base + i * offset;
    const y = base + i * offset;

    const occupied = windows.some(
      (window) => (window.x ?? base) === x && (window.y ?? base) === y,
    );

    if (!occupied) {
      return { x, y };
    }
  }

  return { x: base, y: base };
};

const useWindowStore = create(
  persist(
    (set) => ({
      windows: [],
      focusedWindowId: null,

      openApp: (app, props = {}) => {
        const id = crypto.randomUUID();

        set((state) => {
          const position = getWindowPosition(state.windows);

          const newWindow = {
            id,
            app,
            props,
            ...position,
            minimized: false,
            maximized: false,
            width: 600,
            height: 400,
            previousSize: null,
          };

          return {
            windows: [...state.windows, newWindow],
            focusedWindowId: id,
          };
        });
      },

      openFile: (file) => {
        const extension = file.filename.split(".").pop().toLowerCase();

        const appMap = {
          txt: "text-editor",
          md: "code-editor",
          html: "browser",
          js: "code-editor",
          css: "code-editor",
        };

        const app = appMap[extension];

        if (!app) return;

        const id = crypto.randomUUID();

        set((state) => {
          const position = getWindowPosition(state.windows);

          const newWindow = {
            id,
            app,
            props: { fileId: file.id },
            ...position,
            minimized: false,
            maximized: false,
            previousSize: null,
            height: 450,
            width: 700,
          };

          return {
            windows: [...state.windows, newWindow],
            focusedWindowId: id,
          };
        });
      },

      closeWindow: (id) =>
        set((state) => ({
          windows: state.windows.filter((window) => window.id !== id),
          focusedWindowId: null,
        })),

      bringFront: (id) =>
        set({
          focusedWindowId: id,
        }),

      moveWindow: (id, x, y) =>
        set((state) => ({
          windows: state.windows.map((window) =>
            window.id === id ? { ...window, x, y } : window,
          ),
        })),

      minimizeWindow: (id) =>
        set((state) => ({
          windows: state.windows.map((window) =>
            window.id === id ? { ...window, minimized: true } : window,
          ),
          focusedWindowId:
            state.focusedWindowId === id ? null : state.focusedWindowId,
        })),

      restoreWindow: (id) =>
        set((state) => ({
          windows: state.windows.map((window) =>
            window.id === id ? { ...window, minimized: false } : window,
          ),
          focusedWindowId: id,
        })),

      resizeWindow: (id, x, y, width, height) =>
        set((state) => ({
          windows: state.windows.map((window) =>
            window.id === id ? { ...window, x, y, width, height } : window,
          ),
        })),

      updateMaximizedWindow: (id, width, height) =>
        set((state) => {
          const window = state.windows.find((window) => window.id === id);

          if (
            !window ||
            !window.maximized ||
            (window.width === width && window.height === height)
          ) {
            return state;
          }

          return {
            windows: state.windows.map((window) =>
              window.id === id ? { ...window, width, height } : window,
            ),
          };
        }),

      maximizeWindow: (id, width, height) =>
        set((state) => ({
          windows: state.windows.map((window) => {
            if (window.id !== id) return window;

            if (window.maximized) {
              return {
                ...window,
                ...window.previousSize,
                maximized: false,
                previousSize: null,
              };
            }

            return {
              ...window,
              previousSize: {
                x: window.x,
                y: window.y,
                width: window.width,
                height: window.height,
              },
              x: 0,
              y: 0,
              width,
              height,
              maximized: true,
            };
          }),
        })),
    }),
    {
      name: "pios-windows",
    },
  ),
);

export default useWindowStore;

