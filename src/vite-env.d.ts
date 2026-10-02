/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WHATSAPP_PHONE?: string;
  readonly VITE_DISPLAY_PHONE?: string;
  readonly VITE_FORMSPREE_ENDPOINT?: string;
  readonly VITE_ADMIN_ENABLED?: string;
  readonly VITE_ADMIN_PASSWORD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
