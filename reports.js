import { Chart } from "@/components/ui/chart"
// Sistema de Relatórios
class ReportSystem {
  constructor() {
    this.chart = null
    this.init()
  }

  init() {
    this.setupEventListeners()
    this.initChart()
    this.loadReports()
  }

  setupEventListeners() {
    const generateBtn = document.getElementById("generateReportBtn")
    const reportType = document.getElementById("reportType")

    if (generateBtn) {
      generateBtn.addEventListener("click", () => this.generateReport())
    }

    if (reportType) {
      reportType.addEventListener("change", () => this.handleReportTypeChange())
    }
  }

  handleReportTypeChange() {
    const reportType = document.getElementById("reportType").value
    const startDateInput = document.getElementById("reportStartDate")
    const endDateInput = document.getElementById("reportEndDate")

    if (reportType === "custom") {
      startDateInput.style.display = "block"
      endDateInput.style.display = "block"
      startDateInput.required = true
      endDateInput.required = true
    } else {
      startDateInput.style.display = "none"
      endDateInput.style.display = "none"
      startDateInput.required = false
      endDateInput.required = false
    }
  }

  initChart() {
    const ctx = document.getElementById("precipitationChart")
    if (!ctx) return

    // Use Chart from the global scope (loaded via CDN)
    this.chart = new Chart(ctx, {
      type: "line",
      data: {
        labels: this.generateDateLabels(),
        datasets: [
          {
            label: "Precipitação (mm)",
            data: this.generatePrecipitationData(),
            borderColor: "#3498db",
            backgroundColor: "rgba(52, 152, 219, 0.1)",
            borderWidth: 2,
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: "Precipitação dos Últimos 7 Dias",
          },
          legend: {
            display: true,
            position: "top",
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Precipitação (mm)",
            },
          },
          x: {
            title: {
              display: true,
              text: "Data",
            },
          },
        },
      },
    })
  }

  generateDateLabels() {
    const labels = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      labels.push(
        date.toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "2-digit",
        }),
      )
    }
    return labels
  }

  generatePrecipitationData() {
    // Simular dados de precipitação dos últimos 7 dias
    return [
      Math.random() * 20,
      Math.random() * 15,
      Math.random() * 25,
      Math.random() * 10,
      Math.random() * 30,
      Math.random() * 18,
      Math.random() * 22,
    ].map((val) => Math.round(val * 10) / 10)
  }

  generateReport() {
    const reportType = document.getElementById("reportType").value
    const startDate = document.getElementById("reportStartDate").value
    const endDate = document.getElementById("reportEndDate").value

    let reportData
    let reportTitle

    switch (reportType) {
      case "daily":
        reportData = this.generateDailyReport()
        reportTitle = "Relatório Diário"
        break
      case "weekly":
        reportData = this.generateWeeklyReport()
        reportTitle = "Relatório Semanal"
        break
      case "monthly":
        reportData = this.generateMonthlyReport()
        reportTitle = "Relatório Mensal"
        break
      case "custom":
        if (!startDate || !endDate) {
          this.showMessage("Selecione as datas de início e fim.", "error")
          return
        }
        reportData = this.generateCustomReport(startDate, endDate)
        reportTitle = `Relatório Personalizado (${startDate} a ${endDate})`
        break
      default:
        this.showMessage("Selecione um tipo de relatório.", "error")
        return
    }

    this.saveReport(reportTitle, reportData)
    this.loadReports()
    this.showMessage("Relatório gerado com sucesso!", "success")
  }

  generateDailyReport() {
    const today = new Date()
    const pluviometros = JSON.parse(localStorage.getItem("pluviometros")) || []

    return {
      date: today.toLocaleDateString("pt-BR"),
      type: "daily",
      data: pluviometros.map((pluv) => ({
        nome: pluv.nome,
        cidade: pluv.cidade,
        precipitacao: pluv.ultimaMedicao,
        status: pluv.status,
      })),
      summary: {
        totalPluviometros: pluviometros.length,
        ativos: pluviometros.filter((p) => p.status === "ativo").length,
        precipitacaoMedia: this.calculateAverage(pluviometros.map((p) => p.ultimaMedicao)),
        precipitacaoMaxima: Math.max(...pluviometros.map((p) => p.ultimaMedicao)),
      },
    }
  }

  generateWeeklyReport() {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(endDate.getDate() - 7)

    return this.generatePeriodReport(startDate, endDate, "weekly")
  }

  generateMonthlyReport() {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setMonth(endDate.getMonth() - 1)

    return this.generatePeriodReport(startDate, endDate, "monthly")
  }

  generateCustomReport(startDateStr, endDateStr) {
    const startDate = new Date(startDateStr)
    const endDate = new Date(endDateStr)

    return this.generatePeriodReport(startDate, endDate, "custom")
  }

  generatePeriodReport(startDate, endDate, type) {
    const pluviometros = JSON.parse(localStorage.getItem("pluviometros")) || []

    // Simular dados históricos para o período
    const historicalData = this.generateHistoricalData(startDate, endDate, pluviometros)

    return {
      startDate: startDate.toLocaleDateString("pt-BR"),
      endDate: endDate.toLocaleDateString("pt-BR"),
      type: type,
      data: historicalData,
      summary: {
        totalPluviometros: pluviometros.length,
        diasAnalisados: Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)),
        precipitacaoTotal: historicalData.reduce((sum, day) => sum + day.precipitacaoMedia, 0),
        precipitacaoMedia: this.calculateAverage(historicalData.map((day) => day.precipitacaoMedia)),
        diasComChuva: historicalData.filter((day) => day.precipitacaoMedia > 0).length,
      },
    }
  }

  generateHistoricalData(startDate, endDate, pluviometros) {
    const data = []
    const currentDate = new Date(startDate)

    while (currentDate <= endDate) {
      const dayData = {
        date: currentDate.toLocaleDateString("pt-BR"),
        precipitacaoMedia: Math.random() * 25,
        precipitacaoMaxima: Math.random() * 40,
        pluviometrosAtivos: pluviometros.length - Math.floor(Math.random() * 2),
      }

      data.push(dayData)
      currentDate.setDate(currentDate.getDate() + 1)
    }

    return data
  }

  calculateAverage(values) {
    if (values.length === 0) return 0
    const sum = values.reduce((a, b) => a + b, 0)
    return Math.round((sum / values.length) * 10) / 10
  }

  saveReport(title, data) {
    const reports = JSON.parse(localStorage.getItem("reports")) || []

    const report = {
      id: Date.now(),
      title: title,
      data: data,
      createdAt: new Date().toISOString(),
      createdBy: JSON.parse(localStorage.getItem("currentUser")).name,
    }

    reports.unshift(report) // Adicionar no início da lista

    // Manter apenas os últimos 20 relatórios
    if (reports.length > 20) {
      reports.splice(20)
    }

    localStorage.setItem("reports", JSON.stringify(reports))
  }

  loadReports() {
    const reports = JSON.parse(localStorage.getItem("reports")) || []
    const container = document.getElementById("reportsList")

    if (!container) return

    if (reports.length === 0) {
      container.innerHTML = '<p class="no-reports">Nenhum relatório gerado ainda.</p>'
      return
    }

    container.innerHTML = `
            <h3>Relatórios Gerados</h3>
            <div class="reports-grid">
                ${reports
                  .map(
                    (report) => `
                    <div class="report-card">
                        <div class="report-header">
                            <h4>${report.title}</h4>
                            <div class="report-actions">
                                <button class="btn-action btn-view" onclick="reportSystem.viewReport(${report.id})" title="Visualizar">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn-action btn-edit" onclick="reportSystem.downloadReport(${report.id})" title="Download">
                                    <i class="fas fa-download"></i>
                                </button>
                                <button class="btn-action btn-delete" onclick="reportSystem.deleteReport(${report.id})" title="Excluir">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                        <div class="report-info">
                            <p><i class="fas fa-calendar"></i> ${new Date(report.createdAt).toLocaleString("pt-BR")}</p>
                            <p><i class="fas fa-user"></i> ${report.createdBy}</p>
                        </div>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        `
  }

  viewReport(id) {
    const reports = JSON.parse(localStorage.getItem("reports")) || []
    const report = reports.find((r) => r.id === id)

    if (!report) return

    let content = `RELATÓRIO: ${report.title}\n`
    content += `Gerado em: ${new Date(report.createdAt).toLocaleString("pt-BR")}\n`
    content += `Por: ${report.createdBy}\n\n`

    if (report.data.summary) {
      content += `RESUMO:\n`
      content += `- Total de Pluviômetros: ${report.data.summary.totalPluviometros}\n`

      if (report.data.summary.ativos !== undefined) {
        content += `- Pluviômetros Ativos: ${report.data.summary.ativos}\n`
      }

      if (report.data.summary.precipitacaoMedia !== undefined) {
        content += `- Precipitação Média: ${report.data.summary.precipitacaoMedia}mm\n`
      }

      if (report.data.summary.precipitacaoTotal !== undefined) {
        content += `- Precipitação Total: ${report.data.summary.precipitacaoTotal.toFixed(1)}mm\n`
      }

      if (report.data.summary.diasComChuva !== undefined) {
        content += `- Dias com Chuva: ${report.data.summary.diasComChuva}\n`
      }
    }

    alert(content)
  }

  downloadReport(id) {
    const reports = JSON.parse(localStorage.getItem("reports")) || []
    const report = reports.find((r) => r.id === id)

    if (!report) return

    const csvContent = this.generateCSV(report)
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", `${report.title.replace(/\s+/g, "_")}.csv`)
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }

    this.showMessage("Relatório baixado com sucesso!", "success")
  }

  generateCSV(report) {
    let csv = `Relatório,${report.title}\n`
    csv += `Gerado em,${new Date(report.createdAt).toLocaleString("pt-BR")}\n`
    csv += `Por,${report.createdBy}\n\n`

    if (report.data.type === "daily" && report.data.data) {
      csv += `Nome,Cidade,Precipitação (mm),Status\n`
      report.data.data.forEach((item) => {
        csv += `${item.nome},${item.cidade},${item.precipitacao},${item.status}\n`
      })
    } else if (report.data.data) {
      csv += `Data,Precipitação Média (mm),Precipitação Máxima (mm),Pluviômetros Ativos\n`
      report.data.data.forEach((item) => {
        csv += `${item.date},${item.precipitacaoMedia.toFixed(1)},${item.precipitacaoMaxima.toFixed(1)},${item.pluviometrosAtivos}\n`
      })
    }

    return csv
  }

  deleteReport(id) {
    if (!confirm("Deseja realmente excluir este relatório?")) return

    let reports = JSON.parse(localStorage.getItem("reports")) || []
    reports = reports.filter((r) => r.id !== id)
    localStorage.setItem("reports", JSON.stringify(reports))

    this.loadReports()
    this.showMessage("Relatório excluído com sucesso!", "success")
  }

  showMessage(message, type) {
    const messageDiv = document.createElement("div")
    messageDiv.className = `message ${type}`
    messageDiv.textContent = message
    messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            ${type === "success" ? "background: #2ecc71;" : "background: #e74c3c;"}
        `

    document.body.appendChild(messageDiv)

    setTimeout(() => {
      messageDiv.remove()
    }, 3000)
  }
}

// Inicializar sistema de relatórios
document.addEventListener("DOMContentLoaded", () => {
  window.reportSystem = new ReportSystem()
})
