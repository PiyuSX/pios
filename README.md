# PiOS

**A WebOS Portfolio, but more than just a portfolio.**

[PiOS](https://pios-iota.vercel.app/)

PiOS is a browser-based operating system that I built to make my portfolio feel different from a traditional website. Instead of navigating through normal portfolio pages, you get an entire desktop-like environment where you can interact with icons, open applications, manage files and explore.

The idea was to build something that feels like an actual OS inside a browser, while also being a place to showcase my projects and work.

## About v1

This is the first version of PiOS (v1). It includes the core desktop environment, window management, a virtual filesystem and some basic applications.

It's not fully completed yet. There are still features I want to build, things I want to improve and ideas I haven't implemented. I'm keeping this version as the first milestone and will continue adding more features in future updates.

## What I've built

- A custom lock screen and boot animation.
- Desktop environment with a top bar and Dock.
- Desktop icons with drag and drop.
- Multi-icon selection and group dragging.
- Different icon sizes and automatic arrangement.
- Custom right-click context menu.
- Create, rename and delete files and folders.
- A virtual filesystem using IndexedDB.
- Multiple application windows.
- Window dragging and resizing.
- Minimize, maximize and restore functionality.
- A built-in text editor with file saving.
- Notifications with customizable sounds.

## How it works

PiOS runs directly in the browser. The desktop and window system are built using React, while Zustand manages application and desktop states.

For the filesystem, I used IndexedDB to store file and folder information separately from their actual contents. This allows files and folders to persist even after refreshing the browser.

The desktop icons are connected to this filesystem, so they aren't just static UI elements. You can create, rename, move and delete entries and interact with them through the desktop.

Applications open inside their own windows, which can be dragged, resized, minimized and maximized.

## Future plans

- Add more built-in applications.
- Improve the existing filesystem.
- Add more customization options.
- Improve application management.
- Add more OS-like features.

There are quite a few ideas I haven't implemented yet, so PiOS will continue evolving in future versions.

## Built with

- Next.js
- React
- JavaScript
- Zustand
- IndexedDB
- Framer Motion
- CSS

## Running locally

Clone the repository:

```bash
git clone https://github.com/PiyuSX/pios.git
```

Navigate to the project directory:

```bash
cd pios
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Status

PiOS v1 is an initial release, not a fully completed project.

I've decided to pause major development for now and keep this version as it is. I have other things to work on, but this isn't the end of PiOS. I'll come back to it and add more features when I get the time.

## Author

Piyush Rajbanshi

[GitHub](https://github.com/PiyuSX)

[Portfolio](https://piyushrajbanshi.com.np)

## License

MIT License
