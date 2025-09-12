import { Identifier } from '@dnd-kit/core';

export interface DraggableItem {
  id: string;
  type: string;
  componentType: string;
  props: Record<string, any>;
  children?: DraggableItem[];
  style?: Record<string, any>;
}

export interface DropZone {
  id: string;
  accepts: string[];
  items: DraggableItem[];
}

export interface DragEndEvent {
  active: {
    id: Identifier;
    data: {
      current?: {
        type: string;
        item?: DraggableItem;
      };
    };
  };
  over: {
    id: Identifier;
    data: {
      current?: {
        type: string;
        accepts?: string[];
      };
    };
  } | null;
}

export const COMPONENT_TYPES = {
  BUTTON: 'button',
  TEXT: 'text',
  IMAGE: 'image',
  CARD: 'card',
  FORM: 'form',
  WALLET_CONNECTOR: 'wallet-connector',
  NFT_GALLERY: 'nft-gallery',
  FARCASTER_FRAME: 'farcaster-frame',
  TRANSACTION_HANDLER: 'transaction-handler',
  SOCIAL_FEED: 'social-feed',
} as const;

export const DROP_ZONE_TYPES = {
  CANVAS: 'canvas',
  CONTAINER: 'container',
  COLUMN: 'column',
} as const;

export function createDraggableItem(
  componentType: string,
  props: Record<string, any> = {},
  style: Record<string, any> = {}
): DraggableItem {
  return {
    id: `${componentType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type: 'component',
    componentType,
    props,
    style,
    children: [],
  };
}

export function isValidDrop(
  draggedItem: DraggableItem,
  dropZone: DropZone
): boolean {
  return dropZone.accepts.includes(draggedItem.componentType) ||
         dropZone.accepts.includes('*');
}

