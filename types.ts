
export interface DIDProfile {
  id: string; // did:key:z...
  alias: string;
  usageCount: number;
  glowIntensity: number;
  color: string;
  isShadow?: boolean;
  expiresAt?: number; // timestamp
  maxUses?: number;
}

export interface Pin {
  id: string;
  content: string;
  type: 'review' | 'meme' | 'receipt' | 'thought';
  creator: string;
  timestamp: number;
  ipfsHash: string;
}

export interface SpherePerson {
  id: string;
  did: string;
  position: [number, number, number];
  name: string;
  bio: string;
  publicPins: Pin[];
  privateContent?: string[];
  color: string;
}

export interface NetSphereState {
  activeDIDs: DIDProfile[];
  currentSpace: string | null; // ID of the person whose space is unfolded
  bandwidth: number;
  hoveredEntity: string | null;
  selectedEntity: string | null;
}
