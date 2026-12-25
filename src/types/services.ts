export interface PrintFormat {
  id: string;
  label: string;
  dimensions: string;
  description: string;
  notes?: string;
}

export interface ServiceOffering {
  id: string;
  title: string;
  summary: string;
  details: string[];
  rateLabel: string; // e.g., "Available upon inquiry" until owner confirms pricing
  isVerified: boolean;
}

export interface ServiceAddon {
  id: string;
  title: string;
  description: string;
  availabilityNote: string;
}
