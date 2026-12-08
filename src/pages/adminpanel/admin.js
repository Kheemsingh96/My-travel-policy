import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { buildApiUrl, getAxiosErrorMessage } from "../../config/api";
import "./admin.css";
import { FiSearch, FiBell, FiX, FiLogOut } from "react-icons/fi";
import { RiStackLine, RiFlightTakeoffLine, RiUserVoiceLine, RiHome5Line, RiRobot2Line } from "react-icons/ri";
import adminImg from "../../assets/images/admin.png"; 
import logoImg from "../../assets/images/logo.png";
import {
  PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const CAT_COLORS = {
  travel: "#ef4444",
  consultation: "#8b5cf6",
  chatbot: "#f97316",
  total: "#3b82f6"
};

const PIE_COLORS = [CAT_COLORS.travel, CAT_COLORS.consultation, CAT_COLORS.chatbot];

const processChartData = (leads) => {
  const daysMap = {};
  const today = new Date();
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toLocaleDateString("en-GB"); 
    const dayName = days[d.getDay()];
    const dateNum = d.getDate();
    
    daysMap[dateStr] = {
      name: `${dayName} ${dateNum}`,
      dateStr: dateStr,
      travel: 0,
      consultation: 0,
      chatbot: 0,
      total: 0
    };
  }

  leads.forEach(lead => {
    if (!lead.dateRaw) return;
    const leadDate = new Date(lead.dateRaw).toLocaleDateString("en-GB");
    if (daysMap[leadDate]) {
      daysMap[leadDate].total += 1;
      if (lead.type === 'Travel') daysMap[leadDate].travel += 1;
      if (lead.type === 'Consultation') daysMap[leadDate].consultation += 1;
      if (lead.type === 'Chatbot') daysMap[leadDate].chatbot += 1;
    }
  });

  return Object.values(daysMap);
};

const TinyLineChart = ({ data, dataKey, color }) => (
  <div className="tiny-chart-wrapper">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <Line 
          type="monotone" 
          dataKey={dataKey} 
          stroke={color} 
          strokeWidth={3} 
          dot={false} 
          isAnimationActive={true} 
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

const CustomXAxisTick = ({ x, y, payload }) => {
  const [day = "", date = ""] = (payload?.value || "").split(" ");
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={15} textAnchor="middle" fill="#9ca3af" fontSize={12} fontWeight={500}>
        {day}
      </text>
      <text x={0} y={0} dy={32} textAnchor="middle" fill="#9ca3af" fontSize={12}>
        {date}
      </text>
    </g>
  );
};

const CustomYAxisTick = ({ x, y, payload }) => {
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={-35} y={4} textAnchor="start" fill="#9ca3af" fontSize={12}>
        {payload.value}
      </text>
    </g>
  );
};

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
            <RiFlightTakeoffLine className="icon" style={{color: CAT_COLORS.travel}} /> <span className="text">Travel Policy</span>
          </div>
        </div>

        <div 
          className={`menu-item ${path.includes("/pranay-admin/consultation") ? "active" : ""}`}
          onClick={() => navigate("/pranay-admin/consultation")}
        >
          <div className="item-left">
            <RiUserVoiceLine className="icon" style={{color: CAT_COLORS.consultation}} /> <span className="text">Consultation</span>
          </div>
        </div>

        <div 
          className={`menu-item ${path.includes("/pranay-admin/chatleads") ? "active" : ""}`}
          onClick={() => navigate("/pranay-admin/chatleads")}
        >
          <div className="item-left">
            <RiRobot2Line className="icon" style={{color: CAT_COLORS.chatbot}} /> <span className="text">Chatbot</span>
          </div>
        </div>
      </nav>

      <div className="logout-box" onClick={handleLogout}>
        <FiLogOut className="icon" /> <span className="text">Logout</span>
      </div>
    </aside>
  );
};

