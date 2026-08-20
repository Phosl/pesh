export type InquiryDeliveryMode = "local-draft" | "server-delivery";

interface InquiryDeliveryConfig {
  readonly mode: InquiryDeliveryMode;
}

export const inquiryDeliveryConfig: InquiryDeliveryConfig = {
  mode: "local-draft",
};

export function isInquiryDeliveryLive(
  config: InquiryDeliveryConfig = inquiryDeliveryConfig,
): boolean {
  return config.mode === "server-delivery";
}
