type DemandReport = {
  demand: Record<string, unknown>
  history: Record<string, unknown>[]
}

export async function downloadDemandReport(report: DemandReport) {
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF({ format: "a4" })
  const margin = 18
  const width = pdf.internal.pageSize.getWidth() - 2 * margin
  const bottom = pdf.internal.pageSize.getHeight() - margin
  let y = margin

  function write(text: string, size = 11) {
    pdf.setFontSize(size)
    const lineHeight = size * 0.45
    for (const line of pdf.splitTextToSize(text, width) as string[]) {
      if (y + lineHeight > bottom) {
        pdf.addPage()
        y = margin
      }
      pdf.text(line, margin, y)
      y += lineHeight
    }
    y += 2
  }

  const code = String(report.demand.code ?? "demanda")
  write(`Relatório de demanda - ${code}`, 17)
  write(`Situação: ${report.demand.status ?? "Não informada"}`)
  write(`Serviço: ${report.demand.service ?? "Não informado"}`)
  write(`Urgência: ${report.demand.urgency ?? "Não informada"}`)
  write(`Descrição: ${report.demand.description ?? "Não informada"}`)
  if (report.demand.completion_note) write(`Conclusão: ${report.demand.completion_note}`)
  write("Histórico e decisões", 14)
  if (!report.history.length) write("Esta demanda ainda não possui mudanças de situação.")
  for (const event of report.history) {
    const date = new Date(String(event.occurred_at))
    const timestamp = Number.isNaN(date.getTime()) ? "" : date.toLocaleString("pt-BR")
    write(`${event.old_status} / ${event.new_status} - ${event.first_name} ${event.last_name} - ${timestamp}`)
    write(String(event.justification ?? ""))
  }

  pdf.save(`relatorio-${code.replace(/[^a-zA-Z0-9-]/g, "")}.pdf`)
}
