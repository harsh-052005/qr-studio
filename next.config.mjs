export default {
  devIndicators: false,
  ...(process.env.STATIC_EXPORT === "1" && {
    output: "export",
    basePath: process.env.BASE_PATH || "",
  }),
};
