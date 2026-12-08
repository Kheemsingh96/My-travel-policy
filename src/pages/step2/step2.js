import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowRight, FaUser, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { LuCircleAlert } from "react-icons/lu";
import Seo from '../../components/seo/Seo';
import { buildApiUrl, parseJsonResponse } from '../../config/api';
import './step2.css';

const TRIP_STORAGE_KEY = "mtp_trip_details";

const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

function Step2() {
  const navigate = useNavigate();
  const location = useLocation();
  const today = getLocalToday();

  const tripDetails = useMemo(() => {
    if (location.state && location.state.destination) {
      return location.state;
    }
    try {
      const saved = sessionStorage.getItem(TRIP_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (err) {
      return null;
    }
  }, [location.state]);

  const [travellersData, setTravellersData] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(0);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!tripDetails) {
      navigate('/step', { replace: true });
      return;
    }
    const parsedCount = parseInt(tripDetails.travellers || '1', 10);
    const count = Number.isNaN(parsedCount) || parsedCount < 1 ? 1 : parsedCount;
    const initialData = Array.from({ length: count }, () => ({
      firstName: '',
      lastName: '',
      dob: '',
      gender: '',
      mobile: '',
      email: ''
    }));
    setTravellersData(initialData);
  }, [tripDetails, navigate]);

  const handleChange = (index, e) => {
    const { name, value } = e.target;
    const nextValue = name === 'mobile' ? value.replace(/\D/g, '').slice(0, 10) : value;
    const updatedTravellers = [...travellersData];
    updatedTravellers[index] = {
      ...updatedTravellers[index],
      [name]: nextValue
    };
    setTravellersData(updatedTravellers);

    if (errors[`${index}-${name}`]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[`${index}-${name}`];
        return newErrors;
      });
    }
  };

  const toggleAccordion = (index) => {
    setExpandedIndex(expandedIndex === index ? -1 : index);
  };

  const handleAccordionKeyDown = (index, e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleAccordion(index);
    }
  };

  const validate = () => {
    let newErrors = {};
    const mobileRegex = /^[0-9]{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    travellersData.forEach((traveller, index) => {
      if (!traveller.firstName.trim()) newErrors[`${index}-firstName`] = "First Name is required";
      if (!traveller.lastName.trim()) newErrors[`${index}-lastName`] = "Last Name is required";
      if (!traveller.dob) {
        newErrors[`${index}-dob`] = "Date of Birth is required";
      } else if (traveller.dob > today) {
        newErrors[`${index}-dob`] = "Date of Birth cannot be in the future";
      }
      if (!traveller.gender) newErrors[`${index}-gender`] = "Please select gender";
      
      if (!traveller.mobile) {
        newErrors[`${index}-mobile`] = "Mobile number is required";
      } else if (!mobileRegex.test(traveller.mobile) || /^0+$/.test(traveller.mobile)) {
        newErrors[`${index}-mobile`] = "Enter valid 10-digit number";
      }

      if (!traveller.email.trim()) {
        newErrors[`${index}-email`] = "Email address is required";
      } else if (!emailRegex.test(traveller.email.trim())) {
        newErrors[`${index}-email`] = "Enter a valid email address";
      }
    });

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      const firstErrorKey = Object.keys(newErrors)[0];
      const errorIndex = parseInt(firstErrorKey.split('-')[0], 10);
      setExpandedIndex(errorIndex);
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || !tripDetails) return;

    if (validate()) {
      setIsSubmitting(true);
      try {
        const payload = {
          tripDetails,
          travellers: travellersData
        };

        const response = await fetch(buildApiUrl('/api/save_trip.php'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload)
        });

        const result = await parseJsonResponse(response);

        if (result.status === "success") {
          try {
            sessionStorage.removeItem(TRIP_STORAGE_KEY);
          } catch (err) {
            // Ignore storage errors
          }
          const primaryTraveller = travellersData[0];
          const fullName = `${primaryTraveller.firstName} ${primaryTraveller.lastName}`.trim();
          navigate('/thanks', { state: { fullName } });
        } else {
          alert("Error: " + (result.message || "Unable to submit request."));
        }
      } catch (error) {
        console.error(error);
        alert(
          error?.status
            ? error.message
            : "Failed to connect to the server. Please check your connection."
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="ls-main-container">
      <Seo
        title="Traveller Details – Travel Insurance Quote | My Travel Policy"
        description="Provide traveller details to connect with a certified My Travel Policy insurance expert and receive tailored travel insurance recommendations."
        path="/step-2"
        robots="noindex, follow"
      />
      <div className="ls-bg-decoration" aria-hidden="true"></div>
      
      <div className="ls-content-card ls-large-card">
        <h1 className="ls-heading-title">
          Enter your details and connect with a travel<br />insurance expert
        </h1>

        <form onSubmit={handleSubmit} className="ls-details-form" noValidate>
          
          <div className="ls-travellers-list">
            {travellersData.map((traveller, index) => (
              <div key={index} className={`ls-traveller-item ${expandedIndex === index ? 'ls-item-expanded' : ''}`}>
                <div
                  className="ls-item-header"
                  onClick={() => toggleAccordion(index)}
                  onKeyDown={(e) => handleAccordionKeyDown(index, e)}
                  role="button"
                  tabIndex={0}
                  aria-expanded={expandedIndex === index}
                >
                  <div className="ls-item-title">
                    <FaUser className="ls-user-icon" aria-hidden="true" />
                    <span>Traveller -{index + 1}</span>
                  </div>
                  {expandedIndex === index ? <FaChevronUp className="ls-chevron-icon" aria-hidden="true" /> : <FaChevronDown className="ls-chevron-icon" aria-hidden="true" />}
                </div>

                {expandedIndex === index && (
                  <div className="ls-item-grid">
                    <div className="ls-field-group">
                      <input 
                        type="text" 
                        name="firstName"
                        aria-label={`Traveller ${index + 1} First Name`}
                        placeholder="First Name" 
                        value={traveller.firstName}
                        onChange={(e) => handleChange(index, e)}
                        className={errors[`${index}-firstName`] ? "ls-input-error" : ""}
                      />
                      {errors[`${index}-firstName`] && (
                        <span className="ls-error-message" role="alert">
                          <LuCircleAlert aria-hidden="true" />
                          <span>{errors[`${index}-firstName`]}</span>
                        </span>
                      )}
                    </div>

                    <div className="ls-field-group">
                      <input 
                        type="text" 
                        name="lastName"
                        aria-label={`Traveller ${index + 1} Last Name`}
                        placeholder="Last Name" 
                        value={traveller.lastName}
                        onChange={(e) => handleChange(index, e)}
                        className={errors[`${index}-lastName`] ? "ls-input-error" : ""}
                      />
                      {errors[`${index}-lastName`] && (
                        <span className="ls-error-message" role="alert">
                          <LuCircleAlert aria-hidden="true" />
                          <span>{errors[`${index}-lastName`]}</span>
                        </span>
                      )}
                    </div>

                    <div className="ls-field-group">
                      <input 
                        type={traveller.dob ? "date" : "text"} 
                        name="dob"
                        aria-label={`Traveller ${index + 1} Date of birth`}
                        placeholder="Date of birth"
                        max={today}
                        onFocus={(e) => (e.target.type = "date")}
                        onBlur={(e) => { if (!e.target.value) e.target.type = "text"; }}
                        onClick={(e) => {
                          e.target.type = "date";
                          try {
                            if (e.target.showPicker) e.target.showPicker();
                          } catch (err) {}
                        }}
                        value={traveller.dob}
                        onChange={(e) => handleChange(index, e)}
                        className={errors[`${index}-dob`] ? "ls-input-error" : ""}
                      />
                      {errors[`${index}-dob`] && (
                        <span className="ls-error-message" role="alert">
                          <LuCircleAlert aria-hidden="true" />
                          <span>{errors[`${index}-dob`]}</span>
                        </span>
                      )}
                    </div>

                    <div className="ls-field-group">
                      <select 
                        name="gender" 
                        aria-label={`Traveller ${index + 1} Gender`}
                        value={traveller.gender} 
                        onChange={(e) => handleChange(index, e)}
                        className={errors[`${index}-gender`] ? "ls-input-error" : ""}
                      >
                        <option value="" disabled hidden>Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                      {errors[`${index}-gender`] && (
                        <span className="ls-error-message" role="alert">
                          <LuCircleAlert aria-hidden="true" />
                          <span>{errors[`${index}-gender`]}</span>
                        </span>
                      )}
                    </div>

                    <div className="ls-field-group">
                      <input 
                        type="tel" 
                        name="mobile"
                        aria-label={`Traveller ${index + 1} Mobile Number`}
                        placeholder="Mobile Number" 
                        value={traveller.mobile}
                        onChange={(e) => handleChange(index, e)}
                        maxLength="10"
                        inputMode="numeric"
                        autoComplete="tel"
                        className={errors[`${index}-mobile`] ? "ls-input-error" : ""}
                      />
                      {errors[`${index}-mobile`] && (
                        <span className="ls-error-message" role="alert">
                          <LuCircleAlert aria-hidden="true" />
                          <span>{errors[`${index}-mobile`]}</span>
                        </span>
                      )}
                    </div>

                    <div className="ls-field-group">
                      <input 
                        type="email" 
                        name="email"
                        aria-label={`Traveller ${index + 1} Email Address`}
                        placeholder="Email Address" 
                        value={traveller.email}
                        onChange={(e) => handleChange(index, e)}
                        className={errors[`${index}-email`] ? "ls-input-error" : ""}
                      />
                      {errors[`${index}-email`] && (
                        <span className="ls-error-message" role="alert">
                          <LuCircleAlert aria-hidden="true" />
                          <span>{errors[`${index}-email`]}</span>
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="ls-form-footer">
            <button type="submit" className="ls-submit-btn" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Next"} <FaArrowRight aria-hidden="true" />
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default Step2;
