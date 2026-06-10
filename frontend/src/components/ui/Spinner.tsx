import { cn } from '../../utils';

interface SpinnerProps { size?: 'sm' | 'md' | 'lg'; className?: string }

export function Spinner({ size = 'md', className }: SpinnerProps) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={cn('border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin', sizes[size], className)} />
  );
}

export function PageLoader() {
  return (
    <div className="min-h-screen bg-dark-500 flex items-center justify-center">
      <div className="text-center space-y-4">
        <Spinner size="lg" />
        <p className="text-white/40 text-sm">Loading...</p>
      </div>
    </div>
  );
}
