export default defineEventHandler((event) => {
  setResponseHeader(event, "Cache-Control", "no-store");
  assertMethod(event, "POST");

  const phone = useRuntimeConfig(event).consultingPreviewPhone;
  if (!/^\+7\d{10}$/.test(phone)) {
    throw createError({ statusCode: 503, statusMessage: "Preview phone is not configured" });
  }

  return { phone };
});
