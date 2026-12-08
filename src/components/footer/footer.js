import React from "react";
import { Link } from "react-router-dom";
import "./footer.css";
import { 
  FaFacebook, 
  FaLinkedin, 
  FaEnvelope, 
  FaPhoneAlt, 
  FaMapMarkerAlt 
} from "react-icons/fa";
import { FaSquareXTwitter, FaSquareInstagram } from "react-icons/fa6";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        
        <div className="footer-col brand">
          <Link to="/" className="logo-link">
            <span className="logo-main">My<span className="highlight">Travel</span>Policy</span>
            <span className="logo-sub">by Policy<span className="highlight">X</span>pert<sup>®</sup></span>
          </Link>
          <p>
            Mytravelpolicy protects your international travel with dependable, end-to-end coverage designed for both leisure and business trips.
          </p>

          <div className="socials">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="My Travel Policy on Facebook">
              <FaFacebook aria-hidden="true" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="My Travel Policy on X">
              <FaSquareXTwitter aria-hidden="true" />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="My Travel Policy on Instagram">
              <FaSquareInstagram aria-hidden="true" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="My Travel Policy on LinkedIn">
              <FaLinkedin aria-hidden="true" />
            </a>
          </div>
        </div>

      
        <div className="footer-col">
          <h2>Quick Links</h2>
          <ul>
            <li><Link to="/#about-us">About Us</Link></li>
            <li><Link to="/#faq">Blogs</Link></li>
            <li><Link to="/step">Renew your policy</Link></li>
            <li><Link to="/#claims">Claims Helpline</Link></li>
            <li><Link to="/#faq">Terms &amp; Conditions</Link></li>
            <li><Link to="/#faq">Privacy Policy</Link></li>
          </ul>
        </div>

    
        <div className="footer-col">
          <h2>Our Services</h2>
          <ul>
            <li><Link to="/step" state={{ travelType: "international" }}>International Insurance</Link></li>
            <li><Link to="/step" state={{ travelType: "student" }}>Student Travel Insurance</Link></li>
            <li><Link to="/#travel-plans">Corporate Travel Insurance</Link></li>
            <li><Link to="/#travel-plans">Senior Citizen Insurance</Link></li>
            <li><Link to="/#claims">Schengen Visa Insurance</Link></li>
          </ul>
        </div>


        <div className="footer-col">
          <h2>Contact Us</h2>

          <div className="contact-item">
            <FaEnvelope aria-hidden="true" />
            <a href="mailto:support@mytravelpolicy.com">Info</a>
          </div>

          <div className="contact-item">
            <FaPhoneAlt aria-hidden="true" />
            <a href="tel:+918080854433">+91 8080854433</a>
          </div>

          <div className="contact-item">
            <FaMapMarkerAlt aria-hidden="true" />
            <span>
              B 318, Eastern Business District, LBS Road, Kanjurmarg West, Mumbai, Maharashtra - 400078
            </span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>Copyright © {currentYear} My Travel Policy. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
