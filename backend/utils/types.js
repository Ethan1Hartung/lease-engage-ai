// Re-export Prisma types for easy importing
// Usage: import { Property, Call, Prospect } from './utils/types.js'

export {
  Property,
  FloorPlan,
  KnowledgeItem,
  ObjectionType,
  ObjectionKnowledge,
  Prospect,
  Call,
  CallTurn,
  DetectedObjection,
  Recommendation,
  KnowledgeItemType,
  Speaker,
  RecommendationStatus,
} from '@prisma/client';

// Type helpers for common queries
export type PropertyWithRelations = Property & {
  floorPlans: FloorPlan[];
  knowledgeItems: KnowledgeItem[];
};

export type CallWithRelations = Call & {
  property: Property;
  prospect: Prospect | null;
  callTurns: CallTurn[];
  detectedObjections: (DetectedObjection & {
    objectionType: ObjectionType;
  })[];
  recommendations: (Recommendation & {
    knowledgeItem: KnowledgeItem;
  })[];
};

export type ProspectWithRelations = Prospect & {
  property: Property;
  calls: Call[];
};

export type KnowledgeItemWithRelations = KnowledgeItem & {
  property: Property | null;
  objectionKnowledge: (ObjectionKnowledge & {
    objectionType: ObjectionType;
  })[];
};

