
export type IssueStatus = "PENDING" | "IN_PROGRESS" | "RESOLVED";

export type MockIssue = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: IssueStatus;
  createdAt: string; // ISO string
  imageUrl: string;
  proofImageUrl?: string;
  repostCount: number;
  reporterId: string;
  reporterName: string;
  lat: number;
  lng: number;
  ward: string;
  departmentAssigned: string;
  severityScore: number;
  isAnomaly?: boolean;
};


export const MOCK_ISSUES: MockIssue[] = [
  {
    id: "issue-1",
    title: "Overflowing Dumpster",
    description: "The dumpster at the corner of Main St and 2nd Ave has been overflowing for three days. It's causing a terrible smell and attracting pests.",
    category: "waste-management",
    status: "PENDING",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    imageUrl: "https://picsum.photos/seed/garbage1/600/400",
    repostCount: 15,
    reporterId: "user-citizen-456",
    reporterName: "Priya Sharma",
    lat: 9.921,
    lng: 78.123,
    ward: "Ward 12",
    departmentAssigned: "corporation",
    severityScore: 8,
  },
  {
    id: "issue-2",
    title: "Streetlight Out on Park Ave",
    description: "The streetlight in front of 123 Park Avenue is completely out. It's very dark and feels unsafe at night.",
    category: "electricity",
    status: "IN_PROGRESS",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    imageUrl: "https://picsum.photos/seed/light2/600/400",
    repostCount: 4,
    reporterId: "user-citizen-123",
    reporterName: "Citizen User",
    lat: 9.925,
    lng: 78.119,
    ward: "Ward 8",
    departmentAssigned: "tneb",
    severityScore: 6,
  },
  {
    id: "issue-3",
    title: "Large Pothole",
    description: "There's a very large and dangerous pothole in the middle of the road near the city hospital entrance. It could cause an accident.",
    category: "roads",
    status: "PENDING",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    imageUrl: "https://picsum.photos/seed/pothole3/600/400",
    repostCount: 28,
    reporterId: "user-citizen-789",
    reporterName: "Anand Kumar",
    lat: 9.918,
    lng: 78.115,
    ward: "Ward 15",
    departmentAssigned: "corporation",
    severityScore: 9,
  },
  {
    id: "issue-4",
    title: "Resolved: Water Leak",
    description: "Water pipe was leaking near the public library, creating a large puddle and wasting water.",
    category: "water-supply",
    status: "RESOLVED",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    imageUrl: "https://picsum.photos/seed/water4/600/400",
    proofImageUrl: "https://picsum.photos/seed/water4-resolved/600/400",
    repostCount: 9,
    reporterId: "user-citizen-123",
    reporterName: "Citizen User",
    lat: 9.931,
    lng: 78.122,
    ward: "Ward 10",
    departmentAssigned: "corporation",
    severityScore: 7,
  },
];
