import SafetyBadge, { SafetySummary } from '../SafetyBadge';

export default function SafetyBadgeExample() {
  const userStats = {
    verified: true,
    rating: 4.8,
    ridesCompleted: 47,
    safetyScore: 98
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex gap-2 flex-wrap">
        <SafetyBadge type="verified" />
        <SafetyBadge type="rating" value={4.8} />
        <SafetyBadge type="completed" value={47} />
        <SafetyBadge type="warning" label="Needs Update" />
      </div>
      
      <SafetySummary userStats={userStats} />
    </div>
  );
}