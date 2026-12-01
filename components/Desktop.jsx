import Image from "next/image";
import TopBar from "./TopBar";
import DesktopIcons from "./DesktopIcons";
import { useState, useEffect } from "react";
import DesktopContextMenu from "./DesktopContextMenu";
import useDesktopStore from "@/app/store/useDesktopStore";
import { notify } from "@/app/store/useNotificationStore";
import WindowManager from "./windows/WindowManager";
import Dock from "./Dock";
import useFileSystemStore from "@/app/store/useFileSystemStore";
import { useRef } from "react";
import useWindowStore from "@/app/store/useWindowStore";

const Desktop = ({ setCurrentScreen }) => {
  const [selectedId, setSelectedId] = useState([]);

  const [contextMenu, setContextMenu] = useState(null);

  const setIconSize = useDesktopStore((state) => state.setIconSize);

  const autoArrangeIcons = useDesktopStore((state) => state.autoArrange);

  const [gridSize, setGridSize] = useState({ rows: 0, cols: 0 });

  const [gridInfo, setGridInfo] = useState(null);

  const addItem = useDesktopStore((state) => state.addItem);

  const renameItem = useDesktopStore((state) => state.renameItem);

  const [renamingId, setRenamingId] = useState(null);

  const removeItem = useDesktopStore((state) => state.removeItem);

  const initializeFilesystem = useFileSystemStore((state) => state.initialize);
  const openFolder = useFileSystemStore((state) => state.openFolder);
  const filesystemEntries = useFileSystemStore((state) => state.entries);

  const loadDesktopItems = useDesktopStore((state) => state.loadDesktopItems);
  const createFolder = useFileSystemStore((state) => state.createFolder);
  const createFile = useFileSystemStore((state) => state.createFile);
  const renameEntry = useFileSystemStore((state) => state.renameEntry);
  const deleteEntry = useFileSystemStore((state) => state.deleteEntry);
  const currentFolderId = useFileSystemStore((state) => state.currentFolderId);

  const workspaceRef = useRef(null);
  const [workspaceSize, setWorkspaceSize] = useState({
    width: 0,
    height: 0,
  });

  const windows = useWindowStore((state) => state.windows);

  const isAnyWindowMaximized = windows.some((window) => window.maximized);

  const updateMaximizedWindow = useWindowStore((state ) => state.updateMaximizedWindow)


  useEffect(() => {
    if (!workspaceSize.width || !workspaceSize.height) return

    windows.forEach((window) => {
      if (window.maximized) {
        updateMaximizedWindow(
          window.id,
          workspaceSize.width,
          workspaceSize.height
        )
      }
    })
  }, [workspaceSize, windows, updateMaximizedWindow])




  const handleContextMenu = (e) => {
    e.preventDefault();

    setContextMenu({
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleRename = async (id, newName) => {
    try {
      await renameEntry(id, newName);
      setRenamingId(null);
    } catch (error) {
      notify("Rename Failed", error.message);
    }
  };

  const cancelRename = () => {
    setRenamingId(null);
  };

  useEffect(() => {
    const closeMenu = () => setContextMenu(null);

    window.addEventListener("click", closeMenu);
    window.addEventListener("resize", closeMenu);

    const setupDesktop = async () => {
      await initializeFilesystem();
      await openFolder("system-desktop");
    };

    setupDesktop().catch(console.error);

    return () => {
      window.removeEventListener("click", closeMenu);
      window.removeEventListener("resize", closeMenu);
    };
  }, [initializeFilesystem, openFolder]);

  useEffect(() => {
    if (currentFolderId !== "system-desktop") return;
    if (gridSize.rows <= 0 || gridSize.cols <= 0) return;

    loadDesktopItems(filesystemEntries, gridSize.rows, gridSize.cols);
  }, [filesystemEntries, gridSize, loadDesktopItems, currentFolderId]);

  const getPreferredPosition = () => {
    if (!gridInfo || !contextMenu) return null;

    const desktop = document.querySelector("[data-desktop-grid]");
    if (!desktop) return null;

    const rect = desktop.getBoundingClientRect();

    const col = Math.floor((contextMenu.x - rect.left) / gridInfo.cellWidth);

    const row = Math.floor((contextMenu.y - rect.top) / gridInfo.cellHeight);

    return {
      row: Math.max(0, Math.min(row, gridInfo.rows - 1)),
      col: Math.max(0, Math.min(col, gridInfo.cols - 1)),
    };
  };

  const getUniqueName = (name, entries) => {
    const existingNames = entries.map((entry) => entry.name);

    const dotIndex = name.lastIndexOf(".");
    const baseName = dotIndex > 0 ? name.slice(0, dotIndex) : name;
    const extension = dotIndex > 0 ? name.slice(dotIndex) : "";

    let newName = name;
    let count = 1;

    while (existingNames.includes(newName)) {
      newName = `${baseName}${count}${extension}`;
      count++;
    }

    return newName;
  };

  useEffect(() => {
    const workspace = workspaceRef.current;
    if (!workspace) return;

    const observer = new ResizeObserver(() => {
      setWorkspaceSize({
        width: workspace.clientWidth,
        height: workspace.clientHeight,
      });
    });

    observer.observe(workspace);

    return () => observer.disconnect();
  }, []);

  const handleMenuAction = async (action) => {
    switch (action) {
      case "large-icons":
        setIconSize({ width: 56, height: 56 });
        break;
      case "small-icons":
        setIconSize({ width: 36, height: 36 });
        break;
      case "medium-icons":
        setIconSize({ width: 46, height: 46 });
        break;
      case "auto-arrange":
        autoArrangeIcons(gridSize.rows, gridSize.cols);
        break;
      case "new-folder": {
        const position = getPreferredPosition();

        if (!position || !gridInfo) break;

        try {
          const latestEntries = await useFileSystemStore.getState().refresh();
          const folderName = getUniqueName("New Folder", latestEntries);
          const folder = await createFolder(folderName);

          console.log("Created folder", folder);

          addItem(
            folder,
            gridInfo.rows,
            gridInfo.cols,
            position.row,
            position.col,
          );
        } catch (error) {
          console.error("Folder creation failed:", error);
          notify("Create Failed", error.message);
        }

        break;
      }

      case "new-file": {
        const position = getPreferredPosition();

        if (!position || !gridInfo) break;

        try {
          const latestEntires = await useFileSystemStore.getState().refresh();
          const fileName = getUniqueName("newfile.txt", latestEntires);
          const file = await createFile(fileName);
          console.log("Created file=", file);

          addItem(
            file,
            gridInfo.rows,
            gridInfo.cols,
            position.row,
            position.col,
          );
        } catch (error) {
          console.error("File creation failed", error);
          notify("Create Failed", error.message);
        }

        break;
      }

      case "rename": {
        if (selectedId.length !== 1) break;

        setRenamingId(selectedId[0]);
        break;
      }

      case "delete": {
        const items = useDesktopStore.getState().desktopItems;

        const selectedItems = selectedId
          .map((id) => items.find((item) => item.id === id))
          .filter(Boolean);

        const protectedItems = selectedItems.filter((item) => item.isSystem);
        const deletableItems = selectedItems.filter((item) => !item.isSystem);

        if (protectedItems.length > 0) {
          notify("System", "Twin You can't delete my Stuff! 😼", "3000");
        }
        try {
          for (const item of deletableItems) {
            await deleteEntry(item.id);
          }
        } catch (error) {
          notify("Delete Failed", error.message);
        }

        setSelectedId([]);
        break;
      }

      case "open": {
        break;
      }
      default:
        break;
    }
  };

  return (
    <div
      data-desktop-grid
      className="relative w-full h-dvh overflow-hidden flex flex-col"
      onContextMenu={handleContextMenu}
    >
      <Image
        className="object-cover"
        src="/forest.jpg"
        alt="Forest"
        fill
        priority
      />

      <div className="relative z-10 flex flex-col flex-1 min-h-0">
        {!isAnyWindowMaximized && (
        <div className="shrink-0">
          <TopBar setCurrentScreen={setCurrentScreen} />
        </div>
        )}
        <div
          ref={workspaceRef}
          className="relative flex-1 min-h-0 overflow-hidden"
        >
          <DesktopIcons
            setGridSize={setGridSize}
            setGridInfo={setGridInfo}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            renamingId={renamingId}
            onRename={handleRename}
            onCancelRename={cancelRename}
            />
            <WindowManager workspaceSize={workspaceSize} />

        </div>
        {!isAnyWindowMaximized && (
          <div className="absolute bottom-4 left-0 right-0 z-10 pointer-events-none">
            <div className="pointer-events-auto">
              <Dock />
            </div>
          </div>
        )}
      </div>

      {contextMenu && (
        <DesktopContextMenu
          selectedId={selectedId}
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onAction={handleMenuAction}
        />
      )}

    </div>
  );
};

export default Desktop;
