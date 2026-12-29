import type { ChassisTier, PortfolioProject } from "@/types/data";

const FLOOR_HEIGHT = 26;
const FLOOR_GAP = 5;
const BASELINE_MAX_FLOORS = 4;
const BASELINE_MAX_HEIGHT =
  BASELINE_MAX_FLOORS * FLOOR_HEIGHT + (BASELINE_MAX_FLOORS - 1) * FLOOR_GAP;

const WORKSHOP_MOTIFS = new Set([
  "gemini-lens",
  "nexus-hub",
  "price-funnel",
  "vector-space",
  "terrain-hex",
  "wheel-path",
]);

export interface TowerFloorLayout {
  floorCount: number;
  floorHeight: number;
  floorGap: number;
  towerHeight: number;
}

export function getTowerFloorLayout(projectCount: number): TowerFloorLayout {
  const floorCount = Math.max(0, Math.floor(projectCount));
  if (floorCount === 0) {
    return { floorCount, floorHeight: FLOOR_HEIGHT, floorGap: FLOOR_GAP, towerHeight: 0 };
  }

  const naturalHeight =
    floorCount * FLOOR_HEIGHT + (floorCount - 1) * FLOOR_GAP;
  const compression = Math.min(1, BASELINE_MAX_HEIGHT / naturalHeight);
  const floorHeight = FLOOR_HEIGHT * compression;
  const floorGap = FLOOR_GAP * compression;

  return {
    floorCount,
    floorHeight,
    floorGap,
    towerHeight: floorCount * floorHeight + (floorCount - 1) * floorGap,
  };
}

function isVisibleTier(tier: ChassisTier) {
  return Boolean(tier.title && tier.subtitle && tier.badge)
    && !tier.hidden
    && !tier.needsConfirmation;
}

export function getWorkshopVisual(project: PortfolioProject, index: number) {
  const tiers = project.chassisTiers?.filter(isVisibleTier) ?? [];
  const hasSpecificVisual =
    Boolean(project.workshopMotif && WORKSHOP_MOTIFS.has(project.workshopMotif))
    && Boolean(project.bladeCode)
    && tiers.length > 0;

  const genericTiers: ChassisTier[] = [
    {
      title: "PROJECT INPUT",
      subtitle: project.category,
      badge: "PROJECT",
      accent: true,
    },
    {
      title: "TECHNICAL APPROACH",
      subtitle: project.techStack.slice(0, 2).join(" / ") || "Project-specific stack",
      badge: "STACK",
    },
    {
      title: "PROJECT DETAILS",
      subtitle: project.plainSummary || project.subtitle,
      badge: "DETAILS",
    },
  ];

  return {
    bladeLabel: project.shortName || project.bladeCode || `PROJECT ${index + 1}`,
    tiers: hasSpecificVisual ? tiers : genericTiers,
    isGeneric: !hasSpecificVisual,
  };
}
