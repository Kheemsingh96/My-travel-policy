import React, { useState, useEffect, useMemo, lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import "./App.css";

import Header from "./components/header/header";
import Hero from "./components/hero/hero";
import Protection from "./components/protection/protection";
import WhyChoose from "./components/whyChoose/whyChoose";
import TravelPlans from "./components/travelPlans/travelPlans";
import Testimonials from "./components/testimonials/testimonials";
import FAQ from "./components/faq/faq";
import Footer from "./components/footer/footer";
import ChatBot from "./components/chatbot/chatbot";
import Seo from "./components/seo/Seo";
import { getSiteUrl } from "./config/api";

const ConsultationForm = lazy(() => import("./components/consultationForm/consultationForm"));
const Step = lazy(() => import("./pages/step/step"));
const Step2 = lazy(() => import("./pages/step2/step2"));
const Thanks = lazy(() => import("./pages/thanks/thanks"));

const Login = lazy(() => import("./pages/adminpanel/login"));
const Admin = lazy(() => import("./pages/adminpanel/admin"));
const TravelLeads = lazy(() => import("./pages/adminpanel/travelleads"));
const ConsultationLeads = lazy(() => import("./pages/adminpanel/consultationleads"));
const ChatLeads = lazy(() => import("./pages/adminpanel/chatleads"));

const buildHomeStructuredData = () => {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "InsuranceAgency",
        "@id": `${siteUrl}/#organization`,
        "name": "My Travel Policy by PolicyXpert",
        "url": `${siteUrl}/`,
        "email": "support@mytravelpolicy.com",
        "telephone": "+91-8080854433",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "B 318, Eastern Business District, LBS Road, Kanjurmarg West",
          "addressLocality": "Mumbai",
          "addressRegion": "Maharashtra",
          "postalCode": "400078",
          "addressCountry": "IN"
        },
        "sameAs": [
          "https://facebook.com",
          "https://twitter.com",
          "https://instagram.com",
          "https://linkedin.com"
        ]
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        "url": `${siteUrl}/`,
        "name": "My Travel Policy",
        "publisher": {
          "@id": `${siteUrl}/#organization`
        }
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        "mainEntity": [
        {
          "@type": "Question",
          "name": "Is travel insurance really required?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Travel insurance provides essential protection that helps you travel with confidence. It safeguards you against unexpected situations such as flight delays, baggage loss, trip disruptions, and emergency medical expenses, ensuring financial security and peace of mind throughout your journey."
          }
        },
        {
          "@type": "Question",
          "name": "How does travel insurance work?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Travel insurance works by protecting you financially against unexpected events during your trip. Once you purchase a policy, it covers predefined risks such as medical emergencies, flight delays, baggage loss, and trip interruptions. If an insured event occurs, the insurer compensates eligible expenses through reimbursement or provides cashless assistance as per policy coverage."
          }
        },
        {
          "@type": "Question",
          "name": "Is a medical checkup required before buying the policy?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "In most cases, no medical checkup is needed to purchase travel insurance. You can buy the policy easily without undergoing health tests, making the process quick, simple, and hassle-free."
          }
        },
        {
          "@type": "Question",
          "name": "Can travel insurance be purchased after booking a trip?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, travel insurance can be purchased even after your trip is booked. In fact, buying it post-booking helps you provide accurate trip details such as travel dates, destination, and number of travellers, which are important for determining the right coverage and premium."
          }
        },
        {
          "@type": "Question",
          "name": "What is excluded from travel insurance coverage?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Understanding policy exclusions is important before purchasing travel insurance. Certain situations, losses, or expenses are typically not covered under a standard travel insurance policy, including medical conditions or illnesses resulting from war, conflict, or illegal activities; claims arising due to the use of alcohol, drugs, or prohibited substances; treatment or expenses related to pre-existing medical conditions; costs linked to cosmetic procedures or obesity-related treatments; medical expenses caused by intentional self-harm or self-inflicted injuries; and injuries sustained while participating in adventure or high-risk sports."
          }
        },
        {
          "@type": "Question",
          "name": "How can I cancel my travel insurance policy?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Cancelling a travel insurance policy is a simple process. You can submit a cancellation request through email or fax within 14 days from the policy start date. If the policy has already become active, you may be required to provide passport copies as proof that the trip was not undertaken. A nominal cancellation fee may apply, after which the remaining amount will be refunded."
          }
        },
        {
          "@type": "Question",
          "name": "What is the maximum duration for which travel insurance can be purchased?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Typically, the total travel insurance duration, including any extensions, cannot exceed 360 days. However, the maximum coverage period may differ depending on the specific plan chosen."
          }
        }
      ]
    }
  ]
  };
};

