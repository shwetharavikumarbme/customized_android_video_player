// Constants.js (recommended)
const alphabetColors = {
  'A': '#075cab',
  'B': '#083763',
  'C': '#115f6d',
  'D': '#495eb8',
  'E': '#124436',
  'F': '#2f3f08',
  'G': '#055a2c',
  'H': '#150a6d',
  'I': '#0e5a67',
  'J': '#730e4c',
  'K': '#422b71',
  'L': '#7a1433',
  'M': '#7a551d',
  'N': '#075cab',
  'O': '#083763',
  'P': '#115f6d',
  'Q': '#495eb8',
  'R': '#124436',
  'S': '#2f3f08',
  'T': '#055a2c',
  'U': '#150a6d',
  'V': '#0e5a67',
  'W': '#730e4c',
  'X': '#422b71',
  'Y': '#7a1433',
  'Z': '#7a551d'
};
const getInitials = (firstName, lastName) => {
  const firstInitial = firstName ? firstName.charAt(0).toUpperCase() : '';
  const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : '';
  return `${firstInitial}${lastInitial}`;
};

const getColorForInitial = (initials) => {
  if (!initials || initials.length === 0) return '#CCCCCC';
  const firstChar = initials.charAt(0).toUpperCase();
  return alphabetColors[firstChar] || '#CCCCCC';
};



 const IndividualProfiles = {
  "Biomedical Engineering Student": [
    "Undergraduate Student",
    "Graduate Student",
    "PhD Candidate",
    "Research Intern",
    "Project Collaborator"
  ],
  "Professor/Academic": [
    "Lecturer",
    "Thesis Advisor",
    "Department Head",
    "Laboratory Director"
  ],
  "Biomedical Engineer": [
    "Research & Development Engineer",
    "Clinical Engineer",
    "Product Design Engineer",
    "Quality Assurance Engineer",
    "Regulatory Affairs Specialist",
    "Biomedical Engineer Sales/Service"
  ],
  "Researcher/Scientist": [
    "Academic Researcher",
    "Industry Researcher",
    "Clinical Trials",
    "Innovation and Prototyping",
    "Medical Device Innovation",
    "Biomedical Research",
    "Clinical Research",
    "Biotechnology Research",
    "Pharmaceutical Research"
  ],
  "Consultant": [
    "Business Development Consulting",
    "Healthcare IT Consulting",
    "Regulatory Consulting",
    "Product Development Consulting",
    "Market Research Consulting",
    "Clinical Engineering Consulting",
    "Quality Assurance Consulting",
    "Medical Device Consulting"
  ],
  "Medical Professional": [
    "Decision Maker",
    "Doctor - Anaesthetist",
    "Doctor - Cardiologist"
  ],
  "Patient Advocate": [
    "Patient Education",
    "Patient Rights",
    "Healthcare Access",
    "Chronic Disease Advocacy",
    "Disability Support"
  ],
  "Others": [
    "Others"
  ]
};

// Helper function to get all individual profile types
 const getIndividualProfileTypes = () => Object.keys(IndividualProfiles);

// Helper function to get sub-categories for a profile
 const getProfileSubcategories = (profile) => {
  return IndividualProfiles[profile] || [];
};
const typography = {
  label: {
    fontWeight: '500',
    fontSize: 15,
  },
  value: {
    fontWeight: '400',
    fontSize: 15,
  },
};
export { alphabetColors, getInitials, getColorForInitial,typography, IndividualProfiles,
  getIndividualProfileTypes,
  getProfileSubcategories };