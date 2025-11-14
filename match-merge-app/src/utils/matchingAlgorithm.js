// Matching algorithm for duplicate detection with decision tree

// Levenshtein distance for string similarity
function levenshteinDistance(str1, str2) {
  const len1 = str1.length;
  const len2 = str2.length;
  const matrix = Array(len1 + 1).fill(null).map(() => Array(len2 + 1).fill(0));

  for (let i = 0; i <= len1; i++) matrix[i][0] = i;
  for (let j = 0; j <= len2; j++) matrix[0][j] = j;

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[len1][len2];
}

// Calculate similarity score between two strings (0-1)
function stringSimilarity(str1, str2) {
  if (!str1 || !str2) return 0;

  const s1 = str1.toLowerCase().trim();
  const s2 = str2.toLowerCase().trim();

  if (s1 === s2) return 1;

  const maxLen = Math.max(s1.length, s2.length);
  if (maxLen === 0) return 1;

  const distance = levenshteinDistance(s1, s2);
  return 1 - distance / maxLen;
}

// Normalize phone numbers for comparison
function normalizePhone(phone) {
  if (!phone) return '';
  return phone.replace(/\D/g, '');
}

// Normalize website URLs
function normalizeWebsite(website) {
  if (!website) return '';
  return website.toLowerCase()
    .replace(/^(https?:\/\/)?(www\.)?/, '')
    .replace(/\/$/, '');
}

// Calculate field similarity with decision reasoning
function calculateFieldSimilarity(field, value1, value2) {
  let similarity = 0;
  let decision = '';
  let reasoning = '';

  if (!value1 || !value2) {
    return { similarity: 0, decision: 'missing_data', reasoning: 'One or both values are missing' };
  }

  switch (field) {
    case 'name':
      similarity = stringSimilarity(value1, value2);
      if (similarity >= 0.9) {
        decision = 'strong_match';
        reasoning = `Company names are ${(similarity * 100).toFixed(0)}% similar`;
      } else if (similarity >= 0.7) {
        decision = 'potential_match';
        reasoning = `Company names show ${(similarity * 100).toFixed(0)}% similarity (possible abbreviation or variation)`;
      } else {
        decision = 'no_match';
        reasoning = `Company names are only ${(similarity * 100).toFixed(0)}% similar`;
      }
      break;

    case 'phone':
      const phone1 = normalizePhone(value1);
      const phone2 = normalizePhone(value2);
      similarity = phone1 === phone2 ? 1 : 0;
      decision = similarity === 1 ? 'exact_match' : 'no_match';
      reasoning = similarity === 1
        ? 'Phone numbers match exactly (normalized)'
        : 'Phone numbers are different';
      break;

    case 'email':
      const domain1 = value1.split('@')[1];
      const domain2 = value2.split('@')[1];
      similarity = value1.toLowerCase() === value2.toLowerCase() ? 1 :
                   domain1 === domain2 ? 0.5 : 0;
      if (similarity === 1) {
        decision = 'exact_match';
        reasoning = 'Email addresses match exactly';
      } else if (similarity === 0.5) {
        decision = 'same_domain';
        reasoning = 'Different email addresses but same domain';
      } else {
        decision = 'no_match';
        reasoning = 'Email addresses are different';
      }
      break;

    case 'website':
      const web1 = normalizeWebsite(value1);
      const web2 = normalizeWebsite(value2);
      similarity = web1 === web2 ? 1 : stringSimilarity(web1, web2);
      if (similarity === 1) {
        decision = 'exact_match';
        reasoning = 'Websites match exactly (normalized)';
      } else if (similarity >= 0.8) {
        decision = 'potential_match';
        reasoning = 'Websites are very similar';
      } else {
        decision = 'no_match';
        reasoning = 'Websites are different';
      }
      break;

    case 'address':
      similarity = stringSimilarity(value1, value2);
      if (similarity >= 0.8) {
        decision = 'strong_match';
        reasoning = `Addresses are ${(similarity * 100).toFixed(0)}% similar (likely same location)`;
      } else if (similarity >= 0.6) {
        decision = 'potential_match';
        reasoning = `Addresses show ${(similarity * 100).toFixed(0)}% similarity`;
      } else {
        decision = 'no_match';
        reasoning = `Addresses are only ${(similarity * 100).toFixed(0)}% similar`;
      }
      break;

    case 'industry':
    case 'employees':
    case 'revenue':
    case 'founded':
      similarity = String(value1) === String(value2) ? 1 : 0;
      decision = similarity === 1 ? 'exact_match' : 'no_match';
      reasoning = similarity === 1
        ? `${field} values match exactly`
        : `${field} values are different`;
      break;

    default:
      similarity = stringSimilarity(String(value1), String(value2));
      decision = similarity >= 0.8 ? 'match' : 'no_match';
      reasoning = `${(similarity * 100).toFixed(0)}% similarity`;
  }

  return { similarity, decision, reasoning };
}

