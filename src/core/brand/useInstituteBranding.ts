import { isGeneralApp } from './app-brand';
import { useEffect, useState } from 'react';
import { useLinkingURL } from 'expo-linking';
import { useQuery } from '@tanstack/react-query';
import { get } from '@/core/api/client';
import { API_BASE_URL, USE_MOCK } from '@/core/api/config';
import { useSession } from '@/core/auth/store';
import { kvGet, kvSet } from '@/core/storage/kv';

export interface InstituteBranding {
  code: string;
  name: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
}

const STORAGE_KEY = 'brand.invite';
const INVITE = /^(?:institute|techapp):\/\/open-institute\?code=([a-z0-9-]{3,20})(?:&|$)/i;

export function useInstituteBranding() {
  const url = useLinkingURL();
  const linkedCode = url?.match(INVITE)?.[1]?.toUpperCase();
  const [stored, setStored] = useState<string | null>(null);
  const status = useSession((state) => state.status);
  const signedIn = status === 'signedIn' || status === 'mustChangePassword';

  useEffect(() => {
    let active = true;
    if (linkedCode) {
      void kvSet(STORAGE_KEY, linkedCode);
    } else {
      void kvGet(STORAGE_KEY).then((value) => {
        if (active && value && /^[a-z0-9-]{3,20}$/i.test(value)) setStored(value.toUpperCase());
      });
    }
    return () => { active = false; };
  }, [linkedCode]);

  const code = linkedCode || stored;
  const brand = useQuery({
    queryKey: ['institute-branding', signedIn ? 'session' : code],
    enabled: !USE_MOCK && (signedIn || (!isGeneralApp && status === 'signedOut' && !!code)),
    queryFn: async () => {
      const data = await get<InstituteBranding>(signedIn ? '/institute/branding' : `/institute/branding/${code}`);
      if (/^\/institute\/branding\/[A-Z0-9-]{3,20}\/logo(?:\?v=[a-f0-9-]{36}\.(?:png|jpg|webp))?$/i.test(data.logoUrl)) {
        return { ...data, logoUrl: `${API_BASE_URL}${data.logoUrl}` };
      }
      return data;
    },
    retry: false,
  });
  return { brand: isGeneralApp && !signedIn ? undefined : brand.data, invitedCode: signedIn ? null : code };
}
