import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function NotFoundPage() {
  const { navigate } = useStore();
  return (
    <div className="bg-[#fff9f0] min-h-[70vh] flex items-center justify-center px-6 py-20 text-center">
      <div className="max-w-md space-y-4">
        <p className="font-serif text-7xl font-semibold text-[#c69a45] tabular-nums">404</p>
        <h1 className="font-serif text-4xl font-semibold text-[#4a2c20]">Page not found</h1>
        <p className="text-sm text-[#6f5245]">
          The page you are looking for may have moved. Explore our homemade Dry Fruits Ladoo and
          Honey Mixed Nuts instead.
        </p>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="mt-2 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-semibold hover:bg-[#331c13] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </button>
      </div>
    </div>
  );
}
