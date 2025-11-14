import React, { useState } from 'react';
import './DecisionTree.css';

const DecisionTree = ({ decisionTree, overallScore }) => {
  const [expandedNodes, setExpandedNodes] = useState(new Set(['root']));

  const toggleNode = (nodeId) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  };

  const getDecisionColor = (decision) => {
    switch (decision) {
      case 'highly_likely_duplicate':
      case 'exact_match':
      case 'strong_match':
        return '#4caf50';
      case 'probable_duplicate':
      case 'potential_match':
      case 'same_domain':
        return '#ff9800';
      case 'possible_duplicate':
        return '#ffc107';
      case 'not_duplicate':
      case 'no_match':
        return '#f44336';
      case 'missing_data':
        return '#9e9e9e';
      default:
        return '#2196f3';
    }
  };

  const getSimilarityBarColor = (similarity) => {
    if (similarity >= 0.8) return '#4caf50';
    if (similarity >= 0.6) return '#ff9800';
    if (similarity >= 0.4) return '#ffc107';
    return '#f44336';
  };

  const renderRootNode = () => {
    const { root } = decisionTree;
    const isExpanded = expandedNodes.has('root');

    return (
      <div className="decision-node root-node">
        <div
          className="node-header"
          onClick={() => toggleNode('root')}
          style={{ borderColor: getDecisionColor(root.decision) }}
        >
          <div className="node-title">
            <span className="expand-icon">{isExpanded ? '▼' : '▶'}</span>
            <h3>{root.description}</h3>
          </div>
          <div
            className="decision-badge"
            style={{ backgroundColor: getDecisionColor(root.decision) }}
          >
            {root.decision.replace(/_/g, ' ').toUpperCase()}
          </div>
          <div className="overall-score">
            Score: {(overallScore * 100).toFixed(1)}%
          </div>
        </div>

        {root.reasoning && (
          <div className="node-reasoning">
            {root.reasoning}
          </div>
        )}

        {isExpanded && root.children && root.children.length > 0 && (
          <div className="node-children">
            {root.children.map((child, index) => renderFieldNode(child, index))}
          </div>
        )}
      </div>
    );
  };

  const renderFieldNode = (node, index) => {
    return (
      <div key={index} className="decision-node field-node">
        <div className="field-node-header">
          <div className="field-name">
            <strong>{node.field.toUpperCase()}</strong>
          </div>
          <div
            className="decision-badge small"
            style={{ backgroundColor: getDecisionColor(node.decision) }}
          >
            {node.decision.replace(/_/g, ' ')}
          </div>
        </div>

        <div className="field-similarity">
          <div className="similarity-bar-container">
            <div
              className="similarity-bar"
              style={{
                width: `${node.similarity * 100}%`,
                backgroundColor: getSimilarityBarColor(node.similarity)
              }}
            />
          </div>
          <span className="similarity-value">
            {(node.similarity * 100).toFixed(0)}% similar
          </span>
        </div>

        <div className="field-reasoning">
          {node.reasoning}
        </div>

        <div className="field-contribution">
          <span className="contribution-label">Weight:</span>
          <span className="contribution-value">{(node.weight * 100).toFixed(1)}%</span>
          <span className="contribution-label">Contribution:</span>
          <span className="contribution-value">{node.contribution}%</span>
        </div>
      </div>
    );
  };

  return (
    <div className="decision-tree">
      <div className="decision-tree-header">
        <h2>Match Decision Tree</h2>
        <p className="decision-tree-description">
          Detailed analysis of how the matching algorithm evaluated these records
        </p>
      </div>
      {renderRootNode()}
    </div>
  );
};

export default DecisionTree;
