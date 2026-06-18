export const AVATAR_COLORS = [
  '#C5F135',
  '#4ADE80',
  '#60A5FA',
  '#FBBF24',
  '#F472B6',
  '#A78BFA'
];

export function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0];
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}
