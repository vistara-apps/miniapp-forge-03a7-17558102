"use client";

import {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
} from "@coinbase/onchainkit/minikit";
import {
  Name,
  Identity,
  Address,
  Avatar,
  EthBalance,
} from "@coinbase/onchainkit/identity";
import {
  ConnectWallet,
  Wallet,
  WalletDropdown,
  WalletDropdownDisconnect,
} from "@coinbase/onchainkit/wallet";
import { useEffect, useState, useCallback } from "react";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card";
import { WizardForm } from "./components/WizardForm";
import { TemplateGrid } from "./components/TemplateGrid";
import { Dashboard } from "./components/Dashboard";
import { PaymentDialog } from "./components/PaymentDialog";
import { DragDropBuilder } from "./components/DragDropBuilder";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Wand2, Rocket, Plus, Star } from "lucide-react";
import type { Template, Project, User, DeploymentConfig } from "./lib/types";

// Mock data
const mockTemplates: Template[] = [
  {
    id: "social-feed",
    name: "Social Feed",
    description: "A mini social media feed with posts and interactions",
    category: "Social",
    features: ["Posts", "Likes", "Comments", "Real-time"],
    complexity: "beginner",
    estimatedTime: "15 mins",
    creditsRequired: 1
  },
  {
    id: "nft-gallery",
    name: "NFT Gallery",
    description: "Showcase and browse NFT collections with metadata",
    category: "NFT",
    features: ["Gallery View", "Metadata Display", "Filtering"],
    complexity: "intermediate",
    estimatedTime: "25 mins",
    creditsRequired: 2
  },
  {
    id: "defi-dashboard",
    name: "DeFi Dashboard",
    description: "Track portfolio and DeFi positions across protocols",
    category: "DeFi",
    features: ["Portfolio Tracking", "Price Charts", "Yield Farming"],
    complexity: "advanced",
    estimatedTime: "45 mins",
    creditsRequired: 3
  },
  {
    id: "voting-app",
    name: "Voting App",
    description: "Create and participate in decentralized voting",
    category: "Governance",
    features: ["Proposal Creation", "Voting", "Results"],
    complexity: "intermediate",
    estimatedTime: "30 mins",
    creditsRequired: 2
  }
];

const mockUser: User = {
  userId: "user1",
  walletAddress: "0x1234...5678",
  deploymentCredits: 5,
  createdAt: new Date(),
  updatedAt: new Date()
};

const mockProjects: Project[] = [
  {
    projectId: "proj1",
    userId: "user1",
    appName: "My Social Feed",
    templateType: "social-feed",
    customConfig: {},
    githubRepoUrl: "https://github.com/user/my-social-feed",
    vercelProjectId: "vercel-proj-1",
    deploymentStatus: "deployed",
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date()
  },
  {
    projectId: "proj2",
    userId: "user1",
    appName: "NFT Showcase",
    templateType: "nft-gallery",
    customConfig: {},
    deploymentStatus: "building",
    createdAt: new Date(Date.now() - 3600000),
    updatedAt: new Date()
  }
];

