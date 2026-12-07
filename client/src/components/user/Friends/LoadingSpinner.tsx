import Loader from "@/components/ui/Loader";

export default function LoadingSpinner() {
  return (
    <div className="flex h-32 items-center justify-center">
      <Loader size={28} />
    </div>
  );
}
