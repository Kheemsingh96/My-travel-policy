import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { buildApiUrl, getAxiosErrorMessage } from "../../config/api";
import "./travelleads.css";
import { FiSearch, FiBell, FiX, FiLogOut } from "react-icons/fi";
import { RiHome5Line, RiFlightTakeoffLine, RiUserVoiceLine, RiRobot2Line } from "react-icons/ri";
import adminImg from "../../assets/images/admin.png"; 
import logoImg from "../../assets/images/logo.png";

const Sidebar = ({ handleLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  return (
    <aside className="sidebar">
      <div className="logo-box">
        <img src={logoImg} alt="PolicyXpert" className="sidebar-logo" />
      </div>

      <nav className="menu">
        <div 
          className={`menu-item ${path === "/pranay-admin/dashboard" || path === "/pranay-admin" ? "active" : ""}`}
          onClick={() => navigate("/pranay-admin/dashboard")}
        >
          <div className="item-left">
            <RiHome5Line className="icon" /> <span className="text">Home</span>
          </div>
        </div>

        <div 
          className={`menu-item ${path.includes("/pranay-admin/travel") ? "active" : ""}`}
          onClick={() => navigate("/pranay-admin/travel")}
        >
          <div className="item-left">
            <RiFlightTakeoffLine className="icon" style={{color: "#ef4444"}} /> <span className="text">Travel Policy</span>
          </div>
        </div>

        <div 
          className={`menu-item ${path.includes("/pranay-admin/consultation") ? "active" : ""}`}
          onClick={() => navigate("/pranay-admin/consultation")}
        >
          <div className="item-left">
            <RiUserVoiceLine className="icon" /> <span className="text">Consultation</span>
          </div>
        </div>

        <div 
          className={`menu-item ${path.includes("/pranay-admin/chatleads") ? "active" : ""}`}
          onClick={() => navigate("/pranay-admin/chatleads")}
        >
          <div className="item-left">
            <RiRobot2Line className="icon" /> <span className="text">Chatbot</span>
          </div>
        </div>
      </nav>

      <div className="logout-box" onClick={handleLogout}>
        <FiLogOut className="icon" /> <span className="text">Logout</span>
      </div>
    </aside>
  );
};

function Travelleads() {
  const navigate = useNavigate();
  
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("All Time");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    fetchTravelLeads();
  }, []);

  useEffect(() => {
    let result = [...data];

    if (searchQuery) {
      const lower = searchQuery.toLowerCase();
      result = result.filter(item => 
        (item.first_name && item.first_name.toLowerCase().includes(lower)) ||
        (item.last_name && item.last_name.toLowerCase().includes(lower)) ||
        (item.destination && item.destination.toLowerCase().includes(lower)) ||
        (item.email && item.email.toLowerCase().includes(lower)) ||
        (item.trip_mobile && item.trip_mobile.includes(lower))
      );
    }

    if (dateFilter === "Last 7 Days") {
      const now = new Date();
      result = result.filter(item => {
        if (!item.created_at) return false;
        const created = new Date(item.created_at);
        const diffDays = Math.ceil(Math.abs(now - created) / (1000 * 60 * 60 * 24));
        return diffDays <= 7;
      });
    }

    setFilteredData(result);
    setCurrentPage(1);
  }, [searchQuery, dateFilter, data]);

  const fetchTravelLeads = async () => {
    setApiError("");
    try {
      const response = await axios.get(buildApiUrl("/api/get_leads.php?type=travel_policy"));
      if (response.data?.success && Array.isArray(response.data.data)) {
        setData(response.data.data);
        setFilteredData(response.data.data);
      } else {
        setApiError(response.data?.message || "Unable to load travel leads.");
      }
    } catch (error) {
      console.error("Error fetching travel leads:", error);
      setApiError(getAxiosErrorMessage(error));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminAuth");
    navigate("/pranay-admin/login");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const formatTime = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  };

  const handleExport = () => {
    const headers = ["ID,Destination,Start Date,End Date,Trip Mobile,Total Travellers,First Name,Last Name,DOB,Gender,Traveller Mobile,Email,Created At"];
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredData.map(item => 
      [
        item.id,
        escapeCsv(item.destination),
        escapeCsv(formatDate(item.start_date)),
        escapeCsv(formatDate(item.end_date)),
        escapeCsv(item.trip_mobile),
        escapeCsv(item.total_travellers),
        escapeCsv(item.first_name),
        escapeCsv(item.last_name),
        escapeCsv(formatDate(item.dob)),
        escapeCsv(item.gender),
        escapeCsv(item.traveller_mobile),
        escapeCsv(item.email),
        escapeCsv(formatDate(item.created_at))
      ].join(",")
    );
    
    const blob = new Blob([[headers, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "travel_leads.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
  const indexOfFirstItem = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(indexOfFirstItem, indexOfFirstItem + itemsPerPage);

  return (
    <div className="admin-layout">
      <Sidebar handleLogout={handleLogout} />

      <main className="content-area">
        <header className="top-bar">
          <div className="welcome-msg">
            <h1>Travel Leads</h1>
            <p>Manage all travel policy requests here.</p>
          </div>
          <div className="header-right">
            <div className="search-bar-wrapper">
              <FiSearch className="search-icon" />
              <input 
                type="text" 
                placeholder="Search name, destination, mobile..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="notif-box" onClick={() => setIsNotifOpen(!isNotifOpen)}>
              <FiBell className="h-icon" />
              <span className="dot"></span>
              {isNotifOpen && (
                <div className="notif-dropdown">
                  <div className="notif-header">
                    <span>Notifications</span>
                    <FiX onClick={(e) => { e.stopPropagation(); setIsNotifOpen(false); }} />
                  </div>
                  <div className="notif-list">
                    {data.slice(0, 5).map((lead, idx) => (
                      <div className="notif-item" key={idx}>
                        <div className="notif-icon" style={{background: "#fef2f2"}}></div>
                        <div className="notif-content">
                          <p><strong>{lead.first_name} {lead.last_name}</strong> requested for {lead.destination}.</p>
                          <span>{formatTime(lead.created_at)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="profile-sec">
              <img src={adminImg} alt="Admin" className="admin-avatar" />
              <div className="p-info"><span>Pranay</span><small>Admin</small></div>
            </div>
          </div>
        </header>

        <div className="dashboard-title-row">
          <h2>All Travel Requests ({filteredData.length})</h2>
          <div className="filter-group">
            <select className="date-select" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
              <option value="All Time">All Time</option>
              <option value="Last 7 Days">Last 7 Days</option>
            </select>
            <button type="button" className="export-btn" onClick={handleExport}>Export CSV</button>
          </div>
        </div>

        {apiError && (
          <div role="alert" style={{ marginBottom: "16px", padding: "12px 16px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "8px", fontSize: "14px" }}>
            {apiError}
          </div>
        )}

        <section className="table-section-card">
          <div className="table-responsive" style={{ overflowX: 'auto' }}>
            <table style={{ minWidth: '1200px' }}>
              <thead>
                <tr>
                  <th style={{textAlign: "left"}}>ID</th>
                  <th style={{textAlign: "left"}}>Name</th>
                  <th style={{textAlign: "left"}}>Destination</th>
                  <th style={{textAlign: "left"}}>Dates</th>
                  <th style={{textAlign: "left"}}>Mobile</th>
                  <th style={{textAlign: "left"}}>Email</th>
                  <th style={{textAlign: "left"}}>Travellers</th>
                  <th style={{textAlign: "left"}}>Created At</th>
                  <th style={{textAlign: "left"}}>Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((item, index) => (
                    <tr key={item.id || index}>
                      <td style={{textAlign: "left"}}>#{item.id}</td>
                      <td style={{textAlign: "left"}}>{item.first_name} {item.last_name}</td>
                      <td style={{textAlign: "left"}}>{item.destination}</td>
                      <td style={{textAlign: "left"}}>{formatDate(item.start_date)} to {formatDate(item.end_date)}</td>
                      <td style={{textAlign: "left"}}>{item.trip_mobile}</td>
                      <td style={{textAlign: "left"}}>{item.email}</td>
                      <td style={{textAlign: "left"}}>{item.total_travellers}</td>
                      <td style={{textAlign: "left"}}>{formatDate(item.created_at)}</td>
                      <td style={{textAlign: "left"}}>
                        <span className="badge travel" style={{background: "#fef2f2", color: "#ef4444"}}>New</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{textAlign: "center", padding: "30px"}}>No Data Found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination">
              <span>
                Showing {filteredData.length > 0 ? `${indexOfFirstItem + 1}-${Math.min(indexOfFirstItem + itemsPerPage, filteredData.length)}` : "0"} of {filteredData.length} items
              </span>
              <div className="page-controls">
                <span onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>&lt; Previous</span>
                <span className="page-num active">{currentPage}</span>
                <span onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next &gt;</span>
              </div>
          </div>
        </section>

      </main>
    </div>
  );
}

export default Travelleads;