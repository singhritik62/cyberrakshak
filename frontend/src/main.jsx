import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { Toaster } from "react-hot-toast"

import App from "./App"
import { AuthProvider } from "./contexts/AuthContext"
import { SocketProvider } from "./contexts/SocketContext"
import "./index.css"

ReactDOM.createRoot(document.getElementById("root")).render(

  <React.StrictMode>

    <BrowserRouter>

      <AuthProvider>

        <SocketProvider>

          <App />

          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'rgba(0, 0, 0, 0.8)',
                color: '#22c55e',
                border: '1px solid rgba(34, 197, 94, 0.3)',
              },
            }}
          />

        </SocketProvider>

      </AuthProvider>

    </BrowserRouter>

  </React.StrictMode>

)