function ProtectedRoute({ children }) {
  const isAuthenticated = localStorage.getItem("adminAuth") === "true";
  return isAuthenticated ? children : <Navigate to="/pranay-admin/login" replace />;
}

function HomePage() {
  const structuredData = useMemo(() => buildHomeStructuredData(), []);
  return (
    <>
      <Seo
        title="My Travel Policy | International, Student & Family Travel Insurance"
        description="Compare and buy international, student, family, and annual travel insurance plans online with My Travel Policy by PolicyXpert. Instant quotes, 24x7 support, and easy claims."
        path="/"
        robots="index, follow"
        structuredData={structuredData}
      />
      <Hero />
      <Protection />
      <WhyChoose />
      <TravelPlans />
      <Testimonials />
      <FAQ />
    </>
  );
}

function AppContent() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const location = useLocation();

  const openForm = () => setIsFormOpen(true);
  const closeForm = () => setIsFormOpen(false);

  const isAdminPath = location.pathname.startsWith("/pranay-admin");

  useEffect(() => {
    setIsMenuOpen(false);

    if (location.hash) {
      const targetId = location.hash.slice(1);
      const scrollToTarget = () => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };
      const timer = setTimeout(scrollToTarget, 60);
      return () => clearTimeout(timer);
    }

    window.scrollTo(0, 0);
    return undefined;
  }, [location.pathname, location.hash]);

  return (
    <div className="App">
      {!isAdminPath && (
        <Header
          openForm={openForm}
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
          isFormOpen={isFormOpen}
        />
      )}

      {!isAdminPath && isFormOpen && (
        <Suspense fallback={null}>
          <ConsultationForm onClose={closeForm} />
        </Suspense>
      )}

      <main>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/step" element={<Step />} />
            <Route path="/step-2" element={<Step2 />} />
            <Route path="/thanks" element={<Thanks />} />

            <Route path="/pranay-admin" element={<Navigate to="/pranay-admin/login" replace />} />
            <Route
              path="/pranay-admin/login"
              element={
                <>
                  <Seo
                    title="Admin Login | My Travel Policy"
                    description="Authorized admin login for My Travel Policy."
                    path="/pranay-admin/login"
                    robots="noindex, nofollow"
                  />
                  <Login />
                </>
              }
            />
            <Route
              path="/pranay-admin/dashboard"
              element={
                <ProtectedRoute>
                  <Seo
                    title="Admin Dashboard | My Travel Policy"
                    description="Lead analytics dashboard for My Travel Policy."
                    path="/pranay-admin/dashboard"
                    robots="noindex, nofollow"
                  />
                  <Admin />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pranay-admin/travel"
              element={
                <ProtectedRoute>
                  <Seo
                    title="Travel Leads | My Travel Policy"
                    description="Travel policy leads management."
                    path="/pranay-admin/travel"
                    robots="noindex, nofollow"
                  />
                  <TravelLeads />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pranay-admin/consultation"
              element={
                <ProtectedRoute>
                  <Seo
                    title="Consultation Leads | My Travel Policy"
                    description="Consultation leads management."
                    path="/pranay-admin/consultation"
                    robots="noindex, nofollow"
                  />
                  <ConsultationLeads />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pranay-admin/chatleads"
              element={
                <ProtectedRoute>
                  <Seo
                    title="Chat Leads | My Travel Policy"
                    description="Live chat leads management."
                    path="/pranay-admin/chatleads"
                    robots="noindex, nofollow"
                  />
                  <ChatLeads />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      {!isAdminPath && <ChatBot />}
      {!isAdminPath && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
