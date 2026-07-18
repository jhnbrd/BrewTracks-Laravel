const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export function isCloudinaryConfigured() {
	return Boolean(cloudName && uploadPreset);
}

export async function uploadImageToCloudinary(file, folder = "brewtracks") {
	if (!isCloudinaryConfigured()) {
		throw new Error(
			"Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.",
		);
	}

	const formData = new FormData();
	formData.append("file", file);
	formData.append("upload_preset", uploadPreset);
	formData.append("folder", folder);

	const res = await fetch(
		`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
		{
			method: "POST",
			body: formData,
		},
	);

	const data = await res.json();
	if (!res.ok || !data.secure_url) {
		throw new Error(data?.error?.message ?? "Cloudinary upload failed.");
	}

	return data.secure_url;
}
