import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { brand } from '../config/brand'
import type { PdfLine, PdfModel } from './model'

const styles = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingBottom: 48,
    paddingHorizontal: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#17191D',
    backgroundColor: '#FFFFFF',
  },
  banner: {
    backgroundColor: '#C5F36B',
    color: '#17191D',
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginBottom: 16,
    fontSize: 9,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  brand: {
    fontSize: 18,
    letterSpacing: -0.4,
  },
  muted: {
    color: '#3E4654',
    marginTop: 2,
  },
  block: {
    marginTop: 14,
  },
  heading: {
    fontSize: 12,
    marginBottom: 6,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E7E9EE',
    paddingVertical: 4,
    gap: 12,
  },
  lineLabel: {
    flexGrow: 1,
    flexShrink: 1,
    paddingRight: 8,
  },
  total: {
    marginTop: 6,
    fontSize: 12,
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 40,
    right: 40,
    color: '#3E4654',
    fontSize: 8,
  },
})

export function QuoteDocument({ model }: { model: PdfModel }) {
  return (
    <Document title={`Presupuesto ${model.quoteId}`} author={brand.name}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.banner}>{brand.nonBindingNotice}</Text>
        <View style={styles.row}>
          <View>
            <Text style={styles.brand}>{brand.name}</Text>
            <Text style={styles.muted}>Presupuesto orientativo</Text>
          </View>
          <View>
            <Text>{model.quoteId}</Text>
            <Text style={styles.muted}>{model.dateLabel}</Text>
          </View>
        </View>

        {model.clientName || model.clientEmail ? (
          <View style={styles.block}>
            <Text style={styles.heading}>Cliente</Text>
            {model.clientName ? <Text>{model.clientName}</Text> : null}
            {model.clientEmail ? <Text>{model.clientEmail}</Text> : null}
          </View>
        ) : null}

        <View style={styles.block}>
          <Text style={styles.heading}>Proyecto</Text>
          <Text>Tipo: {model.projectLabel}</Text>
          <Text>Servicio: {model.serviceLabel}</Text>
        </View>

        <LineGroup title="Conceptos" lines={model.oneTimeLines} />
        <View style={styles.block}>
          <Text>Base imponible: {model.oneTimeQuantified ? model.oneTimeBase : 'A consultar'}</Text>
          <Text>IVA: {model.oneTimeVat}</Text>
          <Text style={styles.total}>Total estimado: {model.oneTimeTotal}</Text>
        </View>

        {model.showMonthly ? (
          <View style={styles.block}>
            <Text style={styles.heading}>Cuota recurrente</Text>
            <Text style={styles.muted}>Independiente del precio inicial. El mantenimiento no es obligatorio.</Text>
            {model.monthlyLines.map((line) => (
              <LineRow key={`${line.label}-${line.amount}`} line={line} />
            ))}
            <Text>Base: {model.monthlyQuantified ? model.monthlyBase : 'A consultar'}</Text>
            <Text>IVA: {model.monthlyVat}</Text>
            <Text style={styles.total}>Cuota estimada: {model.monthlyTotal}</Text>
          </View>
        ) : null}

        {model.consult.length > 0 ? (
          <View style={styles.block}>
            <Text style={styles.heading}>A consultar</Text>
            {model.consult.map((item) => (
              <Text key={item}>- {item}</Text>
            ))}
          </View>
        ) : null}

        {model.pending.length > 0 ? (
          <View style={styles.block}>
            <Text style={styles.heading}>Tratamiento fiscal pendiente</Text>
            {model.pending.map((item) => (
              <Text key={item}>- {item}. Fuera del total.</Text>
            ))}
          </View>
        ) : null}

        {model.notes ? (
          <View style={styles.block}>
            <Text style={styles.heading}>Observaciones</Text>
            {model.notes.split('\n').map((part) => (
              <Text key={part}>{part || ' '}</Text>
            ))}
          </View>
        ) : null}

        <View style={styles.block}>
          <Text style={styles.heading}>Condiciones</Text>
          {brand.conditions.map((condition) => (
            <Text key={condition}>- {condition}</Text>
          ))}
        </View>

        <Text style={styles.footer} fixed>
          Documento generado en el navegador. No es una factura ni una oferta vinculante.
        </Text>
      </Page>
    </Document>
  )
}

function LineGroup({ title, lines }: { title: string; lines: PdfLine[] }) {
  if (lines.length === 0) return null
  return (
    <View style={styles.block}>
      <Text style={styles.heading}>{title}</Text>
      {lines.map((line) => (
        <LineRow key={`${line.label}-${line.amount}`} line={line} />
      ))}
    </View>
  )
}

function LineRow({ line }: { line: PdfLine }) {
  return (
    <View style={styles.line}>
      <View style={styles.lineLabel}>
        <Text>{line.label}</Text>
        <Text style={styles.muted}>{line.meta}</Text>
      </View>
      <Text>{line.amount}</Text>
    </View>
  )
}

