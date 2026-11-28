import { catalog, projectTypeName } from '../../data/catalog'
import { useQuote } from '../../state/use-quote'
import { Breakdown } from '../quote/Breakdown'
import { DownloadPdfButton } from '../quote/DownloadPdfButton'

export function StepSummary({ onEdit }: { onEdit: (step: number) => void }) {
  const { selection, lines, breakdown, draft, setDraft, toggleFeature, toggleOptional, setMaintenance, quoteId, closedQuoteId } =
    useQuote()
  const locked = new Set(selection.serviceId ? (catalog.includes[selection.serviceId] ?? []) : [])
  const service = lines.find((line) => line.kind === 'service')
  const features = lines.filter((line) => line.kind === 'feature')
  const extras = lines.filter((line) => line.kind === 'optional' || line.kind === 'maintenance')

  return (
    <div>
      <ul className="plain-list">
        <li className="summary-line">
          <div>
            <strong>Tipo</strong>
            <span className="fine">{projectTypeName(selection.projectType)}</span>
          </div>
          <button type="button" className="icon-btn" onClick={() => onEdit(0)}>
            Cambiar
          </button>
        </li>
        <li className="summary-line">
          <div>
            <strong>Servicio</strong>
            <span className="fine">{service?.label ?? 'Sin servicio'}</span>
          </div>
          <button type="button" className="icon-btn" onClick={() => onEdit(1)}>
            Cambiar
          </button>
        </li>
        {features.map((line) => (
          <li key={line.id} className="summary-line">
            <div>
              <strong>{line.label}</strong>
              <span className="fine">{locked.has(line.id) ? 'Incluida en el servicio' : 'Funcionalidad'}</span>
            </div>
            {locked.has(line.id) ? (
              <span className="money-quiet">Incluido</span>
            ) : (
              <button type="button" className="icon-btn" onClick={() => toggleFeature(line.id)}>
                Quitar
              </button>
            )}
          </li>
        ))}
        {extras.map((line) => (
          <li key={line.id} className="summary-line">
            <div>
              <strong>{line.label}</strong>
              <span className="fine">{line.kind === 'maintenance' ? 'Cuota independiente' : 'Opcional'}</span>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={() => (line.kind === 'maintenance' ? setMaintenance(null) : toggleOptional(line.id))}
            >
              Quitar
            </button>
          </li>
        ))}
      </ul>
      <Breakdown breakdown={breakdown} />
      <p className="rate-note">Referencia de este presupuesto: {quoteId}</p>
      {closedQuoteId ? (
        <p className="fine">
          El documento anterior quedó con {closedQuoteId}. {quoteId} es la referencia del siguiente presupuesto.
        </p>
      ) : null}
      <label className="field">
        <span>Observaciones</span>
        <textarea
          value={draft.notes}
          maxLength={1000}
          onChange={(event) => setDraft({ notes: event.target.value })}
          placeholder="Algo que convenga tener en cuenta. No se guarda en el sitio."
        />
      </label>
      <div className="summary-actions">
        <DownloadPdfButton />
        <a className="btn btn-ghost" href="#contacto">
          Solicitar por correo
        </a>
      </div>
    </div>
  )
}
