export type Prospect = {
  id: string;
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  lastContacted: string; // ISO timestamp
  avatarUrl: string;
};

export const prospects: Prospect[] = [
  {
    id: "p1",
    name: "Ava Thompson",
    title: "Head of Engineering",
    company: "Nimbus Labs",
    email: "ava.thompson@nimbuslabs.io",
    phone: "+1 (415) 555-0101",
    lastContacted: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6h ago
    avatarUrl: "/placeholder-i3r09.png",
  },
  {
    id: "p2",
    name: "Liam Patel",
    title: "VP of Product",
    company: "Orbitly",
    email: "liam.patel@orbitly.com",
    phone: "+1 (646) 555-0133",
    lastContacted: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(), // 1d ago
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
    avatarUrl: "/platform-director-headshot.png",
  },
];
