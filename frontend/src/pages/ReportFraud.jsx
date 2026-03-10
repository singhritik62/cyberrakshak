import { useState } from "react"

export default function ReportFraud(){
  const [form, setForm] = useState({ name: "", email: "", description: "" })
  const [loading, setLoading] = useState(false)

  const submitReport = async () => {
    setLoading(true)
    try {
      await fetch("http://localhost:5001/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      })
      alert("Report submitted! We'll investigate.")
      setForm({ name: "", email: "", description: "" })
    } catch (err) {
      alert("Error submitting report.")
    }
    setLoading(false)
  }

  return(
    <div className="p-10 space-y-10">
      <h1 className="text-3xl font-bold cyber-glow">Report Fraud</h1>
      <div className="glass p-6 max-w-lg mx-auto space-y-4">
        <input
          type="text"
          placeholder="Your Name"
          value={form.name}
          onChange={(e) => setForm({...form, name: e.target.value})}
          className="w-full p-3 bg-gray-800 border border-gray-600 rounded-lg text-white"
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({...form, email: e.target.value})}
          className="w-full p-3 bg-gray-800 border border-gray-600 rounded-lg text-white"
        />
        <textarea
          placeholder="Describe the fraud"
          value={form.description}
          onChange={(e) => setForm({...form, description: e.target.value})}
          className="w-full p-3 bg-gray-800 border border-gray-600 rounded-lg text-white h-32"
        />
        <button onClick={submitReport} className="btn-cyber w-full" disabled={loading}>
          {loading ? "Submitting..." : "Submit Report"}
        </button>
      </div>
    </div>
  )
}