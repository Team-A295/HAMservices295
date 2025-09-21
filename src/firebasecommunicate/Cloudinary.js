/**
 * Upload a single file to Cloudinary using unsigned preset
 * @param {File} file - File object from input
 * @returns {Promise<string>} secure URL of the uploaded image
 */
export const uploadToCloudinary = async (file) => {
  if (!file) throw new Error("No file provided");

  const cloudName = "de1r4iyix"; // Your Cloudinary cloud name
  const preset = "reviews_beforeafter"; // Unsigned upload preset

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/upload`;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", preset);

  try {
    const res = await fetch(url, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error(`Cloudinary responded with status ${res.status}`);
    const data = await res.json();

    if (data.secure_url) return data.secure_url;
    throw new Error("Cloudinary upload failed: " + JSON.stringify(data));
  } catch (err) {
    console.error("Cloudinary upload error:", err);
    throw err;
  }
};

/**
 * Upload multiple files at once
 * @param {File[]} files - Array of File objects
 * @returns {Promise<string[]>} Array of secure URLs
 */
export const uploadMultipleToCloudinary = async (files) => {
  if (!files || files.length === 0) return [];
  const uploads = files.map((file) => uploadToCloudinary(file));
  return Promise.all(uploads);
};
