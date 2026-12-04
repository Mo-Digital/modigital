/// <reference types="astro/client" />
interface ImportMetaEnv {
  readonly PUBLIC_FORM_ENDPOINT?: string;
  readonly PREVIEW?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
