import { DraggableItem, COMPONENT_TYPES } from './dnd';
import { Button, WalletConnector, NFTGallery, FarcasterFrame } from '../components/library';

export interface ComponentDefinition {
  type: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  defaultProps: Record<string, any>;
  defaultStyle: Record<string, any>;
  acceptsChildren: boolean;
  component: React.ComponentType<any>;
  preview: (props: Record<string, any>) => React.ReactElement;
}

export const COMPONENT_REGISTRY: Record<string, ComponentDefinition> = {
  [COMPONENT_TYPES.BUTTON]: {
    type: COMPONENT_TYPES.BUTTON,
    name: 'Button',
    description: 'Interactive button component',
    category: 'UI',
    icon: '🟦',
    component: Button,
    defaultProps: {
      text: 'Click me',
      variant: 'primary',
      size: 'medium',
    },
    defaultStyle: {
      width: 'auto',
      height: 'auto',
      backgroundColor: '#3b82f6',
      color: '#ffffff',
      borderRadius: '6px',
      padding: '8px 16px',
    },
    acceptsChildren: false,
    preview: (props) => (
      <Button
        text={props.text || 'Click me'}
        variant={props.variant || 'primary'}
        size={props.size || 'medium'}
        style={props.style}
      />
    ),
  },

  [COMPONENT_TYPES.TEXT]: {
    type: COMPONENT_TYPES.TEXT,
    name: 'Text',
    description: 'Display text content',
    category: 'UI',
    icon: '📝',
    defaultProps: {
      content: 'Sample text',
      size: 'medium',
      weight: 'normal',
    },
    defaultStyle: {
      fontSize: '16px',
      fontWeight: 'normal',
      color: '#000000',
      textAlign: 'left',
    },
    acceptsChildren: false,
    preview: (props) => (
      <div style={props.style || {}}>
        {props.content || 'Sample text'}
      </div>
    ),
  },

  [COMPONENT_TYPES.CARD]: {
    type: COMPONENT_TYPES.CARD,
    name: 'Card',
    description: 'Container for content with background',
    category: 'Layout',
    icon: '📄',
    defaultProps: {
      title: 'Card Title',
      padding: '16px',
    },
    defaultStyle: {
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '16px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    },
    acceptsChildren: true,
    preview: (props) => (
      <div style={props.style || {}}>
        <h3 className="font-semibold mb-2">{props.title || 'Card Title'}</h3>
        <div>Card content area</div>
      </div>
    ),
  },

  [COMPONENT_TYPES.WALLET_CONNECTOR]: {
    type: COMPONENT_TYPES.WALLET_CONNECTOR,
    name: 'Wallet Connector',
    description: 'Connect to Web3 wallet',
    category: 'Web3',
    icon: '🔗',
    component: WalletConnector,
    defaultProps: {
      buttonText: 'Connect Wallet',
      supportedChains: ['ethereum', 'base'],
    },
    defaultStyle: {
      width: '200px',
      height: '40px',
    },
    acceptsChildren: false,
    preview: (props) => (
      <WalletConnector
        buttonText={props.buttonText || 'Connect Wallet'}
        supportedChains={props.supportedChains || ['ethereum', 'base']}
        style={props.style}
      />
    ),
  },

  [COMPONENT_TYPES.NFT_GALLERY]: {
    type: COMPONENT_TYPES.NFT_GALLERY,
    name: 'NFT Gallery',
    description: 'Display NFT collection',
    category: 'Web3',
    icon: '🎨',
    component: NFTGallery,
    defaultProps: {
      contractAddress: '',
      limit: 10,
      gridColumns: 3,
    },
    defaultStyle: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '16px',
    },
    acceptsChildren: false,
    preview: (props) => (
      <NFTGallery
        contractAddress={props.contractAddress || ''}
        limit={props.limit || 10}
        gridColumns={props.gridColumns || 3}
        style={props.style}
      />
    ),
  },

  [COMPONENT_TYPES.FARCASTER_FRAME]: {
    type: COMPONENT_TYPES.FARCASTER_FRAME,
    name: 'Farcaster Frame',
    description: 'Interactive Farcaster frame',
    category: 'Social',
    icon: '📱',
    component: FarcasterFrame,
    defaultProps: {
      title: 'Frame Title',
      imageUrl: '',
      buttons: ['Action 1', 'Action 2'],
    },
    defaultStyle: {
      width: '400px',
      height: '200px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
    },
    acceptsChildren: true,
    preview: (props) => (
      <FarcasterFrame
        title={props.title || 'Frame Title'}
        imageUrl={props.imageUrl || ''}
        buttons={props.buttons || ['Action 1', 'Action 2']}
        style={props.style}
      />
    ),
  },

  [COMPONENT_TYPES.TRANSACTION_HANDLER]: {
    type: COMPONENT_TYPES.TRANSACTION_HANDLER,
    name: 'Transaction Handler',
    description: 'Handle blockchain transactions',
    category: 'Web3',
    icon: '💰',
    defaultProps: {
      action: 'send',
      amount: '0.01',
      token: 'ETH',
      recipient: '',
    },
    defaultStyle: {
      padding: '16px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
    },
    acceptsChildren: false,
    preview: (props) => (
      <div style={props.style || {}}>
        <div className="text-sm font-medium mb-2">Transaction Handler</div>
        <div className="text-xs text-gray-600">
          {props.action} {props.amount} {props.token}
        </div>
      </div>
    ),
  },

  [COMPONENT_TYPES.SOCIAL_FEED]: {
    type: COMPONENT_TYPES.SOCIAL_FEED,
    name: 'Social Feed',
    description: 'Display social media feed',
    category: 'Social',
    icon: '📱',
    defaultProps: {
      source: 'farcaster',
      limit: 5,
      showImages: true,
    },
    defaultStyle: {
      maxHeight: '400px',
      overflow: 'auto',
    },
    acceptsChildren: false,
    preview: (props) => (
      <div style={props.style || {}}>
        <div className="text-sm font-medium mb-2">Social Feed</div>
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-2 border rounded text-xs">
              Sample post {i + 1}
            </div>
          ))}
        </div>
      </div>
    ),
  },
};

export function getComponentDefinition(type: string): ComponentDefinition | undefined {
  return COMPONENT_REGISTRY[type];
}

export function getComponentsByCategory(category: string): ComponentDefinition[] {
  return Object.values(COMPONENT_REGISTRY).filter(comp => comp.category === category);
}

export function getAllCategories(): string[] {
  const categories = new Set(Object.values(COMPONENT_REGISTRY).map(comp => comp.category));
  return Array.from(categories);
}
