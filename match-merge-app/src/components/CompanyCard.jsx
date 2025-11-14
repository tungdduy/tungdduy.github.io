import React from 'react';
import './CompanyCard.css';

const CompanyCard = ({ company, highlight = false, selected = false, onSelect, showCheckbox = false }) => {
  return (
    <div className={`company-card ${highlight ? 'highlight' : ''} ${selected ? 'selected' : ''}`}>
      {showCheckbox && (
        <div className="company-card-checkbox">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onSelect && onSelect(company)}
          />
        </div>
      )}

      <div className="company-card-header">
        <h3 className="company-name">{company.name}</h3>
        <span className="company-id">ID: {company.id}</span>
      </div>

      <div className="company-card-body">
        <div className="company-field">
          <span className="field-label">Address:</span>
          <span className="field-value">{company.address}</span>
        </div>

        <div className="company-field">
          <span className="field-label">Phone:</span>
          <span className="field-value">{company.phone}</span>
        </div>

        <div className="company-field">
          <span className="field-label">Email:</span>
          <span className="field-value">{company.email}</span>
        </div>

        <div className="company-field">
          <span className="field-label">Website:</span>
          <span className="field-value">{company.website}</span>
        </div>

        <div className="company-field">
          <span className="field-label">Industry:</span>
          <span className="field-value">{company.industry}</span>
        </div>

        <div className="company-details">
          <div className="company-field">
            <span className="field-label">Employees:</span>
            <span className="field-value">{company.employees}</span>
          </div>

          <div className="company-field">
            <span className="field-label">Revenue:</span>
            <span className="field-value">{company.revenue}</span>
          </div>

          <div className="company-field">
            <span className="field-label">Founded:</span>
            <span className="field-value">{company.founded}</span>
          </div>
        </div>
      </div>

      {company.mergedFrom && (
        <div className="company-merged-badge">
          Merged from IDs: {company.mergedFrom.join(', ')}
        </div>
      )}
    </div>
  );
};

export default CompanyCard;
