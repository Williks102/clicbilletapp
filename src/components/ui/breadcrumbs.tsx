
"use client";

import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: LucideIcon;
  isCurrent?: boolean;
  isDisabled?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className={cn("mb-6", className)}>
      <ol className="flex items-center space-x-1.5 sm:space-x-2 text-sm text-muted-foreground">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center">
            {index > 0 && (
              <ChevronRight className="h-4 w-4 mx-1 sm:mx-1.5 text-muted-foreground/70" />
            )}
            {item.href && !item.isCurrent && !item.isDisabled ? (
              <Link
                href={item.href}
                className="hover:text-primary hover:underline transition-colors flex items-center"
              >
                {item.icon && <item.icon className="mr-1.5 h-4 w-4" />}
                {item.label}
              </Link>
            ) : (
              <span
                className={cn(
                  "flex items-center",
                  item.isCurrent ? "font-semibold text-primary" : "",
                  item.isDisabled ? "text-muted-foreground/50 cursor-not-allowed" : ""
                )}
                aria-current={item.isCurrent ? "page" : undefined}
              >
                {item.icon && <item.icon className="mr-1.5 h-4 w-4" />}
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