function Admin() {
  const navigate = useNavigate();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [allLeads, setAllLeads] = useState([]); 
  const [filteredLeads, setFilteredLeads] = useState([]); 
  const [graphData, setGraphData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("Last 7 days");
  const [currentPage, setCurrentPage] = useState(1);
  const [apiError, setApiError] = useState("");
  const itemsPerPage = 5;

  const [stats, setStats] = useState({
    total: 0, travel: 0, consultation: 0, chatbot: 0,
    trends: {
        total: { val: "0.0%", dir: "neutral", msg: "vs last period" },
        travel: { val: "0.0%", dir: "neutral", msg: "vs last period" },
        consultation: { val: "0.0%", dir: "neutral", msg: "vs last period" },
        chatbot: { val: "0.0%", dir: "neutral", msg: "vs last period" }
    }
  });

  const [pieData, setPieData] = useState([
    { name: "Travel", value: 0 },
    { name: "Consultation", value: 0 },
    { name: "Chatbot", value: 0 }
  ]);

  const calculateStats = useCallback((data) => {
    const travelCount = data.filter(l => l.type === "Travel").length;
    const consultationCount = data.filter(l => l.type === "Consultation").length;
    const chatbotCount = data.filter(l => l.type === "Chatbot").length;

    const getTrend = (typeFilter) => {
        const now = new Date();
        const last7DaysStart = new Date(now); 
        last7DaysStart.setDate(now.getDate() - 6);
        last7DaysStart.setHours(0,0,0,0);

        const prev7DaysStart = new Date(now); 
        prev7DaysStart.setDate(now.getDate() - 13);
        prev7DaysStart.setHours(0,0,0,0);

        const prev7DaysEnd = new Date(now); 
        prev7DaysEnd.setDate(now.getDate() - 7);
        prev7DaysEnd.setHours(23,59,59,999);

        const sourceData = typeFilter === 'total' ? allLeads : allLeads.filter(l => l.type === typeFilter);

        const currentWeekCount = sourceData.filter(l => {
            const d = new Date(l.dateRaw);
            return d >= last7DaysStart && d <= now;
        }).length;

        const prevWeekCount = sourceData.filter(l => {
            const d = new Date(l.dateRaw);
            return d >= prev7DaysStart && d <= prev7DaysEnd;
        }).length;

        if (prevWeekCount === 0) {
             return { val: currentWeekCount > 0 ? "+100%" : "0.0%", dir: currentWeekCount > 0 ? "up" : "neutral", msg: "vs last period" };
        }

        const diff = ((currentWeekCount - prevWeekCount) / prevWeekCount) * 100;
        return { 
            val: (diff >= 0 ? "+" : "") + diff.toFixed(1) + "%", 
            dir: diff > 0 ? "up" : diff < 0 ? "down" : "neutral", 
            msg: "vs last period" 
        };
    };

    setStats({
      total: data.length,
      travel: travelCount,
      consultation: consultationCount,
      chatbot: chatbotCount,
      trends: {
          total: getTrend('total'),
          travel: getTrend('Travel'),
          consultation: getTrend('Consultation'),
          chatbot: getTrend('Chatbot')
      }
    });

    setPieData([
      { name: "Travel", value: travelCount },
      { name: "Consultation", value: consultationCount },
      { name: "Chatbot", value: chatbotCount }
    ]);
  }, [allLeads]);

  const applyFilters = useCallback(() => {
    let result = [...allLeads];
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(lead => 
        (lead.full_name && lead.full_name.toLowerCase().includes(lowerQuery)) ||
        (lead.mobile && lead.mobile.includes(lowerQuery)) ||
        (lead.type && lead.type.toLowerCase().includes(lowerQuery))
      );
    }

    const now = new Date();
    if (dateFilter !== "All Time") {
      result = result.filter(lead => {
        const leadDate = new Date(lead.dateRaw);
        const diffTime = Math.abs(now - leadDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (dateFilter === "Last 7 days") return diffDays <= 7;
        if (dateFilter === "Last 30 days") return diffDays <= 30;
        if (dateFilter === "Last 6 months") return diffDays <= 180;
        if (dateFilter === "This Year") return leadDate.getFullYear() === now.getFullYear();
        return true;
      });
    }

    setFilteredLeads(result);
    setCurrentPage(1); 
    calculateStats(result);
    if (dateFilter === "Last 7 days" || dateFilter === "All Time") {
        setGraphData(processChartData(result));
    }
  }, [allLeads, searchQuery, dateFilter, calculateStats]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const fetchData = async () => {
    setApiError("");
    try {
      const baseUrl = buildApiUrl("/api/get_leads.php?type=");

      const [travelResult, consultationResult, chatbotResult] = await Promise.allSettled([
        axios.get(`${baseUrl}travel_policy`),
        axios.get(`${baseUrl}consultations`),
        axios.get(`${baseUrl}chat_leads`)
      ]);

      const extractResponse = (settled) =>
        settled.status === "fulfilled" ? settled.value : { data: { success: false } };

      const travelRes = extractResponse(travelResult);
      const consultationRes = extractResponse(consultationResult);
      const chatbotRes = extractResponse(chatbotResult);

      const firstRejected = [travelResult, consultationResult, chatbotResult].find(
        (r) => r.status === "rejected"
      );
      if (
        firstRejected &&
        [travelResult, consultationResult, chatbotResult].every((r) => r.status === "rejected")
      ) {
        setApiError(getAxiosErrorMessage(firstRejected.reason));
      }

      const formatLead = (res, type) => {
        const list = res?.data?.success && Array.isArray(res.data.data) ? res.data.data : [];
        return list.map(item => {
          let displayName = "Unknown User";
          if (item.first_name || item.last_name) {
            displayName = `${item.first_name || ''} ${item.last_name || ''}`.trim();
          } else if (item.name) {
            displayName = item.name;
          } else if (item.full_name) {
            displayName = item.full_name;
          }

          return {
            ...item, 
            type,
            id: item.id,
            full_name: displayName,
            email: item.email || item.email_address || "N/A",
            mobile: item.mobile || item.phone || item.traveller_mobile || item.phone_number || "N/A",
            dateRaw: item.created_at || new Date().toISOString()
          };
        });
      };

      const combined = [
        ...formatLead(travelRes, "Travel"),
        ...formatLead(consultationRes, "Consultation"),
        ...formatLead(chatbotRes, "Chatbot")
      ].sort((a, b) => new Date(b.dateRaw) - new Date(a.dateRaw));

      setAllLeads(combined);
      setFilteredLeads(combined);
      setGraphData(processChartData(combined));
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleExport = () => {
    const headers = ["ID,Name,Email,Mobile,Type,Date,Time"];
    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredLeads.map((lead) =>
      [
        lead.id,
        escapeCsv(lead.full_name),
        escapeCsv(lead.email),
        escapeCsv(lead.mobile),
        escapeCsv(lead.type),
        escapeCsv(formatDate(lead.dateRaw)),
        escapeCsv(formatTime(lead.dateRaw)),
      ].join(",")
    );
    const blob = new Blob([[headers, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "all_leads.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLogout = () => {
    localStorage.removeItem("adminAuth");
    navigate("/pranay-admin/login");
  };

  const formatDate = (dateString) => dateString ? new Date(dateString).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "N/A";
  const formatTime = (dateString) => dateString ? new Date(dateString).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "N/A";

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredLeads.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);

  const getTrendStyle = (dir) => {
    if (dir === 'up') return { color: "#10b981" };
    if (dir === 'down') return { color: "#ef4444" };
    return { color: "#6b7280" };
  };

  return (
    <div className="admin-layout">
      <Sidebar handleLogout={handleLogout} />

      <main className="content-area">
        <header className="top-bar">
          <div className="welcome-msg">
            <h1>Welcome back Pranay</h1>
            <p>Welcome back! Here's what's happening today.</p>
          </div>
          <div className="header-right">
            <div className="search-bar-wrapper">
              <FiSearch className="search-icon" />
              <input type="text" placeholder="Search leads..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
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
                    {allLeads.slice(0, 5).map((lead, idx) => (
                      <div className="notif-item" key={idx}>
                        <div className={`notif-icon ${lead.type.toLowerCase()}`}></div>
                        <div className="notif-content">
                          <p><strong>{lead.full_name}</strong> submitted a {lead.type} request.</p>
                          <span>{formatTime(lead.dateRaw)}</span>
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
          <h2>Dashboard</h2>
          <div className="filter-group">
            <select className="date-select" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 6 months</option>
              <option>This Year</option>
              <option>All Time</option>
            </select>
            <button type="button" className="export-btn" onClick={handleExport}>Export</button>
          </div>
        </div>

        {apiError && (
          <div role="alert" style={{ marginBottom: "16px", padding: "12px 16px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "8px", fontSize: "14px" }}>
            {apiError}
          </div>
        )}

        <section className="stats-row">
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-title">Total Leads</span>
              <div className="icon-sq blue"><RiStackLine /></div>
            </div>
            <div className="stat-middle">
              <h3 className="stat-count">{stats.total}</h3>
            </div>
            <div className="stat-bottom">
              <TinyLineChart data={graphData} dataKey="total" color={CAT_COLORS.total} />
              <div className="trend-text" style={getTrendStyle(stats.trends.total.dir)}>
                <span className="trend-val">{stats.trends.total.val}</span>
                <span className="trend-msg">{stats.trends.total.msg}</span>
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-title">Travel Policy</span>
              <div className="icon-sq red"><RiFlightTakeoffLine /></div>
            </div>
            <div className="stat-middle">
              <h3 className="stat-count">{stats.travel}</h3>
            </div>
            <div className="stat-bottom">
              <TinyLineChart data={graphData} dataKey="travel" color={CAT_COLORS.travel} />
              <div className="trend-text" style={getTrendStyle(stats.trends.travel.dir)}>
                <span className="trend-val">{stats.trends.travel.val}</span>
                <span className="trend-msg">{stats.trends.travel.msg}</span>
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-title">Consultation</span>
              <div className="icon-sq purple"><RiUserVoiceLine /></div>
            </div>
            <div className="stat-middle">
              <h3 className="stat-count">{stats.consultation}</h3>
            </div>
            <div className="stat-bottom">
              <TinyLineChart data={graphData} dataKey="consultation" color={CAT_COLORS.consultation} />
              <div className="trend-text" style={getTrendStyle(stats.trends.consultation.dir)}>
                <span className="trend-val">{stats.trends.consultation.val}</span>
                <span className="trend-msg">{stats.trends.consultation.msg}</span>
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-title">Chatbot</span>
              <div className="icon-sq orange"><RiRobot2Line /></div>
            </div>
            <div className="stat-middle">
              <h3 className="stat-count">{stats.chatbot}</h3>
            </div>
            <div className="stat-bottom">
              <TinyLineChart data={graphData} dataKey="chatbot" color={CAT_COLORS.chatbot} />
              <div className="trend-text" style={getTrendStyle(stats.trends.chatbot.dir)}>
                <span className="trend-val">{stats.trends.chatbot.val}</span>
                <span className="trend-msg">{stats.trends.chatbot.msg}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="charts-grid">
          <div className="chart-card">
            <h4>Leads by type</h4>
            <div className="pie-wrapper">
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={90} outerRadius={125} paddingAngle={0} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="custom-pie-legend">
                 <span style={{color: CAT_COLORS.travel}}>Travel</span>
                 <span style={{color: CAT_COLORS.consultation}}>Consultation</span>
                 <span style={{color: CAT_COLORS.chatbot}}>Chatbot</span>
              </div>
            </div>
          </div>

          <div className="chart-card activity-card">
            <h4>Recent Activity</h4>
            <ul className="activity-list">
              {filteredLeads.length > 0 ? (
                filteredLeads.slice(0, 5).map((lead, i) => (
                  <li key={i}>
                    <div className="bullet" style={{background: CAT_COLORS[lead.type.toLowerCase()] || CAT_COLORS.total}}></div>
                    <div className="activity-info">
                      <strong>New lead: {lead.full_name} ({lead.type})</strong>
                      <span>{formatTime(lead.dateRaw)}</span>
                    </div>
                  </li>
                ))
              ) : (
                <li style={{textAlign: 'left', color: '#999', paddingLeft: '15px'}}>No recent activity.</li>
              )}
            </ul>
          </div>
        </section>

        <section className="line-chart-section">
          <h4>Leads Over Time</h4>
          <div style={{width:'100%', height: 300}}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={graphData} margin={{ top: 10, right: 30, left: 30, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={true} stroke="#f0f0f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={<CustomXAxisTick />} interval={0} />
              <YAxis axisLine={false} tickLine={false} tick={<CustomYAxisTick />} domain={['auto', 'auto']} width={20} />
              <Tooltip />
              <Line type="monotone" dataKey="travel" stroke={CAT_COLORS.travel} strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="consultation" stroke={CAT_COLORS.consultation} strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="chatbot" stroke={CAT_COLORS.chatbot} strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          </div>
        </section>

        <section className="table-section-card">
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.length > 0 ? (
                  currentItems.map((lead, index) => (
                    <tr key={index}>
                      <td>#{lead.id}</td>
                      <td>{lead.full_name}</td>
                      <td>{lead.email}</td>
                      <td>{lead.mobile}</td>
                      <td><span className={`badge ${lead.type.toLowerCase()}`}>{lead.type}</span></td>
                      <td>{formatDate(lead.dateRaw)}</td>
                      <td>{formatTime(lead.dateRaw)}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="7" style={{textAlign: "center"}}>No leads found matching filters</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="pagination">
            <button 
                disabled={currentPage === 1} 
                onClick={() => setCurrentPage(prev => prev - 1)}
            >
                Prev
            </button>
            <span>Page {currentPage} of {totalPages || 1}</span>
            <button 
                disabled={currentPage === totalPages || totalPages === 0} 
                onClick={() => setCurrentPage(prev => prev + 1)}
            >
                Next
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Admin;