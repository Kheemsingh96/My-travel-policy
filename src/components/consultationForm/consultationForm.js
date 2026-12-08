import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { LuUserRound, LuCircleAlert } from "react-icons/lu";
import { buildApiUrl, parseJsonResponse } from "../../config/api";
import "./consultationForm.css";

import checkRed from "../../assets/images/tick2.png";
import star from "../../assets/images/star-group.png";
import users from "../../assets/images/expert2.png";
import reviewAvatar from "../../assets/images/review.png";
import phoneWhite from "../../assets/images/call.png";
import lightning from "../../assets/images/light.png";
import shield from "../../assets/images/shild.png";

const TEMP_EMAIL_DOMAINS = [
  "tempmail",
  "10minutemail",
  "mailinator",
  "guerrillamail",
  "yopmail"
];

const REVIEWS = [
  {
    name: "Aarav Malhotra",
    text: "My Travel Policy helped me choose the right travel insurance clearly. No pressure, honest advice, and quick support throughout the entire process."
  },
  {
    name: "Amit Sharma",
    text: "Very professional experience with My Travel Policy. Experts explained plans simply and helped me avoid unnecessary coverage and extra costs."
  },
  {
    name: "Priya Kapoor",
    text: "Trusted guidance from My Travel Policy made insurance decisions easy. Clear explanations, fast responses, and genuinely helpful experts who focused on my needs."
  },
  {
    name: "Rahul Verma",
    text: "My Travel Policy provided unbiased advice and compared plans properly. I felt confident choosing a policy that fits my family’s travel needs."
  }
];

