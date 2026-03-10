
import { Link } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { User, LogOut } from "lucide-react"

export default function Navbar(){
  const { user, logout } = useAuth()

  return(
    <div className="flex justify-between p-6 border-b border-gray-800 glass">
      <Link to="/" className="text-xl font-bold">🛡 CyberRakshak</Link>
      <div className="flex items-center space-x-6 text-gray-300">
        <Link to="/" className="hover:text-green-400 transition-colors">Dashboard</Link>
        <Link to="/checker" className="hover:text-green-400 transition-colors">Scam Checker</Link>
        <Link to="/report" className="hover:text-green-400 transition-colors">Report Fraud</Link>
        <Link to="/emergency" className="btn-cyber">Emergency</Link>

        {user && (
          <div className="flex items-center space-x-4">
            <Link to="/profile" className="flex items-center space-x-2 hover:text-green-400 transition-colors">
              <User size={18} />
              <span>{user.username}</span>
            </Link>
            <button
              onClick={logout}
              className="flex items-center space-x-2 hover:text-red-400 transition-colors"
            >
              <LogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
