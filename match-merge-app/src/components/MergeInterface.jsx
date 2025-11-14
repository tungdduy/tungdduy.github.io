import React, { useState, useEffect } from 'react';
import { mergeCompanies } from '../utils/matchingAlgorithm';
import DecisionTree from './DecisionTree';
import './MergeInterface.css';

const MergeInterface = ({ company1, company2, matchData, onMerge, onCancel }) => {
  const [fieldSelections, setFieldSelections] = useState({});
  const [mergedPreview, setMergedPreview] = useState(null);

  const fields = ['name', 'address', 'phone', 'email', 'website', 'industry', 'employees', 'revenue', 'founded'];

  useEffect(() => {
    // Initialize with company1 selected for all fields
    const initial = {};
    fields.forEach(field => {
      initial[field] = 'company1';
    });
    setFieldSelections(initial);
    updatePreview(initial);
  }, [company1, company2]);

  const updatePreview = (selections) => {
    const merged = mergeCompanies(company1, company2, selections);
    setMergedPreview(merged);
  };

  const handleFieldSelection = (field, choice) => {
    const newSelections = { ...fieldSelections, [field]: choice };
    setFieldSelections(newSelections);
    updatePreview(newSelections);
  };

  const handleMerge = () => {
    if (mergedPreview) {
      onMerge(mergedPreview);
    }
  };

  const getFieldComparison = (field) => {
    return matchData?.fieldComparisons?.[field];
  };

  const getComparisonColor = (similarity) => {
    if (similarity >= 0.8) return '#4caf50';
    if (similarity >= 0.6) return '#ff9800';
    if (similarity >= 0.4) return '#ffc107';
    return '#f44336';
  };

  return (
    <div className="merge-interface">
      <div className="merge-header">
        <h2>Merge Companies</h2>
        <div className="match-score-badge">
          Match Score: {(matchData.overallScore * 100).toFixed(1)}%
        </div>
      </div>

      <div className="merge-instructions">
        Select which value to keep for each field. The merged result will be shown in the preview below.
      </div>

      <div className="merge-fields">
        {fields.map(field => {
          const comparison = getFieldComparison(field);
          const value1 = company1[field];
          const value2 = company2[field];
          const areDifferent = String(value1) !== String(value2);

          return (
            <div key={field} className={`merge-field ${areDifferent ? 'different' : 'same'}`}>
              <div className="field-header">
                <h4>{field.charAt(0).toUpperCase() + field.slice(1)}</h4>
                {comparison && (
                  <div
                    className="similarity-indicator"
                    style={{ backgroundColor: getComparisonColor(comparison.similarity) }}
                  >
                    {(comparison.similarity * 100).toFixed(0)}% match
                  </div>
                )}
              </div>

              <div className="field-options">
                <div
                  className={`field-option ${fieldSelections[field] === 'company1' ? 'selected' : ''}`}
                  onClick={() => handleFieldSelection(field, 'company1')}
                >
                  <div className="option-header">
                    <input
                      type="radio"
                      name={field}
                      checked={fieldSelections[field] === 'company1'}
                      onChange={() => handleFieldSelection(field, 'company1')}
                    />
                    <span className="option-label">Company 1 (ID: {company1.id})</span>
                  </div>
                  <div className="option-value">{value1 || '(empty)'}</div>
                </div>

                <div
                  className={`field-option ${fieldSelections[field] === 'company2' ? 'selected' : ''}`}
                  onClick={() => handleFieldSelection(field, 'company2')}
                >
                  <div className="option-header">
                    <input
                      type="radio"
                      name={field}
                      checked={fieldSelections[field] === 'company2'}
                      onChange={() => handleFieldSelection(field, 'company2')}
                    />
                    <span className="option-label">Company 2 (ID: {company2.id})</span>
                  </div>
                  <div className="option-value">{value2 || '(empty)'}</div>
                </div>
              </div>

              {comparison?.reasoning && (
                <div className="field-reasoning">
                  <small>{comparison.reasoning}</small>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {mergedPreview && (
        <div className="merge-preview">
          <h3>Merged Result Preview</h3>
          <div className="preview-card">
            <div className="preview-header">
              <strong>Name:</strong> {mergedPreview.name}
            </div>
            <div className="preview-details">
              {fields.slice(1).map(field => (
                <div key={field} className="preview-field">
                  <span className="preview-label">{field}:</span>
                  <span className="preview-value">{mergedPreview[field]}</span>
                </div>
              ))}
            </div>
            <div className="preview-meta">
              <div>Merged from IDs: {company1.id}, {company2.id}</div>
              <div>Merged at: {new Date().toLocaleString()}</div>
            </div>
          </div>
        </div>
      )}

      {matchData.decisionTree && (
        <DecisionTree
          decisionTree={matchData.decisionTree}
          overallScore={matchData.overallScore}
        />
      )}

      <div className="merge-actions">
        <button className="btn btn-cancel" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn btn-merge" onClick={handleMerge}>
          Confirm Merge
        </button>
      </div>
    </div>
  );
};

export default MergeInterface;
