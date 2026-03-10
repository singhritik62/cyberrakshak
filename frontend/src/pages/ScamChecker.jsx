import { useState } from "react"

export default function ScamChecker(){
  const [url, setUrl] = useState("")
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)

  const checkScam = async () => {
    setLoading(true)
    try {
      const res = await fetch("http://localhost:5003/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: url })
      })
      const data = await res.json()
      setResult(data.risk === "high" ? "🚨 High Risk: " + data.message : "✅ " + data.message)
    } catch (err) {
      setResult("Error checking. Backend not running.")
    }
    setLoading(false)
  }

  return(
    <div className="p-10 space-y-10">
      <h1 className="text-3xl font-bold cyber-glow">Scam Checker</h1>
      <div className="glass p-6 max-w-md mx-auto">
        <input
          type="text"
          placeholder="Enter URL or Phone Number"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full p-3 bg-gray-800 border border-gray-600 rounded-lg text-white"
        />
        <button onClick={checkScam} className="btn-cyber w-full mt-4" disabled={loading}>
          {loading ? "Checking..." : "Check"}
        </button>
        {result && <p className="mt-4 text-center">{result}</p>}
      </div>
    </div>
  )
}