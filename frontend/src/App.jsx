import { Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from "./contexts/AuthContext"

import Navbar from "./components/Navbar"
import Dashboard from "./pages/Dashboard"
import ScamChecker from "./pages/ScamChecker"
import ReportFraud from "./pages/ReportFraud"
import Emergency from "./pages/Emergency"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Profile from "./pages/Profile"

function App(){
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-green-400 text-xl">Loading CyberRakshak...</div>
      </div>
    )
  }

  return(

<div className="min-h-screen bg-slate-950 text-white">

{user && <Navbar/>}

<Routes>

<Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />

<Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />

<Route path="/" element={user ? <Dashboard/> : <Navigate to="/login" />} />

<Route path="/checker" element={user ? <ScamChecker/> : <Navigate to="/login" />} />

<Route path="/report" element={user ? <ReportFraud/> : <Navigate to="/login" />} />

<Route path="/emergency" element={<Emergency/>} />

<Route path="/profile" element={user ? <Profile/> : <Navigate to="/login" />} />

</Routes>

</div>

)

}

export default App