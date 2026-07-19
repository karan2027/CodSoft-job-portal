import React, { useState, useRef, useEffect } from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';
import './Dropdown.css';

const Dropdown = ({
  label,
  options = [],
  selected,
  onChange,
  placeholder = 'Select option',
  error,
  required = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSelect = (option) => {
    onChange(option.value);
    setIsOpen(false);
  };

  const selectedOption = options.find((opt) => opt.value === selected);

  return (
    <div className={`dropdown-group ${error ? 'has-error' : ''} ${className}`} ref={dropdownRef}>
      {label && (
        <label className="dropdown-label">
          {label} {required && <span className="required-star">*</span>}
        </label>
      )}
      <div className="dropdown-wrapper">
        <button
          type="button"
          className="dropdown-trigger"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className={selectedOption ? 'selected-text' : 'placeholder-text'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <FiChevronDown className={`dropdown-arrow ${isOpen ? 'open' : ''}`} />
        </button>

        {isOpen && (
          <ul className="dropdown-menu glass shadow-premium animate-scale">
            {options.map((option, idx) => (
              <li
                key={idx}
                className={`dropdown-item ${selected === option.value ? 'active' : ''}`}
                onClick={() => handleSelect(option)}
              >
                <span>{option.label}</span>
                {selected === option.value && <FiCheck className="check-icon" />}
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && <span className="dropdown-error-msg">{error}</span>}
    </div>
  );
};

export default Dropdown;
