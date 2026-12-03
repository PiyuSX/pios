import openDatabase from "./database"
import { notify } from "../store/useNotificationStore"

const ROOT_ID = "root"

const SYSTEM_FOLDERS = [
    { id: "system-desktop", name: "Desktop" },
    { id: "system-downloads", name: "Downloads" }
]

const VIRTUAL_FOLDER_IDS = [
    "system-documents",
    "system-pictures",
    "system-music",
    "system-videos"
]

const DEFAULT_FILES = [
    {
        id: "default-portfolio",
        name: "Portfolio.txt",
        system: true,
        content: `PIYUSH RAJBANSHI
PiyusX | Future Engineer
Biratnagar, Nepal

I'm passionate about engineering, with a strong interest in mathematics and web development, while exploring electronics, PCB design, and hardware.


/ ABOUT

I'm Piyush, a curious learner from Biratnagar, Nepal, passionate about technology and engineering.

I enjoy building projects, experimenting with hardware, and participating in hackathons. I'm always exploring new ideas, learning new skills, and challenging myself to build things from scratch.

Currently, I'm working towards pursuing higher education in Germany, with a long-term goal of becoming an engineer.


/ PROJECTS

1. CodeMate

A developer matching platform where you create a dev profile, match with other developers, and jump into random video calls to collaborate on challenges and projects.

Tech: Next.js, React, TailwindCSS, Node.js, Express.js, MongoDB, Zustand, WebRTC.


2. BerryJS

A lightweight, zero-dependency 2D game engine for the browser with scenes, actors, collisions, sprite animations, camera and sound.

Tech: JavaScript, Node.js, Git.


3. PiPad

A custom 3x3 mechanical macropad built from scratch with 9 keys, a rotary encoder and a 128x32 OLED. It has 4 profiles, 36 macros and custom QMK firmware, with a KiCad PCB and a Fusion 360 enclosure.

Tech: KiCad, Fusion 360, C.


/ TECH STACK

JavaScript
Python
C++
C
React
Node.js
Express.js
TailwindCSS
MongoDB
Git
KiCad
Fusion 360


/ CONTACT

Email: piyushraj9825@gmail.com
Email: hi@piyushrajbanshi.com.np

GitHub: PiyuSX
Instagram: PiyusX.builds


© 2026 PiyusX
`
    },
    {
        id: "default-readme",
        name: "README.txt",
        system: true,
        content: `WELCOME TO PiOS

PiOS is a desktop operating system project built using Next.js and React.

This is your personal desktop environment where you can organize files, create folders and work with applications.


/ CURRENT FEATURES

- Desktop environment
- File and folder management
- Text editor
- Desktop icons
- Dock and window management


/ FUTURE UPDATES

PiOS is still under development.

More applications, features and improvements will be added in future updates.

This project will continue to evolve as development progresses.


Thanks for trying PiOS!
`
    }
]

export const initializeFilesystem = async () => {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(
            ["entries", "fileContents"],
            "readwrite"
        )

        const store = transaction.objectStore("entries")
        const contentStore = transaction.objectStore("fileContents")

        const request = store.getAll()

        request.onsuccess = () => {
            const existingIds = new Set(
                request.result.map((entry) => entry.id)
            )

            VIRTUAL_FOLDER_IDS.forEach((id) => {
                if (existingIds.has(id)) {
                    store.delete(id)
                }
            })

            const now = Date.now()

            if (!existingIds.has(ROOT_ID)) {
                store.add({
                    id: ROOT_ID,
                    name: "root",
                    type: "folder",
                    parentId: null,
                    system: true,
                    createdAt: now,
                    updatedAt: now
                })
            }

            SYSTEM_FOLDERS.forEach((folder) => {
                if (existingIds.has(folder.id)) return

                store.add({
                    ...folder,
                    type: "folder",
                    parentId: ROOT_ID,
                    system: true,
                    createdAt: now,
                    updatedAt: now
                })
            })

            DEFAULT_FILES.forEach((file) => {
                if (existingIds.has(file.id)) return

                store.add({
                    id: file.id,
                    name: file.name,
                    type: "file",
                    parentId: "system-desktop",
                    system: false,
                    createdAt: now,
                    updatedAt: now
                })

                contentStore.add({
                    id: file.id,
                    content: file.content
                })
            })
        }

        request.onerror = () => {
            db.close()
            reject(request.error)
        }

        transaction.oncomplete = () => {
            db.close()
            resolve()
        }

        transaction.onabort = () => {
            db.close()
            reject(transaction.error)
        }

        transaction.onerror = () => {
            db.close()
            reject(transaction.error)
        }
    })
}

export const getFolderContents = async (parentId) => {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("entries", "readonly")
        const store = transaction.objectStore("entries")

        const request = store.getAll()

        request.onsuccess = () => {
            const contents = request.result.filter(
                (entry) => entry.parentId === parentId
            )

            resolve(contents)
        }

        request.onerror = () => reject(request.error)

        transaction.oncomplete = () => db.close()
        transaction.onerror = () => reject(transaction.error)
    })
}

