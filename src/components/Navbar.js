import { Link } from "react-router-dom";

function Navbar({ user, setUser }) {
  return (
    <nav style={{
  padding: "15px 30px",
  background: "#0f172a",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
}}>
    <div>
      <Link to="/" style={linkStyle}>Dashboard</Link>
      <Link to="/threats" style={linkStyle}>Threat Info</Link>
      <Link to="/upload" style={linkStyle}>Upload</Link>
    </div>

    <div>
      {user && (
  <span style={{ color: "#38bdf8", marginRight: "15px" }}>
    Welcome {user?.username}
  </span>
)}

      {user ? (
        <button onClick={() => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("authUser");
  setUser(null);
}}>Logout</button>
      ) : (
        <Link to="/login" style={linkStyle}>Login</Link>
      )}
      </div>
    </nav>
  );
}

const linkStyle = {
  marginRight: "20px",
  color: "white",
  textDecoration: "none",
  fontWeight: "500",
};
const btnStyle = {
  background: "#38bdf8",
  border: "none",
  padding: "8px 12px",
  borderRadius: "5px",
  cursor: "pointer"
};

export default Navbar;