function ConsultationForm({ onClose }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [countryData, setCountryData] = useState({ countryCode: "in", dialCode: "91" });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const scrollYRef = useRef(0);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentReviewIndex((prev) =>
        prev === REVIEWS.length - 1 ? 0 : prev + 1
      );
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && onClose) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    scrollYRef.current = window.scrollY || 0;
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollYRef.current}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";

    return () => {
      const stored = scrollYRef.current || 0;
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
      document.body.style.overflow = "";
      window.scrollTo(0, stored);
    };
  }, []);

  const isTempEmail = (value) => {
    const domainPart = value.trim().toLowerCase().split("@")[1] || "";
    return TEMP_EMAIL_DOMAINS.some((domain) => domainPart.includes(domain));
  };

  const validateForm = () => {
    let tempErrors = {};
    let isValid = true;

    const trimmedName = name.trim();
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!trimmedName) {
      tempErrors.name = "Full Name is required";
      isValid = false;
    } else if (trimmedName.length < 3) {
      tempErrors.name = "Name must be at least 3 characters";
      isValid = false;
    } else if (!nameRegex.test(trimmedName)) {
      tempErrors.name = "Name should contain letters only";
      isValid = false;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      tempErrors.email = "Email Address is required";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      tempErrors.email = "Invalid email format";
      isValid = false;
    } else if (isTempEmail(trimmedEmail)) {
      tempErrors.email = "Temporary emails are not allowed";
      isValid = false;
    }

    const dialCode = countryData?.dialCode || "";
    const dialCodeLength = dialCode.length;
    const cleanPhone = (phone || "").replace(/\D/g, "");
    const actualPhoneNumberLength = cleanPhone.length - dialCodeLength;
    const actualPhoneNumber = cleanPhone.substring(dialCodeLength);

    if (!cleanPhone || actualPhoneNumberLength < 4) {
      tempErrors.phone = "Mobile Number is required";
      isValid = false;
    } else if (/^0+$/.test(actualPhoneNumber)) {
      tempErrors.phone = "Invalid mobile number";
      isValid = false;
    } else if (countryData?.countryCode === "in") {
      if (
        actualPhoneNumberLength !== 10 ||
        ["0", "1", "2", "3", "4", "5"].includes(actualPhoneNumber[0])
      ) {
        tempErrors.phone = "Enter a valid 10-digit Indian mobile number";
        isValid = false;
      }
    } else {
      if (actualPhoneNumberLength < 7 || actualPhoneNumberLength > 15) {
        tempErrors.phone = "Enter a valid mobile number for your country";
        isValid = false;
      }
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (validateForm()) {
      setIsSubmitting(true);
      try {
        const response = await fetch(buildApiUrl("/api/save_consultation.php"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone,
          }),
        });

        const result = await parseJsonResponse(response);

        if (result.status === "success") {
          navigate("/thanks", { state: { fullName: name.trim() } });
          if (onClose) onClose();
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
    <div
      className="consult-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consult-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) {
          onClose();
        }
      }}
    >
      <div className="consult-box">
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close consultation form"
        >
          ×
        </button>

        <div className="consult-left">
          <h3 className="left-heading">
            Verified Insurance Specialists support you with…
          </h3>

          <ul className="feature-list">
            {[
              "30-minute expert consultation session.",
              "Plan shortlisting using neutral comparison tools",
              "One-on-one guidance from buying to claim support, always."
            ].map((text, i) => (
              <li key={i}>
                <img src={checkRed} alt="" aria-hidden="true" className="check-icon" />
                <span>{text}</span>
              </li>
            ))}
          </ul>

          <div className="social-proof-container">
            <div className="review-box">
              <div className="review-top-row">
                <img src={reviewAvatar} alt="25k+ Customer Review" className="single-avatar" />
                <img src={star} alt="5 star rating" className="stars-image" />
              </div>
              <p className="review-text">25k+ Customer Review</p>
            </div>

            <div className="expert-group-box">
              <img src={users} alt="20+ Expert Support" className="group-image" />
              <span className="expert-text">20+ Expert Support</span>
            </div>
          </div>

          <div className="expert-card">
            <div key={currentReviewIndex} className="review-content-animate">
              <span className="card-avatar-icon" aria-hidden="true">
                <LuUserRound />
              </span>
              <h4>{REVIEWS[currentReviewIndex].name}</h4>
              <img src={star} alt="5 star rating" className="stars-image-small" />
              <p className="card-review">
                {REVIEWS[currentReviewIndex].text}
              </p>
            </div>
          </div>
        </div>

        <div className="consult-right">
          <h2 id="consult-modal-title">
            Dedicated Insurance Experts Helping You Make Smarter Decisions
          </h2>
          <p className="sub-heading">
            Certified experts help you compare the right plans with clear,
            honest guidance — no sales pressure, just protection that fits your needs.
          </p>

          <form className="main-form" onSubmit={handleSubmit} noValidate>
            
            <div className="input-block">
              <input
                type="text"
                aria-label="Full Name"
                autoComplete="name"
                placeholder="Full Name"
                className={`form-input ${errors.name ? "input-error" : ""}`}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors({ ...errors, name: "" });
                }}
              />
              {errors.name && (
                <div className="error-message" role="alert">
                  <LuCircleAlert aria-hidden="true" />
                  <span>{errors.name}</span>
                </div>
              )}
            </div>

            <div className="input-block">
              <input
                type="email"
                aria-label="Email Address"
                autoComplete="email"
                placeholder="Email Address"
                className={`form-input ${errors.email ? "input-error" : ""}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
              />
              {errors.email && (
                <div className="error-message" role="alert">
                  <LuCircleAlert aria-hidden="true" />
                  <span>{errors.email}</span>
                </div>
              )}
            </div>

            <div className="input-block">
              <PhoneInput
                country={"in"}
                value={phone}
                onChange={(val, country) => {
                  setPhone(val);
                  if (country) setCountryData(country);
                  if (errors.phone) setErrors({ ...errors, phone: "" });
                }}
                enableSearch
                placeholder="Mobile Number"
                inputProps={{ "aria-label": "Mobile Number", autoComplete: "tel" }}
                inputClass={`custom-phone-input ${errors.phone ? "input-error" : ""}`}
                buttonClass="custom-flag-dropdown"
                dropdownStyle={{ zIndex: 1001 }}
              />
              {errors.phone && (
                <div className="error-message" role="alert">
                  <LuCircleAlert aria-hidden="true" />
                  <span>{errors.phone}</span>
                </div>
              )}
            </div>

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              <img src={phoneWhite} alt="" aria-hidden="true" className="btn-icon" />
              {isSubmitting ? "Submitting..." : "Free Call with Expert"}
            </button>
            
          </form>

          <div className="form-meta">
            <div className="meta-item">
              <img src={lightning} alt="" aria-hidden="true" className="meta-icon" />
              <span>Completed in under 30 seconds</span>
            </div>
            <div className="meta-item">
              <img src={shield} alt="" aria-hidden="true" className="meta-icon" />
              <span>No spam. No sales pressure.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConsultationForm;