export const createFolder = async (name, parentId) => {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("entries", "readwrite")
        const store = transaction.objectStore("entries")

        const request = store.getAll()

        let error = null

        request.onsuccess = () => {
            const entries = request.result

            const parent = entries.find(
                (entry) => entry.id === parentId
            )

            if (!parent || parent.type !== "folder" || parentId === ROOT_ID) {
                error = new Error("Invalid parent folder: " + parentId)
                transaction.abort()
                return
            }

            const folderName = name.trim()

            const duplicate = entries.some(
                (entry) =>
                    entry.parentId === parentId &&
                    entry.name.toLowerCase() === folderName.toLowerCase()
            )

            if (!folderName || duplicate) {
                error = new Error("Invalid or duplicate name")
                transaction.abort()
                return
            }

            const now = Date.now()

            const folder = {
                id: crypto.randomUUID(),
                name: folderName,
                type: "folder",
                parentId,
                system: false,
                createdAt: now,
                updatedAt: now
            }

            store.add(folder)
        }

        request.onerror = () => reject(request.error)

        transaction.oncomplete = () => {
            db.close()
            resolve()
        }

        transaction.onabort = () => {
            db.close()
            reject(error || transaction.error)
        }

        transaction.onerror = () => {
            db.close()
            reject(transaction.error)
        }
    })
}

export const createFile = async (name, parentId, content = "") => {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(
            ["entries", "fileContents"],
            "readwrite"
        )

        const entriesStore = transaction.objectStore("entries")
        const contentStore = transaction.objectStore("fileContents")

        const request = entriesStore.getAll()

        let newFile = null
        let error = null

        request.onsuccess = () => {
            const entries = request.result

            const parent = entries.find(
                (entry) => entry.id === parentId
            )

            if (!parent || parent.type !== "folder" || parentId === ROOT_ID) {
                error = new Error("Invalid parent folder: " + parentId)
                transaction.abort()
                return
            }

            const fileName = name.trim()

            const duplicate = entries.some(
                (entry) =>
                    entry.parentId === parentId &&
                    entry.name.toLowerCase() === fileName.toLowerCase()
            )

            if (!fileName || duplicate) {
                error = new Error(
                    !fileName
                        ? "Filename can't be empty"
                        : "A file with this name already exists"
                )

                transaction.abort()
                return
            }

            const now = Date.now()
            const fileId = crypto.randomUUID()

            newFile = {
                id: fileId,
                name: fileName,
                type: "file",
                parentId,
                system: false,
                createdAt: now,
                updatedAt: now
            }

            entriesStore.add(newFile)

            contentStore.add({
                id: fileId,
                content
            })
        }

        request.onerror = () => {
            db.close()
            reject(request.error)
        }

        transaction.oncomplete = () => {
            db.close()
            resolve(newFile)
        }

        transaction.onabort = () => {
            db.close()
            reject(error || transaction.error || new Error("Could not create file"))
        }

        transaction.onerror = () => {
            db.close()
            reject(transaction.error)
        }
    })
}

export const getFileContent = async (fileId) => {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("fileContents", "readonly")
        const store = transaction.objectStore("fileContents")

        const request = store.get(fileId)

        request.onsuccess = () => {
            if (!request.result) {
                reject(new Error("File not found"))
                return
            }

            resolve(request.result.content)
        }

        request.onerror = () => reject(request.error)

        transaction.oncomplete = () => db.close()

        transaction.onerror = () => {
            db.close()
            reject(transaction.error)
        }
    })
}

export const updateFileContent = async (fileId, newContent) => {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(
            ["entries", "fileContents"],
            "readwrite"
        )

        const entriesStore = transaction.objectStore("entries")
        const contentStore = transaction.objectStore("fileContents")

        const request = entriesStore.get(fileId)

        let error = null

        request.onsuccess = () => {
            const file = request.result

            if (!file || file.type !== "file") {
                error = new Error("File not found")
                transaction.abort()
                return
            }

            file.updatedAt = Date.now()

            entriesStore.put(file)

            contentStore.put({
                id: fileId,
                content: newContent
            })
        }

        transaction.oncomplete = () => {
            db.close()
            resolve(true)
        }

        transaction.onabort = () => {
            db.close()
            reject(error || transaction.error)
        }

        transaction.onerror = () => {
            db.close()
            reject(transaction.error)
        }
    })
}

