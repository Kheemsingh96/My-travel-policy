import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './hero.css';

import starIcon from "../../assets/images/Group.png";
import planeIcon from "../../assets/images/Vector.png";
import logoIcon from "../../assets/images/circle.png";

function Hero() {
  const [selectedType, setSelectedType] = useState('international');
  const navigate = useNavigate();

  const handleBuyNow = () => {
    navigate('/step', { state: { travelType: selectedType } });
  };

  const handleOptionKeyDown = (type, e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSelectedType(type);
    }
  };

  return (
    <section className="hero-section">
      
      <div className="bg-rings-container" aria-hidden="true">
        <div className="ring ring-outer"></div>
        <div className="ring ring-middle"></div>
        <div className="ring ring-inner"></div>
      </div>

      <img src={starIcon} alt="" aria-hidden="true" className="decoration star-icon" />
      <img src={planeIcon} alt="" aria-hidden="true" className="decoration plane-icon" />
      
      <div className="hero-content">
        <h1>
          Travel Stress-Free <span className="brand-name">We Handle</span> the Rest
        </h1>

        <p className="hero-subtitle">
          Best Price &nbsp; Instant Claim Help &nbsp; 24x7 Travel Support
        </p>
        
        <p className="hero-description">
          Mytravelpolicy protects your international travel with dependable, end-to-end coverage designed for both 
          leisure and business trips. Stay secure against medical emergencies, trip cancellations, delays, and unforeseen 
          disruptions—so you can travel with confidence, not worry.
        </p>

        <div className="travel-options" role="radiogroup" aria-label="Travel insurance type">
          <div 
            className={`option ${selectedType === 'international' ? 'active' : ''}`}
            onClick={() => setSelectedType('international')}
            onKeyDown={(e) => handleOptionKeyDown('international', e)}
            role="radio"
            aria-checked={selectedType === 'international'}
            tabIndex={0}
          >
            <div className="radio-circle" aria-hidden="true">
              {selectedType === 'international' && <div className="tick-mark"></div>}
            </div>
            <span>International Travel</span>
          </div>

          <div 
            className={`option ${selectedType === 'student' ? 'active' : ''}`}
            onClick={() => setSelectedType('student')}
            onKeyDown={(e) => handleOptionKeyDown('student', e)}
            role="radio"
            aria-checked={selectedType === 'student'}
            tabIndex={0}
          >
            <div className="radio-circle" aria-hidden="true">
              {selectedType === 'student' && <div className="tick-mark"></div>}
            </div>
            <span>Student Travel</span>
          </div>
          
          <button type="button" className="buy-now-btn" onClick={handleBuyNow}>Buy Now</button>
        </div>
      </div>
      
      <img src={logoIcon} alt="" aria-hidden="true" className="decoration logo-icon" />
    </section>
  );
}

export default Hero;
