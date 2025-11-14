# Company Match & Merge - Record Deduplication System

A sophisticated React application for identifying and merging duplicate company records using intelligent matching algorithms and visual decision trees.

## Features

### Core Functionality

- **Duplicate Detection**: Advanced matching algorithm using Levenshtein distance and field-specific comparisons
- **Inline Merging**: Interactive interface to merge duplicate records with field-by-field selection
- **Decision Tree Visualization**: Transparent view of how matching decisions are made
- **Adjustable Threshold**: Fine-tune sensitivity of duplicate detection (0-100%)
- **Real-time Updates**: Dynamic duplicate detection as threshold changes

### Company Entity Support

The system handles comprehensive company data including:
- Company Name
- Physical Address
- Phone Number
- Email Address
- Website URL
- Industry, Employee Count, Revenue, Founded Year

## Quick Start

```bash
cd match-merge-app
npm install
npm run dev
```

Open your browser to `http://localhost:5173`

## Usage Guide

### 1. Viewing Companies
The main screen displays all companies in a grid layout.

### 2. Finding Duplicates
1. Select a company by clicking on its card
2. Adjust the Match Threshold slider (default 70%)
3. View potential duplicates with match scores

### 3. Merging Records
1. Click "Merge Records" on a potential duplicate
2. Review both records side-by-side
3. Select which value to keep for each field
4. Review the merged preview
5. Confirm or cancel the merge

## Architecture

### Project Structure

```
match-merge-app/
├── src/
│   ├── components/
│   │   ├── CompanyCard.jsx
│   │   ├── DecisionTree.jsx
│   │   └── MergeInterface.jsx
│   ├── data/
│   │   └── companies.js
│   ├── utils/
│   │   └── matchingAlgorithm.js
│   └── App.jsx
└── README.md
```

### Matching Algorithm

The algorithm uses a multi-factor approach:

1. **Field Normalization**: Phone numbers, websites, and addresses normalized
2. **Similarity Calculation**: Levenshtein distance for strings
3. **Weighted Scoring**:
   - Name: 30%
   - Address: 20%
   - Phone: 15%
   - Email: 15%
   - Website: 10%
   - Other fields: 10%

4. **Decision Classification**:
   - 85-100%: Highly likely duplicate
   - 70-84%: Probable duplicate
   - 50-69%: Possible duplicate
   - <50%: Not a duplicate

## Sample Data

8 sample companies with intentional duplicates:
- Tech Solutions Inc. (IDs 1 & 2): Minor formatting differences
- Global Marketing Partners (IDs 3 & 4): Different address formats
- Acme Corporation (IDs 5 & 6): Name variations

## Technologies Used

- React 18
- Vite
- JavaScript/ES6+
- CSS3 (Grid, Flexbox)

## Future Enhancements

- Batch merging of multiple duplicates
- Export/Import company data (CSV, JSON)
- Machine learning for improved matching
- Undo/Redo merge operations
- Merge history and audit trail

---

Built with React and Vite
