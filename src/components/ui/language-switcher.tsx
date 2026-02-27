'use client';

import { usePathname, useRouter } from '@/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function LanguageSwitcher() {
  const t = useTranslations('LanguageSwitcher');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  const onSelectChange = (value: string) => {
    // When switching locales on a dynamic route, we need to provide the
    // current path's parameters to `router.replace`. `useParams` from
    // `next/navigation` gives us these parameters.
    router.replace(
      // The `href` type of `router.replace` is complex and can be a string
      // or an object. We provide an object with the pathname and params.
      // We cast `params` to `any` to satisfy TypeScript's strict typing.
      { pathname, params: params as any },
      { locale: value }
    );
  };

  return (
    <Select defaultValue={locale} onValueChange={onSelectChange}>
      <SelectTrigger className="w-auto border-none bg-transparent shadow-none text-muted-foreground hover:text-primary focus:ring-0">
        <SelectValue placeholder={t('label')} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="en">{t('en')}</SelectItem>
        <SelectItem value="ta">{t('ta')}</SelectItem>
      </SelectContent>
    </Select>
  );
}
