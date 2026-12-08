import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./travelPlans.css";

import soloImage from "../../assets/images/solo-travel.png";
import familyImage from "../../assets/images/travel-2.png";
import annualImage from "../../assets/images/travel-3.png";

function TravelPlans() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    const currentSection = sectionRef.current;

    if (currentSection) {
      observer.observe(currentSection);
    }

    return () => {
      if (currentSection) {
        observer.unobserve(currentSection);
      }
    };
  }, []);

  const handleViewPlans = () => {
    navigate("/step");
  };

  return (
    <section
      id="travel-plans"
      ref={sectionRef}
      className={`plans-section ${isVisible ? "visible" : ""}`}
    >
      <div className="plans-container">
        <h2 className="plans-heading">
          Travel Insurance Plans for Every Type of Traveller
        </h2>

        <div className="plans-grid">
          <div className="plan-card">
            <div className="card-image">
              <img
                src={soloImage}
                alt="Solo travel insurance coverage plan"
                className="solo-img"
                loading="lazy"
                decoding="async"
              />
            </div>
            <h3>Solo Travel Coverage</h3>
            <p>
              Perfect for independent travellers. Travelling alone demands
              reliable protection. This plan covers medical emergencies, trip
              disruptions, and baggage issues, letting you explore freely
              without unnecessary risks.
            </p>
            <button type="button" className="view-plans-btn" onClick={handleViewPlans}>
              View Plans
            </button>
          </div>

          <div className="plan-card">
            <div className="card-image">
              <img
                src={familyImage}
                alt="Family travel insurance protection plan"
                className="family-img"
                loading="lazy"
                decoding="async"
              />
            </div>
            <h3>Family Travel Protection</h3>
            <p>
              One plan for the entire family. Designed for families on the move,
              this plan ensures everyone is covered for health emergencies,
              travel delays, and unforeseen situations throughout the trip.
            </p>
            <button type="button" className="view-plans-btn" onClick={handleViewPlans}>
              View Plans
            </button>
          </div>

          <div className="plan-card">
            <div className="card-image">
              <img
                src={annualImage}
                alt="Annual multi-trip international travel insurance plan"
                className="annual-img"
                loading="lazy"
                decoding="async"
              />
            </div>
            <h3>Annual Travel Insurance Plan</h3>
            <p>
              Designed for frequent international travellers. Cover all your
              trips for an entire year with one comprehensive policy. Enjoy
              seamless coverage, fewer renewals, and reliable protection
              wherever your travels take you.
            </p>
            <button type="button" className="view-plans-btn" onClick={handleViewPlans}>
              View Plans
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TravelPlans;
