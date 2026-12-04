/// <reference types="astro/client" />
interface ImportMetaEnv {
  readonly PUBLIC_FORM_ENDPOINT?: string;
  readonly PREVIEW?: string;
  readonly PUBLIC_FORM_KEY?: string;
  readonly PUBLIC_CAL_LINK?: string;
  readonly PUBLIC_CAL_ORIGIN?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
