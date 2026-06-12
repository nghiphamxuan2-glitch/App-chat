import React, { useState, useCallback } from 'react';
import Cropper, { Area, Point } from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import { Theme } from '../types';

interface AvatarEditorModalProps {
  image: string;
  onSave: (croppedImage: string) => void;
  onCancel: () => void;
  theme: Theme;
}

const AvatarEditorModal: React.FC<AvatarEditorModalProps> = ({ image, onSave, onCancel, theme }) => {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const onCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const getCroppedImg = async (imageSrc: string, pixelCrop: Area, rotation: number = 0) => {
    const image = new Image();
    image.src = imageSrc;
    await new Promise((resolve) => (image.onload = resolve));
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const rotRad = (rotation * Math.PI) / 180;
    const { width: bBoxWidth, height: bBoxHeight } = {
      width: Math.abs(Math.cos(rotRad) * image.width) + Math.abs(Math.sin(rotRad) * image.height),
      height: Math.abs(Math.sin(rotRad) * image.width) + Math.abs(Math.cos(rotRad) * image.height),
    };

    canvas.width = bBoxWidth;
    canvas.height = bBoxHeight;

    ctx.translate(bBoxWidth / 2, bBoxHeight / 2);
    ctx.rotate(rotRad);
    ctx.translate(-image.width / 2, -image.height / 2);
    ctx.drawImage(image, 0, 0);

    const data = ctx.getImageData(pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height);
    
    const resultCanvas = document.createElement('canvas');
    resultCanvas.width = pixelCrop.width;
    resultCanvas.height = pixelCrop.height;
    const resultCtx = resultCanvas.getContext('2d');
    if (!resultCtx) return '';
    resultCtx.putImageData(data, 0, 0);

    return resultCanvas.toDataURL('image/jpeg');
  };

  const handleSave = async () => {
    if (croppedAreaPixels) {
      setIsSaving(true);
      try {
        const croppedImage = await getCroppedImg(image, croppedAreaPixels, rotation);
        onSave(croppedImage);
      } catch (e) {
        console.error(e);
      } finally {
        setIsSaving(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-lg bg-white rounded-3xl p-6 space-y-6" style={{ backgroundColor: theme.SURFACE }}>
        <h3 className="text-xl font-black uppercase text-center" style={{ color: theme.PRIMARY }}>Chỉnh sửa Avatar</h3>
        
        <div className="relative w-full aspect-square bg-gray-200 rounded-2xl overflow-hidden">
          <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={1}
            cropShape="round"
            onCropChange={setCrop}
            onCropComplete={onCropComplete}
            onZoomChange={setZoom}
          />
        </div>

        <div className="space-y-4">
          <input
            type="range"
            value={zoom}
            min={1}
            max={3}
            step={0.1}
            onChange={(e) => setZoom(parseFloat(e.target.value) || 1)}
            className="w-full"
          />
          <div className="flex justify-between gap-4">
            <button onClick={() => setRotation(r => r - 90)} className="p-3 rounded-full bg-gray-100">↺</button>
            <button onClick={() => setRotation(r => r + 90)} className="p-3 rounded-full bg-gray-100">↻</button>
          </div>
        </div>

        <div className="flex gap-4">
          <button onClick={onCancel} className="flex-1 py-3 rounded-2xl font-bold" style={{ backgroundColor: theme.BORDER }}>Hủy</button>
          <button 
            onClick={handleSave} 
            disabled={isSaving}
            className="flex-1 py-3 rounded-2xl font-bold text-white disabled:opacity-50" 
            style={{ backgroundColor: theme.PRIMARY }}
          >
            {isSaving ? 'Đang lưu...' : 'Xong'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AvatarEditorModal;
