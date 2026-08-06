import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn( ...inputs: ClassValue[] ) {
  return twMerge( clsx( inputs ) )
}

/**
 * Basic string sanitization: strips HTML tags and trims whitespace.
 */
export function sanitizeInput( str: string ): string {
  if ( typeof str !== 'string' ) return str;
  
return str.replace( /<[^>]*>?/gm, '' ).trim();
}
