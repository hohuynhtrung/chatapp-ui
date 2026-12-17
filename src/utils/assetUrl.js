const origin = new URL(import.meta.env.VITE_API_URL).origin;

export const assetUrl = (path) => (path ? `${origin}${path}` : "");
