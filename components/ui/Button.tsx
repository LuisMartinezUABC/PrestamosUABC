import React from 'react'
import Link from 'next/link'

// Unified button variants
const base = 'inline-flex items-center justify-center gap-2 rounded-md font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed'
const variants: Record<string,string> = {
  primary: 'bg-amber-500 hover:bg-amber-600 text-white focus:ring-amber-500 shadow-sm',
  secondary: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 focus:ring-amber-500',
  subtle: 'bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-amber-500',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-500',
  ghost: 'text-slate-600 hover:bg-slate-100 focus:ring-amber-500',
  outline: 'border border-amber-500 text-amber-600 hover:bg-amber-50 focus:ring-amber-500'
}

const sizes: Record<string,string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-base'
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
}

export const Button: React.FC<ButtonProps> = ({ variant='primary', size='md', className='', ...props }) => {
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />
}

interface ButtonLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  shallow?: boolean
}

export const ButtonLink: React.FC<ButtonLinkProps> = ({ href, variant='primary', size='md', className='', children, ...rest }) => {
  // strip accidental props that shouldn't be forwarded (copy rest and delete problematic keys)
  const restProps = { ...rest } as Record<string, any>
  if ('asChild' in restProps) delete restProps.asChild
  return (
    <Link href={href} {...(restProps as any)} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}>{children}</Link>
  )
}

export default Button
