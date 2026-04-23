import React from "react";
import { StellarProvider, useStellar } from "./StellarContext";

const VotePage = () => {
  const { elections, vote, publicKey } = useStellar();

  if (!elections.length) return <p style={styles.msg}>No elections found.</p>;

  return (
    <div style={styles.page}>
      {elections.map((election, ei) => (
        <div key={ei} style={styles.card}>
          <h2 style={styles.title}>{election.name}</h2>
          <span style={{...styles.badge, background: election.is_open ? "#22c55e" : "#ef4444"}}>
            {election.is_open ? "Open" : "Closed"}
          </span>
          <div style={styles.candidates}>
            {election.candidates.map((c, ci) => (
              <div key={ci} style={styles.candidate}>
                <span>{c.name}</span>
                <span style={styles.votes}>{Number(c.vote_count)} votes</span>
                {election.is_open && (
                  <button style={styles.btn} onClick={() => vote(ei, ci)}>Vote</button>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const AdminPage = () => {
  const { createElection, addCandidate, setElectionStatus, elections } = useStellar();
  const [name, setName]   = React.useState("");
  const [cName, setCName] = React.useState("");
  const [eId, setEId]     = React.useState(0);

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Election</h2>
        <input style={styles.input} placeholder="Election name" value={name} onChange={e => setName(e.target.value)} />
        <button style={styles.btn} onClick={() => { createElection(name); setName(""); }}>Create</button>
      </div>
      <div style={styles.card}>
        <h2 style={styles.title}>Add Candidate</h2>
        <input style={styles.input} placeholder="Election ID" type="number" value={eId} onChange={e => setEId(Number(e.target.value))} />
        <input style={styles.input} placeholder="Candidate name" value={cName} onChange={e => setCName(e.target.value)} />
        <button style={styles.btn} onClick={() => { addCandidate(eId, cName); setCName(""); }}>Add</button>
      </div>
      <div style={styles.card}>
        <h2 style={styles.title}>Manage Elections</h2>
        {elections.map((e, i) => (
          <div key={i} style={styles.candidate}>
            <span>{e.name}</span>
            <button style={{...styles.btn, background: e.is_open ? "#ef4444" : "#22c55e"}}
              onClick={() => setElectionStatus(i, !e.is_open)}>
              {e.is_open ? "Close" : "Open"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const AppInner = () => {
  const { publicKey, loading, error, connectWallet, isAdmin } = useStellar();
  const [page, setPage] = React.useState("vote");

  if (loading) return <div style={styles.center}><p>Connecting to Stellar...</p></div>;

  if (!publicKey) return (
    <div style={styles.center}>
      <div style={styles.card}>
        <h1>⭐ VoteChain Stellar</h1>
        <p>Decentralized voting on Stellar blockchain</p>
        {error && <p style={{color:"red"}}>{error}</p>}
        <button style={styles.btn} onClick={connectWallet}>Connect Freighter</button>
        <p style={{fontSize:"12px", marginTop:"10px"}}>
          Need Freighter? <a href="https://freighter.app" target="_blank" rel="noreferrer">Install here</a>
        </p>
      </div>
    </div>
  );

  return (
    <div>
      <nav style={styles.nav}>
        <span style={styles.logo}>⭐ VoteChain</span>
        <div>
          <button style={styles.navBtn} onClick={() => setPage("vote")}>Vote</button>
          {isAdmin && <button style={styles.navBtn} onClick={() => setPage("admin")}>Admin</button>}
        </div>
        <span style={styles.address}>{publicKey.slice(0,6)}...{publicKey.slice(-4)}</span>
      </nav>
      {page === "vote"  && <VotePage />}
      {page === "admin" && <AdminPage />}
    </div>
  );
};

const styles = {
  center:    { display:"flex", justifyContent:"center", alignItems:"center", height:"100vh" },
  page:      { maxWidth:"800px", margin:"40px auto", padding:"0 20px" },
  card:      { background:"#fff", borderRadius:"12px", padding:"24px", marginBottom:"20px", boxShadow:"0 2px 8px rgba(0,0,0,0.1)" },
  title:     { margin:"0 0 16px", fontSize:"20px" },
  badge:     { padding:"4px 12px", borderRadius:"20px", color:"#fff", fontSize:"12px" },
  candidates:{ marginTop:"16px" },
  candidate: { display:"flex", alignItems:"center", gap:"12px", padding:"10px 0", borderBottom:"1px solid #f0f0f0" },
  votes:     { marginLeft:"auto", color:"#666", fontSize:"14px" },
  btn:       { background:"#6366f1", color:"#fff", border:"none", borderRadius:"8px", padding:"8px 16px", cursor:"pointer" },
  navBtn:    { background:"none", border:"none", cursor:"pointer", marginRight:"16px", fontSize:"14px" },
  nav:       { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 32px", background:"#fff", boxShadow:"0 1px 4px rgba(0,0,0,0.1)" },
  logo:      { fontWeight:"bold", fontSize:"18px" },
  address:   { fontSize:"12px", color:"#666" },
  input:     { width:"100%", padding:"8px 12px", borderRadius:"8px", border:"1px solid #ddd", marginBottom:"10px", boxSizing:"border-box" },
  msg:       { textAlign:"center", color:"#666", marginTop:"40px" },
};

export default function App() {
  return <StellarProvider><AppInner /></StellarProvider>;
}