export const renameEntry = async (entryId, newName) => {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("entries", "readwrite")
        const store = transaction.objectStore("entries")

        const request = store.getAll()

        let error = null
        let renamedEntry = null

        request.onsuccess = () => {
            const entries = request.result

            const entry = entries.find(
                (item) => item.id === entryId
            )

            if (!entry) {
                error = new Error("Entry not found")
                transaction.abort()
                return
            }

            if (entry.system) {
                error = new Error("Cannot rename a system entry")
                transaction.abort()
                return
            }

            const name = newName.trim()

            if (!name) {
                error = new Error("Name cannot be empty")
                transaction.abort()
                return
            }

            const duplicate = entries.some(
                (item) =>
                    item.id !== entryId &&
                    item.parentId === entry.parentId &&
                    item.name.toLowerCase() === name.toLowerCase()
            )

            if (duplicate) {
                error = new Error("An entry with this name already exists")
                transaction.abort()
                return
            }

            entry.name = name
            entry.updatedAt = Date.now()

            store.put(entry)
            renamedEntry = entry
        }

        request.onerror = () => {
            db.close()
            reject(request.error)
        }

        transaction.oncomplete = () => {
            db.close()
            resolve(renamedEntry)
        }

        transaction.onabort = () => {
            db.close()
            reject(error || transaction.error)
        }

        transaction.onerror = () => {
            db.close()
            reject(transaction.error)
        }
    })
}

export const moveEntry = async (entryId, newParentId) => {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("entries", "readwrite")
        const store = transaction.objectStore("entries")
        const request = store.getAll()

        let error = null
        let movedEntry = null

        request.onsuccess = () => {
            const entries = request.result

            const entry = entries.find(
                (item) => item.id === entryId
            )

            const destination = entries.find(
                (item) => item.id === newParentId
            )

            if (!entry) {
                error = new Error("Entry not found")
                transaction.abort()
                return
            }

            if (entry.system) {
                error = new Error("Cannot move a system entry")
                transaction.abort()
                return
            }

            if (!destination || destination.type !== "folder" || newParentId === ROOT_ID) {
                error = new Error("Invalid destination folder")
                transaction.abort()
                return
            }

            if (entry.parentId === newParentId) {
                movedEntry = entry
                return
            }

            let currentFolder = destination

            while (currentFolder) {
                if (currentFolder.id === entryId) {
                    error = new Error("Cannot move a folder into itself")
                    transaction.abort()
                    return
                }

                currentFolder = entries.find(
                    (item) => item.id === currentFolder.parentId
                )
            }

            const duplicate = entries.some(
                (item) =>
                    item.parentId === newParentId &&
                    item.name.toLowerCase() === entry.name.toLowerCase()
            )

            if (duplicate) {
                error = new Error("An entry with this name already exists")
                transaction.abort()
                return
            }

            entry.parentId = newParentId
            entry.updatedAt = Date.now()

            store.put(entry)
            movedEntry = entry
        }

        request.onerror = () => {
            db.close()
            reject(request.error)
        }

        transaction.oncomplete = () => {
            db.close()
            resolve(movedEntry)
        }

        transaction.onabort = () => {
            db.close()
            reject(error || transaction.error)
        }

        transaction.onerror = () => {
            db.close()
            reject(transaction.error)
        }
    })
}

export const deleteEntry = async (entryId) => {
    const db = await openDatabase()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(
            ["entries", "fileContents"],
            "readwrite"
        )

        const entriesStore = transaction.objectStore("entries")
        const contentStore = transaction.objectStore("fileContents")

        const request = entriesStore.getAll()

        let error = null
        let deletedCount = 0

        request.onsuccess = () => {
            const entries = request.result

            const entry = entries.find(
                (item) => item.id === entryId
            )

            if (!entry) {
                error = new Error("Entry not found")
                transaction.abort()
                return
            }

            if (entry.system) {
                error = new Error("Cannot delete a system entry")
                transaction.abort()
                return
            }

            const entriesToDelete = [entry]
            const visited = new Set([entry.id])

            const collectEntries = (parentId) => {
                const children = entries.filter(
                    (item) => item.parentId === parentId
                )

                children.forEach((child) => {
                    if (visited.has(child.id)) return

                    visited.add(child.id)
                    entriesToDelete.push(child)

                    if (child.type === "folder") {
                        collectEntries(child.id)
                    }
                })
            }

            if (entry.type === "folder") {
                collectEntries(entry.id)
            }

            if (entriesToDelete.some((item) => item.system)) {
                error = new Error(
                    "Cannot delete a folder containing system entries"
                )
                transaction.abort()
                return
            }

            entriesToDelete.forEach((item) => {
                entriesStore.delete(item.id)
                contentStore.delete(item.id)
            })

            deletedCount = entriesToDelete.length
        }

        request.onerror = () => {
            error = request.error
            transaction.abort()
        }

        transaction.oncomplete = () => {
            db.close()
            resolve(deletedCount)
        }

        transaction.onabort = () => {
            db.close()
            reject(error || transaction.error)
        }

        transaction.onerror = () => {
            db.close()
            reject(error || transaction.error)
        }
    })
}