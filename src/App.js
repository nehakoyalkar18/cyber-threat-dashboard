import { BrowserRouter as Router, Routes, Route } from "react-router-dom"; 
import React, { useState } from "react"; 
import Register from "./pages/Register";
import Login from "./pages/Login"; 
import Upload from "./pages/Upload"; 
import ThreatInfo from "./pages/ThreatInfo"; 
import Navbar from "./components/Navbar"; 
import Dashboard from "./pages/Dashboard"; 
function App() { 
  const [user, setUser] =  useState(() => { 
     const saved = localStorage.getItem("authUser");
  return saved ? JSON.parse(saved) : null;
});

  return ( 
    <Router> 
      <Navbar user={user} setUser={setUser} /> 

      <div style={{ background: "#f1f5f9", minHeight: "100vh" }}> 
        <Routes> 
          <Route path="/" element={<Dashboard />} /> 

          <Route path="/register" element={<Register setUser={setUser} />} />
          <Route path="/login" element={<Login setUser={setUser} />} />

          <Route path="/threats" element={<ThreatInfo />} /> 
          <Route path="/upload" element={<Upload user={user} />} /> 
        </Routes> 
      </div> 
    </Router> 
  ); 
}
export default App;