export default function App() {
  const { setFrameReady, isFrameReady, context } = useMiniKit();
  const [frameAdded, setFrameAdded] = useState(false);
  const [currentView, setCurrentView] = useState<"home" | "templates" | "wizard" | "dashboard" | "builder">("home");
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [user, setUser] = useState<User>(mockUser);
  const [projects, setProjects] = useState<Project[]>(mockProjects);

  const addFrame = useAddFrame();
  const openUrl = useOpenUrl();

  useEffect(() => {
    if (!isFrameReady) {
      setFrameReady();
    }
  }, [setFrameReady, isFrameReady]);

  const handleAddFrame = useCallback(async () => {
    const frameAdded = await addFrame();
    setFrameAdded(Boolean(frameAdded));
  }, [addFrame]);

  const handleSelectTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setCurrentView("wizard");
  };

  const handleWizardComplete = async (config: DeploymentConfig) => {
    const requiredCredits = mockTemplates.find(t => t.id === config.templateType)?.creditsRequired || 1;
    
    if (user.deploymentCredits < requiredCredits) {
      setShowPaymentDialog(true);
      return;
    }

    // Simulate deployment
    const newProject: Project = {
      projectId: `proj${Date.now()}`,
      userId: user.userId,
      appName: config.appName,
      templateType: config.templateType,
      customConfig: config,
      deploymentStatus: "building",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    setProjects(prev => [newProject, ...prev]);
    setUser(prev => ({ ...prev, deploymentCredits: prev.deploymentCredits - requiredCredits }));
    setCurrentView("dashboard");

    // Simulate deployment completion
    setTimeout(() => {
      setProjects(prev => prev.map(p => 
        p.projectId === newProject.projectId 
          ? { ...p, deploymentStatus: "deployed" as const, githubRepoUrl: "https://github.com/user/repo" }
          : p
      ));
    }, 3000);
  };

  const handlePurchaseCredits = async (credits: number, price: number) => {
    // Simulate USDC payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    setUser(prev => ({ ...prev, deploymentCredits: prev.deploymentCredits + credits }));
  };

  const handleViewProject = (project: Project) => {
    if (project.githubRepoUrl) {
      openUrl(project.githubRepoUrl);
    }
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects(prev => prev.filter(p => p.projectId !== projectId));
  };

  const saveFrameButton = () => {
    if (context && !context.client.added) {
      return (
        <Button variant="ghost" size="sm" onClick={handleAddFrame} className="text-accent">
          <Plus className="w-4 h-4 mr-2" />
          Save Frame
        </Button>
      );
    }

    if (frameAdded) {
      return (
        <div className="flex items-center space-x-1 text-sm font-medium text-success animate-fade-in">
          <Star className="w-4 h-4" />
          <span>Saved</span>
        </div>
      );
    }

    return null;
  };

  const renderContent = () => {
    switch (currentView) {
      case "templates":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-h2 mb-4">Choose Your Template</h2>
              <p className="text-muted">Select a template to get started with your mini-app</p>
            </div>
            <TemplateGrid 
              templates={mockTemplates} 
              onSelectTemplate={handleSelectTemplate} 
            />
            <div className="text-center">
              <Button variant="outline" onClick={() => setCurrentView("home")}>
                Back to Home
              </Button>
            </div>
          </div>
        );

      case "wizard":
        return (
          <WizardForm
            templates={mockTemplates}
            onComplete={handleWizardComplete}
            onBack={() => setCurrentView("templates")}
          />
        );

      case "dashboard":
        return (
          <Dashboard
            user={user}
            projects={projects}
            onCreateNew={() => setCurrentView("templates")}
            onViewProject={handleViewProject}
            onDeleteProject={handleDeleteProject}
          />
        );

      case "builder":
        return (
          <DragDropBuilder
            onItemsChange={(items) => {
              // Handle items change if needed
              console.log('Builder items changed:', items);
            }}
          />
        );

      default:
        return (
          <div className="space-y-12">
            {/* Hero Section */}
            <div className="text-center space-y-6">
              <div className="space-y-4">
                <h1 className="text-display bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  MiniApp Forge
                </h1>
                <p className="text-h4 text-muted-foreground max-w-2xl mx-auto">
                  Generate, Deploy, and Manage Unique Mini-Apps Instantly
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  size="lg"
                  onClick={() => setCurrentView("builder")}
                  className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
                >
                  <Wand2 className="w-5 h-5 mr-2" />
                  Open Builder
                </Button>
                <Button
                  size="lg"
                  onClick={() => setCurrentView("templates")}
                  variant="outline"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Use Templates
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setCurrentView("dashboard")}
                >
                  <Rocket className="w-5 h-5 mr-2" />
                  View Dashboard
                </Button>
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="text-center">
                <CardHeader>
                  <Wand2 className="w-12 h-12 mx-auto text-accent mb-4" />
                  <CardTitle>OnchainKit Integration</CardTitle>
                  <CardDescription>
                    Leverage OnchainKit for seamless web3 functionality
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="text-center">
                <CardHeader>
                  <Rocket className="w-12 h-12 mx-auto text-accent mb-4" />
                  <CardTitle>Automated Deployment</CardTitle>
                  <CardDescription>
                    Deploy to GitHub and Vercel with a single click
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="text-center">
                <CardHeader>
                  <Star className="w-12 h-12 mx-auto text-accent mb-4" />
                  <CardTitle>Smart Wallet Ready</CardTitle>
                  <CardDescription>
                    Built-in Coinbase Smart Wallet integration
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>

            {/* Quick Stats */}
            <Card className="bg-gradient-to-r from-accent/10 to-primary/10 border-accent/20">
              <CardContent className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                  <div>
                    <div className="text-3xl font-bold text-accent">{user.deploymentCredits}</div>
                    <div className="text-muted-foreground">Available Credits</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-primary">{projects.length}</div>
                    <div className="text-muted-foreground">Total Apps</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-success">
                      {projects.filter(p => p.deploymentStatus === "deployed").length}
                    </div>
                    <div className="text-muted-foreground">Deployed</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="w-full max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <Wallet className="z-10">
              <ConnectWallet>
                <Name className="text-inherit" />
              </ConnectWallet>
              <WalletDropdown>
                <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
                  <Avatar />
                  <Name />
                  <Address />
                  <EthBalance />
                </Identity>
                <WalletDropdownDisconnect />
              </WalletDropdown>
            </Wallet>
          </div>
          
          <div className="flex items-center space-x-4">
            {currentView !== "home" && (
              <Button variant="ghost" onClick={() => setCurrentView("home")}>
                Home
              </Button>
            )}
            {currentView !== "builder" && currentView !== "home" && (
              <Button variant="ghost" onClick={() => setCurrentView("builder")}>
                Builder
              </Button>
            )}
            {saveFrameButton()}
          </div>
        </header>

        {/* Main Content */}
        <main className="animate-fade-in">
          {renderContent()}
        </main>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-border text-center">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground text-xs"
            onClick={() => openUrl("https://base.org/builders/minikit")}
          >
            Built on Base with MiniKit
          </Button>
        </footer>
      </div>

      {/* Payment Dialog */}
      <PaymentDialog
        open={showPaymentDialog}
        onOpenChange={setShowPaymentDialog}
        onPurchase={handlePurchaseCredits}
        currentCredits={user.deploymentCredits}
      />
    </div>
  );
}
