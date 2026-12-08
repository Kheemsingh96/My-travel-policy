import React, { useEffect, useRef, useState } from "react";
import { LuQuote, LuStar, LuChevronLeft, LuChevronRight, LuBadgeCheck } from "react-icons/lu";
import "./testimonials.css";

const TESTIMONIALS_DATA = [
  {
    name: "Rohan Mehta",
    text: "Got my Schengen travel insurance issued in minutes before my Europe trip. The policy met every visa requirement and the support team answered all my questions patiently.",
  },
  {
    name: "Ananya Iyer",
    text: "When my connecting flight was delayed in Singapore, their 24x7 helpline guided me through the claim steps smoothly. Truly dependable coverage for international travel.",
  },
  {
    name: "Vikram Kulkarni",
    text: "I bought a family travel plan for our vacation in Thailand. Clear pricing, zero hidden terms, and prompt assistance whenever we needed help during the trip.",
  },
];

function Testimonials() {
  const [isVisible, setIsVisible] = useState(false);
  const [startIndex, setStartIndex] = useState(0);
  const sectionRef = useRef(null);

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

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + TESTIMONIALS_DATA.length) % TESTIMONIALS_DATA.length);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % TESTIMONIALS_DATA.length);
  };

  const orderedTestimonials = TESTIMONIALS_DATA.map(
    (_, idx) => TESTIMONIALS_DATA[(startIndex + idx) % TESTIMONIALS_DATA.length]
  );

  return (
    <section
      ref={sectionRef}
      className={`testimonials-section ${isVisible ? "visible" : ""}`}
    >
      <div className="testimonials-container">
        <h2 className="testimonials-heading">
          Trusted by Happy Travellers Worldwide
        </h2>

        <div className="testimonials-wrapper">
          <button
            type="button"
            className="nav-btn left-btn"
            onClick={handlePrev}
            aria-label="Previous testimonial"
          >
            <LuChevronLeft aria-hidden="true" />
          </button>

          <div className="testimonials-grid">
            {orderedTestimonials.map((item) => (
              <div className="testimonial-card" key={item.name}>
                <div className="testimonial-card-top">
                  <div className="testimonial-quote-icon" aria-hidden="true">
                    <LuQuote />
                  </div>
                  <div className="stars" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, idx) => (
                      <LuStar key={idx} className="star-icon" aria-hidden="true" />
                    ))}
                  </div>
                </div>
                <p>{item.text}</p>
                <div className="testimonial-author">
                  <h3>{item.name}</h3>
                  <span className="verified-badge">
                    <LuBadgeCheck aria-hidden="true" /> Verified Traveller
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="nav-btn right-btn"
            onClick={handleNext}
            aria-label="Next testimonial"
          >
            <LuChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
