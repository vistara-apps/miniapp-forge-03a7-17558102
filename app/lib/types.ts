
export interface User {
  userId: string;
  walletAddress: string;
  deploymentCredits: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  projectId: string;
  userId: string;
  appName: string;
  templateType: string;
  customConfig: Record<string, any>;
  githubRepoUrl?: string;
  vercelProjectId?: string;
  deploymentStatus: 'pending' | 'building' | 'deployed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  features: string[];
  complexity: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  creditsRequired: number;
}

export interface DeploymentConfig {
  appName: string;
  templateType: string;
  features: string[];
  customization: {
    theme: string;
    colors: Record<string, string>;
    layout: string;
  };
  integrations: {
    farcaster: boolean;
    notifications: boolean;
  };
}
