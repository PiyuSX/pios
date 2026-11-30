"use client"

import { useRef } from "react"
import useWindowStore from "@/app/store/useWindowStore"



const AppWindow = ({ window, children, onCloseRequest, workspaceSize }) => {
    const closeWindow = useWindowStore((state) => state.closeWindow)
    const bringFront = useWindowStore((state) => state.bringFront)
    const minimizeWindow = useWindowStore((state) => state.minimizeWindow)
    const moveWindow = useWindowStore((state) => state.moveWindow)
    const resizeWindow = useWindowStore((state) => state.resizeWindow)

    const toggleMaximize = useWindowStore((state) => state.maximizeWindow)

    const dragStart = useRef(null)

    const resizeStart = useRef(null)

    const handlePointerDown = (e) => {
      if (window.maximized) return
      if (e.button !== 0) return

      if (e.target.closest("button")) return

      bringFront(window.id)

      dragStart.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        windowX: window.x ?? 80,
        windowY: window.y ?? 80
      }

      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const handlePointerMove = (e) => {
      const start = dragStart.current

      if (!start || start.pointerId !== e.pointerId) return

      const deltaX = e.clientX - start.startX
      const deltaY = e.clientY - start.startY
      
      moveWindow(
        window.id,
        start.windowX + deltaX,
        start.windowY + deltaY
      )
    }

    const handlePointerEnd = (e) => {
      if (dragStart.current?.pointerId !== e.pointerId) return

      dragStart.current = null
    }

    const handleResizeStart = (event, edge) => {

      if (event.button !== 0 || window.maximized) return

      if (event.button !== 0) return

      event.stopPropagation()
      bringFront(window.id)
      resizeStart.current = {
        pointerId: event.pointerId,
        edge,
        startX: event.clientX,
        startY: event.clientY,
        x: window.x ?? 80,
        y: window.y ?? 80,
        width: window.width ?? 600,
        height: window.height ?? 400
      }

      event.currentTarget.setPointerCapture(event.pointerId)
    }

    const handleResizeMove = (e) => {
      const start = resizeStart.current
      if (!start || start.pointerId != e.pointerId) return

      const deltaX = e.clientX - start.startX
      const deltaY = e.clientY - start.startY

      let {x,y, width, height } = start

      if (start.edge.includes("right")) {
        width = Math.max(360, start.width + deltaX)
      }

      if (start.edge.includes("left")) {
        width = Math.max(360, start.width - deltaX)
        x = start.x + start.width - width
      }

      if (start.edge.includes("bottom")) {
        height = Math.max(240, start.height + deltaY)
      }

      if (start.edge.includes("top")) {
        height = Math.max(240, start.height - deltaY)
        y = start.y + start.height - height
      }

      resizeWindow(window.id, x, y, width, height)


    }

    const handleResizeEnd = (e) => {
      if (resizeStart.current?.pointerId !== e.pointerId) return

      resizeStart.current = null
    }


    const handleMaximize = () => {
      toggleMaximize(
        window.id,
        workspaceSize.width,
        workspaceSize.height
      )
    }



  return (
    <div className="z-50 absolute top-20 left-20 w-150 h-100 bg-background text-foreground border border-gray-300 rounded-lg overflow-hidden shadow-xl"
       style={{
        left: window.x ?? 80,
        top: window.y ?? 80,
        width: window.width ?? 600,
        height: window.height ?? 400
       }}
       onMouseDown={() => bringFront(window.id)}>
        <div className="group relative h-10 flex items-center justify-between px-4 bg-gray-100  select-none"
         onPointerDown={handlePointerDown}
         onPointerMove={handlePointerMove}
         onPointerUp={handlePointerEnd}
         onPointerCancel={handlePointerEnd}
         style={{ touchAction: "none" }}
        >
         <h2 className="text-sm font-medium">SigmaEditor</h2>

         <div className=" pointer-events-none absolute text-[11px] font-medium text-muted opacity-0 group-has-[button:hover]:opacity-100 transition-opacity left-1/2 -translate-x-1/2">
           <span className="hidden group-has-[.btn-minimize:hover]:inline">Minimize Window</span>
           <span className="hidden group-has-[.btn-zoom:hover]:inline">Full Screen</span>
           <span className="hidden group-has-[.btn-close:hover]:inline">Close Window</span>
         </div>
         <div className="flex items-center gap-2">
          
            <button
            onClick={() => minimizeWindow(window.id)}
            className="bg-[#FFBD44] w-3 h-3 rounded-full btn-minimize hover:scale-125" />
            <button
              onClick={handleMaximize} 
              className="bg-[#00CA4E] w-3 h-3 rounded-full btn-zoom hover:scale-125" />
   
            <button onClick={() =>{
              const shouldClose = onCloseRequest?.()
              if (shouldClose === false) return
              closeWindow(window.id)
              }} className="bg-[#FF605C] h-3 w-3 rounded-full btn-close hover:scale-125" />
         </div>
        </div>
        <div className="h-[calc(100%-40px)] flex flex-col min-h-0">
            {children}
        </div>
        {!window.maximized && [
          { edge: "top", style: "top-0 left-2 right-2 h-1 cursor-n-resize"},
          { edge: "bottom", style: "bottom-0 left-2 right-2 h-1 cursor-s-resize"},
          { edge: "right", style: "right-0 top-2 bottom-2 w-1 cursor-e-resize"},
          { edge: "left", style: "left-0 top-2 bottom-2 w-1 cursor-w-resize" },
          { edge: "top-right", style: "top-0 right-0 w-2 h-2 cursor-ne-resize"},
          { edge: "top-left", style: "top-0 left-0 w-2 h-2 cursor-nw-resize "},
          { edge: "bottom-left", style: "bottom-0 left-0 w-2 h-2 cursor-sw-resize"},
          { edge: "bottom-right", style: "bottom-0 right-0 w-2 h-2 cursor-se-resize"}
        ].map(({ edge, style }) => (
          <div
            key={edge}
            className={`absolute z-20 ${style}`}
            onPointerDown={(e) => handleResizeStart(e, edge)}
            onPointerMove={handleResizeMove}
            onPointerUp={handleResizeEnd}
            onPointerCancel={handleResizeEnd}
            style={{ touchAction: "none"}}
          />
        ))}
    </div>
  )
}

export default AppWindow


