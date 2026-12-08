import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from "react-router-dom";
import { buildApiUrl, buildAssetUrl, getAxiosErrorMessage } from "../../config/api";
import { FaEye, FaPaperPlane, FaCircle, FaEnvelope, FaTimes } from "react-icons/fa";
import { FiLogOut } from "react-icons/fi";
import { RiHome5Line, RiFlightTakeoffLine, RiUserVoiceLine, RiRobot2Line } from "react-icons/ri";
import './chatleads.css';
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
            <RiFlightTakeoffLine className="icon" /> <span className="text">Travel Policy</span>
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

const ChatLeads = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('leads'); 
  const [leads, setLeads] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [apiError, setApiError] = useState('');
  
  const messagesEndRef = useRef(null);

  const quickReplies = [
    "Hello! How can I assist you today?",
    "I have received your details. Our team will call you soon.",
    "Could you please share your specific requirements?",
    "Sure, I am sending you our service brochure.",
    "Is there anything else you would like to know?",
    "Thank you for reaching out to us!"
  ];

  useEffect(() => {
    fetchLeads();
    const interval = setInterval(fetchLeads, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!selectedChat) return;
    fetchChatHistory(selectedChat.id);
    const interval = setInterval(() => fetchChatHistory(selectedChat.id), 3000);
    return () => clearInterval(interval);
  }, [selectedChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const fetchLeads = async () => {
    try {
      const response = await axios.get(buildApiUrl('/api/get_leads.php?type=chat_leads'));
      if (response.data?.success && Array.isArray(response.data.data)) {
        setLeads(response.data.data);
        setApiError('');
      } else {
        setApiError(response.data?.message || 'Unable to load chat leads.');
      }
    } catch (error) {
      console.error("Error fetching leads:", error);
      setApiError(getAxiosErrorMessage(error));
    }
  };

  const fetchChatHistory = async (leadId) => {
    try {
      const response = await axios.post(buildApiUrl('/api/chat_handler.php'), {
        action: 'get_messages',
        leadId: leadId
      });
      if (Array.isArray(response.data)) {
        setChatHistory(response.data);
        setApiError('');
      }
    } catch (error) {
      console.error("Error fetching chat:", error);
      setApiError(getAxiosErrorMessage(error));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminAuth");
    navigate("/pranay-admin/login");
  };

  const handleViewChat = (lead) => {
    setSelectedChat(lead);
    setShowHistoryModal(true);
  };

  const handleLiveChatSelect = (lead) => {
    setSelectedChat(lead);
    setShowHistoryModal(false);
  };

  const sendMessage = async (textToSend = null) => {
    const finalMessage = textToSend || replyText;
    if (!finalMessage.trim() || !selectedChat) return;
    
    try {
      const response = await axios.post(buildApiUrl('/api/chat_handler.php'), {
        action: 'send_message',
        leadId: selectedChat.id,
        sender: 'admin',
        message: finalMessage
      });

      if (response.data?.success) {
        setChatHistory(prev => [...prev, { sender: 'admin', message: finalMessage }]);
        if (!textToSend) setReplyText('');
        setApiError('');
      } else {
        setApiError(response.data?.message || 'Unable to send message.');
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setApiError(getAxiosErrorMessage(error));
    }
  };

  const renderMessageContent = (msg) => {
    if (msg && msg.startsWith('/uploads/')) {
        return <img src={buildAssetUrl(msg)} alt="attachment" style={{ maxWidth: '200px', borderRadius: '8px' }} />;
    }
    return msg;
  };

  const formatDate = (dateString) => {
    if(!dateString) return "N/A";
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-GB', options);
  };

  return (
    <div className="admin-layout">
      <Sidebar handleLogout={handleLogout} />
      <main className="content-area">
        <div className="chat-support-container">
          <div className="cs-header">
            <div className="cs-tabs">
              <button 
                className={`cs-tab-btn ${activeTab === 'leads' ? 'active' : ''}`}
                onClick={() => setActiveTab('leads')}
              >
                All Leads Data
              </button>
              <button 
                className={`cs-tab-btn ${activeTab === 'live' ? 'active' : ''}`}
                onClick={() => { setActiveTab('live'); setSelectedChat(null); }}
              >
                Expert Support (Live) <span className="live-dot"></span>
              </button>
            </div>
          </div>
          <div className="cs-content">
            {apiError && (
              <div role="alert" style={{ marginBottom: "16px", padding: "12px 16px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "8px", fontSize: "14px" }}>
                {apiError}
              </div>
            )}
            {activeTab === 'leads' && (
              <div className="leads-table-wrapper table-card">
                <table className="cs-table">
                  <thead>
                    <tr>
                      <th style={{textAlign:'left'}}>ID</th>
                      <th style={{textAlign:'left'}}>User Details</th>
                      <th style={{textAlign:'left'}}>Date & Time</th>
                      <th style={{textAlign:'left'}}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => (
                      <tr key={lead.id}>
                        <td style={{textAlign:'left'}}>#{lead.id}</td>
                        <td style={{textAlign:'left'}}>
                          <div className="user-cell">
                            <div className="user-avatar">{lead.name ? lead.name.charAt(0).toUpperCase() : 'U'}</div>
                            <div className="user-meta">
                              <span className="u-name">{lead.name || "Unknown User"}</span>
                              <span className="u-contact">{lead.mobile || lead.phone || "N/A"}</span>
                              <span className="u-email">{lead.email || "N/A"}</span>
                            </div>
                          </div>
                        </td>
                        <td style={{textAlign:'left'}}>{formatDate(lead.created_at)}</td>
                        <td style={{textAlign:'left'}}>
                          <button className="view-chat-btn" onClick={() => handleViewChat(lead)}>
                            <FaEye /> View Chat
                          </button>
                        </td>
                      </tr>
                    ))}
                    {leads.length === 0 && (
                        <tr><td colSpan="4" style={{textAlign: "center", padding: "30px"}}>No chat leads found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {activeTab === 'live' && (
              <div className="live-chat-interface">
                <div className="chat-sidebar-list">
                  <div className="sidebar-header">Recent Users</div>
                  <div className="sidebar-scroll">
                    {leads.map(lead => (
                      <div 
                        key={lead.id} 
                        className={`sidebar-item ${selectedChat?.id === lead.id ? 'active' : ''}`}
                        onClick={() => handleLiveChatSelect(lead)}
                      >
                        <div className="s-avatar">{lead.name ? lead.name.charAt(0).toUpperCase() : 'U'}</div>
                        <div className="s-info">
                          <h4>{lead.name || "Unknown"}</h4>
                          <p>{lead.mobile || lead.phone || "N/A"}</p>
                        </div>
                        <FaCircle className="online-status online" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="main-chat-window">
                  {selectedChat ? (
                    <>
                      <div className="chat-window-header">
                        <div className="cw-user-info">
                          <h3>{selectedChat.name || "Unknown User"}</h3>
                          <span>{selectedChat.mobile || selectedChat.phone} | {selectedChat.email}</span>
                        </div>
                      </div>
                      <div className="chat-messages-area">
                        {chatHistory.map((msg, idx) => (
                          <div key={idx} className={`msg-row ${msg.sender}`}>
                            <div className="msg-bubble">
                              {renderMessageContent(msg.message)}
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </div>
                      <div className="suggestions-container">
                        {quickReplies.map((reply, index) => (
                          <button 
                            key={index} 
                            className="suggestion-chip"
                            onClick={() => sendMessage(reply)}
                          >
                            {reply}
                          </button>
                        ))}
                      </div>
                      <div className="chat-input-wrapper">
                        <input 
                          type="text" 
                          placeholder="Type a message..." 
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                        />
                        <button className="cw-send-btn" onClick={() => sendMessage()}>
                          <FaPaperPlane />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="no-chat-selected">
                      <FaEnvelope size={50} color="#cbd5e1" />
                      <p>Select a user from the left to start live support.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        {showHistoryModal && selectedChat && (
          <div className="modal-overlay">
            <div className="history-modal">
              <div className="hm-header">
                <h3>Chat History - {selectedChat.name || "User"}</h3>
                <button onClick={() => setShowHistoryModal(false)}><FaTimes /></button>
              </div>
              <div className="hm-body">
                  {chatHistory.length > 0 ? chatHistory.map((msg, idx) => (
                    <div key={idx} className={`msg-row ${msg.sender}`}>
                      <div className="msg-bubble">
                        {renderMessageContent(msg.message)}
                      </div>
                    </div>
                  )) : <p style={{textAlign:'center', color:'#6b7280', marginTop:'20px'}}>No chat history available.</p>}
              </div>
              <div className="hm-footer">
                <button className="switch-live-btn" onClick={() => {
                  setShowHistoryModal(false);
                  setActiveTab('live');
                }}>
                  Open in Live Support
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ChatLeads;