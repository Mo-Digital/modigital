/// <reference types="astro/client" />
interface ImportMetaEnv {
  readonly PUBLIC_FORM_ENDPOINT?: string;
  readonly PREVIEW?: string;
  readonly PUBLIC_FORM_KEY?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