// Find potential duplicates for a company
export function findDuplicates(company, allCompanies, threshold = 0.7) {
  const duplicates = [];

  for (const candidate of allCompanies) {
    if (candidate.id === company.id) continue;

    const comparisonResult = compareCompanies(company, candidate);

    if (comparisonResult.overallScore >= threshold) {
      duplicates.push({
        company: candidate,
        matchScore: comparisonResult.overallScore,
        decisionTree: comparisonResult.decisionTree,
        fieldComparisons: comparisonResult.fieldComparisons
      });
    }
  }

  // Sort by match score (highest first)
  return duplicates.sort((a, b) => b.matchScore - a.matchScore);
}

// Compare two companies and generate decision tree
export function compareCompanies(company1, company2) {
  const fields = ['name', 'address', 'phone', 'email', 'website', 'industry', 'employees', 'revenue'];
  const weights = {
    name: 0.3,
    address: 0.2,
    phone: 0.15,
    email: 0.15,
    website: 0.1,
    industry: 0.05,
    employees: 0.025,
    revenue: 0.025
  };

  const fieldComparisons = {};
  let totalScore = 0;
  let totalWeight = 0;

  const decisionTree = {
    root: {
      description: 'Company Duplicate Detection',
      decision: 'analyzing',
      children: []
    }
  };

  // Analyze each field
  fields.forEach(field => {
    const value1 = company1[field];
    const value2 = company2[field];
    const weight = weights[field] || 0.05;

    const comparison = calculateFieldSimilarity(field, value1, value2);

    fieldComparisons[field] = {
      ...comparison,
      value1,
      value2,
      weight
    };

    totalScore += comparison.similarity * weight;
    totalWeight += weight;

    // Add to decision tree
    decisionTree.root.children.push({
      field,
      decision: comparison.decision,
      reasoning: comparison.reasoning,
      similarity: comparison.similarity,
      weight: weight,
      contribution: (comparison.similarity * weight * 100).toFixed(1)
    });
  });

  const overallScore = totalWeight > 0 ? totalScore / totalWeight : 0;

  // Set root decision based on overall score
  if (overallScore >= 0.85) {
    decisionTree.root.decision = 'highly_likely_duplicate';
    decisionTree.root.reasoning = `Overall match score of ${(overallScore * 100).toFixed(1)}% indicates these are very likely the same company`;
  } else if (overallScore >= 0.7) {
    decisionTree.root.decision = 'probable_duplicate';
    decisionTree.root.reasoning = `Overall match score of ${(overallScore * 100).toFixed(1)}% indicates these are probably duplicates requiring review`;
  } else if (overallScore >= 0.5) {
    decisionTree.root.decision = 'possible_duplicate';
    decisionTree.root.reasoning = `Overall match score of ${(overallScore * 100).toFixed(1)}% indicates possible connection requiring manual review`;
  } else {
    decisionTree.root.decision = 'not_duplicate';
    decisionTree.root.reasoning = `Overall match score of ${(overallScore * 100).toFixed(1)}% indicates these are likely different companies`;
  }

  return {
    overallScore,
    fieldComparisons,
    decisionTree
  };
}

// Merge two companies (select best values from each)
export function mergeCompanies(company1, company2, fieldSelections = {}) {
  const merged = { ...company1 };

  Object.keys(fieldSelections).forEach(field => {
    if (fieldSelections[field] === 'company2') {
      merged[field] = company2[field];
    } else if (fieldSelections[field] === 'both') {
      // For fields where both values should be kept
      merged[field] = `${company1[field]} / ${company2[field]}`;
    }
  });

  merged.mergedFrom = [company1.id, company2.id];
  merged.mergedAt = new Date().toISOString();

  return merged;
}
