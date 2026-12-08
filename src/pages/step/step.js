import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowRight } from "react-icons/fa";
import {
  LuCalendar,
  LuChevronLeft,
  LuChevronRight,
  LuChevronDown,
  LuSearch,
  LuCheck,
  LuCircleAlert
} from "react-icons/lu";
import Seo from '../../components/seo/Seo';
import './step.css';

const TRIP_STORAGE_KEY = "mtp_trip_details";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const WEEKDAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseISODate = (iso) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const toISODate = (year, monthIndex, day) => {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

const formatDisplayDate = (iso) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-');
  return `${d}-${m}-${y}`;
};

const countries = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic",
  "East Timor", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
  "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast",
  "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Korea, North", "Korea, South", "Kosovo", "Kuwait", "Kyrgyzstan",
  "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway",
  "Oman",
  "Pakistan", "Palau", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar",
  "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
  "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen",
  "Zambia", "Zimbabwe"
];

function CustomDatePicker({
  id,
  label,
  value,
  minDate,
  today,
  rangeStart,
  rangeEnd,
  isOpen,
  onToggle,
  onSelect,
  triggerRef,
  alignRight = false
}) {
  const initialDate = parseISODate(value) || parseISODate(minDate) || parseISODate(today) || new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  useEffect(() => {
    if (isOpen) {
      const anchor = parseISODate(value) || parseISODate(minDate) || parseISODate(today) || new Date();
      setViewYear(anchor.getFullYear());
      setViewMonth(anchor.getMonth());
    }
  }, [isOpen, value, minDate, today]);

  const minParsed = parseISODate(minDate);
  const canGoPrev = !minParsed ||
    viewYear > minParsed.getFullYear() ||
    (viewYear === minParsed.getFullYear() && viewMonth > minParsed.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();

  const calendarCells = [];
  for (let i = 0; i < firstDayOffset; i += 1) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    calendarCells.push(d);
  }

  return (
    <div className="ls-datepicker-wrapper">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        onClick={onToggle}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={label}
        className={`ls-smooth-input ls-date-trigger ${!value ? "is-placeholder" : ""} ${isOpen ? "is-open" : ""}`}
      >
        <span>{value ? formatDisplayDate(value) : "dd-mm-yyyy"}</span>
        <LuCalendar className="ls-input-icon" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          className={`ls-calendar-popover ${alignRight ? "align-right" : ""}`}
          role="dialog"
          aria-label={`Choose ${label}`}
        >
          <div className="ls-calendar-header">
            <button
              type="button"
              className="ls-cal-nav-btn"
              onClick={handlePrevMonth}
              disabled={!canGoPrev}
              aria-label="Previous month"
            >
              <LuChevronLeft aria-hidden="true" />
            </button>
            <span className="ls-cal-month-label">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              className="ls-cal-nav-btn"
              onClick={handleNextMonth}
              aria-label="Next month"
            >
              <LuChevronRight aria-hidden="true" />
            </button>
          </div>

          <div className="ls-calendar-weekdays" aria-hidden="true">
            {WEEKDAY_NAMES.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="ls-calendar-grid">
            {calendarCells.map((day, idx) => {
              if (!day) {
                return <span key={`empty-${idx}`} className="ls-cal-empty" />;
              }

              const iso = toISODate(viewYear, viewMonth, day);
              const isDisabled = minDate && iso < minDate;
              const isSelected = value === iso;
              const isToday = today === iso;
              const isInRange =
                rangeStart &&
                rangeEnd &&
                iso > rangeStart &&
                iso < rangeEnd;

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onSelect(iso)}
                  aria-label={`${day} ${MONTH_NAMES[viewMonth]} ${viewYear}`}
                  aria-pressed={isSelected}
                  className={[
                    "ls-cal-day",
                    isSelected ? "is-selected" : "",
                    isToday ? "is-today" : "",
                    isInRange ? "is-in-range" : "",
                    isDisabled ? "is-disabled" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Step() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    mobile: '',
    travellers: '1'
  });

  const [countrySearch, setCountrySearch] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [activePopover, setActivePopover] = useState(null);
  const [errors, setErrors] = useState({});

  const countryWrapperRef = useRef(null);
  const startDateWrapperRef = useRef(null);
  const endDateWrapperRef = useRef(null);
  const endDateTriggerRef = useRef(null);

  const today = getLocalToday();

  const filteredCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    if (!query || query === formData.destination.toLowerCase()) {
      return countries;
    }
    const startsWith = [];
    const includes = [];
    countries.forEach((country) => {
      const lower = country.toLowerCase();
      if (lower.startsWith(query)) {
        startsWith.push(country);
      } else if (lower.includes(query)) {
        includes.push(country);
      }
    });
    return [...startsWith, ...includes];
  }, [countrySearch, formData.destination]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      const clickedInsideCountry = countryWrapperRef.current?.contains(e.target);
      const clickedInsideStart = startDateWrapperRef.current?.contains(e.target);
      const clickedInsideEnd = endDateWrapperRef.current?.contains(e.target);

      if (!clickedInsideCountry && !clickedInsideStart && !clickedInsideEnd) {
        if (activePopover === 'country') {
          setCountrySearch(formData.destination);
        }
        setActivePopover(null);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        if (activePopover === 'country') {
          setCountrySearch(formData.destination);
        }
        setActivePopover(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [activePopover, formData.destination]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === 'mobile' ? value.replace(/\D/g, '').slice(0, 10) : value;

    setFormData(prevState => ({
      ...prevState,
      [name]: nextValue
    }));

    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSelectCountry = (country) => {
    setFormData(prev => ({
      ...prev,
      destination: country
    }));
    setCountrySearch(country);
    setActivePopover(null);
    if (errors.destination) {
      setErrors(prev => {
        const next = { ...prev };
        delete next.destination;
        return next;
      });
    }
  };

  const handleCountryInputChange = (e) => {
    const val = e.target.value;
    setCountrySearch(val);
    setHighlightedIndex(0);
    setActivePopover('country');

    const exactMatch = countries.find(
      (c) => c.toLowerCase() === val.trim().toLowerCase()
    );
    setFormData(prev => ({
      ...prev,
      destination: exactMatch || ''
    }));

    if (errors.destination) {
      setErrors(prev => {
        const next = { ...prev };
        delete next.destination;
        return next;
      });
    }
  };

  const handleCountryKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (activePopover !== 'country') {
        setActivePopover('country');
        return;
      }
      setHighlightedIndex((prev) =>
        filteredCountries.length ? (prev + 1) % filteredCountries.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (activePopover !== 'country') {
        setActivePopover('country');
        return;
      }
      setHighlightedIndex((prev) =>
        filteredCountries.length
          ? (prev - 1 + filteredCountries.length) % filteredCountries.length
          : 0
      );
    } else if (e.key === 'Enter' && activePopover === 'country') {
      e.preventDefault();
      if (filteredCountries[highlightedIndex]) {
        handleSelectCountry(filteredCountries[highlightedIndex]);
      }
    }
  };

  const handleDateSelect = (field, isoDate) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: isoDate };
      if (field === 'startDate' && prev.endDate && prev.endDate < isoDate) {
        updated.endDate = '';
      }
      return updated;
    });

    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }

    if (field === 'startDate') {
      setActivePopover('endDate');
      requestAnimationFrame(() => {
        endDateTriggerRef.current?.focus();
      });
    } else {
      setActivePopover(null);
    }
  };

  const handleTravellerSelect = (value) => {
    setFormData(prevState => ({
      ...prevState,
      travellers: value
    }));
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.destination.trim()) newErrors.destination = "Destination is required";
    if (!formData.startDate) {
      newErrors.startDate = "Start date is required";
    } else if (formData.startDate < today) {
      newErrors.startDate = "Start date cannot be in the past";
    }

    if (!formData.endDate) {
      newErrors.endDate = "End date is required";
    } else if (formData.startDate && formData.endDate < formData.startDate) {
      newErrors.endDate = "Return date must be on or after leaving date";
    }
    
    const mobileRegex = /^[0-9]{10}$/;
    if (!formData.mobile) {
      newErrors.mobile = "Mobile number is required";
    } else if (!mobileRegex.test(formData.mobile) || /^0+$/.test(formData.mobile)) {
      newErrors.mobile = "Enter valid 10-digit number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      const tripState = {
        ...formData,
        travelType: location.state?.travelType || 'international'
      };
      try {
        sessionStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(tripState));
      } catch (err) {
        // Ignore storage errors in private mode
      }
      navigate('/step-2', { state: tripState });
    }
  };

  return (
    <div className="ls-main-container">
      <Seo
        title="Get a Travel Insurance Quote – Trip Details | My Travel Policy"
        description="Enter your travel destination, trip dates, and traveller count to get a personalized international or student travel insurance quote from My Travel Policy."
        path="/step"
        robots="index, follow"
      />
      <div className="ls-bg-decoration" aria-hidden="true"></div>
      
      <div className="ls-content-card">
        <h1 className="ls-heading-title">Tell us about your trip</h1>

        <form onSubmit={handleSubmit} className="ls-entry-form" noValidate>
          
          <div className="ls-field-group ls-full-width" ref={countryWrapperRef}>
            <label htmlFor="step-destination" className="ls-input-label">Select Destination of Travel</label>
            <div className="ls-country-combobox">
              <LuSearch className="ls-country-search-icon" aria-hidden="true" />
              <input
                id="step-destination"
                type="text"
                role="combobox"
                aria-expanded={activePopover === 'country'}
                aria-autocomplete="list"
                aria-controls="country-listbox"
                autoComplete="off"
                placeholder="Search Country"
                value={countrySearch}
                onFocus={() => setActivePopover('country')}
                onClick={() => setActivePopover('country')}
                onChange={handleCountryInputChange}
                onKeyDown={handleCountryKeyDown}
                className={`ls-smooth-input ls-country-input ${activePopover === 'country' ? 'is-open' : ''}`}
              />
              <button
                type="button"
                className="ls-country-toggle"
                onClick={() =>
                  setActivePopover((prev) => (prev === 'country' ? null : 'country'))
                }
                aria-label="Toggle country list"
                tabIndex={-1}
              >
                <LuChevronDown
                  className={activePopover === 'country' ? 'rotated' : ''}
                  aria-hidden="true"
                />
              </button>

              {activePopover === 'country' && (
                <ul
                  id="country-listbox"
                  role="listbox"
                  className="ls-country-dropdown"
                >
                  {filteredCountries.length > 0 ? (
                    filteredCountries.map((country, idx) => {
                      const isSelected = formData.destination === country;
                      const isHighlighted = idx === highlightedIndex;
                      return (
                        <li key={country} role="option" aria-selected={isSelected}>
                          <button
                            type="button"
                            className={`ls-country-option ${isSelected ? 'is-selected' : ''} ${isHighlighted ? 'is-highlighted' : ''}`}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onClick={() => handleSelectCountry(country)}
                          >
                            <span>{country}</span>
                            {isSelected && <LuCheck className="ls-country-check" aria-hidden="true" />}
                          </button>
                        </li>
                      );
                    })
                  ) : (
                    <li className="ls-country-empty">No matching country found</li>
                  )}
                </ul>
              )}
            </div>
            {errors.destination && (
              <span className="ls-error-message" role="alert">
                <LuCircleAlert aria-hidden="true" />
                <span>{errors.destination}</span>
              </span>
            )}
          </div>

          <div className="ls-field-group ls-date-group" ref={startDateWrapperRef}>
            <label htmlFor="step-start-date" className="ls-input-label">Leaving date</label>
            <CustomDatePicker
              id="step-start-date"
              label="Leaving date"
              value={formData.startDate}
              minDate={today}
              today={today}
              rangeStart={formData.startDate}
              rangeEnd={formData.endDate}
              isOpen={activePopover === 'startDate'}
              onToggle={() =>
                setActivePopover((prev) => (prev === 'startDate' ? null : 'startDate'))
              }
              onSelect={(iso) => handleDateSelect('startDate', iso)}
            />
            {errors.startDate && (
              <span className="ls-error-message" role="alert">
                <LuCircleAlert aria-hidden="true" />
                <span>{errors.startDate}</span>
              </span>
            )}
          </div>

          <div className="ls-field-group ls-date-group" ref={endDateWrapperRef}>
            <label htmlFor="step-end-date" className="ls-input-label">Return date</label>
            <CustomDatePicker
              id="step-end-date"
              label="Return date"
              value={formData.endDate}
              minDate={formData.startDate || today}
              today={today}
              rangeStart={formData.startDate}
              rangeEnd={formData.endDate}
              isOpen={activePopover === 'endDate'}
              onToggle={() =>
                setActivePopover((prev) => (prev === 'endDate' ? null : 'endDate'))
              }
              onSelect={(iso) => handleDateSelect('endDate', iso)}
              triggerRef={endDateTriggerRef}
              alignRight
            />
            {errors.endDate && (
              <span className="ls-error-message" role="alert">
                <LuCircleAlert aria-hidden="true" />
                <span>{errors.endDate}</span>
              </span>
            )}
          </div>

          <div className="ls-field-group ls-full-width">
            <label htmlFor="step-mobile" className="ls-input-label">Mobile No</label>
            <input 
              id="step-mobile"
              type="tel" 
              name="mobile"
              placeholder="Enter Mobile Number" 
              value={formData.mobile}
              onChange={handleChange}
              maxLength="10"
              inputMode="numeric"
              autoComplete="tel"
              className="ls-smooth-input"
            />
            {errors.mobile && (
              <span className="ls-error-message" role="alert">
                <LuCircleAlert aria-hidden="true" />
                <span>{errors.mobile}</span>
              </span>
            )}
          </div>

          <div className="ls-field-group ls-full-width">
            <div className="ls-input-label">Select Number of Travellers</div>
            <div className="ls-traveller-options" role="group" aria-label="Number of travellers">
              {['1', '2', '3', '4', '+5 more'].map((num) => (
                <button
                  key={num}
                  type="button"
                  aria-pressed={formData.travellers === num}
                  className={formData.travellers === num ? 'ls-option-active' : ''}
                  onClick={() => handleTravellerSelect(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className="ls-form-footer">
            <button type="submit" className="ls-submit-btn">
              Next <FaArrowRight aria-hidden="true" />
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default Step;
