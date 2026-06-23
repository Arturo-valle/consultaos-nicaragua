import { useState, useEffect, useRef, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export interface ConfirmDialogField {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'textarea' | 'email' | 'tel';
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (data: Record<string, string>) => void | Promise<void>;
  title: string;
  description?: string;
  fields: ConfirmDialogField[];
  confirmLabel?: string;
  loading?: boolean;
}

export default function ConfirmDialog({
  open, onClose, onConfirm, title, description, fields, confirmLabel = 'Confirmar', loading = false,
}: ConfirmDialogProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const overlayRef = useRef<HTMLDivElement>(null);
  const firstInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      const defaults: Record<string, string> = {};
      fields.forEach(f => { defaults[f.name] = f.defaultValue || ''; });
      setValues(defaults);
      setTimeout(() => firstInputRef.current?.focus(), 100);
    }
  }, [open, fields]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onConfirm(values);
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={e => { if (e.target === overlayRef.current) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl bg-white shadow-xl border border-[var(--color-border)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-0">
          <div>
            <h2 id="confirm-dialog-title" className="font-heading text-lg font-semibold">{title}</h2>
            {description && <p className="text-sm text-[var(--color-text-secondary)] mt-1">{description}</p>}
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100" aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Fields */}
        <div className="p-6 space-y-4">
          {fields.map((field, i) => (
            <div key={field.name}>
              <Label htmlFor={`dialog-${field.name}`}>{field.label}{field.required !== false && ' *'}</Label>
              {field.type === 'textarea' ? (
                <Textarea
                  id={`dialog-${field.name}`}
                  className="mt-1.5"
                  placeholder={field.placeholder}
                  value={values[field.name] || ''}
                  onChange={e => setValues(prev => ({ ...prev, [field.name]: e.target.value }))}
                  required={field.required !== false}
                />
              ) : (
                <Input
                  ref={i === 0 ? firstInputRef : undefined}
                  id={`dialog-${field.name}`}
                  type={field.type || 'text'}
                  className="mt-1.5"
                  placeholder={field.placeholder}
                  value={values[field.name] || ''}
                  onChange={e => setValues(prev => ({ ...prev, [field.name]: e.target.value }))}
                  required={field.required !== false}
                />
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 pt-0">
          <Button type="button" variant="outline" className="rounded-xl" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            type="submit"
            className="bg-[var(--color-primary)] text-white rounded-xl"
            disabled={loading}
          >
            {loading ? 'Guardando...' : confirmLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}
