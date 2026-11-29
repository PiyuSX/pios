import { create } from "zustand";

import {
  initializeFilesystem,
  getFolderContents,
  createFile as createFileEntry,
  createFolder as createFolderEntry,
  getFileContent as readFileContent,
  updateFileContent as saveFileContent,
  renameEntry as renameFileSystemEntry,
  moveEntry as moveFileSystemEntry,
  deleteEntry as deleteFileSystemEntry,
} from "@/app/filesystem/filesystem";

const useFileSystemStore = create((set, get) => ({
  //Current folder
  currentFolderId: "root",
  entries: [],
  isLoading: false,
  error: null,
  isInitialized: false,

  initialize: async () => {
    set({ isLoading: true, error: null });

    try {
      await initializeFilesystem();

      const entries = await getFolderContents(get().currentFolderId);

      set({
        entries,
        isLoading: false,
        isInitialized: true,
      });
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });

      throw error;
    }
  },

  refresh: async () => {
    set({ isLoading: true, error: null });

    try {
      const entries = await getFolderContents(get().currentFolderId);

      set({
        entries,
        isLoading: false,
      });
      return entries;
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });

      throw error;
    }
  },

  openFolder: async (folderId) => {
    set({ isLoading: true });

    try {
      const entries = await getFolderContents(folderId);

      set({
        currentFolderId: folderId,
        entries,
        isLoading: false,
      });

      return entries;
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });

      throw error;
    }
  },

  createFolder: async (name) => {
    try {
      const folder = await createFolderEntry(name, get().currentFolderId);

      await get().refresh();

      return folder;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  createFile: async (name, content = "") => {
    try {
      const file = await createFileEntry(name, get().currentFolderId, content);

      await get().refresh();

      return file;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  renameEntry: async (id, newName) => {
    try {
      const renamedEntry = await renameFileSystemEntry(id, newName);

      await get().refresh();

      return renamedEntry;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  moveEntry: async (id, newParentId) => {
    try {
      const movedEntry = await moveFileSystemEntry(id, newParentId);

      await get().refresh();

      return movedEntry;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteEntry: async (id) => {
    try {
      const deletedCount = await deleteFileSystemEntry(id);
      await get().refresh();

      return deletedCount;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  getFileContent: async (id) => {
    try {
      return await readFileContent(id);
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  updateFileContent: async (id, newContent) => {
    try {
      await saveFileContent(id, newContent);
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useFileSystemStore;

