import React, { useState, useEffect, useRef } from 'react';
import { FaPaperPlane, FaTimes, FaPaperclip, FaSmile, FaHeadset, FaUserTie, FaRobot } from "react-icons/fa";
import './chatbot.css';
import notificationSound from '../../assets/images/bell.mp3';
import { buildApiUrl, buildAssetUrl, parseJsonResponse } from '../../config/api';

const EMOJIS = ["👍", "👋", "✈️", "🌍", "❤️", "🤔", "✅", "🙏", "🆗", "📧"];

const FLOWS = {
  welcome: {
    text: "Welcome to My Travel Policy 👋\n\nI'm here to help you secure your trip.\n\nWhere are you planning to travel?",
    options: ["International", "Domestic", "Schengen Visa", "Student Travel", "Other Insurance", "Talk to Advisor"]
  },
  intl_main: {
    text: "Exciting! International travel insurance covers medical emergencies, trip cancellations, and more.\n\nWhat kind of trip is this?",
    options: ["Single Trip", "Multi-Trip (Annual)", "Get Quote", "Talk to Expert"]
  },
  quote_dest: {
    text: "To calculate the best plan, please select your destination region:",
    options: ["USA / Canada", "Europe (Schengen)", "Asia / Middle East", "Rest of World"]
  },
  quote_duration: {
    text: "How many days will your trip last?",
    options: ["1-15 Days", "16-30 Days", "31+ Days"]
  },
  quote_travellers: {
    text: "Who is traveling with you?",
    options: ["Solo", "Couple", "Family"]
  },
  quote_final: {
    text: "Perfect 👍 I found top-rated travel plans matching your trip.\n\nWould you like to compare them now?",
    options: ["Yes Show Plans", "Talk to Advisor"]
  },
  dom_main: {
    text: "Domestic travel insurance keeps you safe from flight delays, cancellations, and medical issues within India.\n\nWhat do you need?",
    options: ["Get Premium", "Coverage Details", "Talk to Advisor"]
  },
  student_main: {
    text: "Studying abroad? Our student plans cover university requirements, health, and sponsor protection.\n\nWhere are you going?",
    options: ["USA / Canada", "UK / Europe", "Australia / NZ"]
  },
  compare_main: {
    text: "I can compare multiple travel insurance plans for you instantly.\n\nWhat matters most to you?",
    options: ["Lowest Price", "Maximum Medical Cover", "Zero Deductibles"]
  },
  other_insurance: {
    text: "For Life, Health, and Car Insurance, please visit our partner platform:\n\nhttps://policyxpert.com/",
    options: ["Back to Main Menu", "Talk to Advisor"]
  },
  advisor_contact: {
    text: "Sure 👍 A certified travel insurance advisor can guide you personally.\n\nHow would you like us to contact you?",
    options: ["Call Me", "WhatsApp", "Email", "Live Chat"]
  },
  advisor_time: {
    text: "What is your preferred time?",
    options: ["Morning", "Afternoon", "Evening"]
  },
  advisor_final: {
    text: "Thank you! Our advisor will contact you shortly.\n\nYou're in safe hands 🤝",
    options: []
  },
  end_message: {
    text: "Our expert will contact you soon. Is there anything else I can help you with?",
    options: ["International", "Domestic", "Student Travel", "Other Insurance", "Compare Plans"]
  }
};

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasDetails, setHasDetails] = useState(false);
  const [isLiveAgent, setIsLiveAgent] = useState(false);
  const [isWaitingForAgent, setIsWaitingForAgent] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', mobile: '' });
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [pendingMessage, setPendingMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [leadId, setLeadId] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const audioRef = useRef(null);
  const leadIdRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setMessages([
      {
        sender: 'ai',
        text: FLOWS.welcome.text,
        options: FLOWS.welcome.options
      }
    ]);
  }, []);

  useEffect(() => {
    if (!leadId) return undefined;
    const interval = setInterval(async () => {
      try {
        const response = await fetch(buildApiUrl('/api/chat_handler.php'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'get_messages', leadId })
        });
        
        if (response.ok) {
          const data = await parseJsonResponse(response);
          const adminMessages = Array.isArray(data) ? data.filter(msg => msg.sender === 'admin') : [];
          
          setMessages(prev => {
            const currentAdminCount = prev.filter(m => m.sender === 'admin').length;
            if (adminMessages.length > currentAdminCount) {
              const newAdminMsgs = adminMessages.slice(currentAdminCount);
              const formattedNewMsgs = newAdminMsgs.map(m => ({
                sender: 'admin',
                text: m.message
              }));
              
              if (!isLiveAgent) {
                setIsLiveAgent(true);
                setIsWaitingForAgent(false);
              }

              if (!audioRef.current) {
                audioRef.current = new Audio(notificationSound);
              }
              audioRef.current.play().catch(e => console.log("Audio play failed", e));

              return [...prev, ...formattedNewMsgs];
            }
            return prev;
          });
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [leadId, isLiveAgent]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  const toggleChat = () => setIsOpen(prev => !prev);

  const handleInputChange = e =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSendClick = () => {
    if (!input.trim()) return;
    processUserMessage(input.trim());
    setInput('');
    setShowEmojiPicker(false);
  };

  const handleOptionClick = (option) => {
    processUserMessage(option);
  };

  const handleEmojiClick = (emoji) => {
    setInput(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const formDataObj = new FormData();
      formDataObj.append('file', file);
      try {
        const response = await fetch(buildApiUrl('/api/upload.php'), {
          method: 'POST',
          body: formDataObj
        });
        const data = await parseJsonResponse(response);
        if (data && data.filePath) {
          processUserMessage(data.filePath);
        }
      } catch (error) {
        console.error("File upload failed", error);
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: error?.status
            ? "File upload failed due to a server error. Please try again later."
            : "File upload failed. Please check your connection and try again."
        }]);
      } finally {
        e.target.value = '';
      }
    }
  };

  const saveMessageToDB = async (id, sender, msg) => {
    if (!id || !msg) return;
    try {
      const payload = {
        action: 'send_message',
        leadId: id,
        sender,
        message: msg
      };

      const response = await fetch(buildApiUrl('/api/chat_handler.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        console.error("Error saving message: HTTP", response.status);
      }
    } catch (error) {
      console.error("Error saving message:", error);
    }
  };

  const processUserMessage = (text) => {
    if (!text) return;
    const userMsg = { sender: 'user', text };
    setMessages(prev => [...prev, userMsg]);

    const currentLeadId = leadIdRef.current || leadId;
    if (currentLeadId) {
      saveMessageToDB(currentLeadId, 'user', text);
    }

    if (!hasDetails) {
      setPendingMessage(text);
      setTimeout(() => {
        setMessages(prev => {
          if (prev.some(m => m.type === 'form')) return prev;
          return [...prev, { sender: 'ai', type: 'form' }];
        });
      }, 500);
      return;
    }

    if (isLiveAgent) return;

    if (!text.startsWith('/uploads/')) {
      generateBotResponse(text, currentLeadId);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setHasDetails(true);
    let createdLeadId = leadIdRef.current;

    try {
      const payload = {
        action: 'save_lead',
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.mobile.trim(),
        type: 'Travel' 
      };

      const response = await fetch(buildApiUrl('/api/chat_handler.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await parseJsonResponse(response);
      if (data.success && data.leadId) {
        createdLeadId = data.leadId;
        leadIdRef.current = data.leadId;
        setLeadId(data.leadId);
        if (pendingMessage) {
          saveMessageToDB(data.leadId, 'user', pendingMessage);
        }
      }
    } catch (error) {
      console.error("Error connecting to server:", error);
    }

    setMessages(prev => {
      const newMsgs = prev.filter(m => m.type !== 'form');
      return [...newMsgs, {
        sender: 'ai',
        text: `Thanks ${formData.name.trim()}! Connecting you now...`
      }];
    });

    setTimeout(() => {
      generateBotResponse(pendingMessage || "Menu", createdLeadId);
    }, 800);
  };

  const addBotMessage = (flow, leadIdVal) => {
    setTimeout(() => {
      setMessages(prev => [...prev, {
        sender: 'ai',
        text: flow.text,
        options: flow.options
      }]);
      if (leadIdVal) {
        saveMessageToDB(leadIdVal, 'bot', flow.text);
      }
      setLoading(false);
    }, 1000);
  };

  const generateBotResponse = (text, explicitLeadId = null) => {
    const activeLeadId = explicitLeadId || leadIdRef.current || leadId;
    setLoading(true);
    const lower = (text || "").toLowerCase();

    if (lower.includes("international") || lower.includes("schengen")) {
      addBotMessage(FLOWS.intl_main, activeLeadId);
    }
    else if (lower.includes("single trip") || lower.includes("multi-trip") || lower.includes("get quote") || lower.includes("get premium")) {
      addBotMessage(FLOWS.quote_dest, activeLeadId);
    }
    else if (lower.includes("usa") || lower.includes("europe") || lower.includes("asia") || lower.includes("rest of world") || lower.includes("uk") || lower.includes("australia")) {
      addBotMessage(FLOWS.quote_duration, activeLeadId);
    }
    else if (lower.includes("days")) {
      addBotMessage(FLOWS.quote_travellers, activeLeadId);
    }
    else if (lower === "solo" || lower === "couple" || lower === "family") {
      addBotMessage(FLOWS.quote_final, activeLeadId);
    }
    else if (lower.includes("yes show plans")) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: "Here are your top matched travel plans! Our expert will reach out to help you finalize the best one for you.",
          options: ["Talk to Advisor", "Back to Main Menu"]
        }]);
        setLoading(false);
      }, 1000);
      setTimeout(() => {
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: FLOWS.end_message.text,
          options: FLOWS.end_message.options
        }]);
      }, 2500);
    }
    else if (lower.includes("domestic")) {
      addBotMessage(FLOWS.dom_main, activeLeadId);
    }
    else if (lower.includes("coverage details")) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: "Our plans cover medical emergencies, trip delays, lost baggage, and passport loss.\n\nWould you like a personalized quote?",
          options: ["Get Quote", "Talk to Advisor", "Back to Main Menu"]
        }]);
        setLoading(false);
      }, 1000);
    }
    else if (lower.includes("student")) {
      addBotMessage(FLOWS.student_main, activeLeadId);
    }
    else if (lower.includes("other insurance") || lower.includes("policyxpert")) {
      addBotMessage(FLOWS.other_insurance, activeLeadId);
    }
    else if (lower.includes("compare plans") || lower === "compare") {
      addBotMessage(FLOWS.compare_main, activeLeadId);
    }
    else if (lower.includes("lowest price") || lower.includes("maximum medical cover") || lower.includes("zero deductibles")) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: "Perfect! We've shortlisted the best plans based on your preference. Our expert will connect with you to finalize the right plan.",
          options: ["Talk to Advisor", "Back to Main Menu"]
        }]);
        setLoading(false);
      }, 1000);
      setTimeout(() => {
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: FLOWS.end_message.text,
          options: FLOWS.end_message.options
        }]);
      }, 2500);
    }
    else if (lower.includes("talk to advisor") || lower.includes("talk to expert") || lower.includes("advisor") || lower.includes("expert") || lower.includes("talk")) {
      addBotMessage(FLOWS.advisor_contact, activeLeadId);
    }
    else if (lower.includes("call me") || lower.includes("whatsapp") || lower.includes("email") || lower.includes("live chat")) {
      if (lower.includes("live chat")) {
        setIsWaitingForAgent(true);
        
        fetch(buildApiUrl('/api/chat_handler.php'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'notify_admin', userName: formData.name || 'Guest User' })
        })
          .then(res => {
            if (!res.ok) {
              console.error("Admin notification failed: HTTP", res.status);
            }
          })
          .catch(err => console.error("Admin notification failed:", err));

        setTimeout(() => {
          setMessages(prev => [...prev, {
            sender: 'ai',
            text: "Request sent to our travel experts! Please stay online, someone will join shortly.",
            options: []
          }]);
          setLoading(false);
        }, 1000);
      } else {
        addBotMessage(FLOWS.advisor_time, activeLeadId);
      }
    }
    else if (lower === "morning" || lower === "afternoon" || lower === "evening") {
      addBotMessage(FLOWS.advisor_final, activeLeadId);
      setTimeout(() => {
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: FLOWS.end_message.text,
          options: FLOWS.end_message.options
        }]);
      }, 2500);
    }
    else if (lower.includes("back to main menu")) {
      addBotMessage(FLOWS.welcome, activeLeadId);
    }
    else {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: "I can assist with International, Domestic, and Student travel insurance. Please choose an option below.",
          options: ["International", "Domestic", "Student Travel", "Other Insurance", "Compare Plans", "Talk to Advisor"]
        }]);
        setLoading(false);
      }, 1000);
    }
  };

  const renderMessageContent = (msg) => {
    if (typeof msg !== 'string' || !msg) {
      return null;
    }
    if (msg.startsWith('/uploads/')) {
      return (
        <img 
          src={buildAssetUrl(msg)} 
          alt="Uploaded attachment" 
          style={{ 
            maxWidth: '100%', 
            maxHeight: '200px', 
            borderRadius: '8px', 
            display: 'block', 
            marginTop: '5px',
            objectFit: 'contain'
          }} 
        />
      );
    }
    const lines = msg.split('\n');
    return lines.map((line, i) => {
      const parts = line.split(/(https?:\/\/[^\s]+)/g);
      return (
        <span key={i}>
          {parts.map((part, j) => 
            part.match(/https?:\/\/[^\s]+/) ? (
              <a key={j} href={part} target="_blank" rel="noopener noreferrer" style={{color: '#0056b3', textDecoration: 'underline', fontWeight: 'bold'}}>
                {part}
              </a>
            ) : (
              part
            )
          )}
          {i < lines.length - 1 && <br />}
        </span>
      );
    });
  };

  return (
    <div className="chatbot-container">
      {!isOpen && (
        <div
          className="chatbot-launcher-wrapper"
          onClick={toggleChat}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleChat();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Open chat assistant"
          style={{ position: 'fixed', bottom: isMobile ? '80px' : '20px', right: '20px', zIndex: 9990 }}
        >
          <div className="chatbot-help-bubble chatbot-animate-bounce">
            Do you need help?
          </div>
          <div className="chatbot-launcher">
            <div style={{
              background: '#00346A', 
              borderRadius: '50%', 
              width: '100%', 
              height: '100%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              boxShadow: '0 4px 6px rgba(0,0,0,0.2)'
            }}>
              <FaRobot size={32} color="#ffffff" aria-hidden="true" />
            </div>
            {isLiveAgent && (
                <span style={{
                    position: 'absolute',
                    top: '0',
                    right: '0',
                    width: '14px',
                    height: '14px',
                    backgroundColor: '#2ecc71',
                    borderRadius: '50%',
                    border: '2px solid white',
                    zIndex: 10
                }}></span>
            )}
          </div>
        </div>
      )}

      {isOpen && (
        <div className="chatbot-window chatbot-animate-pop-in" style={{ position: 'fixed', bottom: isMobile ? '80px' : '20px', right: '20px', zIndex: 9990 }}>
          <div className={`chatbot-header ${isLiveAgent ? 'live-mode' : ''}`}>
            <div className="chatbot-header-title">
              {isLiveAgent ? (
                <FaHeadset className="chatbot-header-icon" aria-hidden="true" />
              ) : (
                <FaRobot className="chatbot-header-icon" aria-hidden="true" />
              )}
              <div className="chatbot-title-text">
                <span>{isLiveAgent ? 'Expert Advisor' : 'My Travel Policy Assistant'}</span>
                {isLiveAgent && <span className="live-badge">● Live</span>}
                {isWaitingForAgent && !isLiveAgent && (
                  <span className="waiting-badge">● Connecting...</span>
                )}
              </div>
            </div>
            <button type="button" className="chatbot-close-btn" onClick={toggleChat} aria-label="Close chat assistant">
              <FaTimes aria-hidden="true" />
            </button>
          </div>

          <div className="chatbot-body">
            <div className="chatbot-messages-area">
              {messages.map((m, i) => (
                <div key={i} className={`chatbot-msg-group ${m.sender} chatbot-animate-slide-up`}>
                  {m.type === 'form' ? (
                    <div className="chatbot-form-wrapper">
                      <div className="chatbot-bubble form-bubble">
                        <p>Please share your details to proceed:</p>
                        <form onSubmit={handleFormSubmit}>
                          <input name="name" required aria-label="Full Name" placeholder="Full Name" value={formData.name} onChange={handleInputChange} />
                          <input name="email" required type="email" aria-label="Email Address" placeholder="Email Address" value={formData.email} onChange={handleInputChange} />
                          <input name="mobile" required type="tel" aria-label="Mobile Number" placeholder="Mobile Number" value={formData.mobile} onChange={handleInputChange} />
                          <button type="submit" className="chatbot-submit-btn">Continue</button>
                        </form>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className={`chatbot-msg-row ${m.sender}`}>
                        {m.sender === 'ai' && (
                          <FaRobot className="chatbot-avatar" color="#00346A" size={20} aria-hidden="true" />
                        )}
                        {m.sender === 'admin' && (
                          <div className="admin-avatar-placeholder"><FaUserTie aria-hidden="true" /></div>
                        )}
                        <div className="chatbot-bubble">
                          {renderMessageContent(m.text)}
                        </div>
                      </div>

                      {m.sender === 'ai' && m.options && m.options.length > 0 && (
                        <div className="chatbot-options-wrapper">
                          {m.options.map((opt, idx) => (
                            <button type="button" key={idx} className="chatbot-option-item" onClick={() => handleOptionClick(opt)}>
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
              {loading && (
                <div className="chatbot-msg-row ai chatbot-animate-fade">
                  <FaRobot className="chatbot-avatar" color="#00346A" size={20} aria-hidden="true" />
                  <div className="chatbot-bubble typing-indicator">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="chatbot-footer">
            <div className="chatbot-actions-left">
              <div className="emoji-picker-container">
                <button
                  type="button"
                  className="chatbot-action-icon"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  aria-label="Toggle emoji picker"
                >
                  <FaSmile aria-hidden="true" />
                </button>
                {showEmojiPicker && (
                  <div className="emoji-picker-popup">
                    {EMOJIS.map(emoji => (
                      <span key={emoji} onClick={() => handleEmojiClick(emoji)}>{emoji}</span>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                className="chatbot-action-icon"
                onClick={handleFileClick}
                aria-label="Attach file"
              >
                <FaPaperclip aria-hidden="true" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
            </div>
            <input
              className="chatbot-input"
              aria-label="Chat message"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendClick()}
              placeholder={isLiveAgent ? "Type to advisor..." : "Type a message..."}
            />
            <button
              type="button"
              className="chatbot-send-btn"
              onClick={handleSendClick}
              aria-label="Send message"
            >
              <FaPaperPlane aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
