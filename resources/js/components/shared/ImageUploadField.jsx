import { useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { Input } from '../ui/index';
import { useAlertStore } from '../../store/useAlertStore';
import { isCloudinaryConfigured, uploadImageToCloudinary } from '../../lib/cloudinary';

/** Product / ingredient image: Cloudinary upload + optional manual URL. */
export function ImageUploadField({
	label = 'Image',
	value = '',
	onChange,
	folder = 'brewtracks/products',
	placeholder = 'https://res.cloudinary.com/...',
}) {
	const fileRef = useRef(null);
	const [uploading, setUploading] = useState(false);
	const { success, error } = useAlertStore();

	const onFile = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		if (!file.type.startsWith('image/')) {
			error('Invalid file', 'Please choose an image file.');
			return;
		}
		if (!isCloudinaryConfigured()) {
			error(
				'Cloudinary not configured',
				'Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in .env',
			);
			return;
		}
		setUploading(true);
		try {
			const url = await uploadImageToCloudinary(file, folder);
			onChange(url);
			success('Image uploaded', 'Saved to Cloudinary.');
		} catch (err) {
			error('Upload failed', err?.message ?? 'Could not upload image.');
		} finally {
			setUploading(false);
			if (fileRef.current) fileRef.current.value = '';
		}
	};

	return (
		<div className="space-y-2">
			<p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</p>
			{value ? (
				<div className="relative rounded-xl overflow-hidden border max-w-[200px]" style={{ borderColor: 'var(--surface-border-soft)' }}>
					<img src={value} alt="" className="w-full aspect-square object-cover" onError={(ev) => { ev.target.style.display = 'none'; }} />
				</div>
			) : null}
			<div className="flex flex-wrap gap-2 items-center">
				<input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
			<button
				type="button"
				disabled={uploading || !isCloudinaryConfigured()}
				onClick={() => fileRef.current?.click()}
				className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
				style={{ borderColor: 'var(--surface-border)', color: 'var(--text-secondary)' }}
				title={!isCloudinaryConfigured() ? 'Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in .env' : undefined}
			>
				{uploading ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
				{uploading ? 'Uploading…' : isCloudinaryConfigured() ? 'Upload to Cloudinary' : 'Cloudinary not configured'}
			</button>
			{!isCloudinaryConfigured() && (
				<span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Add Cloudinary env vars to enable upload</span>
			)}
			</div>
			<Input
				label="Or paste image URL"
				placeholder={placeholder}
				value={value}
				onChange={(e) => onChange(e.target.value)}
			/>
		</div>
	);
}
