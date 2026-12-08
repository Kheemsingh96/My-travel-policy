import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildApiUrl, parseJsonResponse } from "../../config/api";
import "./login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(buildApiUrl("/api/login.php"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await parseJsonResponse(response);

      if (data?.success) {
        localStorage.setItem("adminAuth", "true");
        navigate("/pranay-admin/dashboard");
      } else {
        setError(data?.message || "Invalid login credentials.");
      }
    } catch (err) {
      setError(
        err?.status
          ? err.message
          : "Server connection failed. Please try again."
      );
    }
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-box">
        <div className="brand-header">
          <h2>Admin Security Panel</h2>
          <p>Authorized Access Only</p>
        </div>
        
        <form onSubmit={handleLoginSubmit}>
          <div className="admin-input-group">
            <label>Email ID</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
          <div className="admin-input-group">
            <label>Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error && <p className="admin-error-text">{error}</p>}
          <button type="submit" className="admin-login-btn">
            Login to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;