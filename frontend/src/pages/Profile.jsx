import { useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import { User, Settings, LogOut } from "lucide-react"

export default function Profile(){
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')

  if (!user) return null

  return(
    <div className="p-10 space-y-10">
      <h1 className="text-3xl font-bold cyber-glow">User Profile</h1>

      <div className="grid md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="glass p-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
              <User size={24} />
            </div>
            <div>
              <h3 className="font-bold">{user.username}</h3>
              <p className="text-gray-400 text-sm">{user.email}</p>
            </div>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full text-left p-3 rounded-lg transition-colors ${
                activeTab === 'profile' ? 'bg-green-500/20 text-green-400' : 'hover:bg-gray-700'
              }`}
            >
              <User size={18} className="inline mr-2" />
              Profile
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full text-left p-3 rounded-lg transition-colors ${
                activeTab === 'settings' ? 'bg-green-500/20 text-green-400' : 'hover:bg-gray-700'
              }`}
            >
              <Settings size={18} className="inline mr-2" />
              Settings
            </button>
            <button
              onClick={logout}
              className="w-full text-left p-3 rounded-lg hover:bg-red-500/20 hover:text-red-400 transition-colors"
            >
              <LogOut size={18} className="inline mr-2" />
              Logout
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="md:col-span-3">
          {activeTab === 'profile' && (
            <div className="glass p-6">
              <h2 className="text-xl font-bold mb-6">Profile Information</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Username
                  </label>
                  <p className="text-lg">{user.username}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email
                  </label>
                  <p className="text-lg">{user.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Role
                  </label>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    user.role === 'admin' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
                  }`}>
                    {user.role}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Member Since
                  </label>
                  <p className="text-lg">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="glass p-6">
              <h2 className="text-xl font-bold mb-6">Account Settings</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium mb-4">Notifications</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span>Email alerts for new threats</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span>Push notifications for scams</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span>Weekly security reports</span>
                    </label>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium mb-4">Privacy</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span>Make my reports anonymous</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span>Share location data for threat mapping</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}