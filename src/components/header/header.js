import React, { useEffect, useRef, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import "./header.css";

import callIcon from "../../assets/images/call.png";

function Header({ openForm, setIsMenuOpen, isMenuOpen, isFormOpen }) {
  const scrollYRef = useRef(0);
  const wasMenuOpenRef = useRef(false);
  const location = useLocation();

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, [setIsMenuOpen]);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, [setIsMenuOpen]);

  const handleSectionLinkClick = useCallback(
    (sectionId) => {
      closeMenu();
      if (location.pathname === "/") {
        if (!sectionId) {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    },
    [closeMenu, location.pathname]
  );

  const handleHamburgerKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleMenu();
      }
    },
    [toggleMenu]
  );

  useEffect(() => {
    if (isMenuOpen) {
      wasMenuOpenRef.current = true;
      scrollYRef.current = window.scrollY || window.pageYOffset || 0;
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollYRef.current}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
      document.body.style.overflow = "hidden";
    } else if (wasMenuOpenRef.current) {
      wasMenuOpenRef.current = false;
      if (!isFormOpen) {
        const stored = scrollYRef.current || 0;
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.left = "";
        document.body.style.right = "";
        document.body.style.width = "";
        document.body.style.overflow = "";
        window.scrollTo(0, stored);
      }
    }

    return () => {
      if (wasMenuOpenRef.current && !isFormOpen) {
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.left = "";
        document.body.style.right = "";
        document.body.style.width = "";
        document.body.style.overflow = "";
      }
    };
  }, [isMenuOpen, isFormOpen]);

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <Link to="/" onClick={() => handleSectionLinkClick(null)} className="logo-link">
            <span className="logo-main">My<span className="highlight">Travel</span>Policy</span>
            <span className="logo-sub">by Policy<span className="highlight">X</span>pert<sup>®</sup></span>
          </Link>
        </div>

        <div
          className={`hamburger ${isMenuOpen ? "active" : ""}`}
          onClick={toggleMenu}
          onKeyDown={handleHamburgerKeyDown}
          role="button"
          tabIndex={0}
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
        >
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </div>

        <div
          className={`menu-overlay ${isMenuOpen ? "show" : ""}`}
          onClick={closeMenu}
          aria-hidden="true"
        />

        <div className={`header-right ${isMenuOpen ? "open" : ""}`}>
          <nav className="nav" aria-label="Primary navigation">
            <Link to="/" onClick={() => handleSectionLinkClick(null)}>Home</Link>

            <Link
              to="/#about-us"
              className="nav-link"
              onClick={() => handleSectionLinkClick("about-us")}
            >
              About us
            </Link>

            <Link
              to="/#travel-plans"
              className="nav-link"
              onClick={() => handleSectionLinkClick("travel-plans")}
            >
              Insurance &amp; more
            </Link>

            <Link
              to="/#claims"
              className="nav-link"
              onClick={() => handleSectionLinkClick("claims")}
            >
              Claims
            </Link>

            <Link
              to="/#faq"
              className="nav-link"
              onClick={() => handleSectionLinkClick("faq")}
            >
              Resource &amp; Tools
            </Link>
          </nav>

          {openForm && (
            <button
              type="button"
              className="header-btn"
              onClick={() => {
                closeMenu();
                openForm();
              }}
            >
              <img src={callIcon} alt="" aria-hidden="true" />
              Free Call with Expert
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
