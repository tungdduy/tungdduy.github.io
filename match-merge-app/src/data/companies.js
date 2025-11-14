// Company entity data model and sample data

export const sampleCompanies = [
  {
    id: 1,
    name: "Tech Solutions Inc.",
    address: "123 Main Street, San Francisco, CA 94102",
    phone: "+1-415-555-0100",
    email: "info@techsolutions.com",
    website: "www.techsolutions.com",
    industry: "Technology",
    employees: 250,
    revenue: "$50M",
    founded: "2015"
  },
  {
    id: 2,
    name: "Tech Solutions Inc",
    address: "123 Main St, San Francisco, CA 94102",
    phone: "415-555-0100",
    email: "contact@techsolutions.com",
    website: "techsolutions.com",
    industry: "Technology",
    employees: 250,
    revenue: "$50M",
    founded: "2015"
  },
  {
    id: 3,
    name: "Global Marketing Partners LLC",
    address: "456 Oak Avenue, New York, NY 10001",
    phone: "+1-212-555-0200",
    email: "hello@globalmarketing.com",
    website: "www.globalmarketingpartners.com",
    industry: "Marketing",
    employees: 150,
    revenue: "$30M",
    founded: "2018"
  },
  {
    id: 4,
    name: "Global Marketing Partners",
    address: "456 Oak Ave, New York, NY 10001",
    phone: "212-555-0200",
    email: "info@globalmarketing.com",
    website: "globalmarketingpartners.com",
    industry: "Marketing",
    employees: 150,
    revenue: "$30M",
    founded: "2018"
  },
  {
    id: 5,
    name: "Acme Corporation",
    address: "789 Industrial Blvd, Chicago, IL 60601",
    phone: "+1-312-555-0300",
    email: "contact@acmecorp.com",
    website: "www.acmecorp.com",
    industry: "Manufacturing",
    employees: 500,
    revenue: "$100M",
    founded: "2010"
  },
  {
    id: 6,
    name: "ACME Corp",
    address: "789 Industrial Boulevard, Chicago, IL 60601",
    phone: "312-555-0300",
    email: "info@acmecorp.com",
    website: "acmecorp.com",
    industry: "Manufacturing",
    employees: 500,
    revenue: "$100M",
    founded: "2010"
  },
  {
    id: 7,
    name: "Blue Sky Consulting",
    address: "321 Park Place, Austin, TX 78701",
    phone: "+1-512-555-0400",
    email: "contact@bluesky.com",
    website: "www.blueskyconsulting.com",
    industry: "Consulting",
    employees: 75,
    revenue: "$15M",
    founded: "2019"
  },
  {
    id: 8,
    name: "DataFlow Systems",
    address: "555 Tech Drive, Seattle, WA 98101",
    phone: "+1-206-555-0500",
    email: "info@dataflow.com",
    website: "www.dataflowsystems.com",
    industry: "Technology",
    employees: 180,
    revenue: "$40M",
    founded: "2016"
  }
];

export const companyFields = [
  { key: 'name', label: 'Company Name', weight: 0.3 },
  { key: 'address', label: 'Address', weight: 0.2 },
  { key: 'phone', label: 'Phone', weight: 0.15 },
  { key: 'email', label: 'Email', weight: 0.15 },
  { key: 'website', label: 'Website', weight: 0.1 },
  { key: 'industry', label: 'Industry', weight: 0.05 },
  { key: 'employees', label: 'Employees', weight: 0.025 },
  { key: 'revenue', label: 'Revenue', weight: 0.025 }
];
