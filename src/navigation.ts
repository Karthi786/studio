import {createLocalizedPathnamesNavigation} from 'next-intl/navigation';

export const locales = ['en', 'ta'] as const;
export const localePrefix = 'always'; // Default

export const pathnames = {
  '/': '/',
  '/login': '/login',
  '/register': '/register',
  '/dashboard': '/dashboard',
  '/report': '/report',
  '/issue/[id]': '/issue/[id]',
  '/admin': '/admin',
  '/admin/issue/[id]': '/admin/issue/[id]',
  '/city-dashboard': '/city-dashboard'
};

export const {Link, redirect, usePathname, useRouter} =
  createLocalizedPathnamesNavigation({locales, localePrefix, pathnames});
