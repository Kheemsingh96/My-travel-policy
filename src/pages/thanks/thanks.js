import React from "react";
import { useLocation } from "react-router-dom";
import Seo from "../../components/seo/Seo";
import "./thanks.css"; 

import checkIcon from "../../assets/images/check-2.png"; 
import phoneIcon from "../../assets/images/call.png"; 
import chatIcon from "../../assets/images/whatsapp.png"; 

function Thanks() {
  const location = useLocation();
  const userName = location.state?.fullName || "Guest";

  const handleCall = () => {
    window.location.href = "tel:+918080854433"; 
  };

  const handleChat = () => {
    const phoneNumber = "918080854433";
    const message = `Hi, I am ${userName}. I just submitted a consultation request on PolicyXpert and would like to discuss the best insurance plans suitable for me.`;
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="thanks-page-section">
      <Seo
        title="Thank You – Request Received | My Travel Policy"
        description="Your travel insurance consultation request has been received. A My Travel Policy expert will reach out shortly."
        path="/thanks"
        robots="noindex, nofollow"
      />
      <div className="thanks-page-container">
        <div className="thanks-page-card">
          
          <div className="thanks-icon-wrapper">
             <img src={checkIcon} alt="Request submitted successfully" className="thanks-success-icon" />
          </div>

          <h1 className="thanks-page-title">
            Thank you {userName}! Your request has been received
          </h1>

          <p className="thanks-page-subtitle">
            One of our insurance experts will reach out shortly to help you get the right insurance quote for you.
          </p>

          <div className="thanks-page-actions">
            <button type="button" className="thanks-action-btn thanks-call-btn" onClick={handleCall}>
              <img src={phoneIcon} alt="" aria-hidden="true" className="thanks-btn-icon" />
              Free Call with Expert
            </button>
            
            <button type="button" className="thanks-action-btn thanks-chat-btn" onClick={handleChat}>
              <img src={chatIcon} alt="" aria-hidden="true" className="thanks-btn-icon" />
              Chat with Expert
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}

export default Thanks;
