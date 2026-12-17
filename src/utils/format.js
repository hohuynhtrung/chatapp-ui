export const formatSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export const previewOf = (m) => {
  if (m.deletedAt) return "Tin nhắn đã bị thu hồi";
  if (m.content) return m.content;
  if (m.fileType === "image") return "Ảnh";
  return m.fileName || "Tệp đính kèm";
};
