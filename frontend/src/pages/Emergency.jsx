export default function Emergency(){
  const contacts = [
    { name: "Cyber Crime Helpline", number: "1930" },
    { name: "Police", number: "100" },
    { name: "Bank Fraud", number: "1800-123-456" }
  ]

  return(
    <div className="p-10 space-y-10">
      <h1 className="text-3xl font-bold cyber-glow">Emergency Contacts</h1>
      <div className="grid md:grid-cols-3 gap-6">
        {contacts.map((c, i) => (
          <div key={i} className="glass p-6 text-center card-hover">
            <h2 className="text-xl font-bold text-red-400">{c.name}</h2>
            <p className="text-2xl text-green-400 mt-2">{c.number}</p>
            <button className="btn-cyber mt-4">Call Now</button>
          </div>
        ))}
      </div>
      <div className="glass p-6 text-center">
        <h2 className="text-xl text-yellow-400">Immediate Actions</h2>
        <ul className="text-gray-300 mt-4 space-y-2">
          <li>🔒 Change all passwords immediately</li>
          <li>📞 Contact your bank</li>
          <li>📝 Report to authorities</li>
        </ul>
      </div>
    </div>
  )
}