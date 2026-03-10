import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import axios from "axios"
import { useSocket } from "../contexts/SocketContext"
import CyberMap from "../components/map/CyberMap"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const alerts = [
  "⚠ Fake SBI KYC SMS detected",
  "⚠ UPI scam numbers reported in Pune",
  "⚠ Telegram crypto fraud network active",
  "⚠ Loan app harassment scam rising"
]

export default function Dashboard(){
  const [stats, setStats] = useState({
    reportsToday: 0,
    scamsPrevented: 1247,
    activeThreats: 89,
    saved: "₹2.4Cr",
    regionalStats: [],
    threatDistribution: []
  })
  const { alerts: realtimeAlerts, threats: realtimeThreats } = useSocket()

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await axios.get("http://localhost:5003/api/stats")
      setStats(response.data)
    } catch (error) {
      console.log("Backend not running, using defaults")
    }
  }

  const cards = [
    { title: "Reports Today", value: stats.reportsToday, icon: "📊" },
    { title: "Scams Prevented", value: stats.scamsPrevented, icon: "🛡️" },
    { title: "Active Threats", value: stats.activeThreats, icon: "⚠️" },
    { title: "₹ Saved", value: stats.saved, icon: "💰" }
  ]

  const COLORS = ['#22c55e', '#3b82f6', '#f97316', '#ef4444', '#8b5cf6']

  return(

<div className="p-10 space-y-10">

{/* HEADER */}

<h1 className="text-3xl font-bold cyber-glow">
CyberRakshak Command Center
</h1>

{/* STATS */}

<div className="grid grid-cols-1 md:grid-cols-4 gap-6">

{cards.map((c,i)=>(
<motion.div
key={i}
whileHover={{scale:1.07}}
className="glass p-6 card-hover"
>

<div className="flex items-center justify-between mb-4">
  <span className="text-2xl">{c.icon}</span>
  <span className="text-gray-400 text-sm">Live</span>
</div>

<h2 className="text-gray-400 text-sm">
{c.title}
</h2>

<p className="text-3xl text-green-400 font-bold">
{c.value}
</p>

</motion.div>
))}

</div>

{/* MAIN GRID */}

<div className="grid lg:grid-cols-3 gap-8">

{/* MAP */}
<div className="lg:col-span-2">
  <div className="glass h-96 rounded-xl overflow-hidden">
    <CyberMap />
  </div>
</div>

{/* ALERT PANEL */}
<div className="space-y-6">

  <div className="glass p-6">
    <h2 className="text-xl mb-4 text-red-400 flicker">
      🚨 Live Threat Alerts
    </h2>

    <div className="space-y-3 max-h-64 overflow-y-auto">
      {realtimeAlerts.length > 0 ? realtimeAlerts.map((alert,i)=>(
        <div
          key={i}
          className="bg-gray-800 p-3 rounded-lg text-gray-300 border-l-4 border-red-500"
        >
          <div className="font-medium">{alert.title}</div>
          <div className="text-sm text-gray-400">{alert.message}</div>
        </div>
      )) : alerts.map((a,i)=>(
        <li
          key={i}
          className="bg-gray-800 p-3 rounded-lg text-gray-300 hover:bg-gray-700 transition-colors"
        >
          {a}
        </li>
      ))}
    </div>
  </div>

  {/* Threat Distribution Chart */}
  {stats.threatDistribution.length > 0 && (
    <div className="glass p-6">
      <h2 className="text-xl mb-4 text-blue-400">Threat Distribution</h2>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={stats.threatDistribution}
            cx="50%"
            cy="50%"
            outerRadius={60}
            fill="#8884d8"
            dataKey="count"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
            {stats.threatDistribution.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )}

</div>

</div>

{/* REGIONAL STATS */}
{stats.regionalStats.length > 0 && (
  <div className="glass p-6">
    <h2 className="text-xl mb-6 text-green-400">Regional Risk Analysis</h2>
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={stats.regionalStats}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
        <XAxis dataKey="_id" stroke="#9ca3af" />
        <YAxis stroke="#9ca3af" />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(0,0,0,0.8)',
            border: '1px solid rgba(34,197,94,0.3)',
            borderRadius: '8px'
          }}
        />
        <Bar dataKey="count" fill="#22c55e" />
      </BarChart>
    </ResponsiveContainer>
  </div>
)}

{/* AI THREAT PANEL */}

<div className="glass p-6">

<h2 className="text-xl text-blue-400 mb-4 pulse">
🧠 AI Threat Detection
</h2>

<div className="grid md:grid-cols-2 gap-6">

  <div>
    <h3 className="font-medium mb-2">Active AI Analysis</h3>
    <p className="text-gray-400 text-sm">
      AI engine analyzing {realtimeThreats.length + stats.activeThreats} active threats across India in real-time.
    </p>
  </div>

  <div>
    <h3 className="font-medium mb-2">Pattern Recognition</h3>
    <p className="text-gray-400 text-sm">
      Detected {stats.threatDistribution.length} distinct threat patterns this month.
    </p>
  </div>

</div>

</div>

</div>

)

}