// src/lib/gamification.ts

export const POINT_VALUES = {
  POST_PROJECT: 20,
  UPLOAD_DOCUMENT: 15,
  RECEIVED_LIKE: 5,
  JOIN_CLUB: 10,
  FOLLOW_USER: 5,
  UPDATE_PROFILE: 10,
};

export type BadgeType = 
  | 'first_step'       // Premier projet ou doc
  | 'top_contributor'  // 100+ points
  | 'helpful_peer'     // Aide acceptée
  | 'club_enthusiast'  // Rejoint 3 clubs
  | 'profile_complete' // Profil rempli à 100%

export interface BadgeDefinition {
  id: BadgeType;
  label: string;
  description: string;
  icon: string;
}

export const BADGE_DEFINITIONS: Record<BadgeType, BadgeDefinition> = {
  first_step: {
    id: 'first_step',
    label: 'Premiers Pas',
    description: 'A publié son premier contenu sur Campus Connect.',
    icon: '🚀',
  },
  top_contributor: {
    id: 'top_contributor',
    label: 'Contributeur Élite',
    description: 'A atteint 100 points de réputation.',
    icon: '💎',
  },
  helpful_peer: {
    id: 'helpful_peer',
    label: 'Pair Aidant',
    description: 'A aidé un autre étudiant sur un projet.',
    icon: '🤝',
  },
  club_enthusiast: {
    id: 'club_enthusiast',
    label: 'Passionné de Clubs',
    description: 'Est membre actif de plus de 3 clubs.',
    icon: '🎭',
  },
  profile_complete: {
    id: 'profile_complete',
    label: 'Identité Vérifiée',
    description: 'A complété son profil étudiant à 100%.',
    icon: '🎓',
  }
};

/**
 * Logic to check if a user qualifies for a new badge based on their profile data
 */
export function checkBadges(profile: any, currentBadges: any[]): BadgeType[] {
  const newBadges: BadgeType[] = [];
  const existingTypes = new Set(currentBadges.map(b => b.badge_type));

  // 1. Top Contributor
  if (profile.reputation_points >= 100 && !existingTypes.has('top_contributor')) {
    newBadges.push('top_contributor');
  }

  // 2. Profile Complete (simplified check)
  if (profile.major && profile.skills?.length > 0 && profile.bio && !existingTypes.has('profile_complete')) {
    newBadges.push('profile_complete');
  }

  return newBadges;
}
