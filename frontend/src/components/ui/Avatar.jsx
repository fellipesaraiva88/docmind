import * as AvatarPrimitive from '@radix-ui/react-avatar'
import { clsx } from 'clsx'

const sizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
}

export function Avatar({ src, alt, fallback, size = 'md', className }) {
  const initials = fallback || alt?.charAt(0)?.toUpperCase() || '?'

  return (
    <AvatarPrimitive.Root
      className={clsx(
        'relative inline-flex items-center justify-center overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700',
        sizes[size],
        className
      )}
    >
      <AvatarPrimitive.Image
        src={src}
        alt={alt}
        className="h-full w-full object-cover"
      />
      <AvatarPrimitive.Fallback
        className="flex h-full w-full items-center justify-center bg-primary-500 text-white font-medium"
        delayMs={600}
      >
        {initials}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}
