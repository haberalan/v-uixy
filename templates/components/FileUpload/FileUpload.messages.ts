export const FILE_UPLOAD_MESSAGES = {
  buttonLabel: "Upload file",
  dropzoneLabel: "Click to upload or drag and drop",
  fileList: "Selected files",
  remove: "Remove {name}",
  rejectedOne: "{count} file rejected: {reasons}.",
  rejectedOther: "{count} files rejected: {reasons}.",
  reasonType: "unsupported type",
  reasonSize: "larger than {size}",
  reasonCount: "over the file limit",
  reasonDuplicate: "already added",
};

export type MtFileUploadMessages = typeof FILE_UPLOAD_MESSAGES;
