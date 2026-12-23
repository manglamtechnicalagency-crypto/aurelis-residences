const staticTour =
  process.env.NODE_ENV === "production" &&
  process.env.AURELIS_SERVER !== "true";
export default {
  devIndicators: false,
  reactStrictMode: true,
  turbopack: { root: process.cwd() },
  output: staticTour ? "export" : undefined,
  env: { NEXT_PUBLIC_STATIC_TOUR: String(staticTour) },
};
