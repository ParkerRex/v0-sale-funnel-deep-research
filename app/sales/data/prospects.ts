export type Prospect = {
  id: string;
  name: string;
  title: string;
  company: string;
  companySize?: string; // e.g., "201-500 employees"
  email: string;
  phone: string;
  lastContacted: string; // ISO timestamp
  signupDate: string; // ISO timestamp of when prospect was created
  avatarUrl: string;
  // Extended fields for editing
  linkedInUrl?: string;
  industry?: string;
  location?: string;
  leadSource?: string;
  leadScore?: number;
  tags?: string[];
  notes?: string;
  researchStatus?: "pending" | "in_progress" | "completed" | "failed";
};

export const prospects: Prospect[] = [
  {
    id: "p1",
    name: "Ava Thompson",
    title: "Head of Engineering",
    company: "Nimbus Labs",
    companySize: "51-200 employees",
    email: "ava.thompson@nimbuslabs.io",
    phone: "+1 (415) 555-0101",
    lastContacted: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6h ago
    signupDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(), // 7 days ago
    avatarUrl: "/placeholder-i3r09.png",
  },
  {
    id: "p2",
    name: "Liam Patel",
    title: "VP of Product",
    company: "Orbitly",
    companySize: "201-500 employees",
    email: "liam.patel@orbitly.com",
    phone: "+1 (646) 555-0133",
    lastContacted: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(), // 1d ago
    signupDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(), // 14 days ago
    avatarUrl: "/product-leader-headshot.png",
  },
  {
    id: "p3",
    name: "Sophia Nguyen",
    title: "CTO",
    company: "Fluxwave",
    email: "sophia.nguyen@fluxwave.ai",
    phone: "+1 (206) 555-0199",
    lastContacted: new Date(Date.now() - 1000 * 60 * 60 * 54).toISOString(), // 2d+ ago
    signupDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(), // 30 days ago
    avatarUrl: "/portrait-headshot-cto.png",
  },
  {
    id: "p4",
    name: "Ethan Brooks",
    title: "Director of Platform",
    company: "Helios Cloud",
    email: "ethan.brooks@helios.cloud",
    phone: "+1 (312) 555-0177",
    lastContacted: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3h ago
    signupDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days ago
    avatarUrl: "/platform-director-headshot.png",
  },
];
