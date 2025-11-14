import React, { useState, useEffect } from 'react';
import CompanyCard from './components/CompanyCard';
import MergeInterface from './components/MergeInterface';
import DecisionTree from './components/DecisionTree';
import { sampleCompanies } from './data/companies';
import { findDuplicates, compareCompanies } from './utils/matchingAlgorithm';
import './App.css';

function App() {
  const [companies, setCompanies] = useState(sampleCompanies);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const [mergeMode, setMergeMode] = useState(false);
  const [mergePair, setMergePair] = useState(null);
  const [threshold, setThreshold] = useState(0.7);
  const [view, setView] = useState('list'); // 'list' or 'duplicates'

  useEffect(() => {
    if (selectedCompany) {
      const found = findDuplicates(selectedCompany, companies, threshold);
      setDuplicates(found);
    }
  }, [selectedCompany, companies, threshold]);

  const handleSelectCompany = (company) => {
    setSelectedCompany(company);
    setMergeMode(false);
    setView('duplicates');
  };

  const handleInitiateMerge = (duplicate) => {
    setMergePair({
      company1: selectedCompany,
      company2: duplicate.company,
      matchData: {
        overallScore: duplicate.matchScore,
        fieldComparisons: duplicate.fieldComparisons,
        decisionTree: duplicate.decisionTree
      }
    });
    setMergeMode(true);
  };

  const handleMerge = (mergedCompany) => {
    // Remove the two original companies and add the merged one
    const newCompanies = companies.filter(
      c => c.id !== mergePair.company1.id && c.id !== mergePair.company2.id
    );

    // Generate new ID for merged company
    const newId = Math.max(...companies.map(c => c.id)) + 1;
    mergedCompany.id = newId;

    newCompanies.push(mergedCompany);
    setCompanies(newCompanies);

    // Reset state
    setMergeMode(false);
    setMergePair(null);
    setSelectedCompany(null);
    setDuplicates([]);
    setView('list');

    alert('Companies merged successfully!');
  };

  const handleCancelMerge = () => {
    setMergeMode(false);
    setMergePair(null);
  };

  const handleBackToList = () => {
    setSelectedCompany(null);
    setDuplicates([]);
    setView('list');
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🏢 Company Match & Merge</h1>
        <p className="app-subtitle">Intelligent Record Deduplication System</p>
      </header>

      <div className="app-controls">
        <div className="threshold-control">
          <label htmlFor="threshold">Match Threshold:</label>
          <input
            id="threshold"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
          />
          <span className="threshold-value">{(threshold * 100).toFixed(0)}%</span>
        </div>

        <div className="view-controls">
          <button
            className={`btn ${view === 'list' ? 'active' : ''}`}
            onClick={() => setView('list')}
          >
            All Companies ({companies.length})
          </button>
          {selectedCompany && (
            <button
              className={`btn ${view === 'duplicates' ? 'active' : ''}`}
              onClick={() => setView('duplicates')}
            >
              Duplicates ({duplicates.length})
            </button>
          )}
        </div>
      </div>

      {mergeMode && mergePair ? (
        <MergeInterface
          company1={mergePair.company1}
          company2={mergePair.company2}
          matchData={mergePair.matchData}
          onMerge={handleMerge}
          onCancel={handleCancelMerge}
        />
      ) : (
        <>
          {view === 'list' && (
            <div className="companies-list">
              <div className="section-header">
                <h2>All Companies</h2>
                <p>Select a company to find potential duplicates</p>
              </div>
              <div className="companies-grid">
                {companies.map(company => (
                  <div key={company.id} onClick={() => handleSelectCompany(company)}>
                    <CompanyCard
                      company={company}
                      selected={selectedCompany?.id === company.id}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === 'duplicates' && selectedCompany && (
            <div className="duplicates-view">
              <div className="section-header">
                <h2>Duplicate Detection Results</h2>
                <button className="btn btn-back" onClick={handleBackToList}>
                  ← Back to All Companies
                </button>
              </div>

              <div className="selected-company-section">
                <h3>Selected Company (Source)</h3>
                <CompanyCard company={selectedCompany} highlight={true} />
              </div>

              {duplicates.length > 0 ? (
                <div className="duplicates-section">
                  <h3>Potential Duplicates Found ({duplicates.length})</h3>
                  <div className="duplicates-list">
                    {duplicates.map((duplicate, index) => (
                      <div key={index} className="duplicate-item">
                        <div className="duplicate-header">
                          <div className="match-score">
                            Match Score: {(duplicate.matchScore * 100).toFixed(1)}%
                          </div>
                          <button
                            className="btn btn-merge-small"
                            onClick={() => handleInitiateMerge(duplicate)}
                          >
                            Merge Records
                          </button>
                        </div>

                        <CompanyCard company={duplicate.company} />

                        <details className="duplicate-details">
                          <summary>View Decision Tree</summary>
                          <DecisionTree
                            decisionTree={duplicate.decisionTree}
                            overallScore={duplicate.matchScore}
                          />
                        </details>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="no-duplicates">
                  <h3>No Duplicates Found</h3>
                  <p>No potential duplicates were found for this company at the current threshold ({(threshold * 100).toFixed(0)}%).</p>
                  <p>Try lowering the threshold to find more potential matches.</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      <footer className="app-footer">
        <p>Match & Merge System • Built with React • Company Record Deduplication</p>
      </footer>
    </div>
  );
}

export default App;
