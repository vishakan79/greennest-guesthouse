import { useEffect, useState } from 'react';
import { Camera, ImageOff } from './icons';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

/** Uploaded photos are private, so they are fetched with the token and shown from a blob URL. */
export function AuthImage({ name, alt, className = '' }) {
  const [url, setUrl] = useState();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let created;
    let cancelled = false;
    api.blob(`/files/${name}`)
      .then((blob) => {
        if (cancelled) return;
        created = URL.createObjectURL(blob);
        setUrl(created);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      if (created) URL.revokeObjectURL(created);
    };
  }, [name]);
  if (failed) return <div className="flex items-center gap-2 text-sm text-muted"><ImageOff className="size-4" /> Photo unavailable</div>;
  if (!url) return <div className={`animate-pulse bg-subtle ${className}`} />;
  return <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={alt} className={className} /></a>;
}

const MAX_BYTES = 5 * 1024 * 1024;

export function PhotoInput({ file, onChange, label }) {
  const toast = useToast();
  const [preview, setPreview] = useState();
  useEffect(() => {
    if (!file) {
      setPreview(undefined);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (picked) => {
    if (!picked) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(picked.type)) toast('Choose a JPG, PNG or WEBP image.', 'error');
    else if (picked.size > MAX_BYTES) toast('Photo must be 5 MB or smaller.', 'error');
    else onChange(picked);
  };

  return (
    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-line p-4 text-center text-sm text-muted hover:border-accent hover:bg-accent/10">
      {preview
        ? <img src={preview} alt="Selected photo preview" className="max-h-52 rounded-xl object-contain" />
        : <Camera className="size-8 text-accent" />}
      <span className="font-medium text-fg">{file ? file.name : label}</span>
      <span className="text-xs">JPG, PNG or WEBP, up to 5 MB</span>
      <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
    </label>
  );
}
