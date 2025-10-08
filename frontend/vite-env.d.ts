/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_GEMINI_PUBLIC_KEY?: string
  readonly VITE_IMAGE_KIT_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}