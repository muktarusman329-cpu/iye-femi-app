export default function FoodCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="h-48 skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-5 skeleton rounded-lg w-3/4" />
        <div className="h-4 skeleton rounded-lg w-full" />
        <div className="h-4 skeleton rounded-lg w-2/3" />
        <div className="flex justify-between pt-2">
          <div className="h-6 skeleton rounded-lg w-20" />
          <div className="h-10 w-10 skeleton rounded-full" />
        </div>
      </div>
    </div>
  );
}
