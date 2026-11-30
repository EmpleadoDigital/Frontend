import { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  KeyRound,
  MessageCircle,
  Send,
  Smartphone,
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

interface WhatsAppSetupTutorialModalProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    title: '1. Crea tu App en Meta',
    icon: MessageCircle,
    description:
      'Si en Meta te aparece "Aun no hay apps", primero debes crear una (es gratis y toma 1 minuto).',
    bullets: [
      'Abre Meta para Desarrolladores con el boton de abajo.',
      'Haz clic en el boton verde "Crear app".',
      'Escribe un nombre para tu negocio (ej. "Kora WhatsApp") y tu correo.',
      'En Casos de uso elige "Conectar con clientes a traves de WhatsApp" (o "Otro > Negocios").',
      'Selecciona tu Portafolio comercial (ej. Kora) y finaliza.',
    ],
    ctaLabel: 'Abrir Meta para Desarrolladores',
    ctaHref: 'https://developers.facebook.com/apps/',
  },
  {
    title: '2. Copia tus 2 numeros de identificacion',
    icon: Smartphone,
    description:
      'Ya dentro de tu App nueva, ve al menu izquierdo: Casos de uso > Conectar con clientes > Personalizar (o WhatsApp > Configuracion de la API).',
    bullets: [
      'Veras un selector llamado "De" con un numero de prueba asignado por Meta.',
      'Justo debajo del selector "De" aparecen dos codigos numericos largos.',
      'Copia el "Identificador de numero de telefono" en el primer campo (Phone Number ID).',
      'Copia el "Identificador de cuenta de WhatsApp Business" en el segundo campo (WABA ID).',
    ],
  },
  {
    title: '3. Token de acceso y celular de prueba',
    icon: KeyRound,
    description:
      'En esa misma pantalla de Meta obtienes tu llave de acceso y registras tu celular para recibir pruebas.',
    bullets: [
      'Haz clic en "Generar token de acceso" arriba en esa pantalla y copialo (dura 24h y sirve para probar de inmediato).',
      'Pega ese token en el tercer campo ("Access Token") de Empleado Digital.',
      'En Meta, busca el campo "Para" (Destinatarios), agrega tu celular personal y confirma el codigo que te llegara por WhatsApp.',
      'Mas adelante podras generar un token permanente desde Configuracion del negocio > Usuarios del sistema.',
    ],
    ctaLabel: 'Ir a Usuarios del sistema (opcional)',
    ctaHref: 'https://business.facebook.com/settings/system-users',
  },
  {
    title: '4. Guarda y envia tu mensaje de prueba',
    icon: Send,
    description:
      'Ya con los 3 datos pegados en la vista de Empleado Digital, solo queda verificar y probar.',
    bullets: [
      'Presiona el boton amarillo "Guardar y verificar canal".',
      'Si todo es correcto, veras la etiqueta verde "Conectado".',
      'En el cuadro de la derecha, escribe tu numero de celular con lada de pais (ej. +5215512345678).',
      'Haz clic en "Enviar prueba al celular" y revisa tu WhatsApp.',
    ],
  },
];

export function WhatsAppSetupTutorialModal({
  open,
  onClose,
}: WhatsAppSetupTutorialModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const current = STEPS[stepIndex];
  const Icon = current.icon;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tutorial: Conecta tu WhatsApp paso a paso"
      description="Guia visual rapida para configurar Meta WhatsApp Cloud API sin complicaciones."
      className="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-4 gap-2">
          {STEPS.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStepIndex(idx)}
              className={cn(
                'rounded-xl border px-2.5 py-2 text-center text-[11px] font-bold transition-colors cursor-pointer',
                idx === stepIndex
                  ? 'border-[#2B2D31] bg-[#2B2D31] text-[#FFC93C]'
                  : idx < stepIndex
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-[#D9DADC] bg-[#F6F7F9] text-[#2B2D31]/65',
              )}
            >
              Paso {idx + 1}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-[#D9DADC] bg-[#F6F7F9] p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B2D31] text-[#FFC93C]">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#2B2D31]">
                {current.title}
              </h3>
              <p className="text-xs text-[#2B2D31]/75">{current.description}</p>
            </div>
          </div>

          <ul className="space-y-2 pt-1">
            {current.bullets.map((b) => (
              <li
                key={b}
                className="flex items-start gap-2 text-xs text-[#2B2D31]/90"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2B2D31] mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          {current.ctaHref && current.ctaLabel && (
            <div className="pt-2">
              <a
                href={current.ctaHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#D9DADC] px-3.5 py-2 text-xs font-semibold text-[#2B2D31] hover:bg-[#FFC93C]/25 transition-colors"
              >
                {current.ctaLabel}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-1">
          <Button
            variant="outline"
            size="sm"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </Button>

          {stepIndex < STEPS.length - 1 ? (
            <Button
              size="sm"
              onClick={() =>
                setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))
              }
            >
              Siguiente
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button size="sm" onClick={onClose}>
              Entendido, empezar ahora
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
